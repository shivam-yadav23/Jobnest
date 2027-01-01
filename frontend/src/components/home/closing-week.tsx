import { ArrowRight, CalendarDays } from "lucide-react";
import Link from "next/link";
import { getText } from "@/i18n/server";
import { addDays, formatDate, formatDateRange } from "@/lib/dates";
import { jobsHref } from "@/lib/filters";
import type { JobSummary } from "@/types/job";

const DAYS_SHOWN = 8;

export async function ClosingWeek({ jobs, today }: { jobs: JobSummary[]; today: string }) {
  const { t } = await getText();
  const days = Array.from({ length: DAYS_SHOWN }, (_, index) => {
    const date = addDays(today, index);
    return { date, count: jobs.filter((job) => job.lastDate === date).length };
  });
  return (
    <div className="rounded-2xl border border-transparent bg-week p-4 sm:p-5 dark:border-hero-line">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-badge text-white dark:bg-hero-chip dark:text-board">
          <CalendarDays className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl">{t.closingThisWeek}</h2>
          <p className="text-sm text-week-muted">{formatDateRange(today, addDays(today, DAYS_SHOWN - 1), t.locale)}</p>
        </div>
      </div>
      <ol className="mt-4 grid grid-cols-4 gap-1.5">
        {days.map(({ date, count }) => (
          <li key={date}>
            <Day date={date} count={count} label={t.jobsOnDate(count)} locale={t.locale} />
          </li>
        ))}
      </ol>
      <Link
        href={jobsHref({ closing: "7d", sort: "lastDate" })}
        className="mt-2 -mb-2 inline-flex min-h-11 items-center gap-2 font-semibold text-week-link underline-offset-4 hover:underline"
      >
        {t.seeClosing}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}

function Day({ date, count, label, locale }: { date: string; count: number; label: string; locale: string }) {
  const content = (
    <>
      <span className={`text-sm ${count > 0 ? "text-week-day-name" : ""}`}>{formatDate(date, locale, { weekday: "short" })}</span>
      <span className="my-0.5 font-heading text-2xl leading-none font-extrabold tabular-nums">
        <span aria-hidden="true">{Number(date.slice(8))}</span>
        <span className="sr-only">{formatDate(date, locale)}</span>
      </span>
      <span className={`text-sm ${count > 0 ? "font-bold text-week-day-count" : ""}`}>{label}</span>
    </>
  );
  const look = "flex h-full flex-col items-center rounded-xl border border-transparent px-1 py-2 text-center leading-tight";
  return count > 0 ? (
    <a href={`#closing-${date}`} className={`${look} bg-week-day hover:border-week-day-count`}>
      {content}
    </a>
  ) : (
    <div className={`${look} bg-week-empty text-week-muted`}>{content}</div>
  );
}
