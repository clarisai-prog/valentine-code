import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk/index.js";
import fs from "fs";
import path from "path";
import { AGENT_CONFIGS, AgentRole } from "./config";
import { CUSTOM_TOOLS } from "./tools";

const client = new Anthropic();
const STATE_FILE = path.join(__dirname, "../state.json");

interface AgentState {
  id: string;
  version: number;
}

interface State {
  environmentId: string;
  agents: Record<AgentRole, AgentState>;
}

async function main() {
  console.log("🚀 Criando ambiente e agentes DevOps...\n");

  const environment = await client.beta.environments.create({
    name: "amori-devops",
    config: {
      type: "cloud",
      networking: { type: "unrestricted" },
    },
  });
  console.log(`✅ Ambiente criado: ${environment.id}`);

  const roles = Object.keys(AGENT_CONFIGS) as AgentRole[];
  const agentEntries = await Promise.all(
    roles.map(async (role) => {
      const config = AGENT_CONFIGS[role];
      const agent = await client.beta.agents.create({
        name: config.name,
        model: "claude-opus-4-7",
        system: config.system,
        tools: [
          { type: "agent_toolset_20260401" as const, default_config: { enabled: true } },
          ...CUSTOM_TOOLS,
        ],
      });
      console.log(`✅ Agente [${role}] criado: ${agent.id}`);
      return [role, { id: agent.id, version: agent.version }] as const;
    })
  );

  const state: State = {
    environmentId: environment.id,
    agents: Object.fromEntries(agentEntries) as Record<AgentRole, AgentState>,
  };

  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
  console.log(`\n📄 IDs salvos em state.json`);
  console.log("\n✅ Setup completo! Use: npm run run -- \"sua tarefa aqui\"");
}

main().catch((err) => {
  console.error("Erro no setup:", err);
  process.exit(1);
});
