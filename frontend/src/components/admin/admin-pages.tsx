import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { BUTTON } from "./styles";

interface Props {
  page: number;
  totalPages: number;
  href: (page: number) => string;
}

export function AdminPages({ page, totalPages, href }: Props) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-center gap-3">
      {page > 1 && (
        <Link href={href(page - 1)} className={BUTTON.plain}>
          <ChevronLeft className="size-5" aria-hidden="true" />
          Previous
        </Link>
      )}
      <span>
        Page {page} of {totalPages}
      </span>
      {page < totalPages && (
        <Link href={href(page + 1)} className={BUTTON.plain}>
          Next
          <ChevronRight className="size-5" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
