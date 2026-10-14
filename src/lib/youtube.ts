import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";

function resolveBinary(envPath: string | undefined, localPath: string, fallback: string) {
  if (envPath) return envPath;
  return existsSync(localPath) ? localPath : fallback;
}

export const YTDLP = resolveBinary(
  process.env.YTDLP_PATH,
  path.join(process.cwd(), "bin", "yt-dlp"),
  "yt-dlp",
);
export const FFMPEG = resolveBinary(
  process.env.FFMPEG_PATH,
  path.join(process.cwd(), "node_modules", "ffmpeg-static", "ffmpeg"),
  "ffmpeg",
);

const YTDLP_COMMON_ARGS = [
  "--no-playlist",
  "--no-warnings",
  "--quiet",
  "--js-runtimes",
  `node:${process.execPath}`,
];

export type Format = "mp3" | "mp4";

export const LIMITS: Record<Format, { maxMinutes: number; label: string }> = {
  mp3: { maxMinutes: 150, label: "MP3 · 192 kbps" },
  mp4: { maxMinutes: 30, label: "MP4 · up to 720p" },
};

const ID_RE = /^[A-Za-z0-9_-]{11}$/;

export function extractVideoId(input: string): string | null {
  const value = input.trim();
  if (ID_RE.test(value)) return value;

  let url: URL;
  try {
    url = new URL(value.startsWith("http") ? value : `https://${value}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
  let id: string | null = null;

  if (host === "youtu.be") {
    id = url.pathname.slice(1).split("/")[0];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (url.pathname === "/watch") {
      id = url.searchParams.get("v");
    } else {
      const match = url.pathname.match(/^\/(shorts|embed|live|v)\/([^/?#]+)/);
      id = match?.[2] ?? null;
    }
  }

  return id && ID_RE.test(id) ? id : null;
}

export function watchUrl(id: string) {
  return `https://www.youtube.com/watch?v=${id}`;
}

export type VideoInfo = {
  id: string;
  title: string;
  author: string;
  duration: number;
  thumbnail: string;
};

export function getVideoInfo(id: string): Promise<VideoInfo> {
  return new Promise((resolve, reject) => {
    const proc = spawn(/*turbopackIgnore: true*/ YTDLP, [
      ...YTDLP_COMMON_ARGS,
      "--dump-single-json",
      "--skip-download",
      watchUrl(id),
    ]);

    let stdout = "";
    let stderr = "";
    proc.stdout.on("data", (chunk) => (stdout += chunk));
    proc.stderr.on("data", (chunk) => (stderr += chunk));
    proc.on("error", (err) =>
      reject(new Error(`Could not start yt-dlp (${err.message}). Is it installed?`)),
    );
    proc.on("close", (code) => {
      if (code !== 0) {
        const message = stderr.match(/ERROR: (.*)/)?.[1] ?? "Video unavailable";
        return reject(new Error(message));
      }
      try {
        const data = JSON.parse(stdout);
        resolve({
          id,
          title: data.title ?? "Untitled",
          author: data.uploader ?? data.channel ?? "",
          duration: Number(data.duration) || 0,
          thumbnail: data.thumbnail ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        });
      } catch {
        reject(new Error("Failed to parse video information"));
      }
    });
  });
}

export function safeFilename(title: string, ext: Format) {
  const base = title
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 150);
  return `${base || "download"}.${ext}`;
}

const MP4_FORMAT =
  "bestvideo[height<=720][vcodec^=avc1]+bestaudio[ext=m4a]/bestvideo[height<=720]+bestaudio/best[height<=720]";

function getStreamUrls(id: string): Promise<string[]> {
  return new Promise((resolve, reject) => {
    const proc = spawn(/*turbopackIgnore: true*/ YTDLP, [
      ...YTDLP_COMMON_ARGS,
      "-f", MP4_FORMAT,
      "--get-url",
      watchUrl(id),
    ]);
    let stdout = "";
    let stderr = "";
    proc.stdout.on("data", (chunk) => (stdout += chunk));
    proc.stderr.on("data", (chunk) => (stderr += chunk));
    proc.on("error", reject);
    proc.on("close", (code) => {
      const urls = stdout.split("\n").map((l) => l.trim()).filter(Boolean);
      if (code !== 0 || urls.length === 0) {
        return reject(new Error(stderr.match(/ERROR: (.*)/)?.[1] ?? "No MP4 stream available"));
      }
      resolve(urls);
    });
  });
}

/**
 * Spawns the conversion pipeline and returns a web ReadableStream of the
 * resulting file. Killing the processes on cancel prevents orphaned jobs
 * when the client disconnects.
 */
export function createDownloadStream(id: string, format: Format): ReadableStream<Uint8Array> {
  const url = watchUrl(id);
  const procs: ReturnType<typeof spawn>[] = [];
  const killAll = () => procs.forEach((p) => p.exitCode === null && p.kill("SIGKILL"));
  let cancelled = false;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      let output: NodeJS.ReadableStream;

      if (format === "mp3") {
        const ytdlp = spawn(/*turbopackIgnore: true*/ YTDLP, [
          ...YTDLP_COMMON_ARGS,
          "-f", "bestaudio/best",
          "-o", "-",
          url,
        ]);
        const ffmpeg = spawn(/*turbopackIgnore: true*/ FFMPEG, [
          "-hide_banner", "-loglevel", "error",
          "-i", "pipe:0",
          "-vn", "-c:a", "libmp3lame", "-b:a", "192k",
          "-f", "mp3", "pipe:1",
        ]);
        ytdlp.stdout.pipe(ffmpeg.stdin);
        ffmpeg.stdin.on("error", () => {});
        procs.push(ytdlp, ffmpeg);
        output = ffmpeg.stdout;
      } else {
        let urls: string[];
        try {
          urls = await getStreamUrls(id);
        } catch (err) {
          controller.error(err);
          return;
        }
        if (cancelled) return;

        // Fragmented MP4 lets ffmpeg write to a non-seekable pipe.
        const ffmpeg = spawn(/*turbopackIgnore: true*/ FFMPEG, [
          "-hide_banner", "-loglevel", "error",
          ...urls.flatMap((u) => ["-i", u]),
          ...urls.flatMap((_, i) => ["-map", `${i}`]),
          "-c:v", "copy", "-c:a", "aac", "-b:a", "128k",
          "-movflags", "frag_keyframe+empty_moov+default_base_moof",
          "-f", "mp4", "pipe:1",
        ]);
        procs.push(ffmpeg);
        output = ffmpeg.stdout;
      }

      for (const p of procs) {
        p.on("error", (err) => {
          killAll();
          controller.error(err);
        });
      }

      output.on("data", (chunk: Buffer) => controller.enqueue(new Uint8Array(chunk)));
      output.on("end", () => {
        try {
          controller.close();
        } catch {}
      });
    },
    cancel() {
      cancelled = true;
      killAll();
    },
  });
}
