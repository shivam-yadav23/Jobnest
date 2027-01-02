"use client";

import { ArrowRight, BriefcaseBusiness, Clock } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { JobGrid } from "@/components/jobs/job-card";
import { useText } from "@/i18n/client";
import { formatDate } from "@/lib/dates";
import { jobsHref } from "@/lib/filters";
import type { JobSummary } from "@/types/job";

const CLOSING_HASH = "#closing-";

export function JobTabs({ latest, closing, closingTotal, today }: {
  latest: JobSummary[];
  closing: JobSummary[];
  closingTotal: number;
  today: string;
}) {
  const { t } = useText();
  const [isClosing, setIsClosing] = useState(false);
  const [target, setTarget] = useState<string | null>(null);

  // The calendar at the top of the page links to #closing-<date>, which only exists while the closing list is open.
  useEffect(() => {
    const openFromHash = () => {
      if (!window.location.hash.startsWith(CLOSING_HASH)) return;
      setIsClosing(true);
      setTarget(window.location.hash.slice(1));
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  useEffect(() => {
    if (target) document.getElementById(target)?.scrollIntoView();
  }, [target]);

  const show = (closingList: boolean) => {
    setIsClosing(closingList);
    setTarget(null);
    if (window.location.hash.startsWith(CLOSING_HASH)) {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    }
  };

  const dates = [...new Set(closing.map((job) => job.lastDate as string))];
  const tab = "inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 font-bold sm:px-4 sm:text-lg";
  const off = "border-control bg-surface hover:border-ink";

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className={`flex flex-wrap gap-2 px-3 py-3 sm:px-4 ${isClosing ? "bg-cream" : "bg-soft"}`}>
        <button
          type="button"
          aria-pressed={!isClosing}
          onClick={() => show(false)}
          className={`${tab} ${isClosing ? off : "border-badge bg-badge text-white"}`}
        >
          <BriefcaseBusiness className="size-5 shrink-0 max-sm:hidden" aria-hidden="true" />
          {t.latestJobs}
        </button>
        <button
          type="button"
          aria-pressed={isClosing}
          onClick={() => show(true)}
          className={`${tab} ${isClosing ? "border-board bg-board text-on-board" : off}`}
        >
          <Clock className="size-5 shrink-0 max-sm:hidden" aria-hidden="true" />
          {closingTotal > 0 ? `${t.closingSoon} (${closingTotal})` : t.closingSoon}
        </button>
      </div>
      <div className="p-3 sm:p-4">
        {isClosing ? (
          <>
            {closing.length === 0 && <p className="text-muted">{t.nothingClosing}</p>}
            <div className="space-y-5">
              {dates.map((date) => {
                const jobs = closing.filter((job) => job.lastDate === date);
                return (
                  <div key={date} id={`closing-${date}`}>
                    <h3 className="mb-2 flex items-center gap-3 text-lg">
                      {formatDate(date, t.locale, { weekday: "long", day: "numeric", month: "long" })}
                      <span className="shrink-0 rounded-md bg-soft px-2 py-0.5 font-sans text-sm font-semibold tracking-normal">
                        {t.jobsOnDate(jobs.length)}
                      </span>
                    </h3>
                    <JobGrid jobs={jobs} today={today} heading="h4" />
                  </div>
                );
              })}
            </div>
            {closing.length > 0 ? (
              <SeeAll href={jobsHref({ closing: "7d", sort: "lastDate" })}>{t.seeAllClosing}</SeeAll>
            ) : (
              <SeeAll href={jobsHref({ sort: "lastDate" })}>{t.seeByLastDate}</SeeAll>
            )}
          </>
        ) : (
          <>
            {latest.length > 0 ? (
              <JobGrid jobs={latest} today={today} />
            ) : (
              <p className="text-muted">{t.noJobsYet}</p>
            )}
            <SeeAll href="/jobs">{t.seeAllLatest}</SeeAll>
          </>
        )}
      </div>
    </div>
  );
}

function SeeAll({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-control px-4 font-semibold hover:border-ink"
    >
      {children}
      <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}
