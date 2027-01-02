import { ArrowRight, BriefcaseBusiness, ChevronDown, Clock, GraduationCap, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrowseLinks } from "@/components/home/browse-links";
import { CategoryTiles } from "@/components/home/category-tiles";
import { ExamUpdates } from "@/components/home/exam-updates";
import { Hero } from "@/components/home/hero";
import { Panel } from "@/components/home/panel";
import { JobGrid } from "@/components/jobs/job-card";
import { RecentJobs } from "@/components/jobs/recent-jobs";
import { localName } from "@/i18n";
import { getText } from "@/i18n/server";
import { getFilterMeta, searchJobs } from "@/lib/api";
import { formatDate, todayInIndia } from "@/lib/dates";
import { jobsHref } from "@/lib/filters";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const LATEST_JOBS = 8;
const STATES_SHOWN = 6;

export default async function HomePage() {
  const { t, language } = await getText();
  const [meta, latest, closing] = await Promise.all([
    getFilterMeta(),
    searchJobs({}, LATEST_JOBS, true),
    searchJobs({ closing: "7d", sort: "lastDate" }, 50, true),
  ]);
  const today = todayInIndia();
  const closingJobs = closing.items.filter((job) => job.lastDate !== null && job.lastDate >= today);
  const closingDates = [...new Set(closingJobs.map((job) => job.lastDate as string))];

  const qualifications = meta.qualifications.map((item) => ({
    href: jobsHref({ qualification: [item.code] }),
    label: localName(item, language),
    count: t.jobsOnDate(item.count),
  }));
  const states = meta.states
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count)
    .map((item) => ({
      href: jobsHref({ state: [item.code] }),
      label: localName(item, language),
      count: t.jobsOnDate(item.count),
    }));
  const moreStates = states.slice(STATES_SHOWN);

  return (
    <>
      <Hero openJobs={meta.totalJobs} closingJobs={closingJobs} today={today} />

      <Section
        label={t.exploreJobs}
        title={t.browseByCategory}
        text={t.categoryText}
        action={
          <Link
            href="/jobs"
            className="flex min-h-11 items-center gap-2 rounded-lg border border-control bg-surface px-4 font-semibold text-link hover:border-ink"
          >
            {t.seeAllLatest}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        }
      >
        <CategoryTiles categories={meta.categories} />
      </Section>

      <Section label={t.jobUpdates} title={t.latestAndClosing} text={t.latestAndClosingText}>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Panel title={t.latestJobs} text={t.latestJobsText} icon={BriefcaseBusiness}>
            {latest.items.length > 0 ? (
              <JobGrid jobs={latest.items} today={today} heading="h4" single />
            ) : (
              <p className="text-muted">{t.noJobsYet}</p>
            )}
            <PanelLink href="/jobs">{t.seeAllLatest}</PanelLink>
          </Panel>

          <Panel title={t.closingSoon} text={t.closingSoonText} icon={Clock} tone="yellow">
            {closingDates.length > 0 ? (
              <div className="space-y-5">
                {closingDates.map((date) => {
                  const jobs = closingJobs.filter((job) => job.lastDate === date);
                  return (
                    <div key={date} id={`closing-${date}`}>
                      <p className="mb-2 flex items-center justify-between gap-4 font-bold">
                        {formatDate(date, t.locale, { weekday: "long", day: "numeric", month: "long" })}
                        <span className="shrink-0 rounded-md bg-soft px-2 py-0.5 text-sm font-semibold">{t.jobsOnDate(jobs.length)}</span>
                      </p>
                      <JobGrid jobs={jobs.slice(0, 1)} today={today} heading="h4" single />
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-muted">{t.nothingClosing}</p>
            )}
            {closingDates.length > 0 ? (
              <PanelLink href={jobsHref({ closing: "7d", sort: "lastDate" })} isMain>
                {t.seeAllClosing}
              </PanelLink>
            ) : (
              <PanelLink href={jobsHref({ sort: "lastDate" })}>{t.seeByLastDate}</PanelLink>
            )}
          </Panel>
        </div>
      </Section>

      <Section label={t.afterYouApply} title={t.examUpdates} text={t.examUpdatesText}>
        <ExamUpdates />
      </Section>

      <Section label={t.narrowSearch} title={t.jobsThatFit}>
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
          <Panel title={t.browseByQualification} icon={GraduationCap}>
            <BrowseLinks items={qualifications} columns={2} />
          </Panel>
          <Panel title={t.browseByState} icon={MapPin}>
            {states.length > 0 ? (
              <BrowseLinks items={states.slice(0, STATES_SHOWN)} />
            ) : (
              <p className="text-muted">{t.noStates}</p>
            )}
            {moreStates.length > 0 && (
              <details className="group mt-2">
                <summary className="flex min-h-12 items-center gap-2 font-semibold text-link group-open:mb-2">
                  {t.moreStates(moreStates.length)}
                  <ChevronDown className="size-4 group-open:rotate-180" aria-hidden="true" />
                </summary>
                <BrowseLinks items={moreStates} />
              </details>
            )}
          </Panel>
        </div>
      </Section>

      <RecentJobs today={today} />
    </>
  );
}

function Section({ label, title, text, action, children }: {
  label: string;
  title: string;
  text?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="wrap mt-12 md:mt-14">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold tracking-wider text-link uppercase">
            <span className="h-0.5 w-4 bg-board" aria-hidden="true" />
            {label}
          </p>
          <h2 className="mt-1 text-2xl md:text-3xl">{title}</h2>
          {text && <p className="mt-1 text-muted">{text}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function PanelLink({ href, isMain = false, children }: { href: string; isMain?: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg px-4 font-semibold ${
        isMain ? "bg-board text-on-board hover:brightness-95" : "border border-control hover:border-ink"
      }`}
    >
      {children}
      <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
    </Link>
  );
}
