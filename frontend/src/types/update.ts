import type { AdminStatus } from "./admin";

export type UpdateType = "RESULT" | "ADMIT_CARD" | "ANSWER_KEY";

export interface UpdateSummary {
  slug: string;
  type: UpdateType;
  title: string;
  organisation: string;
  examDate: string | null;
  publishedAt: string;
}

export interface UpdateDetail extends UpdateSummary {
  linkUrl: string;
  noticeUrl: string | null;
  description: string | null;
  updatedAt: string;
}

export interface AdminUpdate extends Omit<UpdateDetail, "publishedAt"> {
  id: number;
  status: Exclude<AdminStatus, "EXPIRED">;
  publishedAt: string | null;
  createdAt: string;
}

export interface UpdateRequest {
  type: UpdateType;
  title: string;
  organisation: string;
  examDate: string | null;
  linkUrl: string;
  noticeUrl: string | null;
  description: string | null;
  publish: boolean;
}
