"use client";

import { useRef } from "react";
import type { AdminUpdate } from "@/types/update";
import { useAdminAction } from "./status-actions";
import { BUTTON } from "./styles";

export function UpdateActions({ update, canDelete = false }: { update: AdminUpdate; canDelete?: boolean }) {
  const { run, error, isBusy } = useAdminAction();
  const dialog = useRef<HTMLDialogElement>(null);
  const isLive = update.status === "LIVE";
  return (
    <>
      <button
        type="button"
        disabled={isBusy}
        onClick={() => run("PATCH", `/updates/${update.id}/status`, { status: isLive ? "DRAFT" : "LIVE" })}
        className={isLive ? BUTTON.plain : BUTTON.main}
      >
        {isLive ? "Move to drafts" : "Publish"}
        <span className="sr-only"> {update.title}</span>
      </button>
      {canDelete && (
        <button type="button" disabled={isBusy} onClick={() => dialog.current?.showModal()} className={BUTTON.plain}>
          Delete
        </button>
      )}
      <p role="alert" className="font-semibold text-urgent-text empty:hidden">
        {error}
      </p>
      {canDelete && (
        <dialog
          ref={dialog}
          aria-labelledby="delete-title"
          className="m-auto w-[min(26rem,calc(100%-2rem))] rounded-xl border border-line bg-surface p-6 text-ink backdrop:bg-black/60"
        >
          <h2 id="delete-title" className="text-2xl">
            Delete this entry?
          </h2>
          <p className="mt-2">“{update.title}” will be removed for good, and links to it will stop working.</p>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => dialog.current?.close()} className={BUTTON.plain}>
              Keep it
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => {
                dialog.current?.close();
                run("DELETE", `/updates/${update.id}`, undefined, "/admin/updates?notice=update-deleted");
              }}
              className={BUTTON.danger}
            >
              Delete entry
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
