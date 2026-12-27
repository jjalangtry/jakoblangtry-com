import { describe, expect, it } from "vitest";
import {
  PAGES,
  QUESTIONS,
  SERVICES,
  homeData,
  llms,
  robots,
  servicesData,
  sitemap,
} from "../../src/lib/lab86-facts";

/** Every `@id` that is pointed at, and every one that is described. */
function ids(node, found = { used: new Set(), made: new Set() }) {
  if (Array.isArray(node)) node.forEach((n) => ids(n, found));
  else if (node && typeof node === "object") {
    if (node["@id"])
      (Object.keys(node).length > 1 ? found.made : found.used).add(node["@id"]);
    Object.values(node).forEach((n) => ids(n, found));
  }
  return found;
}

describe("what Lab86 tells search engines", () => {
  it("lets every crawler in and points to the sitemap", () => {
    expect(robots()).toMatch(/^User-agent: \*$/m);
    expect(robots()).not.toMatch(/^Disallow/m);
    expect(robots()).toMatch(/^Sitemap: https:\/\/lab86\.io\/sitemap\.xml$/m);
  });

  it("lists only the public Lab86 pages", () => {
    const xml = new globalThis.DOMParser().parseFromString(
      sitemap(),
      "application/xml",
    );
    expect(xml.querySelector("parsererror")).toBeNull();
    expect([...xml.querySelectorAll("loc")].map((n) => n.textContent)).toEqual(
      PAGES,
    );
    for (const url of PAGES)
      expect(new URL(url).hostname).toMatch(/(^|\.)lab86\.io$/);
  });

  it.each([
    ["home", homeData],
    ["services", servicesData],
  ])("gives the %s page structured data that holds together", (_, data) => {
    expect(data()).not.toContain("<");
    const { used, made } = ids(JSON.parse(data())["@graph"]);
    for (const id of used) expect(made).toContain(id);
  });

  it("says the same things in llms.txt", () => {
    const text = llms();
    expect(text.startsWith("# Lab86\n")).toBe(true);
    for (const { name, what } of SERVICES) {
      expect(text).toContain(name);
      expect(text).toContain(what);
    }
    for (const [q, a] of QUESTIONS) expect(text).toContain(`### ${q}\n\n${a}`);
  });
});
