"use client";

import { useText } from "@/i18n/client";
import { daysUntil, formatDate, type Urgency, urgencyOf } from "@/lib/dates";

const COLOR: Record<Urgency, { box: string; month: string; day: string; text: string }> = {
  open: { box: "bg-soft", month: "text-link", day: "text-ink", text: "text-open-text" },
  safe: { box: "bg-soft", month: "text-link", day: "text-ink", text: "text-safe-text" },
  soon: { box: "bg-cream", month: "text-soon-text", day: "text-ink", text: "text-soon-text" },
  urgent: { box: "bg-blush", month: "text-urgent-text", day: "text-urgent-text", text: "text-urgent-text" },
  closed: { box: "bg-soft", month: "text-muted", day: "text-muted", text: "text-closed-text" },
};

const SIZE = {
  normal: {
    width: "w-[4.5rem] sm:w-20",
    box: "h-[4.5rem] rounded-xl",
    month: "text-[0.8125rem]",
    label: "text-[0.6875rem]",
    day: "text-3xl",
    status: "mt-1.5 text-xs sm:text-[0.8125rem]",
  },
  hero: {
    width: "w-20 rounded-2xl bg-week px-1 py-3 md:w-28 md:py-4",
    box: "",
    month: "text-[0.8125rem] md:text-base",
    label: "text-[0.6875rem] md:text-[0.9375rem]",
    day: "text-3xl md:text-5xl",
    status: "mt-1.5 text-xs md:mt-2 md:text-base",
  },
};

interface Props {
  date: string | null;
  today: string;
  size?: keyof typeof SIZE;
}

export function DateLeaf({ date, today, size = "normal" }: Props) {
  const { t } = useText();
  const color = COLOR[urgencyOf(date, today)];
  const look = SIZE[size];
  const status = date === null ? t.open : t.shortDaysLeft(daysUntil(date, today));
  const spoken =
    date === null ? t.openUntilFilled : `${t.lastDate}: ${formatDate(date, t.locale)}. ${t.daysLeft(daysUntil(date, today))}`;

  return (
    <div className={`shrink-0 self-start text-center ${look.width}`}>
      <span className="sr-only">{spoken}</span>
      <div aria-hidden="true">
        <div className={`flex flex-col items-center justify-center gap-1 ${look.box} ${size === "hero" ? "" : color.box}`}>
          <span
            className={`leading-tight font-bold whitespace-nowrap ${color.month} ${
              date === null ? look.label : `uppercase tracking-wide ${look.month}`
            }`}
          >
            {date === null ? t.lastDate : formatDate(date, t.locale, { month: "short" })}
          </span>
          <span className={`font-heading leading-none font-extrabold tabular-nums ${look.day} ${color.day}`}>
            {date === null ? "–" : Number(date.slice(8))}
          </span>
        </div>
        <div className={`leading-tight font-bold ${look.status} ${color.text}`}>{status}</div>
      </div>
    </div>
  );
}
