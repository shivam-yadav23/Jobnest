import type { ReactNode } from "react";

const NUMBERED = /^\d+[.)]\s+/;
const BULLET = /^[-*•]\s+/;

export function RichText({ text }: { text: string }) {
  return (
    <div className="max-w-[70ch] space-y-4">
      {text
        .split(/\n{2,}/)
        .filter((block) => block.trim())
        .map((block, index) => (
          <Block key={index} lines={block.split("\n").filter((line) => line.trim())} />
        ))}
    </div>
  );
}

function Block({ lines }: { lines: string[] }): ReactNode {
  if (lines.every((line) => NUMBERED.test(line))) {
    return (
      <ol className="list-decimal space-y-2 pl-6 marker:font-bold">
        {lines.map((line, index) => (
          <li key={index}>{line.replace(NUMBERED, "")}</li>
        ))}
      </ol>
    );
  }
  if (lines.every((line) => BULLET.test(line))) {
    return (
      <ul className="list-disc space-y-2 pl-6">
        {lines.map((line, index) => (
          <li key={index}>{line.replace(BULLET, "")}</li>
        ))}
      </ul>
    );
  }
  return <p className="whitespace-pre-line">{lines.join("\n")}</p>;
}
