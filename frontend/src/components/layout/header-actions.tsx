"use client";

import { Bookmark, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LANGUAGE_COOKIE } from "@/i18n";
import { useText } from "@/i18n/client";
import { savedJobs } from "@/lib/job-store";
import { THEME_KEY } from "@/lib/theme";

const BUTTON = "flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-md px-1 sm:gap-2 sm:px-2 font-semibold hover:underline";

export function HeaderActions() {
  const { t, language } = useText();
  const router = useRouter();
  const [isSwitching, startSwitch] = useTransition();
  const saved = savedJobs.use();

  function switchLanguage() {
    const next = language === "hi" ? "en" : "hi";
    document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    startSwitch(() => router.refresh());
  }

  function switchTheme() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
    } catch {}
  }

  return (
    <>
      <Link href="/saved" className={BUTTON}>
        <Bookmark className="size-5" aria-hidden="true" />
        <span className="max-sm:sr-only">{t.saved}</span>
        {saved.length > 0 && (
          <span className="min-w-6 rounded bg-action px-1.5 text-center text-sm leading-6 text-on-action">
            {saved.length}
          </span>
        )}
      </Link>
      <button
        type="button"
        onClick={switchLanguage}
        disabled={isSwitching}
        aria-label={t.switchLanguageLabel}
        className={BUTTON}
      >
        <span lang={language === "hi" ? "en" : "hi"}>{t.switchLanguage}</span>
      </button>
      <button type="button" onClick={switchTheme} className={`${BUTTON} border-line sm:border`}>
        <Moon className="size-5 dark:hidden" aria-hidden="true" />
        <Sun className="hidden size-5 dark:block" aria-hidden="true" />
        <span className="sr-only dark:hidden">{t.darkMode}</span>
        <span className="sr-only hidden dark:inline">{t.lightMode}</span>
      </button>
    </>
  );
}
