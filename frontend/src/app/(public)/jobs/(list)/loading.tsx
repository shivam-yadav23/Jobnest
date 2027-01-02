import { JobGridSkeleton } from "@/components/jobs/job-card";

export default function Loading() {
  return (
    <div className="wrap pt-6" role="status" aria-label="Loading jobs">
      <div className="skeleton h-14 w-full" />
      <div className="skeleton mt-4 h-11 w-full" />
      <div className="skeleton mt-8 mb-5 h-8 w-56" />
      <JobGridSkeleton count={12} />
    </div>
  );
}
