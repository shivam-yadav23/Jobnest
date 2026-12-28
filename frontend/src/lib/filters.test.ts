import { describe, expect, it } from "vitest";
import { countActive, jobsHref, landingPage, NO_FILTERS, parseFilters, toQueryString } from "./filters";

describe("filters in the page address", () => {
  it("reads and writes the same address", () => {
    const query =
      "q=bank+clerk&sector=GOVT&category=banking,ssc&state=bihar&organisation=Indian+Railways&closing=7d&minVacancies=10&age=24&sort=lastDate&page=2";
    const filters = parseFilters(Object.fromEntries(new URLSearchParams(query)));
    expect(toQueryString(filters)).toBe(query);
    expect(countActive(filters)).toBe(8);
  });

  it("accepts repeated values from a plain form", () => {
    expect(parseFilters({ category: ["banking", "ssc", "ssc"] }).category).toEqual(["banking", "ssc"]);
  });

  it("ignores values it does not understand", () => {
    const bad = { sector: "OTHER", category: "<script>", age: "abc", page: "-1", sort: "x", closing: "2d" };
    expect(parseFilters(bad)).toEqual(NO_FILTERS);
  });

  it("swaps a reversed vacancy range", () => {
    expect(parseFilters({ minVacancies: "500", maxVacancies: "10" })).toMatchObject({
      minVacancies: 10,
      maxVacancies: 500,
    });
  });

  it("leaves defaults out of the address", () => {
    expect(jobsHref()).toBe("/jobs");
    expect(jobsHref({ category: ["ssc"] })).toBe("/jobs?category=ssc");
  });

  it("recognises pages that search engines should list", () => {
    expect(landingPage(parseFilters({ state: "bihar" }))).toEqual({ key: "state", code: "bihar" });
    expect(landingPage(parseFilters({ state: "bihar", age: "20" }))).toBeNull();
    expect(landingPage(parseFilters({ state: "bihar", page: "2" }))).toBeNull();
    expect(landingPage(NO_FILTERS)).toBeNull();
  });
});
