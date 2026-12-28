import Link from "next/link";
import { getText } from "@/i18n/server";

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
    <footer className="mt-16 border-t border-line bg-soft">
      <div className="wrap flex flex-col gap-4 py-8 md:flex-row md:items-start md:justify-between">
        <p className="max-w-xl text-base text-muted">{t.footerText}</p>
        <ul className="flex flex-wrap gap-x-6">
          {links.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="flex min-h-11 items-center underline underline-offset-4 md:min-h-8">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
