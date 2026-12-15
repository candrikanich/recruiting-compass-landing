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
    'A family account created on or before January 31, 2027 (Eastern Time) is a "Founding Family." A family account created later also becomes a Founding Family when a parent or guardian joins it who, at that time, is a parent or guardian in a Founding Family they joined on or before that date.',
    "A Founding Family, as described in (a), stays free, including any players added to it.",
    "You can cancel a website subscription at any time through Link, and from the Plan page of your account once that page supports website subscriptions.",
    "If you subscribe on our website, the purchase is handled by Stripe, as described below, and you are charged when you confirm the purchase.",
    "Who handles your payment. It depends on where you subscribe:",
    "iOS app: Apple is the seller and billing party. Your Apple ID is charged, and you manage, cancel, and ask for refunds through Apple.",
    'Our website: Your subscription to The Recruiting Compass is sold through Link, Stripe\'s secure checkout. Stripe, through Stripe Managed Payments, is the merchant of record: it charges your payment method, handles sales tax, and sends your receipts. Your receipt and card statement will show Link (for example, "LINK.COM*" followed by a descriptor). For help with a payment or refund, contact us at support@therecruitingcompass.com first. You can also contact Link support.',
    "Subscription status: RevenueCat manages your subscription status for iOS and website subscriptions, so your plan works on both. It receives purchase and subscription information, never your card number.",
    "For purchases made on our website, contact us at support@therecruitingcompass.com and we will handle your refund. You can also contact Link support.",
    "We will give existing subscribers notice of a price change as required by law and, for App Store subscriptions, by Apple's rules. For subscriptions bought on our website, we will give at least 30 days' notice before a price change takes effect.",
  ])("states: %s", (sentence) => {
    expect(termsText).toContain(sentence);
  });

  it.each([
    "you pay only the added-player price",
    "Whether you subscribe through our website or the App Store",
    "Apple may also ask you to agree to a price increase",
    "is processed by our payment processor",
    "A family account that has a parent or guardian who was a member of a family account on or before January 31, 2027",
    "Checkout may offer Link",
    "at any time from the Plan page of your account",
    "We handle refunds for purchases made on our website.",
  ])("no longer says: %s", (old) => {
    expect(termsText).not.toContain(old);
  });
});
