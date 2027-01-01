import { ExternalLink, FileText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { DateLeaf } from "@/components/jobs/date-leaf";
import { JobGrid } from "@/components/jobs/job-card";
import { KeyFacts } from "@/components/jobs/key-facts";
import { RecordView } from "@/components/jobs/recent-jobs";
import { SaveButton } from "@/components/jobs/save-button";
import { ShareButtons } from "@/components/jobs/share-buttons";
import { RichText } from "@/components/ui/rich-text";
import { type Dictionary, localName } from "@/i18n";
import { getText } from "@/i18n/server";
import { getJob } from "@/lib/api";
import { formatDate, todayInIndia, urgencyOf } from "@/lib/dates";
import { jobsHref } from "@/lib/filters";
import { breadcrumbData, jobPostingData, toJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { toSummary } from "@/lib/summary";
import type { JobDetail } from "@/types/job";

const CARD = "rounded-2xl border border-line bg-surface";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const job = await getJob((await params).slug);
  if (!job) notFound();
  const title = `${job.title}, ${job.organisation}`;
  const facts = [
    job.vacancies && `${job.vacancies.toLocaleString("en-IN")} posts`,
    job.qualifications.map((item) => item.nameEn).join(", "),
    job.state.nameEn,
    job.lastDate && `Last date ${formatDate(job.lastDate, "en-IN")}`,
  ];
  const description = `${title}. ${facts.filter(Boolean).join(". ")}.`;
  const path = `/jobs/${job.slug}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "article" },
  };
}

export default async function JobPage({ params }: Props) {
  const [{ slug }, { t, language }] = await Promise.all([params, getText()]);
  const job = await getJob(slug);
  if (!job) notFound();

  const today = todayInIndia();
  const isClosed = job.status !== "LIVE" || urgencyOf(job.lastDate, today) === "closed";
  const related = job.relatedJobs.filter((item) => urgencyOf(item.lastDate, today) !== "closed");
  const date = (value: string) => formatDate(value, t.locale);

  return (
    <article className="wrap pt-4 pb-24 lg:pb-0">
      {!isClosed && <JsonLd data={jobPostingData(job)} />}
      <JsonLd data={breadcrumbData(job)} />
      <RecordView job={toSummary(job)} />

      <header className="flex items-start gap-3.5 rounded-3xl border border-transparent bg-hero p-4 text-hero-ink sm:p-6 md:gap-6 lg:p-9 dark:border-line">
        <DateLeaf date={job.lastDate} today={today} size="hero" />
        <div className="min-w-0 flex-1">
          <nav aria-label={t.breadcrumb} className="-mt-2.5 flex flex-wrap gap-x-2 text-hero-muted">
            <Link href="/jobs" className="flex min-h-11 items-center underline underline-offset-4">
              {t.allJobs}
            </Link>
            <span className="flex items-center" aria-hidden="true">
              /
            </span>
            <Link
              href={jobsHref({ category: [job.category.code] })}
              className="flex min-h-11 items-center underline underline-offset-4"
            >
              {localName(job.category, language)}
            </Link>
          </nav>
          <h1 className="text-[1.625rem] leading-[1.15] font-extrabold break-words md:text-[2.625rem]">{job.title}</h1>
          <p className="mt-1.5 text-lg leading-snug font-semibold text-week-link md:text-xl">{job.organisation}</p>
          <div className="mt-5 flex flex-wrap gap-3 max-lg:hidden">
            {!isClosed && <ApplyLink job={job} t={t} className="px-6 text-lg" />}
            {job.officialNotificationUrl && <NotificationLink url={job.officialNotificationUrl} t={t} />}
            <SaveButton job={toSummary(job)} variant="full" />
          </div>
        </div>
      </header>

      {isClosed && (
        <div className="mt-4 rounded-md border-l-8 border-closed bg-soft px-4 py-3">
          <h2 className="text-lg">{t.closedTitle}</h2>
          <p>{job.lastDate && urgencyOf(job.lastDate, today) === "closed" ? t.closedText(date(job.lastDate)) : t.closedTextNoDate}</p>
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:mt-5 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-5">
        <div className="min-w-0 space-y-4">
          <KeyFacts job={job} t={t} />
          <Section title={t.whoCanApply}>
            <ul className="flex flex-wrap gap-2">
              {job.qualifications.map((item) => (
                <li key={item.code} className="rounded-lg bg-soft px-3.5 py-1.5 font-semibold">
                  {localName(item, language)}
                </li>
              ))}
            </ul>
          </Section>
          <Section title={t.aboutThisJob}>
            <RichText text={job.description} columns={[t.post, t.vacancies]} />
          </Section>
          {job.howToApply && (
            <Section title={t.howToApply}>
              <RichText text={job.howToApply} columns={[t.post, t.vacancies]} />
            </Section>
          )}
        </div>
        <aside className="max-lg:order-first lg:sticky lg:space-y-4 lg:top-24">
          <section aria-label={t.importantDates} className={`${CARD} p-4 lg:p-5`}>
            <dl className="divide-y divide-line">
              <DateRow label={t.lastDate} value={job.lastDate ? date(job.lastDate) : t.openUntilFilled} />
              {job.startDate && <DateRow label={t.startDate} value={date(job.startDate)} />}
              <DateRow label={t.state} value={localName(job.state, language)} />
            </dl>
            <div className="mt-3 space-y-3">
              {!isClosed && (
                <div className="max-lg:hidden">
                  <ApplyLink job={job} t={t} className="w-full text-lg" />
                  <p className="mt-3 text-center text-sm text-muted">{t.opensSite(hostOf(job.applyUrl))}</p>
                </div>
              )}
              {job.officialNotificationUrl && (
                <NotificationLink url={job.officialNotificationUrl} t={t} className="w-full lg:hidden" />
              )}
              <p className="text-sm text-muted">{t.verify}</p>
              <p className="text-sm text-muted">{t.postedOn(date(indiaDate(job.publishedAt)))}</p>
            </div>
          </section>
          <section className={`${CARD} p-5 max-lg:hidden`}>
            <Share job={job} t={t} />
          </section>
        </aside>
      </div>

      <section className={`${CARD} mt-4 p-4 lg:hidden`}>
        <Share job={job} t={t} />
      </section>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-2xl md:text-3xl">{t.relatedJobs}</h2>
          <JobGrid jobs={related} today={today} />
        </section>
      )}

      {!isClosed && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-page px-3 pt-3 pb-4 lg:hidden">
          <SaveButton job={toSummary(job)} variant="full" />
          <ApplyLink job={job} t={t} className="flex-1 px-3" />
        </div>
      )}
    </article>
  );
}

function ApplyLink({ job, t, className }: { job: JobDetail; t: Dictionary; className: string }) {
  return (
    <OutsideLink
      href={job.applyUrl}
      t={t}
      className={`bg-apply font-extrabold text-white shadow-[0_4px_0_var(--c-apply-edge)] hover:brightness-110 active:translate-y-1 active:shadow-none ${className}`}
      icon={<ExternalLink className="size-5 shrink-0" strokeWidth={2.75} aria-hidden="true" />}
    >
      {t.applyOfficial}
    </OutsideLink>
  );
}

function NotificationLink({ url, t, className = "" }: { url: string; t: Dictionary; className?: string }) {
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

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={`${CARD} p-4 sm:p-6`}>
      <h2 className="mb-3 text-[1.375rem]">{title}</h2>
      {children}
    </section>
  );
}

function OutsideLink({ href, t, className, icon, children }: {
  href: string;
  t: Dictionary;
  className: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className={`flex min-h-13 items-center justify-center gap-2 rounded-md px-5 leading-tight ${className}`}
    >
      {children}
      {icon}
      <span className="sr-only">({t.opensNewTab})</span>
    </a>
  );
}

function Share({ job, t }: { job: JobDetail; t: Dictionary }) {
  return (
    <>
      <h2 className="mb-3 text-lg">{t.share}</h2>
      <ShareButtons url={`${SITE_URL}/jobs/${job.slug}`} title={job.title} organisation={job.organisation} />
    </>
  );
}

function DateRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3 py-2.5 text-[0.9375rem] first:pt-0">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold">{value}</dd>
    </div>
  );
}

function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(data) }} />;
}

function indiaDate(instant: string): string {
  return todayInIndia(new Date(instant));
}

function hostOf(url: string): string {
  return URL.canParse(url) ? new URL(url).hostname.replace(/^www\./, "") : url;
}
