import Link from "next/link";
import { getText } from "@/i18n/server";
import { HeaderActions } from "./header-actions";
import { Logo } from "./logo";

export async function Header() {
  const { t } = await getText();
  return (
    <header className="bg-board text-on-board dark:border-b-4 dark:border-board dark:bg-page dark:text-ink">
      <div className="wrap flex h-16 items-center gap-1 sm:gap-3">
        <Logo />
        <nav className="ml-auto flex items-center gap-1" aria-label={t.jobs}>
          <Link href="/jobs" className="hidden min-h-11 items-center px-3 font-semibold hover:underline sm:flex">
            {t.allJobs}
          </Link>
          <HeaderActions />
        </nav>
      </div>
    </header>
  );
}
