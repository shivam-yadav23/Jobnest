import type { MetadataRoute } from "next";
import { getFilterMeta, searchJobs, searchUpdates } from "@/lib/api";
import { jobsHref } from "@/lib/filters";
import { SITE_URL } from "@/lib/site";
import { UPDATE_PATHS, UPDATE_TYPES, updateHref } from "@/lib/updates";
import type { Page } from "@/types/job";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;
const MAX_PAGES = 200;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [meta, jobs, updates] = await Promise.all([
    getFilterMeta(),
    getAll((page) => searchJobs({ page }, PAGE_SIZE, true)),
    getAll((page) => searchUpdates({ page }, PAGE_SIZE)).catch(() => []),
  ]);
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
    ...UPDATE_TYPES.map((type) => ({ url: SITE_URL + UPDATE_PATHS[type], changeFrequency: "hourly" as const, priority: 0.9 })),
    ...updates.map((update) => ({ url: SITE_URL + updateHref(update), lastModified: update.publishedAt, priority: 0.8 })),
    ...["about", "contact", "disclaimer", "privacy"].map((page) => ({ url: `${SITE_URL}/${page}`, priority: 0.2 })),
  ];
}

async function getAll<T>(load: (page: number) => Promise<Page<T>>): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const result = await load(page);
    items.push(...result.items);
    if (page >= result.totalPages) break;
  }
  return items;
}
