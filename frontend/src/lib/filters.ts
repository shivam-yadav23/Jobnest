import type { Sector } from "@/types/job";

export type Closing = "7d" | "month";
export type Sort = "newest" | "lastDate" | "vacancies";
export type ListKey = "category" | "qualification" | "state";
export type NumberKey = "minVacancies" | "maxVacancies" | "age";

export interface JobFilters {
  q: string;
  sector: Sector | null;
  category: string[];
  qualification: string[];
  state: string[];
  organisation: string;
  closing: Closing | null;
  minVacancies: number | null;
  maxVacancies: number | null;
  age: number | null;
  sort: Sort;
  page: number;
}

export type SearchParams = Record<string, string | string[] | undefined>;

export const NO_FILTERS: JobFilters = {
  q: "",
  sector: null,
  category: [],
  qualification: [],
  state: [],
  organisation: "",
  closing: null,
  minVacancies: null,
  maxVacancies: null,
  age: null,
  sort: "newest",
  page: 1,
};

export const ALL_INDIA = "all-india";
const LARGEST_NUMBER = 1_000_000;

export function parseFilters(params: SearchParams): JobFilters {
  const minVacancies = parseNumber(params.minVacancies, 0, LARGEST_NUMBER);
  const maxVacancies = parseNumber(params.maxVacancies, 0, LARGEST_NUMBER);
  const swapped = minVacancies !== null && maxVacancies !== null && minVacancies > maxVacancies;
  return {
    q: first(params.q).trim().slice(0, 100),
    sector: oneOf(first(params.sector), ["GOVT", "PRIVATE"]),
    category: parseCodes(params.category),
    qualification: parseCodes(params.qualification),
    state: parseCodes(params.state),
    organisation: first(params.organisation).trim().slice(0, 160),
    closing: oneOf(first(params.closing), ["7d", "month"]),
    minVacancies: swapped ? maxVacancies : minVacancies,
    maxVacancies: swapped ? minVacancies : maxVacancies,
    age: parseNumber(params.age, 14, 100),
    sort: oneOf(first(params.sort), ["newest", "lastDate", "vacancies"]) ?? "newest",
    page: parseNumber(params.page, 1, 10_000) ?? 1,
  };
}

export function toQueryString(filters: JobFilters): string {
  const query = new URLSearchParams();
  if (filters.q) query.set("q", filters.q);
  if (filters.sector) query.set("sector", filters.sector);
  for (const key of ["category", "qualification", "state"] as const) {
    if (filters[key].length > 0) query.set(key, filters[key].join(","));
  }
  if (filters.organisation) query.set("organisation", filters.organisation);
  if (filters.closing) query.set("closing", filters.closing);
  for (const key of ["minVacancies", "maxVacancies", "age"] as const) {
    if (filters[key] !== null) query.set(key, String(filters[key]));
  }
  if (filters.sort !== "newest") query.set("sort", filters.sort);
  if (filters.page > 1) query.set("page", String(filters.page));
  return query.toString().replaceAll("%2C", ",");
}

export function jobsHref(changes: Partial<JobFilters> = {}): string {
  const query = toQueryString({ ...NO_FILTERS, ...changes });
  return query ? `/jobs?${query}` : "/jobs";
}

export function toggle(list: string[], code: string): string[] {
  return list.includes(code) ? list.filter((item) => item !== code) : [...list, code];
}

export function countActive(filters: JobFilters): number {
  return (
    filters.category.length +
    filters.qualification.length +
    filters.state.length +
    [
      filters.sector,
      filters.organisation,
      filters.closing,
      filters.minVacancies ?? filters.maxVacancies,
      filters.age,
    ].filter((value) => value !== null && value !== "").length
  );
}

export function landingPage(filters: JobFilters): { key: ListKey; code: string } | null {
  if (filters.q || filters.page > 1 || filters.sort !== "newest" || countActive(filters) !== 1) return null;
  for (const key of ["category", "qualification", "state"] as const) {
    if (filters[key].length === 1) return { key, code: filters[key][0] };
  }
  return null;
}

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function oneOf<T extends string>(value: string, allowed: readonly T[]): T | null {
  return allowed.find((item) => item === value) ?? null;
}

function parseCodes(value: string | string[] | undefined): string[] {
  const codes = (Array.isArray(value) ? value : [value ?? ""]).flatMap((item) => item.split(","));
  return [...new Set(codes.filter((code) => /^[a-z0-9-]{1,40}$/.test(code)))].slice(0, 40);
}

function parseNumber(value: string | string[] | undefined, min: number, max: number): number | null {
  const text = first(value).trim();
  if (!/^\d{1,7}$/.test(text)) return null;
  const number = Number(text);
  return number >= min && number <= max ? number : null;
}
