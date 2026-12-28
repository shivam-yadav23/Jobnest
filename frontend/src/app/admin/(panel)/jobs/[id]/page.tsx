import { ChevronLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JobForm } from "@/components/admin/job-form";
import { Notice } from "@/components/admin/notice";
import { StatusPanel } from "@/components/admin/status-actions";
import { StatusBadge } from "@/components/admin/status-badge";
import { getAdminJob } from "@/lib/admin-api";
import { getFilterMeta } from "@/lib/api";
import { todayInIndia } from "@/lib/dates";
import type { AdminStatus } from "@/types/admin";

export const metadata: Metadata = { title: "Edit job" };

const noticeStatus: Record<string, AdminStatus> = { draft: "DRAFT", published: "LIVE" };

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}

export default async function EditJobPage({ params, searchParams }: Props) {
  const [job, meta, { notice }] = await Promise.all([getAdminJob((await params).id), getFilterMeta(), searchParams]);
  if (!job) notFound();
  const today = todayInIndia();
  return (
    <>
      <Link href="/admin/jobs" className="inline-flex min-h-11 items-center gap-1 underline underline-offset-4">
        <ChevronLeft className="size-5" aria-hidden="true" />
        All jobs
      </Link>
      <Notice name={noticeStatus[notice ?? ""] === job.status ? notice : undefined} />
      <div className="mt-1 mb-4">
        <h1 className="text-3xl break-words md:text-4xl">{job.title}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-x-4">
          <StatusBadge status={job.status} />
          {job.status !== "DRAFT" && (
            <a
              href={`/jobs/${job.slug}`}
              target="_blank"
              rel="noopener"
              className="flex min-h-11 items-center gap-1.5 underline underline-offset-4"
            >
              View on site
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
      <StatusPanel job={job} today={today} />
      <div className="mt-8">
        <JobForm key={job.id} job={job} meta={meta} today={today} />
      </div>
    </>
  );
}
