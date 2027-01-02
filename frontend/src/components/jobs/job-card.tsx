"use client";

import { GraduationCap, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { LinkSpinner } from "@/components/ui/link-spinner";
import { localName } from "@/i18n";
import { useText } from "@/i18n/client";
import type { JobSummary } from "@/types/job";
import { DateLeaf } from "./date-leaf";
import { SaveButton } from "./save-button";

type Heading = "h2" | "h3" | "h4";

export function JobCard({ job, today, heading: Title = "h3" }: { job: JobSummary; today: string; heading?: Heading }) {
  const { t, language } = useText();
  return (
    <article className="relative flex h-full gap-3 rounded-xl border border-line bg-surface p-2.5 hover:border-ink sm:p-3">
      <DateLeaf date={job.lastDate} today={today} />
      <div className="min-w-0 flex-1">
        <div className="float-right ml-2">
          <SaveButton job={job} />
        </div>
        <Title className="font-heading text-lg leading-tight font-extrabold break-words sm:text-xl">
          <Link href={`/jobs/${job.slug}`} className="after:absolute after:inset-0 after:rounded-xl">
            {job.title}
            <LinkSpinner />
          </Link>
        </Title>
        <p className="mt-0.5 text-[0.9375rem] leading-snug font-semibold text-link">{job.organisation}</p>
        <ul className="mt-1.5 flex flex-wrap gap-x-3.5 gap-y-0.5 text-[0.9375rem] leading-snug text-muted">
          {job.vacancies !== null && (
            <li className="flex items-center gap-1.5">
              <Users className="size-4 shrink-0" aria-hidden="true" />
              <strong className="font-bold text-ink">{t.posts(job.vacancies)}</strong>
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

export function JobGrid({ jobs, today, heading, single = false }: {
  jobs: JobSummary[];
  today: string;
  heading?: Heading;
  single?: boolean;
}) {
  return (
    <ul className={`grid grid-cols-1 gap-2.5 ${single ? "" : "lg:grid-cols-2 lg:gap-3 2xl:grid-cols-3"}`}>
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
    <div className="grid gap-2.5 lg:grid-cols-2 lg:gap-3 2xl:grid-cols-3" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex gap-3 rounded-xl border border-line p-3">
          <div className="skeleton h-[4.75rem] w-[4.5rem] shrink-0" />
          <div className="flex-1 space-y-2.5">
            <div className="skeleton h-5 w-4/5" />
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-4 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
