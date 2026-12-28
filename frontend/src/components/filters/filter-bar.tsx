"use client";

import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { useText } from "@/i18n/client";
import { countActive } from "@/lib/filters";
import { withoutFilters } from "@/lib/labels";
import { useFilters } from "./filter-context";
import { CheckList, ClosingChoice, MoreFields, SectorChoice, SortSelect } from "./filter-fields";

export function FilterBar() {
  const { t } = useText();
  const { filters } = useFilters();
  const bar = useRef<HTMLDivElement>(null);
  const moreCount = [filters.organisation, filters.minVacancies ?? filters.maxVacancies, filters.age].filter(
    (value) => value !== null && value !== "",
  ).length;

  useEffect(() => {
    function closeAll(except?: Node) {
      bar.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach((menu) => {
        if (!except || !menu.contains(except)) menu.open = false;
      });
    }
    const onPointer = (event: PointerEvent) => closeAll(event.target as Node);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const menu = bar.current?.querySelector<HTMLDetailsElement>("details[open]");
      closeAll();
      menu?.querySelector("summary")?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="sticky top-0 z-30 border-b border-line bg-page">
      <div className="wrap flex items-center gap-2 py-2.5">
        <FilterSheet />
        <div ref={bar} className="hidden flex-1 flex-wrap gap-2 lg:flex">
          <Menu label={t.sector} active={filters.sector ? 1 : 0}>
            <SectorChoice />
          </Menu>
          <Menu label={t.category} active={filters.category.length}>
            <CheckList name="category" />
          </Menu>
          <Menu label={t.qualification} active={filters.qualification.length}>
            <CheckList name="qualification" />
          </Menu>
          <Menu label={t.state} active={filters.state.length}>
            <CheckList name="state" />
          </Menu>
          <Menu label={t.lastDate} active={filters.closing ? 1 : 0}>
            <ClosingChoice />
          </Menu>
          <Menu label={t.moreFilters} active={moreCount}>
            <MoreFields />
          </Menu>
        </div>
        <div className="max-lg:flex-1">
          <SortSelect />
        </div>
      </div>
    </div>
  );
}

function Menu({ label, active, children }: { label: string; active: number; children: ReactNode }) {
  return (
    <details name="job-filter" className="group relative">
      <summary
        className={`flex min-h-11 items-center gap-1.5 rounded-md border px-3 font-semibold whitespace-nowrap hover:border-ink ${
          active > 0 ? "border-ink bg-board text-on-board" : "border-line bg-surface"
        }`}
      >
        {label}
        {active > 0 && <span className="tabular-nums">({active})</span>}
        <ChevronDown className="size-4 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="absolute top-full left-0 z-40 mt-2 max-h-[min(26rem,70vh)] w-80 overflow-y-auto rounded-lg border border-ink bg-surface p-2 shadow-xl">
        {children}
      </div>
    </details>
  );
}

function FilterSheet() {
  const { t } = useText();
  const { filters, total, isPending, apply } = useFilters();
  const dialog = useRef<HTMLDialogElement>(null);
  const active = countActive(filters);
  const close = () => dialog.current?.close();

  return (
    <div className="flex-1 lg:hidden">
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-action px-4 font-semibold text-on-action"
      >
        <SlidersHorizontal className="size-5" aria-hidden="true" />
        {t.filters}
        {active > 0 && <span className="tabular-nums">({active})</span>}
      </button>
      <dialog
        ref={dialog}
        aria-label={t.filters}
        className="sheet bg-page text-ink lg:hidden"
        onClick={(event) => event.target === event.currentTarget && close()}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-line py-2 pr-2 pl-4">
            <h2 className="text-xl">{t.filters}</h2>
            <button type="button" onClick={close} className="flex size-12 items-center justify-center" aria-label={t.close}>
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-2">
            <Group title={t.sector} open>
              <SectorChoice />
            </Group>
            <Group title={t.category} active={filters.category.length}>
              <CheckList name="category" />
            </Group>
            <Group title={t.qualification} active={filters.qualification.length}>
              <CheckList name="qualification" />
            </Group>
            <Group title={t.state} active={filters.state.length}>
              <CheckList name="state" />
            </Group>
            <Group title={t.lastDate} active={filters.closing ? 1 : 0}>
              <ClosingChoice />
            </Group>
            <Group title={`${t.vacancies}, ${t.yourAge}, ${t.organisation}`}>
              <MoreFields />
            </Group>
          </div>
          <div className="flex gap-3 border-t border-line p-3">
            <button
              type="button"
              disabled={active === 0}
              onClick={() => apply({ ...withoutFilters(filters), q: filters.q })}
              className="min-h-12 px-3 font-semibold underline underline-offset-4 disabled:opacity-40"
            >
              {t.clearAll}
            </button>
            <button
              type="button"
              onClick={close}
              aria-live="polite"
              className="min-h-12 flex-1 rounded-md bg-action px-4 font-semibold text-on-action"
            >
              {isPending ? t.updatingResults : t.showResults(total)}
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

function Group({ title, active = 0, open, children }: {
  title: string;
  active?: number;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details open={open} className="group border-b border-line py-1 last:border-0">
      <summary className="flex min-h-13 items-center gap-2 px-2 text-lg font-semibold">
        <span className="flex-1">{title}</span>
        {active > 0 && <span className="rounded bg-board px-2 text-on-board tabular-nums">{active}</span>}
        <ChevronDown className="size-5 group-open:rotate-180" aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}
