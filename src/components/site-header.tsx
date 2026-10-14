import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="bg-white border-b border-black/5">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-white">
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span>
            Tube<span className="text-brand">2</span>Tune
          </span>
        </Link>
        <nav className="flex gap-6 text-sm font-medium text-neutral-600">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-brand">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
