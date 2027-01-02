import { Search } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Pagination } from "@/components/ui/pagination";
import { getText } from "@/i18n/server";
import { searchUpdates } from "@/lib/api";
import { UPDATE_PATHS, updatesHref } from "@/lib/updates";
import type { UpdateType } from "@/types/update";
import { UpdateList } from "./update-list";

const PAGE_SIZE = 20;
const MAX_PAGE = 10_000;

export interface ListProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function readParams({ searchParams }: ListProps) {
  const params = await searchParams;
  return {
    q: String(params.q ?? "").trim().slice(0, 100),
    page: Math.min(Math.max(Number.parseInt(String(params.page), 10) || 1, 1), MAX_PAGE),
  };
}

export async function updatesMetadata(type: UpdateType, props: ListProps): Promise<Metadata> {
  const [{ q, page }, { t }] = await Promise.all([readParams(props), getText()]);
  return {
    title: t.updates[type].title,
    description: t.updates[type].text,
    alternates: { canonical: updatesHref(type, { page: q ? 1 : page }) },
    robots: q ? { index: false, follow: true } : undefined,
  };
}

export async function UpdatesPage({ type, props }: { type: UpdateType; props: ListProps }) {
  const [{ q, page }, { t }] = await Promise.all([readParams(props), getText()]);
  const results = await searchUpdates({ type, q, page }, PAGE_SIZE);
  const text = t.updates[type];
  return (
    <div className="wrap pt-6 md:pt-8">
      <h1 className="text-3xl md:text-4xl">{text.title}</h1>
      <p className="mt-1.5 text-muted">{text.text}</p>
      <Form action={UPDATE_PATHS[type]} role="search" className="mt-5 flex max-w-2xl gap-2">
        <label htmlFor="update-search" className="sr-only">
          {t.searchUpdates}
        </label>
        <input
          key={q}
          id="update-search"
          name="q"
          type="search"
          defaultValue={q}
          maxLength={100}
          placeholder={t.searchUpdates}
          className="field"
        />
        <button
          type="submit"
          className="flex min-h-12 items-center gap-2 rounded-lg bg-search px-5 font-semibold text-white hover:brightness-110"
        >
          <Search className="size-5" aria-hidden="true" />
          <span className="max-sm:sr-only">{t.search}</span>
        </button>
      </Form>
      <div className="mt-6">
        {results.items.length > 0 ? (
          <UpdateList updates={results.items} />
        ) : (
          <div className="rounded-2xl bg-soft px-5 py-10 md:px-10">
            <p className="text-lg font-semibold">{q ? t.noUpdatesFor(q) : text.empty}</p>
            {(q || page > 1) && (
              <Link href={UPDATE_PATHS[type]} className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4">
                {text.seeAll}
              </Link>
            )}
          </div>
        )}
      </div>
      <Pagination page={page} totalPages={results.totalPages} href={(target) => updatesHref(type, { q, page: target })} />
    </div>
  );
}
