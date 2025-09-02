import { FileMemoryStore } from "./memory";
import { chatBedrock, ChatMessage } from "./bedrock";

export interface AgentOptions {
  systemPrompt?: string;
  shortTermWindow?: number; // tamanho da janela de contexto
}

const DEFAULT_SYSTEM_PROMPT = [
  "Você é um assistente técnico, objetivo e cordial.",
  "Use o histórico recente para manter contexto.",
  "Se não tiver certeza de algo, explique as suposições.",
].join("\n");

export class SimpleAgent {
  constructor(
    private store: FileMemoryStore,
    private sessionId: string,
    private opts: AgentOptions = {}
  ) {}

  async chat(userText: string): Promise<string> {
    // 1) Persistir entrada do usuário
    this.store.appendMessage(this.sessionId, "user", userText);

    // 2) Montar contexto curto (últimas N mensagens)
    const windowSize = this.opts.shortTermWindow ?? 10;
    const recent = this.store
      .getRecentMessages(this.sessionId, windowSize)
      .map((m) => ({ role: m.role, text: m.text })) as ChatMessage[];

    // 3) Chamar o modelo
    const reply = await chatBedrock(
      recent,
      this.opts.systemPrompt ?? DEFAULT_SYSTEM_PROMPT
    );

    // 4) Persistir resposta
    this.store.appendMessage(this.sessionId, "assistant", reply);

    return reply;
  }
}
