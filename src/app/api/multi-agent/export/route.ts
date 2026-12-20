import { NextResponse } from "next/server";
import JSZip from "jszip";
import { z } from "zod";
import { apiErrorResponse, readBoundedJson } from "@/lib/ai/http";
import { SiteDocumentSchema } from "@/lib/schema";
import { buildGeneratedFiles } from "@/lib/codegen/files";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

const ExtraFileSchema = z.object({
  path: z.string().min(1).max(160),
  content: z.string().max(200_000),
});

const MultiAgentExportSchema = z.object({
  site: SiteDocumentSchema,
  extraFiles: z.array(ExtraFileSchema).max(20).optional().default([]),
});

function isSafeArchivePath(filePath: string): boolean {
  const normalized = filePath.replace(/\\/g, "/");
  if (normalized.startsWith("/") || normalized.includes("..")) return false;
  if (/^\.env($|\.)/i.test(normalized) && normalized.toLowerCase() !== ".env.example") {
    return false;
  }
  return true;
}

export async function POST(request: Request) {
  try {
    const bodyResult = await readBoundedJson(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsed = MultiAgentExportSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Cannot export: invalid website or file bundle payload." },
        { status: 400 }
      );
    }

    const { site, extraFiles } = parsed.data;
    const frontendFiles = buildGeneratedFiles(site);
    const folderName = slugify(site.siteName) || "siteforge-project";

    const zip = new JSZip();
    const folder = zip.folder(folderName);
    if (!folder) {
      throw new Error("Could not initialize ZIP archive.");
    }

    const seen = new Set<string>();
    for (const file of frontendFiles) {
      folder.file(file.path, file.content);
      seen.add(file.path);
    }

    for (const extra of extraFiles) {
      if (!isSafeArchivePath(extra.path) || seen.has(extra.path)) continue;
      folder.file(extra.path, extra.content);
      seen.add(extra.path);
    }

    const zipBuffer = await zip.generateAsync({
      type: "uint8array",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    });

    return new NextResponse(Buffer.from(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${folderName}-multi-agent.zip"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return apiErrorResponse(err, "Full-stack ZIP export failed.");
  }
}
