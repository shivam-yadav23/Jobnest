import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { getText } from "@/i18n/server";
import { type JobFilters, jobsHref } from "@/lib/filters";

const LINK = "flex min-h-12 min-w-12 items-center justify-center gap-1 rounded-md border border-line px-3 font-semibold hover:border-ink";

export async function Pagination({ filters, totalPages }: { filters: JobFilters; totalPages: number }) {
  const { t } = await getText();
  if (totalPages <= 1) return null;
  const { page } = filters;
  const href = (target: number) => jobsHref({ ...filters, page: target });
  return (
    <nav aria-label={t.pages} className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && (
        <Link href={href(page - 1)} rel="prev" className={LINK}>
          <ChevronLeft className="size-5" aria-hidden="true" />
          {t.previous}
        </Link>
      )}
      <span className="px-2 sm:hidden">{t.pageOf(page, totalPages)}</span>
      <ul className="hidden gap-2 sm:flex">
        {pageNumbers(page, totalPages).map((item, index) =>
          item === null ? (
            <li key={`gap-${index}`} className="flex items-center px-1" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                href={href(item)}
                aria-current={item === page ? "page" : undefined}
                className={item === page ? `${LINK} border-ink bg-action text-on-action` : LINK}
              >
                {item}
              </Link>
            </li>
          ),
        )}
      </ul>
      {page < totalPages && (
        <Link href={href(page + 1)} rel="next" className={LINK}>
          {t.next}
          <ChevronRight className="size-5" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}

function pageNumbers(page: number, total: number): (number | null)[] {
  const shown = [...new Set([1, page - 1, page, page + 1, total])].filter((item) => item >= 1 && item <= total);
  return shown.flatMap((item, index) => (index > 0 && item - shown[index - 1] > 1 ? [null, item] : [item]));
}
