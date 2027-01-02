import "server-only";
import type { JobDetail } from "@/types/job";
import { ALL_INDIA } from "./filters";
import { SITE_NAME, SITE_URL } from "./site";

export function jobPostingData(job: JobDetail) {
  const text = [job.description, job.howToApply].filter(Boolean).join("\n\n");
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: text
      .split(/\n{2,}/)
      .map((paragraph) => `<p>${escapeHtml(paragraph).replaceAll("\n", "<br>")}</p>`)
      .join(""),
    identifier: { "@type": "PropertyValue", name: SITE_NAME, value: job.slug },
    datePosted: job.publishedAt,
    validThrough: job.lastDate ? `${job.lastDate}T23:59:59+05:30` : undefined,
    hiringOrganization: { "@type": "Organization", name: job.organisation },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressRegion: job.state.code === ALL_INDIA ? undefined : job.state.nameEn,
        addressCountry: "IN",
      },
    },
    totalJobOpenings: job.vacancies ?? undefined,
    qualifications: job.qualifications.map((item) => item.nameEn).join(", "),
    directApply: false,
    url: `${SITE_URL}/jobs/${job.slug}`,
  };
}

export function breadcrumbData(job: JobDetail) {
  return breadcrumbs([
    { name: "Jobs", path: "/jobs" },
    { name: `${job.category.nameEn} jobs`, path: `/jobs?category=${job.category.code}` },
    { name: job.title, path: `/jobs/${job.slug}` },
  ]);
}

export function breadcrumbs(steps: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: steps.map((step, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: step.name,
      item: SITE_URL + step.path,
    })),
  };
}

export function toJsonLd(data: object): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

function escapeHtml(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
