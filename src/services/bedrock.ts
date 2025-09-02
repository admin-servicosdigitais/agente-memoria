import {
  BedrockRuntimeClient,
  InvokeModelCommand,
} from "@aws-sdk/client-bedrock-runtime";

export type ChatMessage = { role: "user" | "assistant"; text: string };

const REGION = process.env.AWS_REGION ?? "us-east-1";
const MODEL_ID =
  process.env.BEDROCK_MODEL_ID ??
  "anthropic.claude-3-haiku-20240307-v1:0";
const MAX_TOKENS = Number(process.env.MAX_TOKENS ?? 512);
const TEMPERATURE = Number(process.env.TEMPERATURE ?? 0.3);

const runtime = new BedrockRuntimeClient({ region: REGION });

export async function chatBedrock(
  messages: ChatMessage[],
  system?: string
): Promise<string> {
  const body = {
    anthropic_version: "bedrock-2023-05-31",
    max_tokens: MAX_TOKENS,
    temperature: TEMPERATURE,
    system,
    messages: messages.map((m) => ({
      role: m.role,
      content: [{ type: "text", text: m.text }],
    })),
  };

  const res = await runtime.send(
    new InvokeModelCommand({
      modelId: MODEL_ID,
      contentType: "application/json",
      accept: "application/json",
      body: JSON.stringify(body),
    })
  );

  const json = JSON.parse(new TextDecoder().decode(res.body));
  const text =
    Array.isArray(json.content) && json.content[0]?.text
      ? json.content[0].text
      : JSON.stringify(json);
  return text as string;
}

export const bedrockConfig = { REGION, MODEL_ID, MAX_TOKENS, TEMPERATURE };
