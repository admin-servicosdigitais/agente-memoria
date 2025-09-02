import * as fs from "node:fs";
import * as path from "node:path";

export type Role = "user" | "assistant";

export interface StoredMessage {
  sessionId: string;
  role: Role;
  text: string;
  ts: number;
}

interface FileShape {
  messages: StoredMessage[];
}

export class FileMemoryStore {
  private filePath: string;
  private data: FileShape = { messages: [] };

  constructor(filePath = path.resolve("./memory.json")) {
    this.filePath = filePath;
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(this.filePath)) {
        this.data = JSON.parse(fs.readFileSync(this.filePath, "utf-8"));
      }
    } catch {
      this.data = { messages: [] };
    }
  }

  private save() {
    fs.writeFileSync(
      this.filePath,
      JSON.stringify(this.data, null, 2),
      "utf-8"
    );
  }

  appendMessage(sessionId: string, role: Role, text: string) {
    this.data.messages.push({
      sessionId,
      role,
      text,
      ts: Date.now(),
    });
    this.save();
  }

  getRecentMessages(sessionId: string, limit = 10): StoredMessage[] {
    const msgs = this.data.messages.filter((m) => m.sessionId === sessionId);
    return msgs.slice(-limit);
  }
}
