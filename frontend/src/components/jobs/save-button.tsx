"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useText } from "@/i18n/client";
import { savedJobs } from "@/lib/job-store";
import { toSummary } from "@/lib/summary";
import type { JobSummary } from "@/types/job";

export function SaveButton({ job, variant = "icon" }: { job: JobSummary; variant?: "icon" | "full" }) {
  const { t } = useText();
  const isSaved = savedJobs.use().some((item) => item.slug === job.slug);
  const Icon = isSaved ? BookmarkCheck : Bookmark;
  const look =
    variant === "icon"
      ? "relative z-10 size-11 rounded-lg border border-line hover:border-ink hover:bg-soft"
      : "min-h-13 gap-2 rounded-md border-2 border-ink px-5 font-semibold hover:bg-soft";
  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={isSaved ? t.unsaveJob(job.title) : t.saveJob(job.title)}
      onClick={() => (isSaved ? savedJobs.remove(job.slug) : savedJobs.add(toSummary(job)))}
      className={`flex shrink-0 items-center justify-center ${look}`}
    >
      <Icon className={`${variant === "icon" ? "size-5" : "size-6"} ${isSaved ? "fill-board text-ink dark:text-board dark:fill-none" : ""}`} aria-hidden="true" />
      {variant === "full" && <span>{isSaved ? t.savedState : t.save}</span>}
    </button>
  );
}
