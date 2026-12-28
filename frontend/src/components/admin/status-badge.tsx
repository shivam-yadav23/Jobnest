import type { AdminStatus } from "@/types/admin";

const LOOK: Record<AdminStatus, { label: string; color: string }> = {
  DRAFT: { label: "Draft", color: "bg-board text-on-board" },
  LIVE: { label: "Live", color: "bg-safe text-white" },
  EXPIRED: { label: "Expired", color: "bg-closed text-white" },
};

export function StatusBadge({ status }: { status: AdminStatus }) {
  const { label, color } = LOOK[status];
  return <span className={`inline-block rounded px-2 pt-1 pb-0.5 text-sm leading-tight font-semibold ${color}`}>{label}</span>;
}
