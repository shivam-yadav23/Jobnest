import { Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { AdminPages } from "@/components/admin/admin-pages";
import { Notice } from "@/components/admin/notice";
import { StatusBadge } from "@/components/admin/status-badge";
import { BUTTON } from "@/components/admin/styles";
import { UpdateActions } from "@/components/admin/update-actions";
import { listAdminUpdates } from "@/lib/admin-api";
import { UPDATE_NAMES } from "@/lib/update-form";
import { UPDATE_TYPES } from "@/lib/updates";
import type { UpdateType } from "@/types/update";

export const metadata: Metadata = { title: "Exam updates" };

const TABS: { type: UpdateType | undefined; label: string }[] = [
  { type: undefined, label: "All" },
  ...UPDATE_TYPES.map((type) => ({ type, label: UPDATE_NAMES[type].many })),
];

interface Props {
  searchParams: Promise<{ type?: string; q?: string; page?: string; notice?: string }>;
}

export default async function AdminUpdatesPage({ searchParams }: Props) {
  const params = await searchParams;
  const type = TABS.find((tab) => tab.type === params.type)?.type;
  const q = String(params.q ?? "").trim().slice(0, 100);
  const page = Math.min(Math.max(Number.parseInt(String(params.page), 10) || 1, 1), 10_000);
  const [results, ...counts] = await Promise.all([
    listAdminUpdates({ type, q, page }),
    ...TABS.map((tab) => listAdminUpdates({ type: tab.type, q, size: 1 })),
  ]);
  const href = (changes: { type?: UpdateType; page?: number }) => {
    const query = new URLSearchParams();
    if (changes.type) query.set("type", changes.type);
    if (q) query.set("q", q);
    if (changes.page && changes.page > 1) query.set("page", String(changes.page));
    return `/admin/updates${query.size > 0 ? `?${query}` : ""}`;
  };

  return (
    <>
      <Notice name={params.notice} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl md:text-4xl">Exam updates</h1>
        <Link href={`/admin/updates/new${type ? `?type=${type}` : ""}`} className={BUTTON.main}>
          <Plus className="size-5" aria-hidden="true" />
          Add {type ? UPDATE_NAMES[type].one.toLowerCase() : "update"}
        </Link>
      </div>

      <Form action="/admin/updates" role="search" className="mt-6 flex gap-2">
        {type && <input type="hidden" name="type" value={type} />}
        <label htmlFor="admin-search" className="sr-only">
          Search by title or organisation
        </label>
        <input
          key={q}
          id="admin-search"
          name="q"
          type="search"
          defaultValue={q}
          maxLength={100}
          placeholder="Title or organisation"
          className="field"
        />
        <button type="submit" className={BUTTON.plain}>
          <Search className="size-5" aria-hidden="true" />
          Search
        </button>
      </Form>

      <nav aria-label="Section" className="mt-5 flex overflow-x-auto border-b border-line">
        {TABS.map((tab, index) => (
          <Link
            key={tab.label}
            href={href({ type: tab.type })}
            aria-current={tab.type === type ? "page" : undefined}
            className="flex min-h-12 shrink-0 items-center gap-2 border-b-4 border-transparent px-3 font-semibold hover:border-line aria-[current=page]:border-apply sm:px-4"
          >
            {tab.label}
            <span className="font-normal text-muted tabular-nums">{counts[index].totalItems}</span>
          </Link>
        ))}
      </nav>

      {results.items.length === 0 ? (
        <p className="py-10 text-lg">{q ? `Nothing matches “${q}” here.` : "Nothing here yet."}</p>
      ) : (
        <ul>
          {results.items.map((update) => (
            <li key={update.id} className="flex flex-col gap-3 border-b border-line py-4 md:flex-row md:items-center md:gap-6">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <h2 className="text-lg leading-tight font-bold break-words">
                    <Link href={`/admin/updates/${update.id}`} className="underline-offset-4 hover:underline">
                      {update.title}
                    </Link>
                  </h2>
                  <StatusBadge status={update.status} />
                </div>
                <p className="text-muted">{update.organisation}</p>
              </div>
              <p className="font-semibold md:w-32">{UPDATE_NAMES[update.type].one}</p>
              <div className="flex flex-wrap items-center gap-2 md:w-72 md:justify-end">
                <UpdateActions update={update} />
                <Link href={`/admin/updates/${update.id}`} className={BUTTON.plain}>
                  Edit<span className="sr-only"> {update.title}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      <AdminPages page={page} totalPages={results.totalPages} href={(target) => href({ type, page: target })} />
    </>
  );
}
