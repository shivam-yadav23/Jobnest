import { describe, expect, it } from "vitest";
import { checkJob, readJobForm } from "./job-form";

function form(changes: Record<string, string> = {}): FormData {
  const data = new FormData();
  const values = {
    title: " Clerk ",
    organisation: "Test Office",
    sector: "GOVT",
    category: "ssc",
    qualifications: "graduate",
    state: "delhi",
    vacancies: "",
    ageMin: "18",
    ageMax: "30",
    salary: "  ",
    lastDate: "2026-06-20",
    applyUrl: "https://example.com/apply",
    description: "Details",
    ...changes,
  };
  Object.entries(values).forEach(([name, value]) => data.set(name, value));
  return data;
}

const check = (changes: Record<string, string>, publish = false) =>
  checkJob(readJobForm(form(changes), null, publish), "2026-06-15");

describe("job form", () => {
  it("trims text and turns empty fields into null", () => {
    const job = readJobForm(form(), "notice-1", true);
    expect(job).toMatchObject({
      title: "Clerk", salary: null, vacancies: null, ageMin: 18, startDate: null, externalRef: "notice-1", publish: true,
    });
    expect(checkJob(job, "2026-06-15")).toEqual({});
  });

  it("reports each problem on its own field", () => {
    expect(Object.keys(check({ title: "", ageMax: "10", applyUrl: "example.com", vacancies: "0" })).sort()).toEqual([
      "ageMax", "applyUrl", "title", "vacancies",
    ]);
    expect(check({ applyUrl: "javascript:alert(1)" })).toHaveProperty("applyUrl");
    expect(check({ startDate: "2026-06-21" })).toHaveProperty("lastDate");
  });

  it("allows a past last date in a draft but not when publishing", () => {
    expect(check({ lastDate: "2026-06-14" })).toEqual({});
    expect(check({ lastDate: "2026-06-14" }, true)).toHaveProperty("lastDate");
    expect(check({ lastDate: "2026-06-15" }, true)).toEqual({});
  });
});
