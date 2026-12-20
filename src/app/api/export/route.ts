import { NextResponse } from "next/server";
import JSZip from "jszip";
import { SiteDocumentSchema } from "@/lib/schema";
import { apiErrorResponse, readBoundedJson } from "@/lib/ai/http";
import { buildGeneratedFiles } from "@/lib/codegen/files";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const bodyResult = await readBoundedJson(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsedSite = SiteDocumentSchema.safeParse(bodyResult.data.site);
    if (!parsedSite.success) {
      return NextResponse.json(
        { error: "Cannot export: website data failed schema validation." },
        { status: 400 }
      );
    }

    const site = parsedSite.data;
    const files = buildGeneratedFiles(site);
    const folderName = slugify(site.siteName) || "siteforge-site";

    const zip = new JSZip();
    const folder = zip.folder(folderName);
    if (!folder) {
      throw new Error("Could not initialize ZIP archive folder.");
    }

    for (const file of files) {
      folder.file(file.path, file.content);
    }

    const zipBuffer = await zip.generateAsync({
      type: "uint8array",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    });

    const filename = `${folderName}-site.zip`;

    return new NextResponse(Buffer.from(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return apiErrorResponse(err, "ZIP export failed unexpectedly.");
  }
}
