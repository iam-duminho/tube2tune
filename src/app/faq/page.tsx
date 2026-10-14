import type { Metadata } from "next";

export const metadata: Metadata = { title: "FAQ" };

const faqs = [
  {
    q: "Is Tube2Tune free?",
    a: "Yes. There are no fees, subscriptions, or accounts.",
  },
  {
    q: "What quality do I get?",
    a: "MP3 files are encoded at 192 kbps. MP4 files use the best available stream up to 720p.",
  },
  {
    q: "Is there a length limit?",
    a: "MP3 conversions support videos up to 150 minutes. MP4 downloads support videos up to 30 minutes.",
  },
  {
    q: "Where does my file go?",
    a: "Your browser saves it to its default downloads folder. On iOS, open the Files app and look under Downloads.",
  },
  {
    q: "Why did my conversion fail?",
    a: "Private, age-restricted, region-locked, and live videos can't be converted. Check that the link is correct and try again.",
  },
  {
    q: "Can I download anything I want?",
    a: "Only download content you own or have permission to use, such as your own uploads or Creative Commons videos. Respect copyright and YouTube's Terms of Service.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <h1 className="text-3xl font-bold">Frequently asked questions</h1>
      <div className="mt-8 divide-y divide-black/5 rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
        {faqs.map((f) => (
          <details key={f.q} className="group p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
              {f.q}
              <span className="text-brand transition group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 text-neutral-600">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
