import Anthropic from "@anthropic-ai/sdk/index.js";
import { handleTool } from "./tools";

interface AgentState {
  id: string;
  version: number;
}

type CustomToolCall = {
  id: string;
  name: string;
  input: Record<string, string>;
};

export async function runAgentSession(
  client: Anthropic,
  agent: AgentState,
  environmentId: string,
  task: string,
  projectRoot: string,
  label: string
): Promise<string> {
  const session = await client.beta.sessions.create({
    agent: { type: "agent", id: agent.id, version: agent.version },
    environment_id: environmentId,
    title: `${label} — ${new Date().toISOString()}`,
  });

  const output: string[] = [];

  const collect = async () => {
    while (true) {
      const stream = await client.beta.sessions.events.stream(session.id);
      const pendingToolCalls: CustomToolCall[] = [];

      for await (const event of stream) {
        if (event.type === "agent.message") {
          for (const block of event.content) {
            if (block.type === "text") {
              process.stdout.write(block.text);
              output.push(block.text);
            }
          }
        } else if (event.type === "agent.custom_tool_use") {
          console.log(`\n[tool] ${event.name}(${JSON.stringify(event.input)})`);
          pendingToolCalls.push({
            id: event.id,
            name: event.name,
            input: event.input as Record<string, string>,
          });
        } else if (event.type === "session.status_idle") {
          break;
        } else if (event.type === "session.status_terminated") {
          return;
        }
      }

      if (pendingToolCalls.length === 0) break;

      await client.beta.sessions.events.send(session.id, {
        events: pendingToolCalls.map((call) => ({
          type: "user.custom_tool_result" as const,
          custom_tool_use_id: call.id,
          content: [
            {
              type: "text" as const,
              text: handleTool(call.name, call.input, projectRoot),
            },
          ],
        })),
      });
    }
  };

  await Promise.all([
    collect(),
    client.beta.sessions.events.send(session.id, {
      events: [
        {
          type: "user.message" as const,
          content: [{ type: "text" as const, text: task }],
        },
      ],
    }),
  ]);

  await client.beta.sessions.archive(session.id);

  return output.join("");
}
