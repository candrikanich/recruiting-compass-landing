import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dir = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(dir, "../pages/legal/privacy.vue"), "utf8");

// Prettier re-wraps template text, so compare on the rendered wording only.
const policyText = source
  .slice(source.indexOf("<template>"), source.lastIndexOf("</template>"))
  .replace(/<!--[\s\S]*?-->/g, "")
  .replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&")
  .replace(/\s+/g, " ");

// The web app (recruiting-compass-web, the source of truth) and the iOS app
// (PrivacyPolicyView.swift) carry their own copies of this policy. These are
// the sentences that have drifted or been dropped before — if one changes
// here, change it in the other copies too.
describe("privacy policy copy", () => {
  it.each([
    "Sensitive Information",
    "Marketing Emails",
    "Residents of Other States",
    "Global Privacy Control (GPC)",
  ])('keeps the "%s" subsection', (heading) => {
    expect(source).toMatch(new RegExp(`<h3[^>]*>\\s*${escapeRegExp(heading)}`));
  });

  it.each([
    "We do not sell or share your personal information with third parties for their own advertising or marketing purposes.",
    "Only adult account holders can opt in: parents, and athletes who are 18 or older.",
    "Users under 18 are not offered marketing email and do not receive it.",
    "We do not use open or click tracking in our emails.",
    "If you enter your email address there, we add it to our email list and send you that email until you unsubscribe.",
    "We share your email address and subscription status with Resend for that purpose only.",
    "We do not send marketing email to users under 18.",
    "The form is for parents and guardians of high school athletes.",
    "Resend also receives the emails you forward to your family's Recruiting Compass address and passes them to us.",
    "Our email provider, Resend, also keeps a copy of each email it receives for 30 days, and that copy cannot be deleted sooner.",
    "When you type an address into a form, we send the text you typed to Nominatim, a geocoding service run by the OpenStreetMap Foundation (nominatim.openstreetmap.org), to suggest matching addresses. We send only the text you type, not your name or account details. Suggestions may be cached for up to 24 hours under a hashed key, not under the address itself.",
    "If you subscribe on our website, Stripe is the merchant of record and processes the payment through Stripe Managed Payments, and checkout runs through Link, Stripe's secure checkout. Stripe and Link receive your payment details and billing email address and handle them under their own privacy policies. We do not store your card number.",
    "Apple handles billing for purchases made in the iOS app. If you subscribe on our website, Stripe and Link handle that payment, and we still never see or store your card number.",
    "For any user we know to be under 18, we do not sell their personal data, share it for cross-context behavioral advertising, use it for targeted advertising, or use it for profiling in furtherance of decisions that produce legal or similarly significant effects.",
    "We limit our collection and use of a minor's data to what is reasonably necessary to provide and improve the Service. For athletes under 18, athletic details and social links on the public profile are hidden by default, and the athlete or family can turn them on. We use product analytics to understand how features are used. It is never used for advertising, and you can turn it off in Settings → My Profile → Data & Privacy.",
    "You can turn off product analytics at any time in Settings → My Profile → Data & Privacy. When it is off, we stop PostHog, Vercel Analytics, Speed Insights and session replay for your account. Error monitoring stays on.",
    "We use this information solely to operate and improve the Service (for example, to enforce age eligibility and show academic fit signals)",
  ])("states: %s", (sentence) => {
    expect(policyText).toContain(sentence);
  });

  it("does not describe the recruiting-dates form as adults-only", () => {
    expect(policyText).not.toContain("intended for adults");
  });
});

describe("privacy policy contact block", () => {
  it("shows the company mailing address", () => {
    expect(policyText).toContain(
      "The Recruiting Compass LLC 34125 Center Ridge Rd #1012 North Ridgeville, OH 44039",
    );
  });

  it("no longer shows the placeholder address", () => {
    expect(source).not.toContain("Olmsted Township");
  });
});

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// The app shows fit signals, not a numeric "Fit Score" (see termsCopy.spec.ts).
describe("privacy policy fit wording", () => {
  it("does not mention a Fit Score", () => {
    expect(policyText).not.toMatch(/fit scores?/i);
  });
});

// Mirrors web#1911 (recruiting-compass-web tests/unit/pages/legal/privacyCopy.spec.ts).
describe("privacy policy copy: payment parties (landing#138)", () => {
  it("is dated the day Apple, Stripe (with Link) and RevenueCat were named by platform (web#2158)", () => {
    expect(policyText).toContain("Last Updated: January 1, 2027");
  });

  it.each([
    "no payment processor",
    "Financial data or payment card information",
    "These providers process usage and device data on our behalf and are not permitted to use it for their own purposes.",
    "and Resend remove you from our email list, and the account",
  ])("no longer says: %s", (old) => {
    expect(policyText).not.toContain(old);
  });

  it.each([
    "Purchase and Subscription Data:",
    "Payment card or bank details. We never see or store your payment card number. Apple handles billing for purchases made in the iOS app.",
    "We use RevenueCat to manage subscriptions. It receives your account ID, your purchase history and subscription status, the purchase receipt, a device identifier, and your IP address, device model and operating system version. RevenueCat uses this data on our behalf to validate purchases and prevent fraud, to unlock your subscription, and to give us subscription analytics. It does not use it to track you or for advertising.",
    "Apple is the billing party for purchases in the iOS app and handles payment under its own privacy policy.",
    "RevenueCat also manages subscription status for website purchases. For those it receives purchase and subscription information, never your card number.",
    "If a parent buys a subscription in the iOS app or on our website, we and RevenueCat receive your purchase history, subscription status, and purchase receipt, linked to your account.",
    "Apple (billing for iOS purchases) and Stripe, including Link (billing for website purchases), handle payment under their own privacy policies, as described in Section 5.",
    "Only parents and guardians can buy a subscription. Athletes do not create a RevenueCat customer record.",
    "RevenueCat delete your customer record, and the account is not deleted until they have.",
    "After your account is deleted we keep a record of subscription events (event type, dates, the transaction ID from Apple or Stripe, and refund status), no longer linked to your account, so refunds and renewals stay correct.",
    "Deleting your account deletes your RevenueCat customer record. It does not cancel an Apple subscription or a website subscription, so cancel it first in your Apple account settings ( how to cancel ) or, for a website subscription, through Link.",
    "Your export includes your subscription details. Your full purchase history and receipts are available from Apple, or from Link for website purchases.",
    "Sentry, PostHog, and Vercel are not permitted to use it for their own purposes. RevenueCat uses purchase data only for the purposes described in Section 5 and does not use it to track you or for advertising.",
  ])("states: %s", (sentence) => {
    expect(policyText).toContain(sentence);
  });

  it("lists RevenueCat with the other third-party providers", () => {
    expect(policyText).toMatch(
      /We use the following third-party providers[^.]*RevenueCat/,
    );
  });

  it("links to Apple's instructions for cancelling a subscription", () => {
    expect(source).toMatch(
      /<a\s+href="https:\/\/support\.apple\.com\/en-us\/118428"/,
    );
  });
});

// Mirrors recruiting-compass-web pages/legal/privacy.vue (public profile).
describe("privacy policy copy: public profile and visitors", () => {
  it.each([
    "An athlete aged 13 to 17 can publish it only after a parent or guardian has confirmed the account.",
    "It never shows the athlete's email address or phone number.",
    "along with their IP address and user agent to prevent spam.",
  ])("states: %s", (sentence) => {
    expect(policyText).toContain(sentence);
  });
});

// Same sentences as the web app's privacyCopy.spec.ts (web#2212); keep identical.
describe("privacy policy deletion and non-marketing emails match the web app's (web#2212)", () => {
  it.each([
    "your personal data is deleted within 31 days of your request.",
    "You may cancel a deletion request during the first 30 days.",
    "Information you added for a family that still has other members stays with that family.",
    "A parent or the athlete can unpublish it.",
    "Other Emails We Send",
    "These emails are not marketing. Each non-transactional email has an unsubscribe link.",
    "Follow-up reminders and event alerts: Sent to athletes, on by default. Turning off their switch under Settings → Notifications stops both the app notification and the email.",
    "Deadline alerts: Sent to athletes, on by default. Turn them off with the switch under Settings → Notifications.",
    "Weekly digest: Sent to athletes, on by default. Turn it off with the switch under Settings → Notifications.",
    "Onboarding reminder: One email, 3 to 7 days after signup, to an athlete or parent who has finished less than half of the getting-started checklist. It has no switch in Settings.",
    "Trial notices: Sent when a family's free trial starts, as it nears its end, and when it ends. They go to one parent in the family, or to the first member added if the family has no parent. They have no switch in Settings.",
    "Athletes include those under 18, so these emails can reach minors. Using an unsubscribe link stops the emails that carry one. We still send emails about your account, such as email verification and security notices.",
  ])("states: %s", (sentence) => {
    expect(policyText).toContain(sentence);
  });

  it("no longer says some non-marketing emails lack an unsubscribe link", () => {
    expect(policyText).not.toContain("They have no unsubscribe link.");
    expect(policyText).not.toContain(
      "Follow-up reminders and event alerts do not.",
    );
    expect(policyText).not.toContain("Unsubscribing stops them.");
  });

  it("no longer says only the athlete can unpublish", () => {
    expect(policyText).not.toContain("The player can unpublish it");
    expect(policyText).not.toContain("The athlete can unpublish it");
  });

  it("no longer says the Settings switches leave follow-up and event emails on", () => {
    expect(policyText).not.toContain("control app notifications only");
    expect(policyText).not.toContain("no email switch");
    expect(policyText).not.toContain(
      "To stop the emails, contact support@therecruitingcompass.com",
    );
  });

  it("no longer says personal data is purged", () => {
    expect(policyText).not.toContain(
      "your personal data is purged within 30 days",
    );
  });
});

// The scheduled job that keeps these promises is web's
// server/api/cron/data-retention.get.ts. Change both together.
describe("privacy policy copy: retention limits (web#2484)", () => {
  it.each([
    "Public profile visits: We delete the record of each visit after 12 months. The number of times a personal link was opened stays with the profile.",
    "Contact form: We erase the visitor's IP address and user agent after 30 days. The message stays while the athlete's account exists.",
    "Help page feedback: We delete it after 24 months.",
    "Audit logs: We keep security- and account-related audit logs for up to one year, and records of actions our administrators take for up to two years, for fraud prevention and legal compliance purposes.",
  ])("states: %s", (sentence) => {
    expect(policyText).toContain(sentence);
  });
});
