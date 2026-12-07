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
];

const USER_FACING_FILES = [
  ...FOUNDING_PROMISE_FILES,
  "data/faqs.ts",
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
});
