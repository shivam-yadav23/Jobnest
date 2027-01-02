import { ChevronLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Notice } from "@/components/admin/notice";
import { StatusBadge } from "@/components/admin/status-badge";
import { UpdateActions } from "@/components/admin/update-actions";
import { UpdateForm } from "@/components/admin/update-form";
import { getAdminUpdate } from "@/lib/admin-api";
import { updateHref } from "@/lib/updates";

export const metadata: Metadata = { title: "Edit exam update" };

const NOTICE_STATUS: Record<string, string> = { "update-draft": "DRAFT", "update-published": "LIVE" };

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}

export default async function EditUpdatePage({ params, searchParams }: Props) {
  const [update, { notice }] = await Promise.all([getAdminUpdate((await params).id), searchParams]);
  if (!update) notFound();
  return (
    <>
      <Link href="/admin/updates" className="inline-flex min-h-11 items-center gap-1 underline underline-offset-4">
        <ChevronLeft className="size-5" aria-hidden="true" />
        All exam updates
      </Link>
      <Notice name={NOTICE_STATUS[notice ?? ""] === update.status ? notice : undefined} />
      <h1 className="mt-1 text-3xl break-words md:text-4xl">{update.title}</h1>
      <div className="mt-2 mb-4 flex flex-wrap items-center gap-x-4">
        <StatusBadge status={update.status} />
        {update.status === "LIVE" && (
          <a
            href={updateHref(update)}
            target="_blank"
            rel="noopener"
            className="flex min-h-11 items-center gap-1.5 underline underline-offset-4"
          >
            View on site
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <UpdateActions update={update} canDelete />
      </div>
      {update.status === "DRAFT" && (
        <p className="mt-2 text-muted">Changed something below? Save it before you publish.</p>
      )}
      <div className="mt-8">
        <UpdateForm key={update.id} update={update} type={update.type} />
      </div>
    </>
  );
}
