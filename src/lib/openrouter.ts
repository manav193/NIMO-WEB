export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string | Array<{
    type: "text" | "image_url";
    text?: string;
    image_url?: {
      url: string;
    };
  }>;
}

export interface OpenRouterOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  apiKey?: string;
  responseFormat?: { type: "json_object" | "text" };
}

const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
export const DEFAULT_MODEL = process.env.NEXT_PUBLIC_OPENROUTER_MODEL || "google/gemini-2.0-flash-exp:free";

export async function queryOpenRouter(
  messages: ChatMessage[],
  options: OpenRouterOptions = {}
): Promise<string> {
  const apiKey =
    options.apiKey ||
    process.env.OPENROUTER_API_KEY ||
    (typeof window !== "undefined" ? localStorage.getItem("nimo_openrouter_key") || "" : "");

  const model = options.model || DEFAULT_MODEL;
  const temperature = options.temperature !== undefined ? options.temperature : 0.1;

  if (!apiKey) {
    throw new Error("NO_API_KEY");
  }

  const payload: Record<string, any> = {
    model,
    messages,
    temperature,
    max_tokens: options.maxTokens || 4096,
  };

  if (options.responseFormat) {
    payload.response_format = options.responseFormat;
  }

  const response = await fetch(OPENROUTER_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "HTTP-Referer": "https://nimo-study.ai",
      "X-Title": "NIMO AI Study Platform",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `OpenRouter HTTP error: ${response.status}`;
    throw new Error(message);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}
