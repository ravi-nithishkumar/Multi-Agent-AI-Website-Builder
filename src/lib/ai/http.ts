import { NextResponse } from "next/server";
import {
  getErrorCode,
  getHttpStatusForError,
  getSafeErrorMessage,
  isRetryableError,
} from "./provider";

const MAX_BODY_BYTES = 250_000;

export async function readBoundedJson(
  request: Request
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; response: NextResponse }> {
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Request payload is too large (max 250 KB)." },
        { status: 413 }
      ),
    };
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Could not read request body." }, { status: 400 }),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Request payload is too large (max 250 KB)." },
        { status: 413 }
      ),
    };
  }

  try {
    const parsed = JSON.parse(rawText) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        response: NextResponse.json({ error: "Expected a JSON object body." }, { status: 400 }),
      };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Request body is not valid JSON." }, { status: 400 }),
    };
  }
}

export function apiErrorResponse(err: unknown, fallback: string): NextResponse {
  const status = getHttpStatusForError(err);
  const message = getSafeErrorMessage(err, fallback);
  const code = getErrorCode(err);
  const retryable = isRetryableError(err);
  return NextResponse.json(
    {
      error: message,
      ...(code ? { code } : {}),
      ...(code ? { retryable } : {}),
    },
    { status }
  );
}

export function missingLiveKeyResponse(): NextResponse {
  return NextResponse.json(
    {
      error:
        "Live AI requires OPENAI_API_KEY. Open .env.local, paste your real OpenAI API key after OPENAI_API_KEY=, save the file, and restart the server (pnpm dev or pnpm start).",
      code: "missing_api_key",
    },
    { status: 503 }
  );
}

export function resolveRequestedMode(body: Record<string, unknown>): "live" | "demo" | null {
  return body.requestedMode === "live"
    ? "live"
    : body.requestedMode === "demo"
      ? "demo"
      : null;
}
