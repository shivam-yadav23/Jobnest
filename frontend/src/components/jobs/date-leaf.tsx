"use client";

import { useText } from "@/i18n/client";
import { daysUntil, formatDate, type Urgency, urgencyOf } from "@/lib/dates";

const BAND: Record<Urgency, string> = {
  open: "bg-safe",
  safe: "bg-safe",
  soon: "bg-soon",
  urgent: "bg-urgent",
  closed: "bg-closed",
};

interface Props {
  date: string | null;
  today: string;
  size?: "normal" | "large";
}

export function DateLeaf({ date, today, size = "normal" }: Props) {
  const { t } = useText();
  const band = BAND[urgencyOf(date, today)];
  const large = size === "large";
  const month = date === null ? t.lastDate : formatDate(date, t.locale, { month: "short" });
  const status = date === null ? t.open : t.shortDaysLeft(daysUntil(date, today));
  const spoken =
    date === null ? t.openUntilFilled : `${t.lastDate}: ${formatDate(date, t.locale)}. ${t.daysLeft(daysUntil(date, today))}`;

  return (
    <div className={`shrink-0 self-start text-center ${large ? "w-28" : "w-[4.75rem]"}`}>
      <span className="sr-only">{spoken}</span>
      <div aria-hidden="true" className="overflow-hidden rounded-md border border-line bg-surface">
        <div className={`${band} px-1 pt-1 pb-0.5 leading-tight font-semibold text-white ${large ? "text-lg" : "text-sm"}`}>
          {month}
        </div>
        <div className={`pt-2 pb-1 leading-none font-extrabold tabular-nums ${large ? "text-6xl" : "text-4xl"}`}>
          {date === null ? "–" : Number(date.slice(8))}
        </div>
        <div className={`${band} px-0.5 pt-1 pb-0.5 leading-tight font-semibold text-white ${large ? "text-base" : "text-[0.8125rem]"}`}>
          {status}
        </div>
      </div>
    </div>
  );
}
