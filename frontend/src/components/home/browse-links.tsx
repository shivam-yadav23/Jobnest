import { ArrowRight } from "lucide-react";
import Link from "next/link";

export interface BrowseItem {
  href: string;
  label: string;
  count: string;
}

export function BrowseLinks({ items, columns = 1 }: { items: BrowseItem[]; columns?: 1 | 2 }) {
  return (
    <ul className={`grid gap-2 ${columns === 2 ? "sm:grid-cols-2" : ""}`}>
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            className="flex min-h-12 items-center gap-3 rounded-lg border border-transparent bg-soft px-3.5 hover:border-ink"
          >
            <span className="min-w-0 flex-1 font-semibold">{item.label}</span>
            <span className="text-sm tabular-nums">{item.count}</span>
            <ArrowRight className="size-4 shrink-0 text-link" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
