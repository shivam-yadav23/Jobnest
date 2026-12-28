import { getText } from "@/i18n/server";
import { addDays, formatDate, urgencyOf } from "@/lib/dates";
import type { JobSummary } from "@/types/job";

const BAND = { urgent: "bg-urgent", soon: "bg-soon", safe: "bg-safe", open: "bg-safe", closed: "bg-closed" };

export async function ClosingWeek({ jobs, today }: { jobs: JobSummary[]; today: string }) {
  const { t } = await getText();
  const days = Array.from({ length: 8 }, (_, index) => {
    const date = addDays(today, index);
    return { date, count: jobs.filter((job) => job.lastDate === date).length };
  });
  return (
    <div>
      <h2 className="text-lg font-bold">{t.closingThisWeek}</h2>
      <ol className="-mx-4 mt-2 flex snap-x scroll-pl-4 gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:grid-cols-8 md:overflow-visible md:px-0">
        {days.map(({ date, count }) => {
          const leaf = (
            <>
              <span className={`${BAND[urgencyOf(date, today)]} block pt-1 pb-0.5 leading-tight font-semibold text-white`}>
                {formatDate(date, t.locale, { weekday: "short" })}
              </span>
              <span className="block pt-2.5 text-4xl leading-none font-extrabold tabular-nums">
                <span aria-hidden="true">{Number(date.slice(8))}</span>
                <span className="sr-only">{formatDate(date, t.locale)}</span>
              </span>
              <span className="block pb-1.5 text-[0.9375rem] leading-tight">{t.jobsOnDate(count)}</span>
            </>
          );
          const look = "block overflow-hidden rounded-md border-2 border-on-board bg-surface text-center text-ink dark:border-line";
          return (
            <li key={date} className="w-[4.75rem] shrink-0 snap-start md:w-auto">
              {count > 0 ? (
                <a href={`#closing-${date}`} className={`${look} hover:underline`}>
                  {leaf}
                </a>
              ) : (
                <div className={`${look} opacity-55`}>{leaf}</div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
