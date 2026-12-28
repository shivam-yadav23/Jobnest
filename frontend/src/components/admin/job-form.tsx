"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { adminSend } from "@/lib/admin-client";
import { checkJob, readJobForm } from "@/lib/job-form";
import type { AdminJob } from "@/types/admin";
import type { FilterMeta, LookupItem } from "@/types/job";
import { BUTTON } from "./styles";

type Errors = Record<string, string>;

export function JobForm({ job, meta, today }: { job?: AdminJob; meta: FilterMeta; today: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isBusy, setBusy] = useState(false);
  const [isChanged, setChanged] = useState(false);

  useEffect(() => {
    if (!isChanged) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isChanged]);

  function showErrors(found: Errors, text: string) {
    setErrors(found);
    setMessage({ text, isError: true });
    const names = new Set(Object.keys(found));
    const field = [...(form.current?.elements ?? [])].find((element) => names.has((element as HTMLInputElement).name));
    (field as HTMLElement | undefined)?.focus();
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const publish = button?.value === "publish";
    const request = readJobForm(new FormData(event.currentTarget), job?.externalRef ?? null, publish);
    const found = checkJob(request, today);
    if (Object.keys(found).length > 0) {
      showErrors(found, "Not saved. Fix the fields marked in red.");
      return;
    }

    setBusy(true);
    setErrors({});
    setMessage(null);
    const result = job
      ? await adminSend<AdminJob>("PUT", `/jobs/${job.id}`, request)
      : await adminSend<AdminJob>("POST", "/jobs", request);
    setBusy(false);

    if (!result.ok) {
      const { status, message: text, errors: serverErrors } = result.problem;
      showErrors(serverErrors, status === 401 ? "Not saved. You were logged out. Log in from another tab, then save again." : `Not saved. ${text}`);
      return;
    }
    setChanged(false);
    if (job) {
      setMessage({ text: "Changes saved.", isError: false });
      router.refresh();
    } else {
      router.push(`/admin/jobs/${result.data.id}?notice=${publish ? "published" : "draft"}`);
    }
  }

  return (
    <form ref={form} onSubmit={save} onChange={() => setChanged(true)} noValidate className="max-w-4xl space-y-10">
      <Group title="The job">
        <Field name="title" label="Post name" error={errors.title} wide>
          {(props) => <input {...props} defaultValue={job?.title} maxLength={200} required />}
        </Field>
        <Field name="organisation" label="Organisation" error={errors.organisation} wide>
          {(props) => (
            <>
              <input {...props} defaultValue={job?.organisation} maxLength={160} required list="organisations" autoComplete="off" />
              <datalist id="organisations">
                {meta.organisations.map((item) => (
                  <option key={item.name} value={item.name} />
                ))}
              </datalist>
            </>
          )}
        </Field>
        <Field name="sector" label="Govt or private" error={errors.sector}>
          {(props) => (
            <select {...props} defaultValue={job?.sector ?? "GOVT"}>
              <option value="GOVT">Govt</option>
              <option value="PRIVATE">Private</option>
            </select>
          )}
        </Field>
        <Field name="category" label="Category" error={errors.category}>
          {(props) => <Options {...props} items={meta.categories} selected={job?.category.code} />}
        </Field>
        <Field name="state" label="State" error={errors.state}>
          {(props) => <Options {...props} items={meta.states} selected={job?.state.code} />}
        </Field>
        <Field name="vacancies" label="Number of posts" optional error={errors.vacancies}>
          {(props) => <input {...props} type="number" inputMode="numeric" min={1} defaultValue={job?.vacancies ?? ""} />}
        </Field>
      </Group>

      <Group title="Who can apply">
        <fieldset className="sm:col-span-2" aria-describedby={errors.qualifications ? "qualifications-error" : undefined}>
          <legend className="mb-1 font-semibold">Qualification</legend>
          <div className="flex flex-wrap gap-2">
            {meta.qualifications.map((item) => (
              <label
                key={item.code}
                className="flex min-h-12 cursor-pointer items-center gap-2.5 rounded-md border border-line px-3.5 hover:border-ink has-checked:border-ink has-checked:bg-soft"
              >
                <input
                  type="checkbox"
                  name="qualifications"
                  value={item.code}
                  defaultChecked={job?.qualifications.some((chosen) => chosen.code === item.code)}
                  className="size-5 accent-apply"
                />
                {item.nameEn}
              </label>
            ))}
          </div>
          <ErrorText id="qualifications-error" text={errors.qualifications} />
        </fieldset>
        <Field name="ageMin" label="Minimum age" optional error={errors.ageMin}>
          {(props) => <input {...props} type="number" inputMode="numeric" min={14} max={100} defaultValue={job?.ageMin ?? ""} />}
        </Field>
        <Field name="ageMax" label="Maximum age" optional error={errors.ageMax}>
          {(props) => <input {...props} type="number" inputMode="numeric" min={14} max={100} defaultValue={job?.ageMax ?? ""} />}
        </Field>
      </Group>

      <Group title="Dates and money">
        <Field name="startDate" label="Applications start" optional error={errors.startDate}>
          {(props) => <input {...props} type="date" defaultValue={job?.startDate ?? ""} />}
        </Field>
        <Field name="lastDate" label="Last date" hint="Leave empty if the job is open until filled" optional error={errors.lastDate}>
          {(props) => <input {...props} type="date" defaultValue={job?.lastDate ?? ""} />}
        </Field>
        <Field name="salary" label="Salary" hint="Example: ₹25,500 per month" optional error={errors.salary}>
          {(props) => <input {...props} defaultValue={job?.salary ?? ""} maxLength={160} />}
        </Field>
        <Field name="applicationFee" label="Application fee" hint="Example: ₹100 (SC/ST: free)" optional error={errors.applicationFee}>
          {(props) => <input {...props} defaultValue={job?.applicationFee ?? ""} maxLength={300} />}
        </Field>
      </Group>

      <Group title="Links">
        <Field name="applyUrl" label="Apply link" hint="The page the Apply button opens" error={errors.applyUrl} wide>
          {(props) => <input {...props} type="url" inputMode="url" defaultValue={job?.applyUrl} maxLength={1000} placeholder="https://" required />}
        </Field>
        <Field name="officialNotificationUrl" label="Official notification link" hint="Usually a PDF on the official site" optional error={errors.officialNotificationUrl} wide>
          {(props) => <input {...props} type="url" inputMode="url" defaultValue={job?.officialNotificationUrl ?? ""} maxLength={1000} placeholder="https://" />}
        </Field>
      </Group>

      <Group title="Details">
        <Field name="description" label="About this job" hint="Leave an empty line between paragraphs. Start lines with - for a list." error={errors.description} wide>
          {(props) => <textarea {...props} rows={8} defaultValue={job?.description} maxLength={20_000} required />}
        </Field>
        <Field name="howToApply" label="How to apply" hint="Start each step with 1. 2. 3." optional error={errors.howToApply} wide>
          {(props) => <textarea {...props} rows={6} defaultValue={job?.howToApply ?? ""} maxLength={10_000} />}
        </Field>
      </Group>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-page px-4 py-3 md:mx-0 md:px-0">
        {job ? (
          <button type="submit" disabled={isBusy} className={BUTTON.main}>
            Save changes
          </button>
        ) : (
          <>
            <button type="submit" value="publish" disabled={isBusy} className={BUTTON.main}>
              Publish
            </button>
            <button type="submit" value="draft" disabled={isBusy} className={BUTTON.plain}>
              Save as draft
            </button>
          </>
        )}
        <p role="status" className={`font-semibold ${message?.isError ? "text-urgent dark:text-[#ff8a8e]" : ""}`}>
          {isBusy ? "Saving" : message?.text}
        </p>
      </div>
    </form>
  );
}

interface ControlProps {
  id: string;
  name: string;
  className: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

function Field({ name, label, hint, optional, error, wide, children }: {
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

function ErrorText({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="mt-1 text-base font-semibold text-urgent dark:text-[#ff8a8e]">
      {text}
    </p>
  );
}

function Options({ items, selected, ...props }: ControlProps & { items: LookupItem[]; selected?: string }) {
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

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-4 border-b-2 border-ink pb-1 text-xl">{title}</h2>
      <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}
