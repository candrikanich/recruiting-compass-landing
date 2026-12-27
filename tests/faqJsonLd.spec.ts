// @vitest-environment node
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dated =
  "A parent who joined by that date and is still in a founding family can add another athlete's family later, and it's free on the same terms.";

const forbidden = [
  /sibling (players?|athletes?)/i,
  /first (player|athlete)/i,
  /additional sibling/i,
  /every member/i,
  /billed per family/i,
];

const openSentence = dated;
const closedSentence =
  "Founding sign-up closed on January 31, 2027. Families who signed up by then keep full access free for life, for as long as the family account stays active and we offer the service.";
const price =
  "$99/year or $12.99/month for one athlete, and $147.99/year or $19.49/month for two athletes. These are US prices. For three or more athletes, email support@therecruitingcompass.com.";

// Each build runs with Date.now pinned (tests/helpers/fixedNow.mjs) so the
// result does not depend on the day CI runs. Reads the prerendered page so a
// rewrite anywhere between data/faqs.ts and the emitted JSON-LD is caught.
function buildJsonLd(fakeNow: string): string {
  execFileSync("npx", ["nuxt", "build"], {
    cwd: root,
    stdio: "ignore",
    env: {
      ...process.env,
      FAKE_NOW: fakeNow,
      NODE_OPTIONS: `--import ${pathToFileURL(join(root, "tests/helpers/fixedNow.mjs")).href}`,
    },
  });
  const html = readFileSync(join(root, ".output/public/index.html"), "utf8");
  return [
    ...html.matchAll(
      /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ]
    .map((m) => m[1])
    .join("\n");
}

describe.each([
  ["before the cutoff", "2027-01-31T12:00:00Z", openSentence, closedSentence],
  ["after the cutoff", "2027-02-01T05:00:00Z", closedSentence, openSentence],
])("prerendered FAQPage JSON-LD %s", (_name, fakeNow, present, absent) => {
  let jsonLd = "";

  beforeAll(() => {
    jsonLd = buildJsonLd(fakeNow);
  }, 180_000);

  it("has the right cost answer in a FAQPage acceptedAnswer", () => {
    expect(jsonLd).toContain("FAQPage");
    expect(jsonLd).toContain(present);
    expect(jsonLd).not.toContain(absent);
  });

  it("has the per-family price sentence and no first-player/additional-sibling wording", () => {
    expect(jsonLd).toContain(price);
    for (const pattern of forbidden) expect(jsonLd).not.toMatch(pattern);
  });

  it("does not contain the undated or 'players' wording", () => {
    expect(jsonLd).not.toMatch(/sibling families|no catch/i);
  });
});
