const NOTICES: Record<string, string> = {
  draft: "Job saved as a draft. Visitors cannot see it yet.",
  published: "Job published. It is on the site now.",
  deleted: "Job deleted.",
  "update-draft": "Saved as a draft. Visitors cannot see it yet.",
  "update-published": "Published. It is on the site now.",
  "update-deleted": "Entry deleted.",
};

export function Notice({ name }: { name: string | undefined }) {
  const text = name ? NOTICES[name] : undefined;
  if (!text) return null;
  return (
    <p role="status" className="mb-5 rounded-md border-l-8 border-safe bg-soft px-4 py-3 font-semibold">
      {text}
    </p>
  );
}
