"use client";

import { useState } from "react";
import { adminSend } from "@/lib/admin-client";

export function LogoutButton({ className }: { className: string }) {
  const [isBusy, setBusy] = useState(false);

  async function logOut() {
    setBusy(true);
    const result = await adminSend("DELETE", "/session");
    if (result.ok || result.problem.status === 401) window.location.assign("/admin/login");
    else setBusy(false);
  }

  return (
    <button type="button" onClick={logOut} disabled={isBusy} className={className}>
      Log out
    </button>
  );
}
