"use client";

import { useRouter } from "next/navigation";
import { createContext, type ReactNode, useContext, useOptimistic, useTransition } from "react";
import { type JobFilters, jobsHref } from "@/lib/filters";
import type { FilterMeta } from "@/types/job";

interface FilterContextValue {
  filters: JobFilters;
  meta: FilterMeta;
  total: number;
  isPending: boolean;
  apply: (filters: JobFilters) => void;
  change: (changes: Partial<JobFilters>) => void;
}

const FilterContext = createContext<FilterContextValue | null>(null);

interface Props {
  filters: JobFilters;
  meta: FilterMeta;
  total: number;
  children: ReactNode;
}

export function FilterProvider({ filters: current, meta, total, children }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [filters, setFilters] = useOptimistic(current);

  function apply(next: JobFilters) {
    startTransition(() => {
      setFilters(next);
      router.push(jobsHref(next), { scroll: false });
    });
  }

  const change = (changes: Partial<JobFilters>) => apply({ ...filters, ...changes, page: 1 });

  return <FilterContext value={{ filters, meta, total, isPending, apply, change }}>{children}</FilterContext>;
}

export function useFilters(): FilterContextValue {
  const value = useContext(FilterContext);
  if (!value) throw new Error("useFilters needs a FilterProvider");
  return value;
}
