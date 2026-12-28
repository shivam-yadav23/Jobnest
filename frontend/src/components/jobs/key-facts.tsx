import {
  Banknote, Building2, CalendarClock, GraduationCap, IdCard, type LucideIcon, MapPin, ReceiptIndianRupee, Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { type Dictionary, type Language, localName } from "@/i18n";
import type { JobDetail } from "@/types/job";

interface Props {
  job: JobDetail;
  t: Dictionary;
  language: Language;
  action: ReactNode;
}

interface Fact {
  icon: LucideIcon;
  label: string;
  value: string;
}

export function KeyFacts({ job, t, language, action }: Props) {
  const highlights: Fact[] = [
    { icon: Users, label: t.vacancies, value: job.vacancies === null ? t.notGiven : t.number(job.vacancies) },
    { icon: Banknote, label: t.salary, value: job.salary ?? t.notGiven },
    { icon: CalendarClock, label: t.ageLimit, value: ageText(job, t) },
    { icon: ReceiptIndianRupee, label: t.fee, value: job.applicationFee ?? t.notGiven },
  ];
  const details: Fact[] = [
    { icon: IdCard, label: t.post, value: job.title },
    { icon: Building2, label: t.organisation, value: job.organisation },
    {
      icon: GraduationCap,
      label: t.qualification,
      value: job.qualifications.map((item) => localName(item, language)).join(", "),
    },
    { icon: MapPin, label: t.state, value: localName(job.state, language) },
  ];

  return (
    <section aria-labelledby="key-facts" className="overflow-hidden rounded-xl border-2 border-on-board dark:border-line">
      <h2 id="key-facts" className="bg-board px-4 pt-3 pb-2 text-2xl text-on-board md:px-6">
        {t.keyFacts}
      </h2>
      <dl className="grid grid-cols-2 gap-px border-y-2 border-on-board bg-line dark:border-line">
        {highlights.map((fact) => (
          <div key={fact.label} className="bg-surface p-4 md:px-6 md:py-5">
            <dt className="flex items-center gap-2 text-base text-muted">
              <fact.icon className="size-5 shrink-0 text-ink dark:text-board" aria-hidden="true" />
              {fact.label}
            </dt>
            <dd className={`mt-1.5 leading-tight font-extrabold break-words ${valueSize(fact.value)}`}>{fact.value}</dd>
          </div>
        ))}
      </dl>
      <dl className="bg-surface px-4 md:px-6">
        {details.map((fact) => (
          <div key={fact.label} className="flex gap-3 border-b border-line py-3 last:border-0">
            <dt className="flex w-36 shrink-0 items-start gap-2 text-muted md:w-48">
              <fact.icon className="mt-0.5 size-5 shrink-0 text-ink dark:text-board" aria-hidden="true" />
              {fact.label}
            </dt>
            <dd className="min-w-0 font-semibold break-words">{fact.value}</dd>
          </div>
        ))}
      </dl>
      {action && <div className="border-t border-line bg-soft p-4 md:px-6 md:py-5">{action}</div>}
    </section>
  );
}

function valueSize(value: string): string {
  if (value.length <= 8) return "text-3xl md:text-4xl";
  return value.length <= 22 ? "text-xl md:text-2xl" : "text-lg md:text-xl";
}

function ageText(job: JobDetail, t: Dictionary): string {
  if (job.ageMin !== null && job.ageMax !== null) return t.ageRange(job.ageMin, job.ageMax);
  if (job.ageMin !== null) return t.ageFrom(job.ageMin);
  return job.ageMax !== null ? t.ageUpTo(job.ageMax) : t.noAgeLimit;
}
