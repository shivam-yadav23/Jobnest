import type { ReactNode } from "react";
import { type Block, parseBlocks } from "@/lib/rich-text";

interface Props {
  text: string;
  columns: [string, string];
}

export function RichText({ text, columns }: Props) {
  return (
    <div className="space-y-3">
      {parseBlocks(text).map((block, index) => (
        <div key={index}>{render(block, columns)}</div>
      ))}
    </div>
  );
}

function render(block: Block, columns: Props["columns"]): ReactNode {
  if (block.type === "table") {
    return (
      <table className="mb-4 w-full border-collapse">
        <thead className="bg-soft text-sm text-muted">
          <tr>
            <th scope="col" className="rounded-l-lg px-3 py-2 text-left font-semibold">
              {columns[0]}
            </th>
            <th scope="col" className="rounded-r-lg px-3 py-2 text-right font-semibold">
              {columns[1]}
            </th>
          </tr>
        </thead>
        <tbody>
          {block.rows.map(([name, count], index) => (
            <tr key={index} className="border-b border-line">
              <td className="px-3 py-2.5 break-words">{name}</td>
              <td className="px-3 py-2.5 text-right font-heading text-lg leading-none font-extrabold tabular-nums">{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  if (block.type === "steps") {
    return (
      <ol className="space-y-3.5">
        {block.items.map((item, index) => (
          <li key={index} className="flex gap-3.5">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-badge font-heading text-sm font-extrabold text-white dark:bg-hero-chip">
              {index + 1}
            </span>
            <span className="max-w-[70ch] min-w-0 pt-1 break-words">{item}</span>
          </li>
        ))}
      </ol>
    );
  }
  if (block.type === "list") {
    return (
      <ul className="max-w-[70ch] list-disc space-y-1.5 pl-5 marker:text-link">
        {block.items.map((item, index) => (
          <li key={index} className="break-words">
            {item}
          </li>
        ))}
      </ul>
    );
  }
  return <p className="max-w-[70ch] break-words whitespace-pre-line">{block.text}</p>;
}
