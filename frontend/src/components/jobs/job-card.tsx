"use client";

import { GraduationCap, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { LinkSpinner } from "@/components/ui/link-spinner";
import { localName } from "@/i18n";
import { useText } from "@/i18n/client";
import type { JobSummary } from "@/types/job";
import { DateLeaf } from "./date-leaf";
import { SaveButton } from "./save-button";

type Heading = "h2" | "h3";

export function JobCard({ job, today, heading: Title = "h3" }: { job: JobSummary; today: string; heading?: Heading }) {
  const { t, language } = useText();
  return (
    <article className="relative flex h-full gap-3.5 rounded-lg border border-line bg-surface p-3.5 hover:border-ink sm:gap-4 sm:p-4">
      <DateLeaf date={job.lastDate} today={today} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-2">
          <Title className="min-w-0 flex-1 text-xl leading-tight font-bold break-words">
            <Link href={`/jobs/${job.slug}`} className="after:absolute after:inset-0 after:rounded-lg">
              {job.title}
              <LinkSpinner />
            </Link>
          </Title>
          <SaveButton job={job} />
        </div>
        <p className="mt-0.5 text-muted">{job.organisation}</p>
        <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-base">
          {job.vacancies !== null && (
            <li className="flex items-center gap-1.5 font-semibold">
              <Users className="size-4 shrink-0" aria-hidden="true" />
              {t.posts(job.vacancies)}
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <GraduationCap className="size-4 shrink-0" aria-hidden="true" />
            {job.qualifications.map((item) => localName(item, language)).join(", ")}
          </li>
          <li className="flex items-center gap-1.5">
            <MapPin className="size-4 shrink-0" aria-hidden="true" />
            {localName(job.state, language)}
          </li>
        </ul>
      </div>
    </article>
  );
}

export function JobGrid({ jobs, today, heading }: { jobs: JobSummary[]; today: string; heading?: Heading }) {
  return (
    <ul className="grid gap-3 lg:grid-cols-2 lg:gap-4">
      {jobs.map((job) => (
        <li key={job.slug}>
          <JobCard job={job} today={today} heading={heading} />
        </li>
      ))}
    </ul>
  );
}

export function JobGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2 lg:gap-4" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex gap-4 rounded-lg border border-line p-4">
          <div className="skeleton h-24 w-[4.75rem] shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="skeleton h-5 w-4/5" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
