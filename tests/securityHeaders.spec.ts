import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { securityHeaders } from "../utils/securityHeaders";
import { POSTHOG_HOST } from "../utils/landingAnalytics";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

const directives = (csp: string) =>
  new Map(
    csp
      .split(";")
      .map((d) => d.trim().split(/\s+/))
      .filter((parts) => parts[0])
      .map(([name, ...values]) => [name, values]),
  );

describe("security headers", () => {
  const csp = directives(securityHeaders["Content-Security-Policy"]);

  it("blocks framing so the waitlist form can't be clickjacked", () => {
    expect(csp.get("frame-ancestors")).toEqual(["'none'"]);
    expect(securityHeaders["X-Frame-Options"]).toBe("DENY");
  });

  it("locks down plugins, base URL hijacking and form targets", () => {
    expect(csp.get("object-src")).toEqual(["'none'"]);
    expect(csp.get("base-uri")).toEqual(["'self'"]);
    expect(csp.get("form-action")).toEqual(["'self'"]);
  });

  it("allows PostHog ingest and its lazy-loaded extension bundles", () => {
    const assets = POSTHOG_HOST.replace("//us.", "//us-assets.");
    expect(csp.get("connect-src")).toEqual(
      expect.arrayContaining(["'self'", POSTHOG_HOST, assets]),
    );
    expect(csp.get("script-src")).toEqual(
      expect.arrayContaining(["'self'", assets]),
    );
  });

  it("sends the standard hardening headers", () => {
    expect(securityHeaders["X-Content-Type-Options"]).toBe("nosniff");
    expect(securityHeaders["Referrer-Policy"]).toBe(
      "strict-origin-when-cross-origin",
    );
    expect(securityHeaders["Permissions-Policy"]).toContain("camera=()");
  });

  it("applies to every route", () => {
    const config = read("nuxt.config.ts");
    expect(config).toMatch(/"\/\*\*":\s*\{\s*headers:\s*securityHeaders/);
  });
});

describe("reduced motion", () => {
  it("only smooth-scrolls anchor links when the user allows motion", () => {
    const css = read("assets/css/main.css");
    const guarded = css.match(
      /@media \(prefers-reduced-motion: no-preference\)\s*\{\s*html\s*\{\s*scroll-behavior: smooth;\s*\}\s*\}/,
    );
    expect(guarded).not.toBeNull();
    expect(css.match(/scroll-behavior: smooth/g)).toHaveLength(1);
  });
});
