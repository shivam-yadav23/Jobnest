import {
  ArrowUpRight, Briefcase, Building2, ClipboardPen, Cog, GraduationCap, Landmark, Laptop, LayoutGrid, type LucideIcon,
  Plane, ShieldCheck, Stethoscope, TrainFront, UserStar,
} from "lucide-react";
import Link from "next/link";
import { localName } from "@/i18n";
import { getText } from "@/i18n/server";
import { jobsHref } from "@/lib/filters";
import type { LookupCount } from "@/types/job";

const ICONS: Record<string, LucideIcon> = {
  banking: Landmark,
  railway: TrainFront,
  ssc: ClipboardPen,
  upsc: UserStar,
  police: ShieldCheck,
  defence: Plane,
  teaching: GraduationCap,
  engineering: Cog,
  medical: Stethoscope,
  "state-govt": Building2,
  "private-it": Laptop,
};

export async function CategoryTiles({ categories }: { categories: LookupCount[] }) {
  const { t, language } = await getText();
  return (
    <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
      {categories.map((category) => (
        <li key={category.code}>
          <Tile
            href={jobsHref({ category: [category.code] })}
            icon={ICONS[category.code] ?? Briefcase}
            title={localName(category, language)}
            text={t.jobsOnDate(category.count)}
          />
        </li>
      ))}
      <li>
        <Tile href="/jobs" icon={LayoutGrid} title={t.allJobs} text={t.everyCategory} highlight />
      </li>
    </ul>
  );
}

function Tile({ href, icon: Icon, title, text, highlight = false }: {
  href: string;
  icon: LucideIcon;
  title: string;
  text: string;
  highlight?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex h-full min-h-18 items-center gap-2.5 rounded-xl border p-2.5 hover:border-ink max-[22rem]:flex-col max-[22rem]:items-start sm:gap-3 sm:px-4 ${
        highlight ? "border-soft bg-soft" : "border-line bg-surface"
      }`}
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-lg sm:size-10 ${highlight ? "bg-surface" : "bg-soft"}`}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 leading-snug">
        <span className="block font-bold max-sm:text-[0.9375rem]">{title}</span>
        <span className="block text-sm text-muted tabular-nums">{text}</span>
      </span>
      <ArrowUpRight className="size-5 shrink-0 text-link max-sm:hidden" aria-hidden="true" />
    </Link>
  );
}
