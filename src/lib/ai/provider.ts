import { z } from "zod";
import type { AIStatusResponse } from "../schema";

export type SupportedProvider = "openai" | "gemini" | "anthropic";

export interface ProviderConfig {
  provider: SupportedProvider;
  apiKey: string;
  model: string;
  baseUrl?: string;
}

export class AIProviderError extends Error {
  status: number;
  code:
    | "auth"
    | "rate_limit"
    | "insufficient_quota"
    | "timeout"
    | "model_not_found"
    | "provider_unavailable"
    | "truncated"
    | "invalid_json"
    | "schema_validation"
    | "network"
    | "bad_config"
    | "provider_error";
  retryable: boolean;

  constructor(
    message: string,
    opts: {
      status: number;
      code: AIProviderError["code"];
      retryable?: boolean;
    }
  ) {
    super(message);
    this.name = "AIProviderError";
    this.status = opts.status;
    this.code = opts.code;
    this.retryable = opts.retryable ?? false;
  }
}

const PROVIDER_LABELS: Record<SupportedProvider, string> = {
  openai: "OpenAI",
  gemini: "Google Gemini",
  anthropic: "Anthropic Claude",
};

const DEFAULT_MODELS: Record<SupportedProvider, string> = {
  openai: "gpt-4o-mini",
  gemini: "gemini-2.0-flash",
  anthropic: "claude-3-5-haiku-latest",
};

const REQUEST_TIMEOUT_MS = 55_000;

/**
 * Removes any configured API key or bearer token pattern from error text
 * before it can ever be logged or returned to a client.
 */
export function sanitizeErrorMessage(raw: string, apiKey?: string): string {
  let clean = (raw || "").trim();
  if (apiKey && apiKey.length >= 6) {
    clean = clean.split(apiKey).join("[REDACTED]");
  }
  clean = clean
    .replace(/sk-[a-zA-Z0-9_-]{8,}/g, "[REDACTED_KEY]")
    .replace(/AIza[a-zA-Z0-9_-]{12,}/g, "[REDACTED_KEY]")
    .replace(/Bearer\s+[a-zA-Z0-9._-]+/gi, "Bearer [REDACTED]")
    .replace(/\s+/g, " ");
  return clean.slice(0, 220);
}

function parseProviderErrorMessage(rawBody: string, apiKey: string): string {
  try {
    const json = JSON.parse(rawBody) as {
      error?: { message?: string } | string;
      message?: string;
    };
    const msg =
      typeof json?.error === "string"
        ? json.error
        : json?.error?.message || json?.message || "";
    if (msg) return sanitizeErrorMessage(msg, apiKey);
  } catch {
    // Non-JSON error body
  }
  return sanitizeErrorMessage(rawBody, apiKey);
}

function validateOpenAIBaseUrl(raw: string): string {
  const cleaned = raw.trim().replace(/\/+$/, "");
  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    throw new AIProviderError(
      "OPENAI_BASE_URL is not a valid URL. Check .env.local and restart the server.",
      { status: 500, code: "bad_config", retryable: false }
    );
  }
  const isLocal =
    parsed.hostname === "localhost" ||
    parsed.hostname === "127.0.0.1" ||
    parsed.hostname === "::1";
  if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && isLocal)) {
    throw new AIProviderError(
      "OPENAI_BASE_URL must use https:// (or http:// for localhost testing).",
      { status: 500, code: "bad_config", retryable: false }
    );
  }
  return cleaned;
}

/**
 * Reads server-side environment variables to determine whether Live AI is configured.
 * Supports OpenAI first via OPENAI_API_KEY, plus optional secondary providers already
 * supported by this project (Gemini / Anthropic). Never exposes or logs secret values.
 */
export function getActiveProvider(): ProviderConfig | null {
  const preferred = (process.env.AI_PROVIDER || "")
    .trim()
    .toLowerCase() as SupportedProvider | "";

  const candidates: Record<SupportedProvider, () => ProviderConfig | null> = {
    openai: () => {
      const apiKey = (process.env.OPENAI_API_KEY || "").trim();
      if (!apiKey) return null;
      const baseUrlRaw = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
      return {
        provider: "openai",
        apiKey,
        model: (process.env.OPENAI_MODEL || DEFAULT_MODELS.openai).trim() || DEFAULT_MODELS.openai,
        baseUrl: validateOpenAIBaseUrl(baseUrlRaw),
      };
    },
    gemini: () => {
      const apiKey = (process.env.GEMINI_API_KEY || "").trim();
      if (!apiKey) return null;
      return {
        provider: "gemini",
        apiKey,
        model: (process.env.GEMINI_MODEL || DEFAULT_MODELS.gemini).trim() || DEFAULT_MODELS.gemini,
      };
    },
    anthropic: () => {
      const apiKey = (process.env.ANTHROPIC_API_KEY || "").trim();
      if (!apiKey) return null;
      return {
        provider: "anthropic",
        apiKey,
        model:
          (process.env.ANTHROPIC_MODEL || DEFAULT_MODELS.anthropic).trim() ||
          DEFAULT_MODELS.anthropic,
      };
    },
  };

  if (preferred && preferred in candidates) {
    return candidates[preferred]();
  }

  // OpenAI first, then optional secondary providers already supported
  return candidates.openai() || candidates.gemini() || candidates.anthropic() || null;
}

export function getAIStatus(): AIStatusResponse {
  try {
    const config = getActiveProvider();
    if (!config) {
      return {
        mode: "demo",
        provider: null,
        model: null,
        label: "Demo Mode",
        message:
          "OPENAI_API_KEY is not configured. Add OPENAI_API_KEY=your-key to .env.local (copied from .env.example) and restart the development server to enable live AI generation. Until then, SiteForge AI runs in explicitly labeled Demo Mode.",
      };
    }
    return {
      mode: "live",
      provider: PROVIDER_LABELS[config.provider],
      model: config.model,
      label: `Live AI · ${PROVIDER_LABELS[config.provider]}`,
      message: `Connected to ${PROVIDER_LABELS[config.provider]} (${config.model}) using server-side environment variables.`,
    };
  } catch (err) {
    return {
      mode: "demo",
      provider: null,
      model: null,
      label: "Demo Mode (Config Issue)",
      message:
        err instanceof Error
          ? err.message
          : "AI provider configuration is invalid. Check .env.local and restart the server.",
    };
  }
}

export function getHttpStatusForError(err: unknown): number {
  if (err instanceof AIProviderError) return err.status;
  return 500;
}

export function getErrorCode(err: unknown): AIProviderError["code"] | undefined {
  if (err instanceof AIProviderError) return err.code;
  return undefined;
}

export function isRetryableError(err: unknown): boolean {
  if (err instanceof AIProviderError) return err.retryable;
  return false;
}

export function getSafeErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof AIProviderError) return err.message;
  if (err instanceof Error) return sanitizeErrorMessage(err.message) || fallback;
  return fallback;
}

function buildHttpError(
  providerLabel: string,
  status: number,
  rawBody: string,
  apiKey: string,
  envKeyName: string,
  envModelName: string
): AIProviderError {
  const detail = parseProviderErrorMessage(rawBody, apiKey);
  const suffix = detail ? ` (${detail})` : "";

  if (status === 401 || status === 403) {
    return new AIProviderError(
      `${providerLabel} authentication failed (HTTP ${status}). Verify ${envKeyName} in .env.local and restart the server.`,
      { status: 401, code: "auth", retryable: false }
    );
  }
  if (status === 429) {
    const isQuotaOrBilling =
      /insufficient_quota|exceeded your current quota|billing|credits/i.test(rawBody);
    if (isQuotaOrBilling) {
      return new AIProviderError(
        `${providerLabel} API credits exhausted (HTTP 429 · insufficient_quota). Your ${providerLabel} account has no available API quota or billing credits (note: ChatGPT subscriptions are separate from API credits). Add billing credits in your ${providerLabel} Platform billing settings, then click Retry — or explicitly choose Demo Mode.`,
        { status: 429, code: "insufficient_quota", retryable: true }
      );
    }
    return new AIProviderError(
      `${providerLabel} rate limit reached (HTTP 429). Wait a few seconds and click Retry.${suffix}`,
      { status: 429, code: "rate_limit", retryable: true }
    );
  }
  if (status === 404) {
    return new AIProviderError(
      `${providerLabel} model or endpoint not found (HTTP 404). Check ${envModelName} in .env.local.${suffix}`,
      { status: 502, code: "model_not_found", retryable: false }
    );
  }
  if (status >= 500) {
    return new AIProviderError(
      `${providerLabel} is temporarily unavailable (HTTP ${status}). Please click Retry.`,
      { status: 503, code: "provider_unavailable", retryable: true }
    );
  }
  return new AIProviderError(
    `${providerLabel} request failed (HTTP ${status}).${suffix}`,
    { status: 502, code: "provider_error", retryable: true }
  );
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new AIProviderError("AI provider returned an empty response. Please retry.", {
      status: 502,
      code: "invalid_json",
      retryable: true,
    });
  }

  const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf("{");
  const lastBrace = candidate.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new AIProviderError(
      "AI provider response did not contain a valid JSON object. Please retry this step.",
      { status: 502, code: "invalid_json", retryable: true }
    );
  }
  return candidate.slice(firstBrace, lastBrace + 1);
}

async function callProviderRaw(
  config: ProviderConfig,
  systemPrompt: string,
  userPrompt: string,
  temperature = 0.45
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    if (config.provider === "openai") {
      const response = await fetch(`${config.baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          temperature,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw buildHttpError(
          "OpenAI",
          response.status,
          text,
          config.apiKey,
          "OPENAI_API_KEY",
          "OPENAI_MODEL"
        );
      }

      const data = (await response.json().catch(() => null)) as {
        choices?: { finish_reason?: string; message?: { content?: string; refusal?: string } }[];
      } | null;

      const choice = data?.choices?.[0];
      if (!choice) {
        throw new AIProviderError("OpenAI returned no completion choices. Please retry.", {
          status: 502,
          code: "provider_error",
          retryable: true,
        });
      }
      if (choice.message?.refusal) {
        throw new AIProviderError(
          "OpenAI declined to fulfill this prompt. Adjust your description and try again.",
          { status: 422, code: "provider_error", retryable: false }
        );
      }
      if (choice.finish_reason === "length") {
        throw new AIProviderError(
          "OpenAI response was truncated before finishing JSON output. Try fewer pages or a higher-capacity model (OPENAI_MODEL).",
          { status: 502, code: "truncated", retryable: true }
        );
      }
      const content = choice.message?.content;
      if (!content) {
        throw new AIProviderError("OpenAI returned empty message content. Please retry.", {
          status: 502,
          code: "invalid_json",
          retryable: true,
        });
      }
      return content;
    }

    if (config.provider === "gemini") {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        config.model
      )}:generateContent?key=${encodeURIComponent(config.apiKey)}`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature,
            responseMimeType: "application/json",
          },
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        throw buildHttpError(
          "Gemini",
          response.status,
          text,
          config.apiKey,
          "GEMINI_API_KEY",
          "GEMINI_MODEL"
        );
      }

      const data = (await response.json().catch(() => null)) as {
        candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
      } | null;
      const candidate = data?.candidates?.[0];
      if (candidate?.finishReason === "MAX_TOKENS") {
        throw new AIProviderError(
          "Gemini response was truncated before finishing JSON output. Please retry with fewer pages.",
          { status: 502, code: "truncated", retryable: true }
        );
      }
      const content = candidate?.content?.parts?.[0]?.text;
      if (!content) {
        throw new AIProviderError("Gemini returned no content. Please retry.", {
          status: 502,
          code: "invalid_json",
          retryable: true,
        });
      }
      return content;
    }

    // Anthropic
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": config.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: 4096,
        temperature,
        system: `${systemPrompt}\n\nRespond with a single raw JSON object only. Do not include commentary or markdown fences.`,
        messages: [{ role: "user", content: userPrompt }],
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw buildHttpError(
        "Anthropic",
        response.status,
        text,
        config.apiKey,
        "ANTHROPIC_API_KEY",
        "ANTHROPIC_MODEL"
      );
    }

    const data = (await response.json().catch(() => null)) as {
      stop_reason?: string;
      content?: { type?: string; text?: string }[];
    } | null;
    if (data?.stop_reason === "max_tokens") {
      throw new AIProviderError(
        "Anthropic response was truncated before finishing JSON output. Please retry with fewer pages.",
        { status: 502, code: "truncated", retryable: true }
      );
    }
    const content = data?.content?.find((part) => part.type === "text")?.text;
    if (!content) {
      throw new AIProviderError("Anthropic returned no text content. Please retry.", {
        status: 502,
        code: "invalid_json",
        retryable: true,
      });
    }
    return content;
  } catch (err) {
    if (err instanceof AIProviderError) throw err;
    if (err instanceof Error && err.name === "AbortError") {
      throw new AIProviderError(
        `${PROVIDER_LABELS[config.provider]} request timed out after ${REQUEST_TIMEOUT_MS / 1000} seconds. Please retry this agent step.`,
        { status: 504, code: "timeout", retryable: true }
      );
    }
    throw new AIProviderError(
      `Could not reach ${PROVIDER_LABELS[config.provider]} API. Check your network connection and server configuration, then retry.`,
      { status: 502, code: "network", retryable: true }
    );
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Calls the configured provider and validates the JSON response with Zod.
 * Performs one automatic low-temperature repair attempt if the model emits
 * malformed JSON or minor schema mismatches.
 */
export async function generateStructuredJSON<T>(
  config: ProviderConfig,
  systemPrompt: string,
  userPrompt: string,
  schema: z.ZodType<T, z.ZodTypeDef, unknown>
): Promise<T> {
  let lastValidationIssue = "";

  for (let attempt = 0; attempt < 2; attempt++) {
    const promptForAttempt =
      attempt === 0
        ? userPrompt
        : `${userPrompt}\n\nIMPORTANT REPAIR INSTRUCTION: Your previous response failed validation with this error:\n${lastValidationIssue}\nReturn ONLY a corrected JSON object that strictly satisfies every required field and constraint.`;

    const raw = await callProviderRaw(
      config,
      systemPrompt,
      promptForAttempt,
      attempt === 0 ? 0.45 : 0.15
    );

    try {
      const jsonString = extractJsonObject(raw);
      const parsed = JSON.parse(jsonString) as unknown;
      const result = schema.safeParse(parsed);
      if (result.success) {
        return result.data;
      }
      lastValidationIssue = result.error.issues
        .slice(0, 6)
        .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
        .join("; ");

      if (attempt === 1) {
        throw new AIProviderError(
          `AI output failed schema validation after retry: ${lastValidationIssue}`,
          { status: 502, code: "schema_validation", retryable: true }
        );
      }
    } catch (err) {
      if (err instanceof AIProviderError && err.code === "schema_validation") throw err;
      lastValidationIssue =
        err instanceof Error ? sanitizeErrorMessage(err.message, config.apiKey) : "Invalid JSON";
      if (attempt === 1) {
        throw new AIProviderError(
          `AI returned malformed JSON after retry: ${lastValidationIssue}`,
          { status: 502, code: "invalid_json", retryable: true }
        );
      }
    }
  }

  throw new AIProviderError("AI provider failed to produce valid structured output.", {
    status: 502,
    code: "schema_validation",
    retryable: true,
  });
}
