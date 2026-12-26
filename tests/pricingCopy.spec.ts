import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = dirname(fileURLToPath(import.meta.url));
const read = (p: string) => readFileSync(join(dir, "..", p), "utf8");

const forbidden = [
  /sibling (players?|athletes?)/i,
  /first (player|athlete)/i,
  /additional sibling/i,
  /every member/i,
  /billed per family/i,
];

describe("pricing copy is consistent", () => {
  const faqAnswer =
    "It's free right now. Every family that signs up by January 31, 2027 keeps full access free for life, for as long as the family account stays active and we offer the service. No card required. A parent who joined by that date and is still in a founding family can add another athlete's family later, and it's free on the same terms. After the founding window closes, new families get a 30-day free trial, then pricing is per athlete: $99/year or $12.99/month for one athlete, and $147.99/year or $19.49/month for two athletes. These are US prices. For three or more athletes, email support@therecruitingcompass.com.";

  it("FAQ answer is the shared canonical copy", () => {
    expect(read("data/faqs.ts")).toContain(faqAnswer);
  });

  it("a founding parent's later families follow Terms 22(a), with no sibling cutoff", () => {
    const rule =
      "A parent who joined by that date and is still in a founding family can add another athlete's family later, and it's free on the same terms.";
    for (const file of [
      "data/faqs.ts",
      "pages/index.vue",
      "components/sections/CtaSection.vue",
      "components/sections/FaqSection.vue",
      "components/sections/HeroSection.vue",
    ]) {
      expect(read(file)).not.toMatch(/sibling (players?|athletes?|famil)/i);
    }
    expect(read("data/faqs.ts")).toContain(rule);
  });

  it("price copy covers one and two athletes and is free of forbidden wording in FAQ data and CTA", () => {
    const price =
      "$99/year or $12.99/month for one athlete, and $147.99/year or $19.49/month for two athletes. These are US prices. For three or more athletes, email support@therecruitingcompass.com.";
    expect(read("data/faqs.ts")).toContain(price);
    const cta = read("components/sections/CtaSection.vue").replace(/\s+/g, " ");
    const ctaPrice =
      "$99/year or $12.99/month for one athlete, and $147.99/year or $19.49/month for two athletes.";
    expect(cta).toContain(ctaPrice);
    expect(cta).not.toMatch(/\$49|sibling's family/);
    // Both the founding-open and founding-closed variants carry the price.
    const count = (text: string, part: string) => text.split(part).length - 1;
    expect(count(read("data/faqs.ts"), price)).toBe(2);
    expect(count(cta, ctaPrice)).toBe(2);
    for (const text of [read("data/faqs.ts"), cta]) {
      for (const pattern of forbidden) expect(text).not.toMatch(pattern);
    }
  });

  it("no stale pricing lines remain", () => {
    for (const file of [
      "pages/index.vue",
      "data/faqs.ts",
      "components/sections/FaqSection.vue",
      "components/sections/CtaSection.vue",
    ]) {
      const src = read(file);
      expect(src).not.toContain("still finalizing pricing");
      expect(src).not.toContain(
        "Special pricing for early survey participants",
      );
      expect(src).not.toContain('price: "0"');
    }
  });

  it("pricing is per athlete and no copy says one account tracks several athletes", () => {
    for (const file of ["data/faqs.ts", "components/sections/CtaSection.vue"]) {
      const src = read(file);
      expect(src).not.toContain("for the whole family");
      expect(src).not.toMatch(
        /more than one athlete\.|can also track more than one athlete/,
      );
    }
  });

  it("CTA card advertises free for life", () => {
    expect(read("components/sections/CtaSection.vue")).toContain(
      "Free for life",
    );
  });
});
