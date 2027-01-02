import { ClipboardCheck, IdCard, type LucideIcon, Trophy } from "lucide-react";
import type { UpdateSummary, UpdateType } from "@/types/update";
import { daysUntil, todayInIndia } from "./dates";

const NEW_FOR_DAYS = 3;

export const UPDATE_TYPES = ["RESULT", "ADMIT_CARD", "ANSWER_KEY"] as const satisfies readonly UpdateType[];

export const UPDATE_PATHS: Record<UpdateType, string> = {
  RESULT: "/results",
  ADMIT_CARD: "/admit-cards",
  ANSWER_KEY: "/answer-keys",
};

export const UPDATE_ICONS: Record<UpdateType, LucideIcon> = {
  RESULT: Trophy,
  ADMIT_CARD: IdCard,
  ANSWER_KEY: ClipboardCheck,
};

export function updateHref(update: Pick<UpdateSummary, "type" | "slug">): string {
  return `${UPDATE_PATHS[update.type]}/${update.slug}`;
}

export function updatesHref(type: UpdateType, { q = "", page = 1 } = {}): string {
  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (page > 1) query.set("page", String(page));
  return UPDATE_PATHS[type] + (query.size > 0 ? `?${query}` : "");
}

export function isNew(publishedAt: string, today: string): boolean {
  return daysUntil(today, todayInIndia(new Date(publishedAt))) < NEW_FOR_DAYS;
}
