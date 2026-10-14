"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";

type Format = "mp3" | "mp4";

type VideoInfo = {
  id: string;
  title: string;
  author: string;
  duration: number;
  thumbnail: string;
};

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "ready"; info: VideoInfo; format: Format; url: string }
  | { status: "error"; message: string };

function formatDuration(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const mm = h ? String(m).padStart(2, "0") : String(m);
  return `${h ? `${h}:` : ""}${mm}:${String(s).padStart(2, "0")}`;
}

export function Converter() {
  const [url, setUrl] = useState("");
  const [format, setFormat] = useState<Format>("mp3");
  const [state, setState] = useState<State>({ status: "idle" });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    setState({ status: "loading" });

    try {
      const params = new URLSearchParams({ url: url.trim(), format });
      const res = await fetch(`/api/info?${params}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setState({ status: "ready", info: data, format, url: url.trim() });
    } catch (err) {
      setState({
        status: "error",
        message: err instanceof Error ? err.message : "Something went wrong",
      });
    }
  }

  function reset() {
    setUrl("");
    setState({ status: "idle" });
  }

  async function pasteFromClipboard() {
    try {
      setUrl(await navigator.clipboard.readText());
    } catch {}
  }

  if (state.status === "ready") {
    const { info } = state;
    const href = `/api/download?${new URLSearchParams({
      url: state.url,
      format: state.format,
      title: info.title,
    })}`;

    return (
      <div className="mx-auto w-full max-w-2xl rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <div className="flex flex-col gap-4 sm:flex-row">
          <Image
            src={info.thumbnail}
            alt=""
            width={320}
            height={180}
            className="aspect-video w-full rounded-lg object-cover sm:w-56"
            unoptimized
          />
          <div className="min-w-0 flex-1 text-left">
            <h2 className="line-clamp-2 font-semibold">{info.title}</h2>
            <p className="mt-1 text-sm text-neutral-500">
              {info.author} · {formatDuration(info.duration)}
            </p>
            <span className="mt-2 inline-block rounded bg-neutral-100 px-2 py-0.5 text-xs font-semibold uppercase text-neutral-600">
              {state.format === "mp3" ? "MP3 · 192 kbps" : "MP4 · up to 720p"}
            </span>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <a
            href={href}
            className="flex-1 rounded-xl bg-brand px-6 py-3 text-center font-semibold text-white transition hover:bg-brand-dark"
          >
            Download {state.format.toUpperCase()}
          </a>
          <button
            onClick={reset}
            className="rounded-xl border border-neutral-200 px-6 py-3 font-semibold text-neutral-700 transition hover:bg-neutral-50"
          >
            Convert another
          </button>
        </div>
        <p className="mt-3 text-center text-xs text-neutral-400">
          Conversion runs while the file downloads, so long videos may take a moment to start.
        </p>
      </div>
    );
  }

  const loading = state.status === "loading";

  return (
    <form onSubmit={onSubmit} className="mx-auto w-full max-w-2xl">
      <div className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-sm ring-1 ring-black/5 sm:flex-row">
        <div className="relative flex-1">
          <input
            type="text"
            inputMode="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste a YouTube link here…"
            className="h-12 w-full rounded-xl bg-neutral-50 px-4 pr-20 outline-none ring-brand/40 focus:ring-2"
            disabled={loading}
            autoFocus
          />
          {!url && (
            <button
              type="button"
              onClick={pasteFromClipboard}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-3 py-1 text-sm font-medium text-neutral-500 hover:bg-neutral-200"
            >
              Paste
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <div className="flex rounded-xl bg-neutral-100 p-1" role="radiogroup" aria-label="Format">
            {(["mp3", "mp4"] as const).map((f) => (
              <button
                key={f}
                type="button"
                role="radio"
                aria-checked={format === f}
                onClick={() => setFormat(f)}
                disabled={loading}
                className={`rounded-lg px-4 text-sm font-semibold uppercase transition ${
                  format === f ? "bg-white text-brand shadow-sm" : "text-neutral-500"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={loading || !url.trim()}
            className="h-12 flex-1 rounded-xl bg-brand px-6 font-semibold text-white transition hover:bg-brand-dark disabled:opacity-60 sm:flex-none"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Converting
              </span>
            ) : (
              "Convert"
            )}
          </button>
        </div>
      </div>

      {state.status === "error" && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
          {state.message}
        </p>
      )}
    </form>
  );
}
