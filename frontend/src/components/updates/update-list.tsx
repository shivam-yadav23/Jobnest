import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { getText } from "@/i18n/server";
import { formatDate, todayInIndia } from "@/lib/dates";
import { isNew, UPDATE_ICONS, updateHref } from "@/lib/updates";
import type { UpdateSummary } from "@/types/update";

interface Props {
  updates: UpdateSummary[];
  compact?: boolean;
}

export async function UpdateList({ updates, compact = false }: Props) {
  const { t } = await getText();
  const today = todayInIndia();
  const Title = compact ? "h4" : "h2";
  return (
    <ul className={compact ? "divide-y divide-line" : "grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3"}>
      {updates.map((update) => {
        const Icon = UPDATE_ICONS[update.type];
        return (
          <li
            key={update.slug}
            className={`relative flex gap-3.5 ${compact ? "py-3 first:pt-0 last:pb-0" : "rounded-xl border border-line bg-surface p-4 hover:border-ink"}`}
          >
            {!compact && (
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-soft">
                <Icon className="size-5" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <Title className={`font-heading leading-snug font-bold break-words ${compact ? "text-base" : "text-lg"}`}>
                <Link
                  href={updateHref(update)}
                  className={`after:absolute after:inset-0 after:rounded-xl ${compact ? "underline-offset-4 hover:underline" : ""}`}
                >
                  {update.title}
                </Link>{" "}
                {isNew(update.publishedAt, today) && (
                  <span className="inline-block rounded-md bg-board px-1.5 py-0.5 align-middle font-sans text-xs leading-tight font-bold tracking-normal text-on-board">
                    {t.newTag}
                  </span>
                )}
              </Title>
              <p className={compact ? "text-sm text-muted" : "font-semibold text-link"}>{update.organisation}</p>
              {!compact && (
                <p className="mt-1.5 flex flex-wrap gap-x-4 text-sm text-muted">
                  <span>{t.postedOn(formatDate(todayInIndia(new Date(update.publishedAt)), t.locale))}</span>
                  {update.examDate && (
                    <span className="flex items-center gap-1.5">
                      <CalendarDays className="size-4" aria-hidden="true" />
                      {t.examDate}: {formatDate(update.examDate, t.locale)}
                    </span>
                  )}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
