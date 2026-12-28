import { type Dictionary, type Language, localName } from "@/i18n";
import type { FilterMeta, LookupItem } from "@/types/job";
import { type JobFilters, type ListKey, NO_FILTERS } from "./filters";

const GROUPS: Record<ListKey, "categories" | "qualifications" | "states"> = {
  category: "categories",
  qualification: "qualifications",
  state: "states",
};

export interface Chip {
  key: string;
  label: string;
  without: JobFilters;
}

export function nameOf(meta: FilterMeta, key: ListKey, code: string, language: Language): string {
  const item: LookupItem | undefined = meta[GROUPS[key]].find((option) => option.code === code);
  return item ? localName(item, language) : code;
}

export function chipsFor(filters: JobFilters, meta: FilterMeta, t: Dictionary, language: Language): Chip[] {
  const chips: Chip[] = [];
  const add = (key: string, label: string, cleared: Partial<JobFilters>) =>
    chips.push({ key, label, without: { ...filters, ...cleared, page: 1 } });

  if (filters.q) add("q", `“${filters.q}”`, { q: "" });
  if (filters.sector) add("sector", filters.sector === "GOVT" ? t.govt : t.private, { sector: null });
  for (const key of ["category", "qualification", "state"] as const) {
    for (const code of filters[key]) {
      add(`${key}-${code}`, nameOf(meta, key, code, language), {
        [key]: filters[key].filter((item) => item !== code),
      });
    }
  }
  if (filters.organisation) add("organisation", filters.organisation, { organisation: "" });
  if (filters.closing) add("closing", filters.closing === "7d" ? t.chip7Days : t.chipMonth, { closing: null });
  const { minVacancies: min, maxVacancies: max } = filters;
  if (min !== null || max !== null) {
    const label = max === null ? t.chipMin(min ?? 0) : min === null ? t.chipMax(max) : t.chipRange(min, max);
    add("vacancies", label, { minVacancies: null, maxVacancies: null });
  }
  if (filters.age !== null) add("age", t.chipAge(filters.age), { age: null });
  return chips;
}

export function titleFor(filters: JobFilters, meta: FilterMeta, t: Dictionary, language: Language): string {
  if (filters.q) return t.resultsFor(filters.q);
  const single = (key: ListKey) =>
    filters[key].length === 1 ? nameOf(meta, key, filters[key][0], language) : null;
  const category = single("category");
  const qualification = single("qualification");
  const state = single("state");
  if (category) return t.jobsTitle(category);
  if (state) return t.jobsInTitle(state);
  if (qualification) return t.jobsForTitle(qualification);
  if (filters.sector) return filters.sector === "GOVT" ? t.govtJobs : t.privateJobs;
  return t.allJobs;
}

export function withoutFilters(filters: JobFilters): JobFilters {
  return { ...NO_FILTERS, sort: filters.sort };
}
