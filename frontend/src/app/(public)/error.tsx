"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useText } from "@/i18n/client";

export default function PublicError({ reset }: { reset: () => void }) {
  const { t } = useText();
  const router = useRouter();
  const [isRetrying, startRetry] = useTransition();

  function retry() {
    startRetry(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <div className="wrap py-20">
      <h1 className="text-3xl">{t.errorTitle}</h1>
      <p className="mt-3 text-muted">{t.errorText}</p>
      <button
        type="button"
        onClick={retry}
        disabled={isRetrying}
        className="mt-6 min-h-12 rounded-md bg-action px-6 font-semibold text-on-action disabled:opacity-60"
      >
        {t.tryAgain}
      </button>
    </div>
  );
}
