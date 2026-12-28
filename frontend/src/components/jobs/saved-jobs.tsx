"use client";

import Link from "next/link";
import { useText } from "@/i18n/client";
import { savedJobs } from "@/lib/job-store";
import { JobGrid } from "./job-card";

export function SavedJobs({ today }: { today: string }) {
  const { t } = useText();
  const jobs = savedJobs.use();
  return (
    <section className="wrap pt-8 md:pt-12">
      <h1 className="text-3xl md:text-4xl">{t.savedTitle}</h1>
      <p className="mt-1 mb-6 text-muted">{t.savedText}</p>
      {jobs.length > 0 ? (
        <JobGrid jobs={jobs} today={today} heading="h2" />
      ) : (
        <div className="rounded-lg bg-soft px-5 py-10 md:px-10">
          <h2 className="text-2xl">{t.savedEmptyTitle}</h2>
          <p className="mt-2">{t.savedEmptyText}</p>
          <Link
            href="/jobs"
            className="mt-5 inline-flex min-h-12 items-center rounded-md bg-action px-6 font-semibold text-on-action"
          >
            {t.findJobs}
          </Link>
        </div>
      )}
    </section>
  );
}
