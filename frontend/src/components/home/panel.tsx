import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  title: string;
  text?: string;
  icon: LucideIcon;
  tone?: "lavender" | "yellow";
  children: ReactNode;
}

export function Panel({ title, text, icon: Icon, tone = "lavender", children }: Props) {
  const isYellow = tone === "yellow";
  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className={`flex items-center gap-3 px-4 py-3.5 ${isYellow ? "bg-cream" : "bg-soft"}`}>
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
            isYellow ? "bg-board text-on-board" : "bg-badge text-white"
          }`}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-xl">{title}</h3>
          {text && <p className="text-sm text-muted">{text}</p>}
        </div>
      </div>
      <div className="p-3 sm:p-4">{children}</div>
    </section>
  );
}
