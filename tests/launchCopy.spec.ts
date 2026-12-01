import { describe, it, expect } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { appStoreUrl, webSignupUrl, APP_STORE_ID, SOCIAL } from "../data/site";

const dir = dirname(fileURLToPath(import.meta.url));
const read = (p: string) => readFileSync(join(dir, "..", p), "utf8");

const PAGE_FILES = [
  "components/sections/HeroSection.vue",
  "components/sections/CtaSection.vue",
  "components/sections/FooterSection.vue",
  "components/WaitlistForm.vue",
  "layouts/default.vue",
];

describe("launch copy", () => {
  it("no pre-launch survey or waitlist language remains", () => {
    for (const file of PAGE_FILES) {
      const src = read(file);
      expect(src, file).not.toContain("Take the Survey");
      expect(src, file).not.toContain("Coming Fall 2026");
      expect(src, file).not.toContain("Get notified when we launch");
      expect(src, file).not.toContain("openTypeform");
    }
  });

  it("hero headline says what the product is and who it is for", () => {
    const hero = read("components/sections/HeroSection.vue");
    const h1 = hero.match(/<h1[\s\S]*?<\/h1>/)?.[0] ?? "";
    expect(h1).toContain("College recruiting, organized");
    expect(h1).toContain("for athletes and their families");
    expect(hero).not.toContain("Navigate Your Path");
    expect(hero).not.toContain("typewriter");
  });

  // The headline and subhead are what visitors read in their first seconds,
  // so they paint immediately instead of waiting on an entrance animation.
  it("hero headline and subhead render without a fade-in", () => {
    const hero = read("components/sections/HeroSection.vue");
    const h1Tag = hero.match(/<h1[^>]*>/)?.[0] ?? "";
    const subTag = hero.match(/<p[^>]*hero-subhead[^>]*>/)?.[0] ?? "";
    expect(h1Tag).not.toBe("");
    expect(subTag).not.toBe("");
    expect(h1Tag).not.toContain("fade-in");
    expect(subTag).not.toContain("fade-in");
  });

  it("hero offers only signup actions; the email list sits in the closing CTA", () => {
    expect(read("components/sections/HeroSection.vue")).not.toContain(
      "WaitlistForm",
    );
    expect(read("components/sections/CtaSection.vue")).toContain(
      "<WaitlistForm",
    );
  });

  it("hero does not repeat the brand logo already in the header", () => {
    expect(read("components/sections/HeroSection.vue")).not.toContain(
      "BrandHorizontal",
    );
    expect(read("layouts/default.vue")).toContain("<BrandHorizontal");
  });

  it("timeline PDF lead magnet is hosted at /timeline.pdf", () => {
    expect(existsSync(join(dir, "..", "public/timeline.pdf"))).toBe(true);
  });

  it("every signup link forwards inbound UTM tags", () => {
    for (const file of [
      "components/sections/HeroSection.vue",
      "components/sections/CtaSection.vue",
      "components/sections/FooterSection.vue",
      "layouts/default.vue",
    ]) {
      expect(read(file), file).toContain("useSignupUrl(");
    }
  });

  it("hero and CTA link to web signup", () => {
    expect(read("components/sections/HeroSection.vue")).toContain(
      'useSignupUrl("landing-hero")',
    );
    expect(read("components/sections/CtaSection.vue")).toContain(
      'useSignupUrl("landing-cta")',
    );
  });

  it("footer links every brand social account", () => {
    const footer = read("components/sections/FooterSection.vue");
    expect(footer).toContain("SOCIAL.instagram");
    expect(footer).toContain("SOCIAL.facebook");
    expect(footer).toContain("SOCIAL.x");
    expect(footer).toContain("SOCIAL.tiktok");
  });

  it("footer carries the Logo.dev free-plan attribution link", () => {
    const footer = read("components/sections/FooterSection.vue");
    expect(footer).toContain('href="https://logo.dev"');
    expect(footer).toContain("Logos provided by Logo.dev");
  });

  it("TikTok handle is @therecruitingcompass in the footer link and Organization sameAs", () => {
    const newUrl = "https://www.tiktok.com/@therecruitingcompass";
    expect(SOCIAL.tiktok).toBe(newUrl);
    expect(read("data/site.ts")).not.toContain("the.recruiting.com");
    const config = read("nuxt.config.ts");
    expect(config).toContain(`"${newUrl}"`);
    expect(config).not.toContain("the.recruiting.com");
  });

  it("features list the canonical 19 sports", () => {
    const features = read("components/sections/FeaturesSection.vue");
    const faqSports = read("data/faqs.ts").toLowerCase();
    for (const sport of [
      "Wrestling",
      "Rowing",
      "Water Polo",
      "Cross Country",
      "Beach Volleyball",
      "Golf",
    ]) {
      expect(features).toContain(`"${sport}"`);
      expect(faqSports).toContain(sport.toLowerCase());
    }
    expect(features).not.toContain("(M)");
  });
});

describe("landing page structure", () => {
  const sectionOrder = () =>
    [...read("pages/index.vue").matchAll(/<([A-Z]\w+Section) \/>/g)].map(
      (m) => m[1],
    );

  it("leads with the problem, then the product, and ends on the signup CTA", () => {
    expect(sectionOrder()).toEqual([
      "HeroSection",
      "ProblemSection",
      "FeaturesSection",
      "HowItWorksSection",
      "PlayerParentSection",
      "AppShowcaseSection",
      "FaqSection",
      "CtaSection",
      "FooterSection",
    ]);
  });

  it("folds stats, extra highlights and the sports grid into features", () => {
    for (const removed of [
      "StatsSection",
      "FeatureHighlightsSection",
      "SportsGridSection",
    ]) {
      expect(
        existsSync(join(dir, "..", `components/sections/${removed}.vue`)),
        removed,
      ).toBe(false);
    }
  });

  // The FAQ explains we deliberately don't score athletic or opportunity fit;
  // section copy must not promise one.
  it("no section claims a fit score", () => {
    const sectionsDir = join(dir, "..", "components/sections");
    for (const file of readdirSync(sectionsDir)) {
      expect(read(`components/sections/${file}`), file).not.toMatch(
        /fit scores?/i,
      );
    }
  });
});

describe("site links", () => {
  it("App Store link carries the app id and campaign", () => {
    const url = new URL(appStoreUrl("landing-hero"));
    expect(url.pathname).toBe(`/app/id${APP_STORE_ID}`);
    expect(url.searchParams.get("ct")).toBe("landing-hero");
  });

  it("App Store campaign is capped at Apple's 40 characters", () => {
    const url = new URL(appStoreUrl("x".repeat(60)));
    expect(url.searchParams.get("ct")).toHaveLength(40);
  });

  it("web signup link carries UTM tags", () => {
    const url = new URL(webSignupUrl("landing-hero"));
    expect(url.origin + url.pathname).toBe(
      "https://myrecruitingcompass.com/signup",
    );
    expect(url.searchParams.get("utm_source")).toBe("landing");
    expect(url.searchParams.get("utm_campaign")).toBe("landing-hero");
  });

  it("inbound UTM tags win, with the placement kept as utm_content", () => {
    const url = new URL(
      webSignupUrl(
        "landing-hero",
        "?utm_source=tiktok&utm_medium=social&utm_campaign=bio&x=1",
      ),
    );
    expect(url.searchParams.get("utm_source")).toBe("tiktok");
    expect(url.searchParams.get("utm_medium")).toBe("social");
    expect(url.searchParams.get("utm_campaign")).toBe("bio");
    expect(url.searchParams.get("utm_content")).toBe("landing-hero");
    expect(url.searchParams.has("x")).toBe(false);
  });

  it("direct visits keep the landing attribution", () => {
    const url = new URL(webSignupUrl("landing-cta", ""));
    expect(url.searchParams.get("utm_source")).toBe("landing");
    expect(url.searchParams.get("utm_campaign")).toBe("landing-cta");
    expect(url.searchParams.has("utm_content")).toBe(false);
  });

  it("App Store badge is self-hosted official artwork", () => {
    const badge = read("components/AppStoreBadge.vue");
    expect(badge).toContain('src="/images/app-store-badge.svg"');
    expect(read("public/images/app-store-badge.svg")).toContain(
      "Download_on_the_App_Store_Badge",
    );
  });

  it("recruiting-dates form says who it is for", () => {
    expect(read("components/WaitlistForm.vue")).toContain(
      "For parents and guardians of high school athletes",
    );
  });
});
