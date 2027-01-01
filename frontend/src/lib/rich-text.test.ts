import { describe, expect, it } from "vitest";
import { parseBlocks } from "./rich-text";

describe("parseBlocks", () => {
  it("turns a list of counts into a table and keeps the line above it", () => {
    expect(parseBlocks("Posts:\n- Nurse: 1,355\n- Clerk: 7\n\nAsk first.")).toEqual([
      { type: "text", text: "Posts:" },
      { type: "table", rows: [["Nurse", "1,355"], ["Clerk", "7"]] },
      { type: "text", text: "Ask first." },
    ]);
  });

  it("keeps a list when one line is not a count", () => {
    expect(parseBlocks("- Fitter: 33\n- Exam: 7 February 2027")).toEqual([
      { type: "list", items: ["Fitter: 33", "Exam: 7 February 2027"] },
    ]);
  });

  it("reads numbered steps and drops empty lines", () => {
    expect(parseBlocks("1. Open\r\n2) Pay\n\n \n")).toEqual([{ type: "steps", items: ["Open", "Pay"] }]);
  });
});
