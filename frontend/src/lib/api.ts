import "server-only";
import { cache } from "react";
import type { FilterMeta, JobDetail, JobPage, Page } from "@/types/job";
import type { UpdateDetail, UpdateSummary, UpdateType } from "@/types/update";
import { type JobFilters, NO_FILTERS, toQueryString } from "./filters";

export const API_URL = (process.env.API_URL ?? "http://localhost:8080").replace(/\/+$/, "");
export const JOBS_TAG = "jobs";
const CACHE_SECONDS = 60;
/** Divides by 2 and 3, so a full page leaves no gap in the two or three column lists. */
export const LIST_SIZE = 24;
const TIMEOUT_MS = 8000;

async function request<T>(path: string, revalidate: number): Promise<T | null> {
  const response = await fetch(`${API_URL}${path}`, {
    next: { revalidate, tags: [JOBS_TAG] },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`The API answered ${response.status} for ${path}`);
  return response.json() as Promise<T>;
}

async function requireData<T>(path: string, revalidate = CACHE_SECONDS): Promise<T> {
  const data = await request<T>(path, revalidate);
  if (data === null) throw new Error(`The API has no ${path}`);
  return data;
}

export function searchJobs(filters: Partial<JobFilters>, size = LIST_SIZE, cached = false): Promise<JobPage> {
  const query = new URLSearchParams(toQueryString({ ...NO_FILTERS, ...filters }));
  query.set("size", String(size));
  return requireData<JobPage>(`/api/jobs?${query}`, cached ? CACHE_SECONDS : 0);
}

export const getJob = cache((slug: string): Promise<JobDetail | null> =>
  request<JobDetail>(`/api/jobs/${encodeURIComponent(slug)}`, CACHE_SECONDS),
);

export function searchUpdates(
  { type, q = "", page = 1 }: { type?: UpdateType; q?: string; page?: number },
  size = LIST_SIZE,
): Promise<Page<UpdateSummary>> {
  const query = new URLSearchParams({ page: String(page), size: String(size) });
  if (type) query.set("type", type);
  if (q) query.set("q", q);
  return requireData<Page<UpdateSummary>>(`/api/updates?${query}`, q ? 0 : CACHE_SECONDS);
}

export const getUpdate = cache((slug: string): Promise<UpdateDetail | null> =>
  request<UpdateDetail>(`/api/updates/${encodeURIComponent(slug)}`, CACHE_SECONDS),
);

export const getFilterMeta = cache((): Promise<FilterMeta> => requireData<FilterMeta>("/api/meta/filters"));
