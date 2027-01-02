import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { getText } from "@/i18n/server";

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const { t } = await getText();
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded bg-action px-4 py-3 text-on-action focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t.skipToContent}
      </a>
      <Header />
      <main id="main" className="min-h-[60vh] grow">
        {children}
      </main>
      <Footer />
    </div>
  );
}
