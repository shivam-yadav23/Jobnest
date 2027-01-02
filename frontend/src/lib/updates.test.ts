import { describe, expect, it } from "vitest";
import { isNew, updateHref, updatesHref } from "./updates";

describe("updates", () => {
  it("builds links for each section", () => {
    expect(updateHref({ type: "ADMIT_CARD", slug: "ssc-cgl" })).toBe("/admit-cards/ssc-cgl");
    expect(updatesHref("RESULT")).toBe("/results");
    expect(updatesHref("ANSWER_KEY", { q: "ssc clerk", page: 2 })).toBe("/answer-keys?q=ssc+clerk&page=2");
  });

  it("marks an update as new for three days in Indian time", () => {
    expect(isNew("2027-01-01T19:00:00Z", "2027-01-04")).toBe(true);
    expect(isNew("2027-01-01T18:00:00Z", "2027-01-04")).toBe(false);
  });
});
