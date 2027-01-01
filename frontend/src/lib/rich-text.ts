export type Block =
  | { type: "text"; text: string }
  | { type: "list"; items: string[] }
  | { type: "steps"; items: string[] }
  | { type: "table"; rows: [name: string, count: string][] };

const NUMBERED = /^\d+[.)]\s+/;
const BULLET = /^[-*•]\s+/;
const COUNT = /^(.+):\s*(\d[\d,]*)$/;

type Kind = "text" | "list" | "steps";

export function parseBlocks(text: string): Block[] {
  const groups: { kind: Kind; lines: string[] }[] = [];
  for (const paragraph of text.replace(/\r/g, "").split(/\n\s*\n/)) {
    let last: (typeof groups)[number] | undefined;
    for (const line of paragraph.split("\n").map((item) => item.trim()).filter(Boolean)) {
      const kind: Kind = NUMBERED.test(line) ? "steps" : BULLET.test(line) ? "list" : "text";
      if (last?.kind !== kind) groups.push((last = { kind, lines: [] }));
      last.lines.push(line);
    }
  }
  return groups.map(({ kind, lines }) => {
    if (kind === "text") return { type: "text", text: lines.join("\n") };
    const items = lines.map((line) => line.replace(kind === "steps" ? NUMBERED : BULLET, ""));
    const counts = items.map((item) => COUNT.exec(item));
    if (kind === "list" && items.length > 1 && counts.every((match) => match !== null)) {
      return { type: "table", rows: counts.map((match) => [match[1], match[2]]) };
    }
    return { type: kind, items };
  });
}
