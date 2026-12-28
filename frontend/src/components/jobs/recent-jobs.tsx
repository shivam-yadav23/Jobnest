"use client";

import { useEffect } from "react";
import { useText } from "@/i18n/client";
import { recentJobs } from "@/lib/job-store";
import { toSummary } from "@/lib/summary";
import type { JobSummary } from "@/types/job";
import { JobGrid } from "./job-card";

export function RecordView({ job }: { job: JobSummary }) {
  useEffect(() => recentJobs.add(toSummary(job)), [job]);
  return null;
}

export function RecentJobs({ today, limit = 4 }: { today: string; limit?: number }) {
  const { t } = useText();
  const jobs = recentJobs.use();
  if (jobs.length === 0) return null;
  return (
    <section className="wrap mt-14">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4">
        <h2 className="text-2xl md:text-3xl">{t.recentlyViewed}</h2>
        <button type="button" onClick={recentJobs.clear} className="min-h-11 underline underline-offset-4">
          {t.clearRecent}
        </button>
      </div>
      <JobGrid jobs={jobs.slice(0, limit)} today={today} />
    </section>
  );
}
