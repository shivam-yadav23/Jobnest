import Link from "next/link";
import { getText } from "@/i18n/server";
import { todayInIndia } from "@/lib/dates";
import { OWNER, SITE_NAME } from "@/lib/site";
import { UPDATE_PATHS, UPDATE_TYPES } from "@/lib/updates";

export async function Footer() {
  const { t } = await getText();
  const links = [
    { href: "/jobs", label: t.allJobs },
    ...UPDATE_TYPES.map((type) => ({ href: UPDATE_PATHS[type], label: t.updates[type].title })),
    { href: "/about", label: t.about },
    { href: "/contact", label: t.contact },
    { href: "/disclaimer", label: t.disclaimer },
    { href: "/privacy", label: t.privacy },
  ];
  return (
    <footer className="mt-16 border-t border-line bg-footer">
      <div className="wrap py-8">
        <div className="flex flex-col gap-x-6 gap-y-2 md:flex-row md:items-center md:justify-between">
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
        <p className="mt-4 border-t border-line pt-4 text-sm text-muted">{t.copyright(todayInIndia().slice(0, 4), SITE_NAME, OWNER)}</p>
      </div>
    </footer>
  );
}
