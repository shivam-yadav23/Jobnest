import { describe, expect, it } from "vitest";
import { addDays, daysUntil, todayInIndia, urgencyOf } from "./dates";

describe("dates", () => {
  it("changes the day at midnight in India", () => {
    expect(todayInIndia(new Date("2026-06-15T18:29:59Z"))).toBe("2026-06-15");
    expect(todayInIndia(new Date("2026-06-15T18:30:00Z"))).toBe("2026-06-16");
  });

  it("counts days across a year end", () => {
    expect(daysUntil("2027-01-02", "2026-12-30")).toBe(3);
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });

  it.each([
    [null, "open"],
    ["2026-06-14", "closed"],
    ["2026-06-15", "urgent"],
    ["2026-06-18", "urgent"],
    ["2026-06-19", "soon"],
    ["2026-06-22", "soon"],
    ["2026-06-23", "safe"],
  ])("rates %s as %s", (date, urgency) => {
    expect(urgencyOf(date, "2026-06-15")).toBe(urgency);
  });
});
