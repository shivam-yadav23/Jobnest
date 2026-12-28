import Link from "next/link";

interface Item {
  href: string;
  label: string;
  count: string;
}

export function LinkList({ items }: { items: Item[] }) {
  return (
    <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <li key={item.href} className="border-b border-line">
          <Link href={item.href} className="flex min-h-12 items-center justify-between gap-4 hover:underline">
            <span className="font-semibold">{item.label}</span>
            <span className="text-muted tabular-nums">{item.count}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
