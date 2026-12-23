#!/usr/bin/env node
/**
 * Checks the built HTML, which no unit test can see: every prerendered page
 * paints from its own inlined CSS instead of waiting on a stylesheet (#177).
 *
 * Usage: node scripts/check-build-output.mjs [dir=.output/public]
 */

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const DEFAULT_DIR = ".output/public";

export const PRERENDERED_PAGES = [
  "index.html",
  "links/index.html",
  "legal/privacy/index.html",
  "legal/terms/index.html",
];

const STYLESHEET_LINK = /<link\b[^>]*\brel="stylesheet"[^>]*>/gi;
const NOSCRIPT = /<noscript>[\s\S]*?<\/noscript>/gi;
const HREF = /\bhref="([^"]*)"/;

// Vite's preloaded chunk sheets are linked `disabled`: they never block paint.
const isDisabled = (tag) => /\sdisabled(?=[\s=/>])/.test(tag);
const isDeferred = (tag) =>
  /\smedia="print"/.test(tag) && /\sdata-defer-css(?=[\s=/>])/.test(tag);

// Nuxt's own inline styles (font faces, component styles) are there with or
// without the fix, so the proof is Tailwind's reset plus a utility the page uses.
const hasCriticalCss = (html) =>
  [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].some(
    ([, css]) =>
      css.includes("box-sizing:border-box") && css.includes(".flex{"),
  );

export const criticalCssFailures = (html, file) => {
  const failures = [];
  const scripted = html.replace(NOSCRIPT, "");
  const links = scripted.match(STYLESHEET_LINK) ?? [];
  const blocking = links.filter((tag) => !isDisabled(tag) && !isDeferred(tag));
  if (blocking.length > 0) {
    failures.push(
      `${file} has a render-blocking stylesheet: ${blocking.join(" ")}`,
    );
  }
  if (/<link\b[^>]*\sonload\s*=/i.test(html)) {
    failures.push(`${file} has a <link> with an inline onload handler`);
  }
  if (!hasCriticalCss(html)) {
    failures.push(`${file} has no inlined critical CSS`);
  }
  if (!html.includes('querySelectorAll("link[data-defer-css]")')) {
    failures.push(
      `${file} never switches its deferred stylesheet to all media`,
    );
  }
  const fallbacks = (html.match(NOSCRIPT) ?? []).join("");
  const unreachable = links
    .filter((tag) => !isDisabled(tag) && isDeferred(tag))
    .filter((tag) => !fallbacks.includes(`href="${HREF.exec(tag)?.[1]}"`));
  if (unreachable.length > 0) {
    failures.push(
      `${file} has no <noscript> fallback for: ${unreachable.join(" ")}`,
    );
  }
  return failures;
};

export const checkBuildOutput = (dir = DEFAULT_DIR) =>
  PRERENDERED_PAGES.flatMap((file) => {
    const page = join(dir, file);
    if (!existsSync(page)) return [`${page} was not prerendered`];
    return criticalCssFailures(readFileSync(page, "utf8"), file);
  });

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const dir = process.argv[2] ?? DEFAULT_DIR;
  const failures = checkBuildOutput(dir);
  if (failures.length > 0) {
    console.error(failures.map((f) => `FAIL ${f}`).join("\n"));
    process.exit(1);
  }
  console.log(`check-build-output OK (${dir})`);
}
