"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import { adminSend } from "@/lib/admin-client";
import { checkUpdate, readUpdateForm, UPDATE_NAMES } from "@/lib/update-form";
import { UPDATE_TYPES } from "@/lib/updates";
import type { AdminUpdate, UpdateType } from "@/types/update";
import { type Errors, Field, focusFirst, Group, useLeaveWarning } from "./fields";
import { BUTTON } from "./styles";

export function UpdateForm({ update, type }: { update?: AdminUpdate; type: UpdateType }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [isBusy, setBusy] = useState(false);
  const [isChanged, setChanged] = useState(false);
  useLeaveWarning(isChanged);

  function showErrors(found: Errors, text: string) {
    setErrors(found);
    setMessage({ text, isError: true });
    focusFirst(form.current, found);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const publish = button?.value === "publish";
    const request = readUpdateForm(new FormData(event.currentTarget), publish);
    const found = checkUpdate(request);
    if (Object.keys(found).length > 0) {
      showErrors(found, "Not saved. Fix the fields marked in red.");
      return;
    }

    setBusy(true);
    setErrors({});
    setMessage(null);
    const result = update
      ? await adminSend<AdminUpdate>("PUT", `/updates/${update.id}`, request)
      : await adminSend<AdminUpdate>("POST", "/updates", request);
    setBusy(false);

    if (!result.ok) {
      const { status, message: text, errors: serverErrors } = result.problem;
      showErrors(
        serverErrors,
        status === 401 ? "Not saved. You were logged out. Log in from another tab, then save again." : `Not saved. ${text}`,
      );
      return;
    }
    setChanged(false);
    if (update) {
      setMessage({ text: "Changes saved.", isError: false });
      router.refresh();
    } else {
      router.push(`/admin/updates/${result.data.id}?notice=${publish ? "update-published" : "update-draft"}`);
    }
  }

  return (
    <form ref={form} onSubmit={save} onChange={() => setChanged(true)} noValidate className="max-w-4xl space-y-10">
      <Group title="Details">
        <Field name="type" label="Section" error={errors.type}>
          {(props) => (
            <select {...props} defaultValue={update?.type ?? type}>
              {UPDATE_TYPES.map((item) => (
                <option key={item} value={item}>
                  {UPDATE_NAMES[item].many}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field name="examDate" label="Exam date" optional error={errors.examDate}>
          {(props) => <input {...props} type="date" defaultValue={update?.examDate ?? ""} />}
        </Field>
        <Field name="title" label="Title" hint="Example: SSC CGL 2026 Tier 1 Result" error={errors.title} wide>
          {(props) => <input {...props} defaultValue={update?.title} maxLength={200} required />}
        </Field>
        <Field name="organisation" label="Organisation" error={errors.organisation} wide>
          {(props) => <input {...props} defaultValue={update?.organisation} maxLength={160} required autoComplete="off" />}
        </Field>
        <Field name="linkUrl" label="Official link" hint="The page where people check or download it" error={errors.linkUrl} wide>
          {(props) => <input {...props} type="url" inputMode="url" defaultValue={update?.linkUrl} maxLength={1000} placeholder="https://" required />}
        </Field>
        <Field name="noticeUrl" label="Official notification link" hint="Usually a PDF on the official site" optional error={errors.noticeUrl} wide>
          {(props) => <input {...props} type="url" inputMode="url" defaultValue={update?.noticeUrl ?? ""} maxLength={1000} placeholder="https://" />}
        </Field>
        <Field name="description" label="More details" hint="Start steps with 1. 2. 3. and lists with -. If empty, visitors see simple steps for this section." optional error={errors.description} wide>
          {(props) => <textarea {...props} rows={7} defaultValue={update?.description ?? ""} maxLength={20_000} />}
        </Field>
      </Group>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-page px-4 py-3 md:mx-0 md:px-0">
        {update ? (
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
        <p role="status" className={`font-semibold ${message?.isError ? "text-urgent-text" : ""}`}>
          {isBusy ? "Saving" : message?.text}
        </p>
      </div>
    </form>
  );
}
