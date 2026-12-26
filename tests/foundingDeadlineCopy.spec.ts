import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = dirname(fileURLToPath(import.meta.url));
const read = (p: string) =>
  readFileSync(join(dir, "..", p), "utf8").replace(/\s+/g, " ");

const FOUNDING_PROMISE_FILES = [
  "components/sections/HeroSection.vue",
  "components/sections/CtaSection.vue",
  "pages/links.vue",
  "data/faqs.ts",
];

const USER_FACING_FILES = [
  ...FOUNDING_PROMISE_FILES,
  "pages/index.vue",
  "pages/legal/terms.vue",
];

describe("founding window is one rule: through January 31, 2027", () => {
  it.each(FOUNDING_PROMISE_FILES)(
    "%s states the January 31, 2027 deadline",
    (file) => {
      expect(read(file)).toContain("January 31, 2027");
    },
  );

  it.each(USER_FACING_FILES)(
    "%s has no family cap or December 31 cutoff",
    (file) => {
      const src = read(file);
      expect(src).not.toMatch(/100 families/i);
      expect(src).not.toMatch(/Dec(ember|\.)? 31/i);
    },
  );

  // Each changed string is pinned on its own so reverting one cannot hide
  // behind another that still carries the date.
  it.each([
    [
      "components/sections/HeroSection.vue",
      "Join by January 31, 2027 as a Founding Family and get full access",
    ],
    [
      "pages/links.vue",
      "Join by January 31, 2027 as a Founding Family and get full access",
    ],
    [
      "components/sections/CtaSection.vue",
      "Families who join by January 31, 2027 keep full access free for life, for as long as the family account stays active and we offer the service.",
    ],
    [
      "components/sections/CtaSection.vue",
      "Join by January 31, 2027. No card required. It stays free for as long as your family account stays active and we offer the service.",
    ],
    [
      "data/faqs.ts",
      "Every family that signs up by January 31, 2027 keeps full access free for life, for as long as the family account stays active and we offer the service.",
    ],
  ])("%s contains: %s", (file, text) => {
    expect(read(file)).toContain(text);
  });

  it.each(FOUNDING_PROMISE_FILES)(
    "%s never says free for life without the Terms 22(a) condition (web#2465)",
    (file) => {
      const text = read(file).replace(/<[^>]+>/g, "");
      const claims = text.match(/free for life(?!")/g) ?? [];
      const conditioned =
        text.match(
          /free for life, for as long as (the|your) family account stays active and we offer the service/g,
        ) ?? [];
      expect(claims.length).toBeGreaterThan(0);
      expect(conditioned).toHaveLength(claims.length);
      expect(text).not.toMatch(/no catch/i);
    },
  );

  it("FAQ no longer promises free-for-life with an open-ended founding period", () => {
    expect(read("data/faqs.ts")).not.toContain("during our founding period");
  });
});
