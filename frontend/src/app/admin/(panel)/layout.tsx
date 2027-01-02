import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { LogoutButton } from "@/components/admin/logout-button";
import { Logo } from "@/components/layout/logo";
import { getAdminName } from "@/lib/admin-api";

const LINK = "flex min-h-11 items-center gap-1.5 px-2 font-semibold hover:underline sm:px-3";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  if (!(await getAdminName())) redirect("/admin/login");
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="wrap flex min-h-16 flex-wrap items-center gap-x-1">
          <Logo />
          <nav aria-label="Admin" className="ml-auto flex items-center">
            <Link href="/admin/jobs" className={LINK}>
              Jobs
            </Link>
            <Link href="/admin/updates" className={LINK}>
              Exam updates
            </Link>
            <a href="/" target="_blank" rel="noopener" className={`${LINK} max-sm:hidden`}>
              View site
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
            <LogoutButton className={LINK} />
          </nav>
        </div>
      </header>
      <main className="wrap pt-6 pb-20 md:pt-8">{children}</main>
    </>
  );
}
