import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { FileMemoryStore } from "./services/memory";
import { SimpleAgent } from "./services/agent";
import { bedrockConfig } from "./services/bedrock";

function argValue(flag: string, fallback: string) {
  const i = process.argv.indexOf(flag);
  return i > -1 ? process.argv[i + 1] ?? fallback : fallback;
}

async function main() {
  const sessionId = argValue("--session", "default");

  console.log(
    `\n[Agente • sessão=${sessionId} • região=${bedrockConfig.REGION} • modelo=${process.env.BEDROCK_MODEL_ID ?? "anthropic.claude-3-haiku-20240307-v1:0"}]`
  );
  console.log("Dica: digite 'exit' para sair.\n");

  const store = new FileMemoryStore();
  const agent = new SimpleAgent(store, sessionId, {
    shortTermWindow: Number(process.env.WINDOW_SIZE ?? 12),
    systemPrompt: process.env.SYSTEM_PROMPT, // opcional
  });

  const rl = readline.createInterface({ input, output });

  while (true) {
    const user = (await rl.question("Você: ")).trim();
    if (!user || user.toLowerCase() === "exit") break;

    try {
      const reply = await agent.chat(user);
      console.log("\nAgente:", reply, "\n");
    } catch (err: any) {
      console.error("Erro:", err?.message || err);
      if (err?.name === "AccessDeniedException") {
        console.log("\nVerifique:");
        console.log("- Modelo habilitado na região atual (Console do Bedrock).");
        console.log("- Política IAM com 'bedrock:InvokeModel'.");
        console.log("- Variáveis AWS_REGION/BEDROCK_MODEL_ID.");
      }
    }
  }

  rl.close();
}

main().catch((e) => {
  console.error("Falha inesperada:", e);
  process.exit(1);
});