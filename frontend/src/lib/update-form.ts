import type { UpdateRequest, UpdateType } from "@/types/update";
import { isWebLink } from "./job-form";

const LINK_ERROR = "Enter a full link starting with https://";

export const UPDATE_NAMES: Record<UpdateType, { one: string; many: string }> = {
  RESULT: { one: "Result", many: "Results" },
  ADMIT_CARD: { one: "Admit card", many: "Admit cards" },
  ANSWER_KEY: { one: "Answer key", many: "Answer keys" },
};

export function readUpdateForm(data: FormData, publish: boolean): UpdateRequest {
  const text = (name: string) => String(data.get(name) ?? "").trim();
  return {
    type: text("type") as UpdateType,
    title: text("title"),
    organisation: text("organisation"),
    examDate: text("examDate") || null,
    linkUrl: text("linkUrl"),
    noticeUrl: text("noticeUrl") || null,
    description: text("description") || null,
    publish,
  };
}

export function checkUpdate(update: UpdateRequest): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!update.title) errors.title = "Enter a title";
  if (!update.organisation) errors.organisation = "Enter the organisation";
  if (!isWebLink(update.linkUrl)) errors.linkUrl = LINK_ERROR;
  if (update.noticeUrl && !isWebLink(update.noticeUrl)) errors.noticeUrl = LINK_ERROR;
  return errors;
}
