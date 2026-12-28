"use client";

import { type FormEvent, useState } from "react";
import { adminSend } from "@/lib/admin-client";
import { BUTTON } from "./styles";

export function LoginForm() {
  const [error, setError] = useState("");
  const [isBusy, setBusy] = useState(false);

  async function logIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setError("");
    const result = await adminSend("POST", "/session", {
      username: String(data.get("username")),
      password: String(data.get("password")),
    });
    if (result.ok) {
      window.location.assign("/admin/jobs");
      return;
    }
    setBusy(false);
    setError(result.problem.message);
    const password = form.elements.namedItem("password") as HTMLInputElement;
    password.value = "";
    password.focus();
  }

  return (
    <form method="post" onSubmit={logIn} className="space-y-4">
      <div>
        <label htmlFor="username" className="mb-1 block font-semibold">
          Username
        </label>
        <input id="username" name="username" required autoComplete="username" autoCapitalize="none" className="field" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block font-semibold">
          Password
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="field" />
      </div>
      <p role="alert" className="font-semibold text-urgent empty:hidden dark:text-[#ff8a8e]">
        {error}
      </p>
      <button type="submit" disabled={isBusy} className={`${BUTTON.main} w-full`}>
        {isBusy ? "Logging in" : "Log in"}
      </button>
    </form>
  );
}
