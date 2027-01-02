import type { ReactNode } from "react";
import type { Dictionary } from "@/i18n";
import { toJsonLd } from "@/lib/seo";

export const CARD = "rounded-2xl border border-line bg-surface";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={`${CARD} p-4 sm:p-6`}>
      <h2 className="mb-3 text-[1.375rem]">{title}</h2>
      {children}
    </section>
  );
}

export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 py-2.5 text-[0.9375rem] first:pt-0">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}

export function OutsideLink({ href, t, className, icon, children }: {
  href: string;
  t: Dictionary;
  className: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className={`flex min-h-13 items-center justify-center gap-2 rounded-md px-5 leading-tight ${className}`}
    >
      {children}
      {icon}
      <span className="sr-only">({t.opensNewTab})</span>
    </a>
  );
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(data) }} />;
}
