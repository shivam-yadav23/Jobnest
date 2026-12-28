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

      <nav aria-label={t.breadcrumb} className="flex flex-wrap gap-x-2 text-base">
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

      <header className="mt-2 flex items-start gap-4 md:gap-6">
        <div className="md:hidden">
          <DateLeaf date={job.lastDate} today={today} />
        </div>
        <div className="max-md:hidden">
          <DateLeaf date={job.lastDate} today={today} size="large" />
        </div>
        <div className="min-w-0">
          <h1 className="text-[1.75rem] leading-[1.1] font-extrabold break-words md:text-5xl">{job.title}</h1>
          <p className="mt-1.5 text-lg md:text-xl">{job.organisation}</p>
          <p className="mt-1 text-base text-muted">{t.postedOn(date(indiaDate(job.publishedAt)))}</p>
        </div>
      </header>

      {isClosed && (
        <div className="mt-6 rounded-md border-l-8 border-closed bg-soft px-4 py-3">
          <h2 className="text-lg">{t.closedTitle}</h2>
          <p>{job.lastDate && urgencyOf(job.lastDate, today) === "closed" ? t.closedText(date(job.lastDate)) : t.closedTextNoDate}</p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {!isClosed && (
          <span className="max-lg:hidden">
            <ApplyLink job={job} t={t} className="px-8 text-xl" />
          </span>
        )}
        <span className={isClosed ? "" : "max-lg:hidden"}>
          <SaveButton job={toSummary(job)} variant="full" />
        </span>
        {job.officialNotificationUrl && (
          <OutsideLink
            href={job.officialNotificationUrl}
            t={t}
            className="border-2 border-ink font-semibold hover:bg-soft max-lg:w-full"
            icon={<FileText className="size-5" aria-hidden="true" />}
          >
            {t.openNotification}
          </OutsideLink>
        )}
      </div>
      <p className="mt-3 text-base text-muted">{t.verify}</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem] lg:gap-14">
        <div className="min-w-0 space-y-10">
          <KeyFacts job={job} t={t} language={language} action={isClosed ? null : <ApplyPanel job={job} t={t} />} />
          <section>
            <h2 className="mb-3 text-2xl">{t.aboutThisJob}</h2>
            <RichText text={job.description} />
          </section>
          {job.howToApply && (
            <section>
              <h2 className="mb-3 text-2xl">{t.howToApply}</h2>
              <RichText text={job.howToApply} />
            </section>
          )}
        </div>
        <aside className="max-lg:order-first lg:space-y-10">
          <section>
            <h2 className="mb-3 text-2xl">{t.importantDates}</h2>
            <dl className="border-y-2 border-ink">
              {job.startDate && <DateRow label={t.startDate} value={date(job.startDate)} />}
              <DateRow label={t.lastDate} value={job.lastDate ? date(job.lastDate) : t.openUntilFilled} />
            </dl>
          </section>
          <section className="max-lg:hidden">
            <Share job={job} t={t} />
          </section>
        </aside>
      </div>

      <section className="mt-10 lg:hidden">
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

function ApplyPanel({ job, t }: { job: JobDetail; t: Dictionary }) {
  return (
    <>
      <ApplyLink job={job} t={t} className="min-h-15 w-full text-xl" />
      <p className="mt-3.5 text-center text-base">{t.opensSite(hostOf(job.applyUrl))}</p>
    </>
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
      <h2 className="mb-3 text-2xl">{t.share}</h2>
      <ShareButtons url={`${SITE_URL}/jobs/${job.slug}`} title={job.title} organisation={job.organisation} />
    </>
  );
}

function DateRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-line py-3 last:border-0">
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
