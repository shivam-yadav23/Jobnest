export interface Problem {
  status: number;
  message: string;
  errors: Record<string, string>;
}

export type Result<T> = { ok: true; data: T } | { ok: false; problem: Problem };

const OFFLINE = "Could not reach the server. Check your internet connection, then try again.";
const FIELD_NAMES: Record<string, string> = { ageRangeValid: "ageMax", dateRangeValid: "lastDate" };

export async function adminSend<T>(method: "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: unknown): Promise<Result<T>> {
  try {
    if (!readToken()) await fetch("/api/admin/session", { cache: "no-store" });
    const response = await fetch(`/api/admin${path}`, {
      method,
      headers: { "Content-Type": "application/json", "X-XSRF-TOKEN": readToken() },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.ok) {
      return { ok: true, data: (response.status === 204 ? undefined : await response.json()) as T };
    }
    return { ok: false, problem: await readProblem(response) };
  } catch {
    return { ok: false, problem: { status: 0, message: OFFLINE, errors: {} } };
  }
}

function readToken(): string {
  const match = /(?:^|;\s*)XSRF-TOKEN=([^;]*)/.exec(document.cookie);
  return match ? decodeURIComponent(match[1]) : "";
}

async function readProblem(response: Response): Promise<Problem> {
  const body = (await response.json().catch(() => null)) as { detail?: string; errors?: Record<string, string> } | null;
  const errors = Object.entries(body?.errors ?? {}).map(([field, message]) => [
    FIELD_NAMES[field] ?? field.replace(/\[.*$/, ""),
    message,
  ]);
  return {
    status: response.status,
    message: body?.detail ?? "Something went wrong. Try again.",
    errors: Object.fromEntries(errors),
  };
}
