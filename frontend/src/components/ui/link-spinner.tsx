"use client";

import { LoaderCircle } from "lucide-react";
import { useLinkStatus } from "next/link";

export function LinkSpinner() {
  const { pending } = useLinkStatus();
  return pending ? <LoaderCircle className="ml-2 inline size-4 animate-spin" aria-hidden="true" /> : null;
}
