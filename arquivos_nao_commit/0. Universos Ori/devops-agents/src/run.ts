import "dotenv/config";
import Anthropic from "@anthropic-ai/sdk/index.js";
import fs from "fs";
import path from "path";
import { AgentRole, AGENT_CONFIGS } from "./config";
import { runAgentSession } from "./session";

const client = new Anthropic();
const STATE_FILE = path.join(__dirname, "../state.json");

interface AgentState { id: string; version: number }
interface State {
  environmentId: string;
  agents: Record<AgentRole, AgentState>;
}

interface OrchestratorDecision {
  agents: AgentRole[];
  tasks: Partial<Record<AgentRole, string>>;
  summary: string;
}

async function orchestrate(task: string): Promise<OrchestratorDecision> {
  const roles = Object.keys(AGENT_CONFIGS) as AgentRole[];

  const response = await client.messages.create({
    model: "claude-opus-4-7",
    max_tokens: 1024,
    thinking: { type: "adaptive" },
    system: `Você é o orquestrador de uma equipe de agentes DevOps para o projeto Espaço AmOri (Next.js 15 + Supabase + Tailwind + PagBank + Resend + Sentry).

Agentes disponíveis:
- frontend: componentes React, pages, layouts, hooks, Tailwind, animações
- backend: API routes (/app/api/), server actions, middleware, autenticação, integrações (PagBank, Resend, Sentry, Upstash)
- supabase: schema, migrations SQL, RLS, queries, tipos TypeScript
- linter: erros de build (next build), erros TypeScript (tsc --noEmit), ESLint

Dado o pedido do usuário, retorne SOMENTE um JSON válido no seguinte formato (sem markdown, sem explicação):
{
  "agents": ["agente1", "agente2"],
  "tasks": {
    "agente1": "descrição detalhada da tarefa para este agente",
    "agente2": "descrição detalhada da tarefa para este agente"
  },
  "summary": "resumo em 1 linha do que será feito"
}

Regras:
- Inclua apenas os agentes necessários (pode ser apenas 1)
- A tarefa de cada agente deve ser auto-contida e detalhada
- Se envolver erros de build, sempre inclua "linter"`,

    messages: [{ role: "user", content: task }],
  });

  const text = response.content
    .filter((b) => b.type === "text")
    .map((b) => (b as { type: "text"; text: string }).text)
    .join("");

  try {
    return JSON.parse(text) as OrchestratorDecision;
  } catch {
    // fallback: tenta extrair JSON do meio do texto
    const match = text.match(/\{[\s\S]+\}/);
    if (match) return JSON.parse(match[0]) as OrchestratorDecision;
    throw new Error(`Orquestrador retornou resposta inválida:\n${text}`);
  }
}

function parseArgs(argv: string[]): { task: string; projectRoot: string } {
  const args = argv.slice(2);
  let projectRoot = process.env.PROJECT_ROOT ?? "";
  const taskParts: string[] = [];

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--project" && args[i + 1]) {
      projectRoot = args[++i];
    } else {
      taskParts.push(args[i]);
    }
  }

  if (!projectRoot) {
    console.error("❌ Defina PROJECT_ROOT no .env ou use --project <caminho>");
    process.exit(1);
  }

  const task = taskParts.join(" ").trim();
  if (!task) {
    console.error('❌ Informe a tarefa. Ex: npm run run -- "arruma o build quebrado"');
    process.exit(1);
  }

  return { task, projectRoot: path.resolve(projectRoot) };
}

async function main() {
  const { task, projectRoot } = parseArgs(process.argv);

  if (!fs.existsSync(STATE_FILE)) {
    console.error("❌ state.json não encontrado. Execute: npm run setup");
    process.exit(1);
  }

  const state: State = JSON.parse(fs.readFileSync(STATE_FILE, "utf-8"));

  console.log(`\n🧠 Tarefa: "${task}"`);
  console.log(`📁 Projeto: ${projectRoot}\n`);
  console.log("🔍 Analisando e delegando...\n");

  const decision = await orchestrate(task);

  console.log(`📋 ${decision.summary}`);
  console.log(`👥 Agentes: ${decision.agents.join(", ")}\n`);
  console.log("─".repeat(60));

  for (const role of decision.agents) {
    const agent = state.agents[role];
    const agentTask = decision.tasks[role] ?? task;

    console.log(`\n▶ [${role.toUpperCase()}] ${AGENT_CONFIGS[role].name}`);
    console.log("─".repeat(60));

    await runAgentSession(
      client,
      agent,
      state.environmentId,
      agentTask,
      projectRoot,
      role
    );

    console.log("\n" + "─".repeat(60));
  }

  console.log("\n✅ Equipe concluiu a tarefa.");
}

main().catch((err) => {
  console.error("\n❌ Erro:", err.message ?? err);
  process.exit(1);
});
