import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const text = readFileSync(
  resolve(__dirname, "../public/.well-known/security.txt"),
  "utf8",
);
const field = (name: string) =>
  new RegExp(`^${name}: (.+)$`, "m").exec(text)?.[1];

const DAY = 24 * 60 * 60 * 1000;

describe("security.txt", () => {
  it("gives a contact address", () => {
    expect(field("Contact")).toMatch(/^mailto:\S+@therecruitingcompass\.com$/);
  });

  // Fails a month early on purpose: check the contact address still works, then
  // move Expires forward by up to a year here and in the web app's copy.
  it("has at least 30 days left before it expires", () => {
    const daysLeft = (Date.parse(field("Expires") ?? "") - Date.now()) / DAY;

    expect(daysLeft).toBeGreaterThan(30);
  });
});
