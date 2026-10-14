import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-4 py-14 text-neutral-700">
      <h1 className="text-3xl font-bold text-foreground">Privacy Policy</h1>
      <p>
        Tube2Tune does not require an account and does not store converted files. Media is streamed
        directly to your browser and discarded once the transfer ends.
      </p>
      <p>
        Standard server logs (such as IP address and request time) may be kept briefly for security
        and abuse prevention.
      </p>
    </article>
  );
}
