import type { Metadata } from "next";
import { RecentJobs } from "@/components/jobs/recent-jobs";
import { SavedJobs } from "@/components/jobs/saved-jobs";
import { todayInIndia } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Saved jobs",
  robots: { index: false },
  alternates: { canonical: "/saved" },
};

export default function SavedPage() {
  const today = todayInIndia();
  return (
    <>
      <SavedJobs today={today} />
      <RecentJobs today={today} limit={8} />
    </>
  );
}
