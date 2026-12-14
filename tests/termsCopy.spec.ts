import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(dir, "../pages/legal/terms.vue"), "utf8");

// Prettier re-wraps template text, so compare on the rendered wording only.
const termsText = source
  .slice(source.indexOf("<template>"), source.lastIndexOf("</template>"))
  .replace(/<!--[\s\S]*?-->/g, "")
  .replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&")
  .replace(/\s+/g, " ");

// The web app (recruiting-compass-web) and the iOS app (TermsOfServiceView.swift)
// carry their own copies of this contact block — keep them identical.
describe("terms of service contact block", () => {
  it("shows the company mailing address", () => {
    expect(termsText).toContain(
      "The Recruiting Compass LLC 34125 Center Ridge Rd #1012 North Ridgeville, OH 44039",
    );
  });

  it("no longer shows the placeholder address", () => {
    expect(source).not.toContain("Olmsted Township");
  });
});

// The app no longer calculates a numeric "Fit Score". It shows a personal-fit
// pill (location, campus size, cost) and SAT/ACT academic signals, which still
// need the not-a-guarantee disclaimer.
describe("terms of service fit disclaimer", () => {
  it("describes fit signals, not a Fit Score", () => {
    expect(termsText).not.toMatch(/fit scores?/i);
    expect(termsText).toContain("16. Fit Signals Disclaimer");
  });

  it("says fit signals are not a guarantee of admission", () => {
    expect(termsText).toContain(
      "Fit signals are not an official assessment, guarantee of admission, scholarship offer, or endorsement by any institution or athletic program.",
    );
  });
});

// The landing copy had fallen behind the web app's (no §22, no consent for
// 13 to 17, no arbitration opt-out) while carrying the same date. It is now a
// copy of recruiting-compass-web pages/legal/terms.vue; keep them identical.
describe("terms of service matches the web app's", () => {
  it.each([
    "22. Subscriptions and Payments",
    "Athletes aged 13 to 17 may use the Service only with the consent and supervision of a parent or legal guardian.",
    "Your right to opt out:",
    "Only a parent or guardian who is 18 or older can buy a subscription.",
    "Last Updated: December 14, 2026",
    "each added player adds $49/year or $6.50/month, rounded to the nearest App Store price.",
    "Plans cover one or two players. For three or more players, email support@therecruitingcompass.com and we will work out a plan with you.",
    "If you subscribe on our website, the purchase is processed by our payment processor, Stripe, and you are charged when you confirm the purchase.",
    "We handle refunds for purchases made on our website.",
    "Whether you subscribe through our website or the App Store, we will give existing subscribers at least 30 days' notice before a price change takes effect.",
  ])("states: %s", (sentence) => {
    expect(termsText).toContain(sentence);
  });
});
