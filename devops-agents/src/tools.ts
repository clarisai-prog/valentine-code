import { execSync } from "child_process";
import fs from "fs";
import path from "path";

export const CUSTOM_TOOLS = [
  {
    type: "custom" as const,
    name: "run_command",
    description: "Executa um comando shell no diretório do projeto. Use para next build, tsc, eslint, supabase CLI, etc.",
    input_schema: {
      type: "object" as const,
      properties: {
        command: { type: "string", description: "Comando shell a executar" },
        cwd: { type: "string", description: "Subdiretório relativo à raiz do projeto (opcional)" },
      },
      required: ["command"],
    },
  },
  {
    type: "custom" as const,
    name: "read_file",
    description: "Lê o conteúdo de um arquivo do projeto.",
    input_schema: {
      type: "object" as const,
      properties: {
        path: { type: "string", description: "Caminho do arquivo relativo à raiz do projeto" },
      },
      required: ["path"],
    },
  },
  {
    type: "custom" as const,
    name: "write_file",
    description: "Escreve ou sobrescreve um arquivo no projeto.",
    input_schema: {
      type: "object" as const,
      properties: {
        path: { type: "string", description: "Caminho do arquivo relativo à raiz do projeto" },
        content: { type: "string", description: "Conteúdo completo do arquivo" },
      },
      required: ["path", "content"],
    },
  },
  {
    type: "custom" as const,
    name: "list_directory",
    description: "Lista arquivos e pastas em um diretório do projeto.",
    input_schema: {
      type: "object" as const,
      properties: {
        path: { type: "string", description: "Caminho do diretório relativo à raiz do projeto (vazio = raiz)" },
      },
      required: [],
    },
  },
];

export function handleTool(
  name: string,
  input: Record<string, string>,
  projectRoot: string
): string {
  try {
    switch (name) {
      case "run_command": {
        const cwd = input.cwd ? path.join(projectRoot, input.cwd) : projectRoot;
        try {
          const output = execSync(input.command, {
            cwd,
            encoding: "utf-8",
            timeout: 120_000,
            stdio: ["pipe", "pipe", "pipe"],
          });
          return output || "(sem saída)";
        } catch (err: unknown) {
          const e = err as { stdout?: string; stderr?: string; message?: string };
          return [
            e.stdout ? `stdout:\n${e.stdout}` : "",
            e.stderr ? `stderr:\n${e.stderr}` : "",
            e.message ?? "",
          ]
            .filter(Boolean)
            .join("\n");
        }
      }

      case "read_file": {
        const filePath = path.resolve(projectRoot, input.path);
        if (!filePath.startsWith(projectRoot)) {
          return "Erro: caminho fora do projeto não permitido.";
        }
        return fs.readFileSync(filePath, "utf-8");
      }

      case "write_file": {
        const filePath = path.resolve(projectRoot, input.path);
        if (!filePath.startsWith(projectRoot)) {
          return "Erro: caminho fora do projeto não permitido.";
        }
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        fs.writeFileSync(filePath, input.content, "utf-8");
        return `Arquivo gravado: ${input.path}`;
      }

      case "list_directory": {
        const dirPath = path.resolve(projectRoot, input.path || "");
        if (!dirPath.startsWith(projectRoot)) {
          return "Erro: caminho fora do projeto não permitido.";
        }
        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        return entries
          .map((e) => `${e.isDirectory() ? "[dir]" : "[arq]"} ${e.name}`)
          .join("\n");
      }

      default:
        return `Ferramenta desconhecida: ${name}`;
    }
  } catch (err: unknown) {
    return `Erro: ${err instanceof Error ? err.message : String(err)}`;
  }
}
