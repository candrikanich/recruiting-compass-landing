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
    "A parent or guardian must agree to these Terms on the minor's behalf by confirming the minor's account, either through the link we email them or in the app, or by inviting the minor to their family from an account with a verified email address.",
    "Last Updated: January 1, 2027",
    "you can view and export your data and mark tasks complete, but you cannot add or change your other recruiting information. Your public athlete profile is hidden while your subscription is inactive and returns when you renew. You can unpublish it at any time.",
    "A subscription is priced by the number of athletes it covers. One athlete costs $99/year or $12.99/month. Two athletes cost $147.99/year or $19.49/month. These are US prices. For three or more athletes, email support@therecruitingcompass.com and we will work out a plan with you.",
    'A family account created on or before January 31, 2027 (Eastern Time) is a "Founding Family." A family account created later also becomes a Founding Family when a parent or guardian joins it who, at that time, is a parent or guardian in a Founding Family they joined on or before that date.',
    "A Founding Family, as described in (a), stays free, including any athletes added to it.",
    "You can cancel a website subscription at any time through Link, and from the Plan page of your account once that page supports website subscriptions.",
    "If you subscribe on our website, the purchase is handled by Stripe, as described below, and you are charged when you confirm the purchase.",
    "Who handles your payment. It depends on where you subscribe:",
    "iOS app: Apple is the seller and billing party. Your Apple ID is charged, and you manage, cancel, and ask for refunds through Apple.",
    'Our website, when available: Your subscription to The Recruiting Compass is sold through Link, Stripe\'s secure checkout. Stripe, through Stripe Managed Payments, is the merchant of record: it charges your payment method, handles sales tax, and sends your receipts. Your receipt and card statement will show Link (for example, "LINK.COM*" followed by a descriptor). For help with a payment or refund, contact us at support@therecruitingcompass.com first. You can also contact Link support.',
    "Subscription status: RevenueCat manages your subscription status for iOS and website subscriptions, so your plan works on both. It receives purchase and subscription information, never your card number.",
    "For purchases made on our website, contact us at support@therecruitingcompass.com and we will handle your refund. You can also contact Link support.",
    "We will give existing subscribers notice of a price change as required by law and, for App Store subscriptions, by Apple's rules. For subscriptions bought on our website, we will give at least 30 days' notice before a price change takes effect.",
  ])("states: %s", (sentence) => {
    expect(termsText).toContain(sentence);
  });

  it.each([
    "you pay only the added-player price",
    "you pay only the added-athlete price",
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

// Terms round 2 (web#2212): the same sentences, word for word, as the web
// app's termsRound2.spec.ts. Changing one here means changing it there.
describe("terms of service round 2 matches the web app's (web#2212)", () => {
  const rendered = termsText.replace(/ ([.,;:])/g, "$1");

  it.each([
    'By accessing and using The Recruiting Compass website, iOS app, and related services (the "Service")',
    "Some states do not allow limits on implied warranties, so some of these limits may not apply to you.",
    "Some states do not allow limits on certain damages or liability, so some of these limits may not apply to you.",
    "For price changes, the notice terms in Section 22(h) control over this section.",
    "Minors: A parent or guardian may opt a minor out of this arbitration agreement and class-action waiver in the same way, on the minor's behalf, within 30 days of first accepting these Terms for the minor.",
    "Court for intellectual property. Either party may ask a court for an injunction to stop misuse of its intellectual property, without first going through informal resolution or arbitration.",
    "If you delete your account, we delete your personal data within 31 days of your request. You can cancel the deletion during the first 30 days. Information you added for a family that still has other members stays with that family. Deleting your account does not cancel an App Store subscription. Cancel it in your Apple ID settings first.",
    "Public athlete profile. If your family publishes an athlete profile, anyone who has its link can see it, without an account. Publish only what you are comfortable sharing. A parent or the athlete can unpublish the profile in the app while your family account can make changes. Deleting the athlete's account also takes it down.",
    "Contact form. A coach or other visitor can send a message through the contact form on a public athlete profile. We receive and store that message, and pass it to the athlete's family through the Service.",
    "We send promotional emails, such as product updates, recruiting tips, and information about paid features, only to adults who opt in. We do not send them to anyone under 18. You can turn them on or off in your account settings, or use the unsubscribe link in any such email.",
    "Reminders and digests are non-transactional emails. They include follow-up reminders, event alerts, deadline alerts, and the weekly digest. They are on until you turn them off. Each non-transactional email has an unsubscribe link. You can also turn them off with their switches under Settings → Notifications, which stops both the app notification and the email.",
    "arising out of: (a) your breach of these Terms; (b) your misuse of the Service; or (c) your infringement of any intellectual property or other rights of any third party through your use of the Service.",
    "Cancelling a website subscription takes effect at the end of the period you already paid for.",
    "you can view and export your data and mark tasks complete, but you cannot add or change your other recruiting information.",
    "(i) Your data. When a subscription lapses, your data stays. You can still view it, export it, or delete your account. Section 14 continues to apply.",
    "(j) Closing your account. If we close your account without cause, we will refund the unused part of any website subscription you paid for. App Store refunds go through Apple.",
    "23. Additional Terms for the iOS App These terms apply only if you use the iOS app.",
    "Who the agreement is with: These Terms are between you and The Recruiting Compass LLC, not Apple. We are solely responsible for the iOS app and its content.",
    "License: Your license to use the iOS app cannot be transferred. You may use it only on Apple-branded products that you own or control, as the App Store Usage Rules allow.",
    "Support: We are responsible for support and maintenance of the iOS app. Apple has no duty to provide either.",
    "Warranty: If the iOS app does not meet a warranty that applies, you may tell Apple, and Apple will refund the purchase price of the app, if any. Apple has no other warranty duty for the iOS app.",
    "Claims: We, not Apple, are responsible for claims about the iOS app, such as product liability, legal or regulatory compliance, and consumer protection. We, not Apple, are also responsible for investigating and defending a third-party claim that the iOS app infringes intellectual property.",
    'Export and sanctions: By using the iOS app, you confirm that you are not in a country the U.S. government has embargoed or designated as a "terrorist supporting" country, and that you are not on any U.S. government list of prohibited or restricted parties.',
    "Contact: Questions, complaints, or claims about the iOS app go to The Recruiting Compass LLC, 34125 Center Ridge Rd #1012, North Ridgeville, OH 44039, or support@therecruitingcompass.com.",
    "Other agreements: When you use the iOS app, you must also follow any other agreements that apply to you, such as your wireless data service agreement.",
    "Apple as a third party: Apple and its subsidiaries are third-party beneficiaries of these Terms as they apply to the iOS app. Once you accept these Terms, Apple may enforce them against you.",
    "24. Contact Information",
  ])("states: %s", (sentence) => {
    expect(rendered).toContain(sentence);
  });

  it.each([
    "website and services",
    "public athlete profile is not available",
    "You may opt out of non-transactional emails",
    "in any way connected with",
    "your access to or use of the Service",
    "23. Contact Information",
    "Our website: Your subscription",
    "You can also use the unsubscribe link in any such email.",
    "no email switch",
    "To stop them, contact support@therecruitingcompass.com",
    "each added player costs less than the first",
    "each added athlete costs less than the first",
    "As a guide, one player costs",
    "As a guide, one athlete costs",
    "rounded to the nearest App Store price",
    "$49/year",
    "Deleting your account also takes it down.",
  ])("no longer says: %s", (old) => {
    expect(rendered).not.toContain(old);
  });

  it("never says TRC", () => {
    expect(rendered).not.toMatch(/\bTRC\b/);
  });
});
