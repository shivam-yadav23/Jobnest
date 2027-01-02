import type { Metadata } from "next";
import Link from "next/link";
import { FilterBar } from "@/components/filters/filter-bar";
import { FilterProvider } from "@/components/filters/filter-context";
import { ActiveFilters, KeywordSearch, Results } from "@/components/filters/results";
import { JobGrid } from "@/components/jobs/job-card";
import { Pagination } from "@/components/ui/pagination";
import { getText } from "@/i18n/server";
import { getFilterMeta, searchJobs } from "@/lib/api";
import { todayInIndia } from "@/lib/dates";
import { countActive, jobsHref, landingPage, parseFilters, type SearchParams } from "@/lib/filters";
import { titleFor } from "@/lib/labels";

interface Props {
  searchParams: Promise<SearchParams>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const filters = parseFilters(await searchParams);
  const [{ t, language }, meta] = await Promise.all([getText(), getFilterMeta()]);
  const landing = landingPage(filters);
  const isPlainList = !filters.q && countActive(filters) === 0 && filters.sort === "newest";
  const title = titleFor(filters, meta, t, language);
  const canonical = landing
    ? jobsHref({ [landing.key]: [landing.code] })
    : isPlainList
      ? jobsHref({ page: filters.page })
      : "/jobs";
  return {
    title,
    description: `${title}: posts, qualification, age limit and last date. Free, with no login needed.`,
    alternates: { canonical },
    robots: landing || isPlainList ? undefined : { index: false, follow: true },
  };
}

export default async function JobsPage({ searchParams }: Props) {
  const filters = parseFilters(await searchParams);
  const [{ t, language }, meta, results] = await Promise.all([getText(), getFilterMeta(), searchJobs(filters)]);
  return (
    <FilterProvider filters={filters} meta={meta} total={results.totalItems}>
      <div className="wrap pt-5 pb-2 md:pt-7">
        <KeywordSearch />
      </div>
      <FilterBar />
      <div className="wrap">
        <ActiveFilters />
        <div className="mt-6 mb-4 md:mt-8">
          <h1 className="text-3xl break-words md:text-4xl">{titleFor(filters, meta, t, language)}</h1>
          <p className="mt-1 text-muted" role="status">
            {t.resultCount(results.totalItems)}
          </p>
        </div>
        <Results>
          {results.items.length > 0 ? (
            <JobGrid jobs={results.items} today={todayInIndia()} heading="h2" />
          ) : (
            <div className="rounded-lg bg-soft px-5 py-10 md:px-10">
              <h2 className="text-2xl">{t.emptyTitle}</h2>
              <p className="mt-2 max-w-xl">{t.emptyText}</p>
              <Link
                href="/jobs"
                className="mt-5 inline-flex min-h-12 items-center rounded-md bg-action px-6 font-semibold text-on-action"
              >
                {t.emptyAction}
              </Link>
            </div>
          )}
          <Pagination
            page={filters.page}
            totalPages={results.totalPages}
            href={(page) => jobsHref({ ...filters, page })}
          />
        </Results>
      </div>
    </FilterProvider>
  );
}
