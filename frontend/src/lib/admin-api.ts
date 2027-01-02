import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { AdminJob, AdminJobPage, AdminStatus } from "@/types/admin";
import type { Page } from "@/types/job";
import type { AdminUpdate, UpdateType } from "@/types/update";
import { API_URL } from "./api";

const TIMEOUT_MS = 8000;

async function adminGet<T>(path: string): Promise<T | null> {
  const cookie = (await headers()).get("cookie") ?? "";
  const response = await fetch(`${API_URL}/api/admin${path}`, {
    headers: { cookie },
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 401) redirect("/admin/login");
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`The API answered ${response.status} for ${path}`);
  return response.json() as Promise<T>;
}

export async function getAdminName(): Promise<string | null> {
  const session = await adminGet<{ loggedIn: boolean; username: string | null }>("/session");
  return session?.loggedIn ? session.username : null;
}

export function listAdminJobs(options: {
  status?: AdminStatus;
  q?: string;
  page?: number;
  size?: number;
}): Promise<AdminJobPage> {
  return adminList<AdminJob>("/jobs", options);
}

export function getAdminJob(id: string): Promise<AdminJob | null> {
  return adminItem<AdminJob>("/jobs", id);
}

export function listAdminUpdates(options: {
  type?: UpdateType;
  q?: string;
  page?: number;
  size?: number;
}): Promise<Page<AdminUpdate>> {
  return adminList<AdminUpdate>("/updates", options);
}

export function getAdminUpdate(id: string): Promise<AdminUpdate | null> {
  return adminItem<AdminUpdate>("/updates", id);
}

async function adminList<T>(path: string, options: Record<string, string | number | undefined>): Promise<Page<T>> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(options)) {
    if (value) query.set(key, String(value));
  }
  const page = await adminGet<Page<T>>(`${path}?${query}`);
  if (page === null) throw new Error(`The API has no list at ${path}`);
  return page;
}

function adminItem<T>(path: string, id: string): Promise<T | null> {
  return /^\d{1,15}$/.test(id) ? adminGet<T>(`${path}/${id}`) : Promise.resolve(null);
}
