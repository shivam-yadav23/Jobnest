import Link from "next/link";
import { SearchBox } from "@/components/ui/search-box";
import { getText } from "@/i18n/server";
import { jobsHref } from "@/lib/filters";
import type { JobSummary } from "@/types/job";
import { ClosingWeek } from "./closing-week";

const POPULAR = ["SSC", "Clerk", "Police", "Teacher", "Apprentice"];

export async function Hero({ openJobs, closingJobs, today }: {
  openJobs: number;
  closingJobs: JobSummary[];
  today: string;
}) {
  const { t } = await getText();
  return (
    <div className="wrap pt-3 md:pt-6">
      <section className="grid items-center gap-8 rounded-3xl border border-transparent bg-hero p-5 pt-7 text-hero-ink sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-10 lg:p-11 dark:border-line">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full bg-hero-chip px-3 py-1 text-sm font-semibold">
            <span className="size-2 rounded-full bg-board" aria-hidden="true" />
            {t.tagline}
          </p>
          <h1 className="mt-4 text-[2.75rem] leading-[1.08] font-extrabold tracking-[-0.035em] sm:text-6xl">
            {t.heroStart} <span className="block text-hero-accent">{t.heroEnd}</span>
          </h1>
          <p className="mt-4 flex flex-wrap gap-x-4 text-lg">
            <strong>{t.openJobs(openJobs)}</strong>
            <span className="text-hero-muted">{t.freeToUse}</span>
          </p>
          <div className="mt-5">
            <SearchBox />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-hero-muted max-sm:w-full">{t.popular}</span>
            {POPULAR.map((word) => (
              <Link
                key={word}
                href={jobsHref({ q: word })}
                className="flex min-h-11 items-center rounded-full border border-hero-line bg-hero-chip px-4 font-semibold hover:border-hero-ink"
              >
                {word}
              </Link>
            ))}
          </div>
        </div>
        <ClosingWeek jobs={closingJobs} today={today} />
      </section>
    </div>
  );
}
