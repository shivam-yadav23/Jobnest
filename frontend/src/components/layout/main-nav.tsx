"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useText } from "@/i18n/client";
import { UPDATE_PATHS, UPDATE_TYPES } from "@/lib/updates";

export function MainNav({ className }: { className: string }) {
  const { t } = useText();
  const path = usePathname();
  const links = [
    { href: "/jobs", label: t.allJobs },
    ...UPDATE_TYPES.map((type) => ({ href: UPDATE_PATHS[type], label: t.updates[type].title })),
  ];
  return (
    <nav aria-label={t.mainMenu} className={className}>
      <ul className="flex gap-0.5 sm:gap-1">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={path === link.href || path.startsWith(`${link.href}/`) ? "page" : undefined}
              className="flex min-h-11 items-center rounded-lg px-2.5 font-semibold whitespace-nowrap hover:underline aria-[current=page]:bg-soft max-sm:text-[0.9375rem] sm:px-3.5"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
