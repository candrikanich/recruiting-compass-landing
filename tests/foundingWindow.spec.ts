import { describe, it, expect, afterEach, vi } from "vitest";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { clearNuxtState } from "#imports";
import HeroSection from "../components/sections/HeroSection.vue";
import CtaSection from "../components/sections/CtaSection.vue";
import FaqSection from "../components/sections/FaqSection.vue";
import LinksPage from "../pages/links.vue";
import { faqsFor } from "../data/faqs";
import { FOUNDING_CLOSES_AT, isFoundingOpen } from "../data/founding";

// 2027-02-01 00:00 Eastern (UTC-5) is 05:00 UTC.
const LAST_OPEN_MS = Date.parse("2027-02-01T04:59:59Z");
const FIRST_CLOSED_MS = Date.parse("2027-02-01T05:00:00Z");

async function textAt(ms: number, component: object): Promise<string> {
  clearNuxtState("founding-open");
  vi.useFakeTimers({ toFake: ["Date"], now: ms });
  const wrapper = await mountSuspended(component);
  return wrapper.text().replace(/\s+/g, " ");
}

afterEach(() => {
  vi.useRealTimers();
});

describe("founding cutoff constant", () => {
  it("is midnight Eastern at the start of 2027-02-01", () => {
    expect(FOUNDING_CLOSES_AT).toBe(FIRST_CLOSED_MS);
  });

  it("is open one second before and closed at the cutoff", () => {
    expect(isFoundingOpen(LAST_OPEN_MS)).toBe(true);
    expect(isFoundingOpen(FIRST_CLOSED_MS)).toBe(false);
  });
});

describe("FAQ cost answer", () => {
  const cost = (open: boolean) =>
    faqsFor(open).find((f) => f.id === "cost")?.answer ?? "";

  it("while open: still promises free for life by January 31, 2027", () => {
    expect(cost(true)).toContain("It's free right now.");
  });

  it("after close: past tense, existing founding families stay free for life", () => {
    const answer = cost(false);
    expect(answer).toContain(
      "Founding sign-up closed on January 31, 2027. Families who signed up by then keep full access free for life",
    );
    expect(answer).toContain("30-day free trial");
    expect(answer).toContain("$49/year or $6.50/month");
    expect(answer).not.toContain("It's free right now");
    expect(answer).not.toContain("signs up by January 31, 2027");
  });

  it("keeps every other FAQ identical on both sides", () => {
    const rest = (open: boolean) =>
      faqsFor(open).filter((f) => f.id !== "cost");
    expect(rest(false)).toEqual(rest(true));
  });
});

describe("hero, CTA, links and FAQ switch on the cutoff", () => {
  it.each([
    ["hero", HeroSection],
    ["links page", LinksPage],
  ])("%s: open offer before the cutoff", async (_name, component) => {
    const text = await textAt(LAST_OPEN_MS, component);
    expect(text).toContain("Join by January 31, 2027");
    expect(text).not.toContain("30-day free trial");
  });

  it.each([
    ["hero", HeroSection],
    ["links page", LinksPage],
  ])("%s: post-founding offer after the cutoff", async (_name, component) => {
    const text = await textAt(FIRST_CLOSED_MS, component);
    expect(text).toContain("30-day free trial");
    expect(text).not.toMatch(/join by january 31/i);
    expect(text).not.toContain("free for life");
  });

  it("CTA: open offer before the cutoff", async () => {
    const text = await textAt(LAST_OPEN_MS, CtaSection);
    expect(text).toContain("Join as a Founding Family");
    expect(text).toContain("Join by January 31, 2027");
  });

  it("CTA: post-founding offer after the cutoff", async () => {
    const text = await textAt(FIRST_CLOSED_MS, CtaSection);
    expect(text).toContain("Start your free trial");
    expect(text).toContain("30-day free trial, then $99/year");
    expect(text).not.toMatch(/join (as a founding family|by january 31)/i);
    expect(text).not.toContain("After the founding period");
  });

  it("FAQ section: renders the closed cost answer after the cutoff", async () => {
    const text = await textAt(FIRST_CLOSED_MS, FaqSection);
    expect(text).toContain("Founding sign-up closed on January 31, 2027");
    expect(text).not.toContain("It's free right now");
  });
});
