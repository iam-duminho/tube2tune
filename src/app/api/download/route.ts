import type { NextRequest } from "next/server";
import {
  createDownloadStream,
  extractVideoId,
  getVideoInfo,
  LIMITS,
  safeFilename,
  type Format,
} from "@/lib/youtube";

export const maxDuration = 300;

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const format = (params.get("format") ?? "mp3") as Format;
  const id = extractVideoId(params.get("url") ?? "");

  if (!(format in LIMITS) || !id) {
    return new Response("Invalid request", { status: 400 });
  }

  let title = params.get("title") ?? "";
  if (!title) {
    try {
      const info = await getVideoInfo(id);
      if (info.duration > LIMITS[format].maxMinutes * 60) {
        return new Response("Video is too long", { status: 422 });
      }
      title = info.title;
    } catch (err) {
      return new Response(err instanceof Error ? err.message : "Video unavailable", { status: 502 });
    }
  }

  const filename = safeFilename(title, format);
  const asciiName = filename.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");

  return new Response(createDownloadStream(id, format), {
    headers: {
      "Content-Type": format === "mp3" ? "audio/mpeg" : "video/mp4",
      "Content-Disposition": `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      "Cache-Control": "no-store",
    },
  });
}
