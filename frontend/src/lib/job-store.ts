import { useSyncExternalStore } from "react";
import type { JobSummary } from "@/types/job";

const EMPTY: JobSummary[] = [];
const CHANGE_EVENT = "jobnest:storage";

function createJobStore(key: string, limit: number) {
  let lastText: string | null = null;
  let lastJobs = EMPTY;

  function read(): JobSummary[] {
    let text: string | null = null;
    try {
      text = localStorage.getItem(key);
    } catch {
      return lastJobs;
    }
    if (text === lastText) return lastJobs;
    lastText = text;
    lastJobs = parse(text);
    return lastJobs;
  }

  function write(jobs: JobSummary[]) {
    const kept = jobs.slice(0, limit);
    try {
      localStorage.setItem(key, JSON.stringify(kept));
    } catch {
      lastJobs = kept;
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return {
    use: () => useSyncExternalStore(subscribe, read, () => EMPTY),
    add: (job: JobSummary) => write([job, ...read().filter((item) => item.slug !== job.slug)]),
    remove: (slug: string) => write(read().filter((item) => item.slug !== slug)),
    clear: () => write([]),
  };
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function parse(text: string | null): JobSummary[] {
  if (!text) return EMPTY;
  try {
    const value: unknown = JSON.parse(text);
    return Array.isArray(value) ? value.filter(isJob) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function isJob(value: unknown): value is JobSummary {
  const job = value as JobSummary | null;
  return (
    typeof job?.slug === "string" &&
    typeof job.title === "string" &&
    typeof job.state?.nameEn === "string" &&
    Array.isArray(job.qualifications)
  );
}

export const savedJobs = createJobStore("jobnest-saved", 100);
export const recentJobs = createJobStore("jobnest-recent", 8);
