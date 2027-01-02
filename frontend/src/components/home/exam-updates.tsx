import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { UpdateList } from "@/components/updates/update-list";
import { getText } from "@/i18n/server";
import { searchUpdates } from "@/lib/api";
import { UPDATE_ICONS, UPDATE_PATHS, UPDATE_TYPES } from "@/lib/updates";
import type { UpdateSummary, UpdateType } from "@/types/update";
import { Panel } from "./panel";

const SHOWN = 20;

export async function ExamUpdates() {
  const [{ t }, ...lists] = await Promise.all([getText(), ...UPDATE_TYPES.map(latest)]);
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {UPDATE_TYPES.map((type, index) => {
        const text = t.updates[type];
        const updates = lists[index];
        return (
          <Panel key={type} title={text.title} icon={UPDATE_ICONS[type]}>
            {updates.length > 0 ? (
              <>
                <div className="scroll-box max-h-[28rem] lg:max-h-[34rem]" role="region" aria-label={text.title} tabIndex={0}>
                  <UpdateList updates={updates} compact />
                </div>
                <Link
                  href={UPDATE_PATHS[type]}
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-lg border border-control px-4 font-semibold hover:border-ink"
                >
                  {text.seeAll}
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <p className="text-muted">{text.empty}</p>
            )}
          </Panel>
        );
      })}
    </div>
  );
}

async function latest(type: UpdateType): Promise<UpdateSummary[]> {
  try {
    return (await searchUpdates({ type }, SHOWN)).items;
  } catch (error) {
    console.error("Could not load the latest updates", error);
    return [];
  }
}
