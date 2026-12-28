import type { Metadata } from "next";
import { JobForm } from "@/components/admin/job-form";
import { getFilterMeta } from "@/lib/api";
import { todayInIndia } from "@/lib/dates";

export const metadata: Metadata = { title: "Add job" };

export default async function NewJobPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl md:text-4xl">Add job</h1>
      <JobForm meta={await getFilterMeta()} today={todayInIndia()} />
    </>
  );
}
