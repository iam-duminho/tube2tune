import type { NextRequest } from "next/server";
import { extractVideoId, getVideoInfo, LIMITS, type Format } from "@/lib/youtube";

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url") ?? "";
  const format = (request.nextUrl.searchParams.get("format") ?? "mp3") as Format;

  if (!(format in LIMITS)) {
    return Response.json({ error: "Unsupported format" }, { status: 400 });
  }

  const id = extractVideoId(url);
  if (!id) {
    return Response.json({ error: "Please enter a valid YouTube link" }, { status: 400 });
  }

  try {
    const info = await getVideoInfo(id);
    const { maxMinutes } = LIMITS[format];
    if (info.duration > maxMinutes * 60) {
      return Response.json(
        { error: `Videos longer than ${maxMinutes} minutes can't be converted to ${format.toUpperCase()}` },
        { status: 422 },
      );
    }
    return Response.json(info);
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Something went wrong" },
      { status: 502 },
    );
  }
}
