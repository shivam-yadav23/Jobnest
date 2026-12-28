import type { JobSummary } from "@/types/job";

export function toSummary(job: JobSummary): JobSummary {
  const { slug, title, organisation, sector, category, qualifications, state, vacancies } = job;
  const { ageMin, ageMax, salary, startDate, lastDate, status, publishedAt } = job;
  return {
    slug, title, organisation, sector, category, qualifications, state, vacancies,
    ageMin, ageMax, salary, startDate, lastDate, status, publishedAt,
  };
}
