import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-4 px-4 py-14 text-neutral-700">
      <h1 className="text-3xl font-bold text-foreground">Terms of Use</h1>
      <p>
        Tube2Tune is a tool for converting media you have the right to download. You are solely
        responsible for how you use it and for making sure your use complies with applicable law and
        the terms of the platforms you access.
      </p>
      <p>
        Do not use Tube2Tune to infringe copyright or other rights. The service is provided &quot;as
        is&quot;, without warranties of any kind, and may be changed or discontinued at any time.
      </p>
    </article>
  );
}
