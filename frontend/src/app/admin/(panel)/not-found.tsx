import Link from "next/link";
import { BUTTON } from "@/components/admin/styles";

export default function AdminNotFound() {
  return (
    <>
      <h1 className="text-3xl">This entry does not exist</h1>
      <p className="mt-3 mb-6 text-muted">It may have been deleted.</p>
      <Link href="/admin/jobs" className={BUTTON.main}>
        Manage jobs
      </Link>
    </>
  );
}
