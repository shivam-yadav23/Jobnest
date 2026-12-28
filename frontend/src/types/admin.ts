import type { JobSummary, Sector } from "./job";

export type AdminStatus = "DRAFT" | "LIVE" | "EXPIRED";

export interface AdminJob extends Omit<JobSummary, "status" | "publishedAt"> {
  id: number;
  status: AdminStatus;
  publishedAt: string | null;
  applicationFee: string | null;
  applyUrl: string;
  officialNotificationUrl: string | null;
  description: string;
  howToApply: string | null;
  externalRef: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminJobPage {
  items: AdminJob[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface JobRequest {
  title: string;
  organisation: string;
  sector: Sector;
  category: string;
  qualifications: string[];
  state: string;
  vacancies: number | null;
  ageMin: number | null;
  ageMax: number | null;
  salary: string | null;
  applicationFee: string | null;
  startDate: string | null;
  lastDate: string | null;
  applyUrl: string;
  officialNotificationUrl: string | null;
  description: string;
  howToApply: string | null;
  externalRef: string | null;
  publish: boolean;
}
