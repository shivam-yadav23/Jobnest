"use client";

import { Plus, Search, X } from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useRef } from "react";
import { useText } from "@/i18n/client";
import { ALL_INDIA, jobsHref } from "@/lib/filters";
import { chipsFor, withoutFilters } from "@/lib/labels";
import { useFilters } from "./filter-context";

const TYPING_PAUSE_MS = 450;

export function KeywordSearch() {
  const { t } = useText();
  const { filters, change } = useFilters();
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (input.current && document.activeElement !== input.current) input.current.value = filters.q;
  }, [filters.q]);

  useEffect(() => () => clearTimeout(timer.current), []);

  function search() {
    clearTimeout(timer.current);
    const q = input.current?.value.trim() ?? "";
    if (q !== filters.q) change({ q });
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    search();
    input.current?.blur();
  }

  function onType() {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => latestSearch.current(), TYPING_PAUSE_MS);
  }

  const latestSearch = useRef(search);
  useEffect(() => {
    latestSearch.current = search;
  });

  return (
    <form action="/jobs" role="search" onSubmit={onSubmit} className="relative">
      <label htmlFor="job-search" className="sr-only">
        {t.searchLabel}
      </label>
      <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" aria-hidden="true" />
      <input
        ref={input}
        id="job-search"
        name="q"
        type="search"
        enterKeyHint="search"
        maxLength={100}
        autoComplete="off"
        defaultValue={filters.q}
        placeholder={t.searchPlaceholder}
        onChange={onType}
        className="h-14 w-full rounded-lg border-2 border-ink bg-surface pr-4 pl-12 text-lg placeholder:text-muted"
      />
    </form>
  );
}

export function ActiveFilters() {
  const { t, language } = useText();
  const { filters, meta, apply, change } = useFilters();
  const chips = chipsFor(filters, meta, t, language);
  const canIncludeAllIndia = filters.state.length > 0 && !filters.state.includes(ALL_INDIA);
  if (chips.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <li key={chip.key}>
          <a
            href={jobsHref(chip.without)}
            onClick={(event) => {
              event.preventDefault();
              apply(chip.without);
            }}
            aria-label={t.removeFilter(chip.label)}
            className="flex min-h-11 items-center gap-1.5 rounded-md bg-soft pr-2.5 pl-3 font-semibold hover:bg-line"
          >
            {chip.label}
            <X className="size-4" aria-hidden="true" />
          </a>
        </li>
      ))}
      {canIncludeAllIndia && (
        <li>
          <button
            type="button"
            onClick={() => change({ state: [...filters.state, ALL_INDIA] })}
            className="flex min-h-11 items-center gap-1.5 rounded-md border border-dashed border-ink px-3 font-semibold hover:bg-soft"
          >
            <Plus className="size-4" aria-hidden="true" />
            {t.includeAllIndia}
          </button>
        </li>
      )}
      {chips.length > 1 && (
        <li>
          <button
            type="button"
            onClick={() => apply(withoutFilters(filters))}
            className="min-h-11 px-2 underline underline-offset-4"
          >
            {t.clearAll}
          </button>
        </li>
      )}
    </ul>
  );
}

export function Results({ children }: { children: ReactNode }) {
  const { isPending } = useFilters();
  return (
    <div aria-busy={isPending} className={`transition-opacity duration-150 ${isPending ? "opacity-45" : ""}`}>
      {children}
    </div>
  );
}
