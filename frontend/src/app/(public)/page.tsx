import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CategoryTiles } from "@/components/home/category-tiles";
import { ClosingWeek } from "@/components/home/closing-week";
import { LinkList } from "@/components/home/link-list";
import { JobGrid } from "@/components/jobs/job-card";
import { RecentJobs } from "@/components/jobs/recent-jobs";
import { SearchBox } from "@/components/ui/search-box";
import { localName } from "@/i18n";
import { getText } from "@/i18n/server";
import { getFilterMeta, searchJobs } from "@/lib/api";
import { formatDate, todayInIndia } from "@/lib/dates";
import { jobsHref } from "@/lib/filters";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const POPULAR = ["SSC", "Clerk", "Police", "Teacher", "Apprentice"];
const JOBS_PER_DAY = 2;

export default async function HomePage() {
  const { t, language } = await getText();
  const [meta, latest, closing] = await Promise.all([
    getFilterMeta(),
    searchJobs({}, 8, true),
    searchJobs({ closing: "7d", sort: "lastDate" }, 50, true),
  ]);
  const today = todayInIndia();
  const closingJobs = closing.items.filter((job) => job.lastDate !== null && job.lastDate >= today);
  const closingDates = [...new Set(closingJobs.map((job) => job.lastDate as string))];
  const states = meta.states.filter((state) => state.count > 0);

  return (
    <>
      <section className="bg-board text-on-board dark:bg-soft dark:text-ink">
        <div className="wrap pt-8 pb-8 md:pt-14 md:pb-10">
          <h1 className="max-w-3xl text-[2.5rem] leading-[1.05] font-extrabold tracking-tight md:text-6xl dark:text-board">
            {t.heroTitle}
          </h1>
          <p className="mt-3 text-lg md:text-xl">{t.heroText(meta.totalJobs)}</p>
          <div className="mt-6 max-w-3xl">
            <SearchBox />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4">
            <span>{t.popular}</span>
            {POPULAR.map((word) => (
              <Link
                key={word}
                href={jobsHref({ q: word })}
                className="flex min-h-11 items-center font-semibold underline underline-offset-4"
              >
                {word}
              </Link>
            ))}
          </div>
          <div className="mt-6">
            <ClosingWeek jobs={closingJobs} today={today} />
          </div>
        </div>
      </section>

      <Section title={t.browseByCategory}>
        <CategoryTiles categories={meta.categories} />
      </Section>

      <Section title={t.latestJobs} link={{ href: "/jobs", label: t.seeAllLatest }}>
        {latest.items.length > 0 ? <JobGrid jobs={latest.items} today={today} /> : <p>{t.noJobsYet}</p>}
      </Section>

      <Section
        title={t.closingSoon}
        link={{ href: jobsHref({ closing: "7d", sort: "lastDate" }), label: t.seeAllClosing }}
      >
        {closingDates.length === 0 && <p>{t.nothingClosing}</p>}
        <div className="space-y-6">
          {closingDates.map((date) => (
            <div key={date} id={`closing-${date}`}>
              <h3 className="mb-2.5 text-lg">
                {formatDate(date, t.locale, { weekday: "long", day: "numeric", month: "long" })}
              </h3>
              <JobGrid
                jobs={closingJobs.filter((job) => job.lastDate === date).slice(0, JOBS_PER_DAY)}
                today={today}
              />
            </div>
          ))}
        </div>
      </Section>

      <RecentJobs today={today} />

      <Section title={t.browseByQualification}>
        <LinkList
          items={meta.qualifications.map((item) => ({
            href: jobsHref({ qualification: [item.code] }),
            label: localName(item, language),
            count: t.jobsOnDate(item.count),
          }))}
        />
      </Section>

      <Section title={t.browseByState}>
        <LinkList
          items={states.map((item) => ({
            href: jobsHref({ state: [item.code] }),
            label: localName(item, language),
            count: t.jobsOnDate(item.count),
          }))}
        />
      </Section>
    </>
  );
}

function Section({ title, link, children }: { title: string; link?: { href: string; label: string }; children: ReactNode }) {
  return (
    <section className="wrap mt-12 md:mt-16">
      <h2 className="mb-4 text-2xl md:mb-5 md:text-3xl">{title}</h2>
      {children}
      {link && (
        <Link
          href={link.href}
          className="mt-5 inline-flex min-h-12 items-center rounded-md border-2 border-ink px-5 font-semibold hover:bg-soft"
        >
          {link.label}
        </Link>
      )}
    </section>
  );
}
