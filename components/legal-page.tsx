import Link from "next/link";
import { ArrowLeft, Lock } from "./icons";

export function LegalPage({
  eyebrow,
  title,
  intro,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden">
      <div aria-hidden="true" className="hero-grid absolute inset-0 opacity-60" />
      <div className="relative mx-auto max-w-4xl px-5 py-14 sm:px-6 sm:py-20">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted transition hover:text-brand"
        >
          <ArrowLeft className="size-3.5" />
          Kembali ke konverter
        </Link>

        <div className="mt-7 border-b border-line pb-9">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-muted">
            <Lock className="size-3 text-emerald-600" />
            {eyebrow}
          </span>
          <h1 className="mt-5 text-4xl font-semibold tracking-[-0.05em] text-ink sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-[13px] leading-7 text-muted">{intro}</p>
          <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.14em] text-muted/70">
            Terakhir diperbarui: {updated}
          </p>
        </div>

        <div className="mt-9 space-y-9 text-[12px] leading-7 text-ink/75">
          {children}
        </div>
      </div>
    </div>
  );
}

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="text-lg font-semibold tracking-[-0.02em] text-ink">{title}</h2>
      <div className="mt-2.5 space-y-3">{children}</div>
    </section>
  );
}

export function LegalList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span className="mt-2.5 size-1 shrink-0 rounded-full bg-brand" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
