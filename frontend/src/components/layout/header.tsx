import Link from "next/link";
import { getText } from "@/i18n/server";
import { HeaderActions } from "./header-actions";
import { Logo } from "./logo";

export async function Header() {
  const { t } = await getText();
  return (
    <header className="border-b border-line bg-surface">
      <div className="wrap flex h-16 md:h-[4.5rem] items-center gap-1 sm:gap-3">
        <Logo />
        <nav className="-mr-2 ml-auto flex items-center sm:mr-0 sm:gap-1" aria-label={t.jobs}>
          <Link href="/jobs" className="hidden min-h-11 items-center rounded-lg bg-soft px-4 font-semibold hover:underline sm:flex">
            {t.allJobs}
          </Link>
          <HeaderActions />
        </nav>
      </div>
    </header>
  );
}
