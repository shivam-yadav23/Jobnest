"use client";

import { useId } from "react";
import { localName } from "@/i18n";
import { useText } from "@/i18n/client";
import { type Closing, type ListKey, type NumberKey, type Sort, toggle } from "@/lib/filters";
import type { Sector } from "@/types/job";
import { useFilters } from "./filter-context";

const ROW = "flex min-h-12 w-full items-center gap-3 rounded px-2 hover:bg-soft";
const MARK = "size-5 shrink-0 accent-ink dark:accent-board";

export function CheckList({ name }: { name: ListKey }) {
  const { language } = useText();
  const { filters, meta, change } = useFilters();
  const options = { category: meta.categories, qualification: meta.qualifications, state: meta.states }[name];
  return (
    <ul>
      {options
        .filter((option) => option.count > 0 || filters[name].includes(option.code))
        .map((option) => (
          <li key={option.code}>
            <label className={`${ROW} cursor-pointer`}>
              <input
                type="checkbox"
                className={MARK}
                checked={filters[name].includes(option.code)}
                onChange={() => change({ [name]: toggle(filters[name], option.code) })}
              />
              <span className="flex-1">{localName(option, language)}</span>
              <span className="text-muted tabular-nums">{option.count}</span>
            </label>
          </li>
        ))}
    </ul>
  );
}

interface Choice<T> {
  value: T;
  label: string;
}

function ChoiceList<T extends string | null>({ label, choices, value, onChange }: {
  label: string;
  choices: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const group = useId();
  return (
    <div role="radiogroup" aria-label={label}>
      {choices.map((choice) => (
        <label key={choice.value ?? "any"} className={`${ROW} cursor-pointer`}>
          <input
            type="radio"
            name={group}
            className={MARK}
            checked={choice.value === value}
            onChange={() => onChange(choice.value)}
          />
          {choice.label}
        </label>
      ))}
    </div>
  );
}

export function SectorChoice() {
  const { t } = useText();
  const { filters, change } = useFilters();
  const choices: Choice<Sector | null>[] = [
    { value: null, label: t.anySector },
    { value: "GOVT", label: t.govt },
    { value: "PRIVATE", label: t.private },
  ];
  return <ChoiceList label={t.sector} choices={choices} value={filters.sector} onChange={(sector) => change({ sector })} />;
}

export function ClosingChoice() {
  const { t } = useText();
  const { filters, change } = useFilters();
  const choices: Choice<Closing | null>[] = [
    { value: null, label: t.anyDate },
    { value: "7d", label: t.within7Days },
    { value: "month", label: t.thisMonth },
  ];
  return <ChoiceList label={t.lastDate} choices={choices} value={filters.closing} onChange={(closing) => change({ closing })} />;
}

function NumberField({ name, label, max }: { name: NumberKey; label: string; max: number }) {
  const { filters, change } = useFilters();
  const id = useId();

  function commit(input: HTMLInputElement) {
    if (!input.validity.valid) {
      input.reportValidity();
      return;
    }
    const value = input.value === "" ? null : Number(input.value);
    if (value !== filters[name]) change({ [name]: value });
  }

  return (
    <div className="min-w-0 flex-1">
      <label htmlFor={id} className="mb-1 block text-base">
        {label}
      </label>
      <input
        key={filters[name]}
        id={id}
        type="number"
        inputMode="numeric"
        min={name === "age" ? 14 : 0}
        max={max}
        defaultValue={filters[name] ?? ""}
        onBlur={(event) => commit(event.currentTarget)}
        onKeyDown={(event) => event.key === "Enter" && commit(event.currentTarget)}
        className="field"
      />
    </div>
  );
}

export function MoreFields() {
  const { t } = useText();
  const { filters, meta, change } = useFilters();
  const organisationId = useId();
  return (
    <div className="space-y-5 px-2 py-1">
      <fieldset>
        <legend className="mb-2 font-semibold">{t.vacancies}</legend>
        <div className="flex gap-3">
          <NumberField name="minVacancies" label={t.from} max={1_000_000} />
          <NumberField name="maxVacancies" label={t.to} max={1_000_000} />
        </div>
      </fieldset>
      <fieldset>
        <legend className="font-semibold">{t.yourAge}</legend>
        <NumberField name="age" label={t.ageHint} max={100} />
      </fieldset>
      <div>
        <label htmlFor={organisationId} className="mb-2 block font-semibold">
          {t.organisation}
        </label>
        <select
          id={organisationId}
          value={filters.organisation}
          onChange={(event) => change({ organisation: event.target.value })}
          className="field"
        >
          <option value="">{t.anyOrganisation}</option>
          {filters.organisation && !meta.organisations.some((item) => item.name === filters.organisation) && (
            <option>{filters.organisation}</option>
          )}
          {meta.organisations.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function SortSelect() {
  const { t } = useText();
  const { filters, change } = useFilters();
  return (
    <label className="flex items-center gap-2">
      <span className="shrink-0 max-xl:sr-only">{t.sortBy}</span>
      <select
        value={filters.sort}
        onChange={(event) => change({ sort: event.target.value as Sort })}
        className="field min-h-11 min-w-0 pr-2 font-semibold"
      >
        <option value="newest">{t.newest}</option>
        <option value="lastDate">{t.sortLastDate}</option>
        <option value="vacancies">{t.sortVacancies}</option>
      </select>
    </label>
  );
}
