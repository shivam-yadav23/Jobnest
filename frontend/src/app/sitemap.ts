import type { MetadataRoute } from "next";
import { getFilterMeta, searchJobs } from "@/lib/api";
import { jobsHref } from "@/lib/filters";
import { SITE_URL } from "@/lib/site";
import type { JobSummary } from "@/types/job";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;
const MAX_PAGES = 200;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [meta, jobs] = await Promise.all([getFilterMeta(), getAllJobs()]);
  const lists = [
    ...meta.categories.filter((item) => item.count > 0).map((item) => jobsHref({ category: [item.code] })),
    ...meta.qualifications.filter((item) => item.count > 0).map((item) => jobsHref({ qualification: [item.code] })),
    ...meta.states.filter((item) => item.count > 0).map((item) => jobsHref({ state: [item.code] })),
  ];
  return [
    { url: `${SITE_URL}/`, changeFrequency: "hourly", priority: 1 },
    { url: `${SITE_URL}/jobs`, changeFrequency: "hourly", priority: 0.9 },
    ...lists.map((path) => ({ url: SITE_URL + path, changeFrequency: "daily" as const, priority: 0.7 })),
    ...jobs.map((job) => ({ url: `${SITE_URL}/jobs/${job.slug}`, lastModified: job.publishedAt, priority: 0.8 })),
    ...["about", "contact", "disclaimer", "privacy"].map((page) => ({ url: `${SITE_URL}/${page}`, priority: 0.2 })),
  ];
}

async function getAllJobs(): Promise<JobSummary[]> {
  const jobs: JobSummary[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const result = await searchJobs({ page }, PAGE_SIZE, true);
    jobs.push(...result.items);
    if (page >= result.totalPages) break;
  }
  return jobs;
}
