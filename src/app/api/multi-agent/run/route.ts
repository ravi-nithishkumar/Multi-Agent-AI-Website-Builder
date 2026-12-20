import { NextResponse } from "next/server";
import { apiErrorResponse, readBoundedJson } from "@/lib/ai/http";
import { MultiAgentRunRequestSchema } from "@/lib/multi-agent/types";
import { runMultiAgentDemoPipeline } from "@/lib/multi-agent/pipeline";

export const dynamic = "force-dynamic";

/**
 * Phase 1 Multi-Agent Pipeline Endpoint.
 * Always runs in Free Demo Mode (zero paid API calls, zero API credits required).
 */
export async function POST(request: Request) {
  try {
    const bodyResult = await readBoundedJson(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsed = MultiAgentRunRequestSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please check your website prompt and options.",
        },
        { status: 400 }
      );
    }

    const result = runMultiAgentDemoPipeline({
      brief: parsed.data.brief,
      repoName: parsed.data.repoName,
      includeBackend: parsed.data.includeBackend,
    });

    return NextResponse.json(result);
  } catch (err) {
    return apiErrorResponse(err, "Multi-agent Demo Mode pipeline failed.");
  }
}
