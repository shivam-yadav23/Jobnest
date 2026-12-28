"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { BUTTON } from "@/components/admin/styles";

export default function AdminError({ reset }: { reset: () => void }) {
  const router = useRouter();
  const [isRetrying, startRetry] = useTransition();
  return (
    <main className="wrap py-20">
      <h1 className="text-3xl">The admin panel could not load</h1>
      <p className="mt-3 text-muted">The backend is not responding. Check that it is running, then try again.</p>
      <button
        type="button"
        disabled={isRetrying}
        onClick={() =>
          startRetry(() => {
            router.refresh();
            reset();
          })
        }
        className={`${BUTTON.main} mt-6`}
      >
        Try again
      </button>
    </main>
  );
}
