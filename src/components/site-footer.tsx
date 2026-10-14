import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-black/5 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-neutral-500 sm:flex-row">
        <p>© Tube2Tune</p>
        <nav className="flex gap-5">
          <Link href="/faq" className="hover:text-brand">FAQ</Link>
          <Link href="/terms" className="hover:text-brand">Terms</Link>
          <Link href="/privacy" className="hover:text-brand">Privacy</Link>
        </nav>
      </div>
    </footer>
  );
}
