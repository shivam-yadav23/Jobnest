"use client";

import { type ReactNode, useEffect } from "react";
import type { LookupItem } from "@/types/job";

export type Errors = Record<string, string>;

export function useLeaveWarning(isChanged: boolean) {
  useEffect(() => {
    if (!isChanged) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isChanged]);
}

export function focusFirst(form: HTMLFormElement | null, errors: Errors) {
  const field = [...(form?.elements ?? [])].find((element) => (element as HTMLInputElement).name in errors);
  (field as HTMLElement | undefined)?.focus();
}

interface ControlProps {
  id: string;
  name: string;
  className: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

export function Field({ name, label, hint, optional, error, wide, children }: {
  name: string;
  label: string;
  hint?: string;
  optional?: boolean;
  error?: string;
  wide?: boolean;
  children: (props: ControlProps) => ReactNode;
}) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={name} className="mb-1 block font-semibold">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children({
        id: name,
        name,
        className: `field py-2 ${error ? "border-2 border-urgent" : ""}`,
        "aria-invalid": Boolean(error),
        "aria-describedby": describedBy || undefined,
      })}
      {hint && (
        <p id={`${name}-hint`} className="mt-1 text-base text-muted">
          {hint}
        </p>
      )}
      <ErrorText id={`${name}-error`} text={error} />
    </div>
  );
}

export function ErrorText({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-1 text-base font-semibold text-urgent dark:text-[#ff8a8e]">
      {text}
    </p>
  );
}

export function Options({ items, selected, ...props }: ControlProps & { items: LookupItem[]; selected?: string }) {
  return (
    <select {...props} defaultValue={selected ?? ""} required>
      <option value="" disabled>
        Choose
      </option>
      {items.map((item) => (
        <option key={item.code} value={item.code}>
          {item.nameEn}
        </option>
      ))}
    </select>
  );
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 border-b-2 border-ink pb-1 text-xl">{title}</h2>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}
