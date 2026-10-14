import Link from "next/link";
import { Converter } from "@/components/converter";

const steps = [
  {
    title: "Copy the link",
    body: "Open the video on YouTube, tap Share, and copy its URL. Shorts and youtu.be links work too.",
  },
  {
    title: "Pick a format",
    body: "MP3 gives you 192 kbps audio for videos up to 150 minutes. MP4 gives you video up to 720p for clips up to 30 minutes.",
  },
  {
    title: "Download",
    body: "Hit Convert, check the preview, then press Download. The file is saved straight to your device.",
  },
];

const features = [
  { title: "No account", body: "Nothing to register. Paste a link and go." },
  { title: "Any device", body: "Works in any modern browser on desktop, tablet, or phone." },
  { title: "Nothing stored", body: "Files stream straight to you and are never kept on our server." },
];

export default function Home() {
  return (
    <>
      <section className="bg-gradient-to-b from-white to-background px-4 pb-16 pt-14 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
          YouTube to <span className="text-brand">MP3</span> Converter
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-neutral-600">
          Turn any YouTube video into an MP3 or MP4 file in seconds. It&apos;s free and you don&apos;t need to sign up.
        </p>
        <div className="mt-8">
          <Converter />
        </div>
        <p className="mt-4 text-xs text-neutral-400">
          By using Tube2Tune you agree to our <Link href="/terms" className="underline">Terms of Use</Link>.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="text-center text-2xl font-bold">How it works</h2>
        <ol className="mt-8 grid gap-6 sm:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand/10 font-bold text-brand">
                {i + 1}
              </span>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-16">
        <div className="grid gap-6 sm:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="text-center">
              <h3 className="font-semibold">{f.title}</h3>
              <p className="mt-1 text-sm text-neutral-600">{f.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
