// @vitest-environment node
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  checkBuildOutput,
  criticalCssFailures,
  PRERENDERED_PAGES,
} from "../scripts/check-build-output.mjs";

const DEFERRED =
  '<link rel="stylesheet" href="/_nuxt/entry.css" crossorigin media="print" data-defer-css>';
const PLAIN = '<link rel="stylesheet" href="/_nuxt/entry.css" crossorigin>';
const FALLBACK = `<noscript>${PLAIN}</noscript>`;
const CRITICAL = "<style>*{box-sizing:border-box}.flex{display:flex}</style>";
const SWITCH =
  '<script>document.querySelectorAll("link[data-defer-css]")</script>';

const withAttr = (tag: string, attr: string) => `${tag.slice(0, -1)} ${attr}>`;

const page = ({
  link = DEFERRED,
  fallback = FALLBACK,
  style = CRITICAL,
  script = SWITCH,
} = {}) =>
  `<html><head>${style}${link}${fallback}${script}</head><body></body></html>`;

const failuresFor = (parts: Parameters<typeof page>[0]) =>
  criticalCssFailures(page(parts), "index.html").join("\n");

describe("criticalCssFailures (#177)", () => {
  it("passes a page with inlined CSS and a deferred sheet", () => {
    expect(criticalCssFailures(page(), "index.html")).toEqual([]);
  });

  it.each([
    ["a plain stylesheet", PLAIN],
    ["print media without the switch marker", withAttr(PLAIN, 'media="print"')],
    [
      "the switch marker without print media",
      withAttr(PLAIN, "data-defer-css"),
    ],
    [
      "a file name that only contains 'disabled'",
      PLAIN.replace("entry", "disabled"),
    ],
  ])("reports %s as render-blocking", (_name, link) => {
    expect(failuresFor({ link: link + DEFERRED })).toContain("render-blocking");
  });

  it("ignores a disabled chunk sheet, which never blocks paint", () => {
    const disabled = '<link rel="stylesheet" href="/_nuxt/pages.css" disabled>';

    expect(
      criticalCssFailures(page({ link: DEFERRED + disabled }), "index.html"),
    ).toEqual([]);
  });

  it("reports an inline onload handler", () => {
    const link = withAttr(DEFERRED, `onload="this.media='all'"`);

    expect(failuresFor({ link })).toContain("inline onload");
  });

  it.each([
    ["no inline style", ""],
    ["only font faces", "<style>@font-face{font-family:Inter}</style>"],
    ["a reset without utilities", "<style>*{box-sizing:border-box}</style>"],
    ["utilities without the reset", "<style>.flex{display:flex}</style>"],
  ])("reports %s as missing critical CSS", (_name, style) => {
    expect(failuresFor({ style })).toContain("no inlined critical CSS");
  });

  it("reports a page that never switches the deferred sheet on", () => {
    expect(failuresFor({ script: "" })).toContain("never switches");
  });

  it.each([
    ["no <noscript> at all", ""],
    ["a fallback for another sheet", FALLBACK.replace("entry", "other")],
  ])("reports %s", (_name, fallback) => {
    expect(failuresFor({ fallback })).toContain("<noscript> fallback");
  });
});

describe("checkBuildOutput (#177)", () => {
  let dir: string;
  const write = (file: string, html: string) => {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), html);
  };
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "build-output-"));
    PRERENDERED_PAGES.forEach((file) => write(file, page()));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it("passes when every prerendered page is good", () => {
    expect(checkBuildOutput(dir)).toEqual([]);
  });

  it.each([
    "index.html",
    "links/index.html",
    "legal/privacy/index.html",
    "legal/terms/index.html",
  ])("checks %s", (file) => {
    write(file, page({ link: PLAIN }));

    expect(checkBuildOutput(dir).join("\n")).toContain(
      `${file} has a render-blocking`,
    );
  });

  it("reports a page that was not prerendered", () => {
    rmSync(join(dir, "links/index.html"));

    expect(checkBuildOutput(dir).join("\n")).toContain("was not prerendered");
  });
});
