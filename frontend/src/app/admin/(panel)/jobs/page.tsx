import { ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Notice } from "@/components/admin/notice";
import { QuickAction } from "@/components/admin/status-actions";
import { StatusBadge } from "@/components/admin/status-badge";
import { BUTTON } from "@/components/admin/styles";
import { listAdminJobs } from "@/lib/admin-api";
import { daysUntil, formatDate, todayInIndia, type Urgency, urgencyOf } from "@/lib/dates";
import type { AdminJob, AdminStatus } from "@/types/admin";

export const metadata: Metadata = { title: "Manage jobs" };

const TABS: { status: AdminStatus | undefined; label: string }[] = [
  { status: undefined, label: "All" },
  { status: "DRAFT", label: "Drafts" },
  { status: "LIVE", label: "Live" },
  { status: "EXPIRED", label: "Expired" },
];

const DATE_COLOR: Partial<Record<Urgency, string>> = {
  urgent: "text-urgent dark:text-[#ff8a8e]",
  soon: "text-soon dark:text-[#ffb066]",
};

interface Props {
  searchParams: Promise<{ status?: string; q?: string; page?: string; notice?: string }>;
}

export default async function AdminJobsPage({ searchParams }: Props) {
  const params = await searchParams;
  const status = TABS.find((tab) => tab.status === params.status)?.status;
  const q = String(params.q ?? "").trim().slice(0, 100);
  const page = Math.min(Math.max(Number.parseInt(String(params.page), 10) || 1, 1), 10_000);
  const [results, ...counts] = await Promise.all([
    listAdminJobs({ status, q, page }),
    ...TABS.map((tab) => listAdminJobs({ status: tab.status, q, size: 1 })),
  ]);
  const today = todayInIndia();
  const href = (changes: { status?: AdminStatus; page?: number }) => {
    const query = new URLSearchParams();
    if (changes.status) query.set("status", changes.status);
    if (q) query.set("q", q);
    if (changes.page && changes.page > 1) query.set("page", String(changes.page));
    return `/admin/jobs${query.size > 0 ? `?${query}` : ""}`;
  };

  return (
    <>
      <Notice name={params.notice} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl md:text-4xl">Manage jobs</h1>
        <Link href="/admin/jobs/new" className={BUTTON.main}>
          <Plus className="size-5" aria-hidden="true" />
          Add job
        </Link>
      </div>

      <Form action="/admin/jobs" role="search" className="mt-6 flex gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <label htmlFor="admin-search" className="sr-only">
          Search by post or organisation
        </label>
        <input
          key={q}
          id="admin-search"
          name="q"
          type="search"
          defaultValue={q}
          maxLength={100}
          placeholder="Post or organisation"
          className="field"
        />
        <button type="submit" className={BUTTON.plain}>
          <Search className="size-5" aria-hidden="true" />
          Search
        </button>
      </Form>

      <nav aria-label="Job status" className="mt-5 flex overflow-x-auto border-b border-line">
        {TABS.map((tab, index) => (
          <Link
            key={tab.label}
            href={href({ status: tab.status })}
            aria-current={tab.status === status ? "page" : undefined}
            className="flex min-h-12 shrink-0 items-center gap-2 border-b-4 border-transparent px-3 font-semibold hover:border-line aria-[current=page]:border-apply sm:px-4"
          >
            {tab.label}
            <span className="font-normal text-muted tabular-nums">{counts[index].totalItems}</span>
          </Link>
        ))}
      </nav>

      {results.items.length === 0 ? (
        <p className="py-10 text-lg">{q ? `No jobs match “${q}” here.` : "No jobs here yet."}</p>
      ) : (
        <ul>
          {results.items.map((job) => (
            <JobRow key={job.id} job={job} today={today} />
          ))}
        </ul>
      )}

      {results.totalPages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-3">
          {page > 1 && (
            <Link href={href({ status, page: page - 1 })} className={BUTTON.plain}>
              <ChevronLeft className="size-5" aria-hidden="true" />
              Previous
            </Link>
          )}
          <span>
            Page {page} of {results.totalPages}
          </span>
          {page < results.totalPages && (
            <Link href={href({ status, page: page + 1 })} className={BUTTON.plain}>
              Next
              <ChevronRight className="size-5" aria-hidden="true" />
            </Link>
          )}
        </nav>
      )}
    </>
  );
}

function JobRow({ job, today }: { job: AdminJob; today: string }) {
  return (
    <li className="flex flex-col gap-3 border-b border-line py-4 md:flex-row md:items-center md:gap-6">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 className="text-lg leading-tight font-bold break-words">
            <Link href={`/admin/jobs/${job.id}`} className="underline-offset-4 hover:underline">
              {job.title}
            </Link>
          </h2>
          <StatusBadge status={job.status} />
        </div>
        <p className="text-muted">{job.organisation}</p>
      </div>
      <p className={`text-base font-semibold md:w-52 ${DATE_COLOR[urgencyOf(job.lastDate, today)] ?? ""}`}>
        {lastDateText(job, today)}
      </p>
      <div className="flex flex-wrap items-center gap-2 md:w-64 md:justify-end">
        <QuickAction job={job} today={today} />
        <Link href={`/admin/jobs/${job.id}`} className={BUTTON.plain}>
          Edit<span className="sr-only"> {job.title}</span>
        </Link>
      </div>
    </li>
  );
}

function lastDateText(job: AdminJob, today: string): string {
  if (job.lastDate === null) return "Open until filled";
  const date = formatDate(job.lastDate, "en-IN", { day: "numeric", month: "short", year: "numeric" });
  const days = daysUntil(job.lastDate, today);
  if (days < 0) return `${date}, closed`;
  if (days === 0) return `${date}, last day`;
  return `${date}, ${days === 1 ? "1 day" : `${days} days`} left`;
}
