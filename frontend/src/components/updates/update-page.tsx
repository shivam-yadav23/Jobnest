import { ExternalLink, FileText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShareButtons } from "@/components/jobs/share-buttons";
import { CARD, InfoRow, JsonLd, OutsideLink, Section } from "@/components/ui/detail";
import { RichText } from "@/components/ui/rich-text";
import type { Dictionary } from "@/i18n";
import { getText } from "@/i18n/server";
import { getUpdate, searchUpdates } from "@/lib/api";
import { formatDate, todayInIndia } from "@/lib/dates";
import { breadcrumbs } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { UPDATE_ICONS, UPDATE_PATHS, updateHref } from "@/lib/updates";
import type { UpdateDetail, UpdateType } from "@/types/update";
import { UpdateList } from "./update-list";

const MORE_UPDATES = 4;

export interface DetailProps {
  params: Promise<{ slug: string }>;
}

async function findUpdate(type: UpdateType, { params }: DetailProps): Promise<UpdateDetail> {
  const update = await getUpdate((await params).slug);
  if (update?.type !== type) notFound();
  return update;
}

export async function updateMetadata(type: UpdateType, props: DetailProps): Promise<Metadata> {
  const [update, { t }] = await Promise.all([findUpdate(type, props), getText()]);
  const title = `${update.title}, ${update.organisation}`;
  const description = `${title}. ${t.updates[type].action}.`;
  const url = updateHref(update);
  return { title, description, alternates: { canonical: url }, openGraph: { title, description, url, type: "article" } };
}

export async function UpdatePage({ type, props }: { type: UpdateType; props: DetailProps }) {
  const [update, { t }, latest] = await Promise.all([
    findUpdate(type, props),
    getText(),
    searchUpdates({ type }, MORE_UPDATES + 1),
  ]);
  const text = t.updates[type];
  const Icon = UPDATE_ICONS[type];
  const more = latest.items.filter((item) => item.slug !== update.slug).slice(0, MORE_UPDATES);
  const posted = formatDate(todayInIndia(new Date(update.publishedAt)), t.locale);

  return (
    <article className="wrap pt-4 pb-24 lg:pb-0">
      <JsonLd
        data={breadcrumbs([
          { name: text.title, path: UPDATE_PATHS[type] },
          { name: update.title, path: updateHref(update) },
        ])}
      />
      <header className="flex items-start gap-3.5 rounded-3xl border border-transparent bg-hero p-4 text-hero-ink sm:p-6 md:gap-6 lg:p-9 dark:border-line">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-week md:size-24">
          <Icon className="size-7 md:size-11" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <Link
            href={UPDATE_PATHS[type]}
            className="-mt-2.5 inline-flex min-h-11 items-center text-hero-muted underline underline-offset-4"
          >
            {text.title}
          </Link>
          <h1 className="text-[1.625rem] leading-[1.15] font-extrabold break-words md:text-[2.625rem]">{update.title}</h1>
          <p className="mt-1.5 text-lg leading-snug font-semibold text-week-link md:text-xl">{update.organisation}</p>
          <div className="mt-5 flex flex-wrap gap-3 max-lg:hidden">
            <MainLink update={update} t={t} className="px-6 text-lg" />
            {update.noticeUrl && <NoticeLink url={update.noticeUrl} t={t} />}
          </div>
        </div>
      </header>

      <div className="mt-4 grid gap-4 lg:mt-5 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-5">
        <div className="min-w-0 space-y-4">
          <Section title={t.details}>
            <RichText text={update.description ?? text.help} columns={[t.post, t.vacancies]} />
          </Section>
        </div>
        <aside className="space-y-4">
          <section aria-label={t.importantDates} className={`${CARD} p-4 lg:p-5`}>
            <dl className="divide-y divide-line">
              <InfoRow label={t.posted} value={posted} />
              {update.examDate && <InfoRow label={t.examDate} value={formatDate(update.examDate, t.locale)} />}
            </dl>
            {update.noticeUrl && <NoticeLink url={update.noticeUrl} t={t} className="mt-3 w-full lg:hidden" />}
            <p className="mt-3 text-sm text-muted">{t.verifyUpdate}</p>
          </section>
          <section className={`${CARD} p-4 lg:p-5`}>
            <h2 className="mb-3 text-lg">{t.shareUpdate}</h2>
            <ShareButtons url={SITE_URL + updateHref(update)} title={update.title} organisation={update.organisation} />
          </section>
        </aside>
      </div>

      {more.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-2xl md:text-3xl">{text.more}</h2>
          <UpdateList updates={more} />
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-page px-3 pt-3 pb-4 lg:hidden">
        <MainLink update={update} t={t} className="w-full text-lg" />
      </div>
    </article>
  );
}

function MainLink({ update, t, className }: { update: UpdateDetail; t: Dictionary; className: string }) {
  return (
    <OutsideLink
      href={update.linkUrl}
      t={t}
      className={`bg-apply font-extrabold text-white shadow-[0_4px_0_var(--c-apply-edge)] hover:brightness-110 active:translate-y-1 active:shadow-none ${className}`}
      icon={<ExternalLink className="size-5 shrink-0" strokeWidth={2.75} aria-hidden="true" />}
    >
      {t.updates[update.type].action}
    </OutsideLink>
  );
}

function NoticeLink({ url, t, className = "" }: { url: string; t: Dictionary; className?: string }) {
  return (
    <OutsideLink
      href={url}
      t={t}
      className={`border-2 border-ink font-semibold hover:bg-soft ${className}`}
      icon={<FileText className="size-5" aria-hidden="true" />}
    >
      {t.openNotification}
    </OutsideLink>
  );
}
