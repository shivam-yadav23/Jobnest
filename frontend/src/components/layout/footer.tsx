import { Info } from "lucide-react";
import Link from "next/link";
import { getText } from "@/i18n/server";
import { SITE_NAME } from "@/lib/site";

export async function Footer() {
  const { t } = await getText();
  const links = [
    { href: "/jobs", label: t.allJobs },
    { href: "/about", label: t.about },
    { href: "/contact", label: t.contact },
    { href: "/disclaimer", label: t.disclaimer },
    { href: "/privacy", label: t.privacy },
  ];
  return (
    <footer className="mt-16 border-t border-line bg-footer">
      <div className="wrap py-8">
        <p className="flex items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3.5">
          <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {t.footerText}
        </p>
        <div className="mt-5 flex flex-col gap-x-6 gap-y-2 md:flex-row md:items-center md:justify-between">
          <p className="font-heading text-xl font-extrabold tracking-tight">{SITE_NAME}</p>
          <ul className="flex flex-wrap gap-x-6">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="flex min-h-11 items-center underline-offset-4 hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
