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
    "Only adult account holders can opt in: parents, and players who are 18 or older.",
    "Users under 18 are not offered marketing email and do not receive it.",
    "We do not use open or click tracking in our emails.",
    "If you enter your email address there, we add it to our email list and send you that email until you unsubscribe.",
    "We share your email address and subscription status with Resend for that purpose only.",
    "We do not send marketing email to users under 18.",
    "The form is for parents and guardians of high school athletes.",
    "Resend also receives the emails you forward to your family's Recruiting Compass address and passes them to us.",
    "Our email provider, Resend, also keeps a copy of each email it receives for 30 days, and that copy cannot be deleted sooner.",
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
