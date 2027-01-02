"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { adminSend } from "@/lib/admin-client";
import { canPublish } from "@/lib/job-form";
import type { AdminJob, AdminStatus } from "@/types/admin";
import { BUTTON } from "./styles";

export function useAdminAction() {
  const router = useRouter();
  const [isSending, setSending] = useState(false);
  const [isRefreshing, startRefresh] = useTransition();
  const [error, setError] = useState("");

  async function run(method: "PATCH" | "DELETE", path: string, body?: unknown, goTo?: string) {
    setSending(true);
    setError("");
    const result = await adminSend(method, path, body);
    setSending(false);
    if (result.ok) {
      startRefresh(() => {
        if (goTo) router.push(goTo);
        router.refresh();
      });
    } else if (result.problem.status === 401) {
      window.location.assign("/admin/login");
    } else {
      setError(result.problem.message);
    }
  }

  return { run, error, isBusy: isSending || isRefreshing };
}

export function QuickAction({ job, today }: { job: AdminJob; today: string }) {
  const { run, error, isBusy } = useAdminAction();
  const setStatus = (status: AdminStatus) => run("PATCH", `/jobs/${job.id}/status`, { status });
  const isLive = job.status === "LIVE";
  if (!isLive && !canPublish(job, today)) return null;
  return (
    <>
      <button
        type="button"
        disabled={isBusy}
        onClick={() => setStatus(isLive ? "EXPIRED" : "LIVE")}
        className={isLive ? BUTTON.plain : BUTTON.main}
      >
        {isLive ? "Mark expired" : "Publish"}
        <span className="sr-only"> {job.title}</span>
      </button>
      <span role="alert" className="text-base text-urgent empty:hidden dark:text-[#ff8a8e]">
        {error}
      </span>
    </>
  );
}

export function StatusPanel({ job, today }: { job: AdminJob; today: string }) {
  const { run, error, isBusy } = useAdminAction();
  const dialog = useRef<HTMLDialogElement>(null);
  const setStatus = (status: AdminStatus) => run("PATCH", `/jobs/${job.id}/status`, { status });

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {job.status !== "LIVE" && (
          <button
            type="button"
            disabled={isBusy || !canPublish(job, today)}
            onClick={() => setStatus("LIVE")}
            className={BUTTON.main}
          >
            Publish
          </button>
        )}
        {job.status === "LIVE" && (
          <button type="button" disabled={isBusy} onClick={() => setStatus("EXPIRED")} className={BUTTON.plain}>
            Mark expired
          </button>
        )}
        {job.status !== "DRAFT" && (
          <button type="button" disabled={isBusy} onClick={() => setStatus("DRAFT")} className={BUTTON.plain}>
            Move to drafts
          </button>
        )}
        <button type="button" disabled={isBusy} onClick={() => dialog.current?.showModal()} className={BUTTON.plain}>
          Delete
        </button>
      </div>
      {job.status === "DRAFT" && canPublish(job, today) && (
        <p className="mt-2 text-muted">Changed something below? Save it before you publish.</p>
      )}
      {job.status !== "LIVE" && !canPublish(job, today) && (
        <p className="mt-2 text-muted">The last date has passed. Change it below and save, then publish.</p>
      )}
      <p role="alert" className="mt-2 font-semibold text-urgent empty:hidden dark:text-[#ff8a8e]">
        {error}
      </p>
      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-xl border border-line bg-surface p-6 text-ink backdrop:bg-black/60"
      >
        <h2 id="delete-title" className="text-2xl">
          Delete this job?
        </h2>
        <p className="mt-2">
          “{job.title}” will be removed for good, and links to it will stop working. To close it but keep the page, use
          Mark expired.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => dialog.current?.close()} className={BUTTON.plain}>
            Keep job
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              dialog.current?.close();
              run("DELETE", `/jobs/${job.id}`, undefined, "/admin/jobs?notice=deleted");
            }}
            className={BUTTON.danger}
          >
            Delete job
          </button>
        </div>
      </dialog>
    </div>
  );
}
