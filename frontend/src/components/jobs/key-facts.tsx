import { Banknote, CalendarClock, ReceiptIndianRupee, Users } from "lucide-react";
import type { Dictionary } from "@/i18n";
import type { JobDetail } from "@/types/job";

export function KeyFacts({ job, t }: { job: JobDetail; t: Dictionary }) {
  const facts = [
    { icon: Users, label: t.vacancies, value: job.vacancies === null ? t.notGiven : t.number(job.vacancies) },
    { icon: Banknote, label: t.salary, value: job.salary ?? t.notGiven },
    { icon: CalendarClock, label: t.ageLimit, value: ageText(job, t) },
    { icon: ReceiptIndianRupee, label: t.fee, value: job.applicationFee ? <Fee text={job.applicationFee} /> : t.notGiven },
  ];
  return (
    <section aria-labelledby="key-facts">
      <h2 id="key-facts" className="sr-only">
        {t.keyFacts}
      </h2>
      <dl className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {facts.map((fact) => (
          <div
            key={fact.label}
            className="relative rounded-2xl border border-line bg-surface p-3.5 max-sm:pt-16 sm:min-h-20 sm:p-4 sm:pl-[4.5rem]"
          >
            <dt className="text-sm text-muted">
              <span className="absolute top-3.5 left-3.5 flex size-10 items-center justify-center rounded-xl bg-soft text-ink sm:top-4 sm:left-4">
                <fact.icon className="size-5" aria-hidden="true" />
              </span>
              {fact.label}
            </dt>
            <dd className="mt-0.5 font-heading text-base leading-snug font-bold break-words sm:text-lg">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** One line per group, like "SC / ST: ₹0", becomes a bullet list. */
function Fee({ text }: { text: string }) {
  const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length < 2) return text;
  return (
    <ul className="list-disc space-y-1 pl-4 font-sans text-base marker:text-muted">
      {lines.map((line, index) => {
        const split = line.lastIndexOf(": ") + 1;
        return (
          <li key={index}>
            <span className="font-medium">{line.slice(0, split)}</span> {line.slice(split).trim()}
          </li>
        );
      })}
    </ul>
  );
}

function ageText(job: JobDetail, t: Dictionary): string {
  if (job.ageMin !== null && job.ageMax !== null) return t.ageRange(job.ageMin, job.ageMax);
  if (job.ageMin !== null) return t.ageFrom(job.ageMin);
  return job.ageMax !== null ? t.ageUpTo(job.ageMax) : t.noAgeLimit;
}
