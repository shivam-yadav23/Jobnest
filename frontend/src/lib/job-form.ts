import type { AdminJob, JobRequest } from "@/types/admin";
import type { Sector } from "@/types/job";

export function readJobForm(data: FormData, externalRef: string | null, publish: boolean): JobRequest {
  const text = (name: string) => String(data.get(name) ?? "").trim();
  const optional = (name: string) => text(name) || null;
  const number = (name: string) => (text(name) === "" ? null : Number(text(name)));
  return {
    title: text("title"),
    organisation: text("organisation"),
    sector: text("sector") as Sector,
    category: text("category"),
    qualifications: data.getAll("qualifications").map(String),
    state: text("state"),
    vacancies: number("vacancies"),
    ageMin: number("ageMin"),
    ageMax: number("ageMax"),
    salary: optional("salary"),
    applicationFee: optional("applicationFee"),
    startDate: optional("startDate"),
    lastDate: optional("lastDate"),
    applyUrl: text("applyUrl"),
    officialNotificationUrl: optional("officialNotificationUrl"),
    description: text("description"),
    howToApply: optional("howToApply"),
    externalRef,
    publish,
  };
}

export function checkJob(job: JobRequest, today: string): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!job.title) errors.title = "Enter the post name";
  if (!job.organisation) errors.organisation = "Enter the organisation";
  if (!job.category) errors.category = "Choose a category";
  if (job.qualifications.length === 0) errors.qualifications = "Choose at least one qualification";
  if (!job.state) errors.state = "Choose a state, or All India";
  if (job.vacancies !== null && job.vacancies < 1) errors.vacancies = "Enter 1 or more, or leave it empty";
  for (const field of ["ageMin", "ageMax"] as const) {
    const age = job[field];
    if (age !== null && (age < 14 || age > 100)) errors[field] = "Enter an age from 14 to 100";
  }
  if (!errors.ageMax && job.ageMin !== null && job.ageMax !== null && job.ageMax < job.ageMin) {
    errors.ageMax = "Must not be below the minimum age";
  }
  if (job.startDate && job.lastDate && job.lastDate < job.startDate) {
    errors.lastDate = "Must not be before the start date";
  }
  if (job.publish && job.lastDate && job.lastDate < today) {
    errors.lastDate = "This date has passed. Change it before publishing";
  }
  if (!isWebLink(job.applyUrl)) errors.applyUrl = "Enter a full link starting with https://";
  if (job.officialNotificationUrl && !isWebLink(job.officialNotificationUrl)) {
    errors.officialNotificationUrl = "Enter a full link starting with https://";
  }
  if (!job.description) errors.description = "Enter a short description";
  return errors;
}

export function canPublish(job: AdminJob, today: string): boolean {
  return job.status !== "LIVE" && (job.lastDate === null || job.lastDate >= today);
}

export function isWebLink(text: string): boolean {
  return /^https?:\/\/\S+$/i.test(text) && URL.canParse(text);
}
