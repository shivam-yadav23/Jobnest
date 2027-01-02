export type Sector = "GOVT" | "PRIVATE";
export type JobStatus = "LIVE" | "EXPIRED";

export interface LookupItem {
  code: string;
  nameEn: string;
  nameHi: string | null;
}

export interface LookupCount extends LookupItem {
  count: number;
}

export interface JobSummary {
  slug: string;
  title: string;
  organisation: string;
  sector: Sector;
  category: LookupItem;
  qualifications: LookupItem[];
  state: LookupItem;
  vacancies: number | null;
  ageMin: number | null;
  ageMax: number | null;
  salary: string | null;
  startDate: string | null;
  lastDate: string | null;
  status: JobStatus;
  publishedAt: string;
}

export interface JobDetail extends JobSummary {
  applicationFee: string | null;
  applyUrl: string;
  officialNotificationUrl: string | null;
  description: string;
  howToApply: string | null;
  updatedAt: string;
  relatedJobs: JobSummary[];
}

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export type JobPage = Page<JobSummary>;

export interface FilterMeta {
  totalJobs: number;
  sectors: { sector: Sector; count: number }[];
  categories: LookupCount[];
  qualifications: LookupCount[];
  states: LookupCount[];
  organisations: { name: string; count: number }[];
}
