import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}

export function Panel({ title, icon: Icon, children }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex items-center gap-3 bg-soft px-4 py-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-badge text-white">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <h3 className="text-xl">{title}</h3>
      </div>
      <div className="p-3 sm:p-4">{children}</div>
    </section>
  );
}
