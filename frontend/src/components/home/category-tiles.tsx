import {
  Building2, ClipboardPen, Cog, GraduationCap, Landmark, Laptop, type LucideIcon, Plane, Scale, ShieldCheck,
  Stethoscope, TrainFront, Briefcase,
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
  upsc: Scale,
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
    <ul className="flex flex-wrap gap-2 md:gap-2.5">
      {categories.map((category) => {
        const Icon = ICONS[category.code] ?? Briefcase;
        return (
          <li key={category.code} className="max-sm:w-[calc(50%-0.25rem)]">
            <Link
              href={jobsHref({ category: [category.code] })}
              className="flex min-h-13 items-center gap-2.5 rounded-md bg-soft px-3.5 font-semibold hover:bg-board hover:text-on-board"
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1">{localName(category, language)}</span>
              <span className="font-normal tabular-nums">
                {t.number(category.count)}
                <span className="sr-only"> {t.jobs}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
