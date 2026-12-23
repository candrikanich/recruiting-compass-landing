// @vitest-environment node
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clientAssetsRoot,
  inlineCriticalCss,
} from "../scripts/lib/criticalCss";

const CSS =
  "@layer base{.hero{color:red}}.hero{margin:0}.only-in-app{display:grid}" +
  "@media (min-width:640px){.sm\\:wide{width:50%}}";
const LINK = '<link rel="stylesheet" href="/_nuxt/entry.css" crossorigin>';

const page = (head = LINK) =>
  `<!DOCTYPE html><html><head><meta charset="utf-8">${head}</head><body><div class="hero sm:wide">hi</div></body></html>`;

const inlineStyles = (html: string) =>
  [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)]
    .map(([, css]) => css)
    .join("");

let publicDir: string;
beforeEach(() => {
  publicDir = mkdtempSync(join(tmpdir(), "critical-css-"));
  mkdirSync(join(publicDir, "_nuxt"));
  writeFileSync(join(publicDir, "_nuxt/entry.css"), CSS);
});
afterEach(() => rmSync(publicDir, { recursive: true, force: true }));

describe("inlineCriticalCss (#177)", () => {
  it("inlines the rules the page uses, media queries included", async () => {
    const inline = inlineStyles(await inlineCriticalCss(page(), publicDir));

    expect(inline).toContain(".hero{color:red}");
    expect(inline).toContain("sm\\:wide{width:50%}");
    expect(inline).not.toContain("only-in-app");
  });

  it("defers the full sheet, with one switch script and a no-script fallback", async () => {
    const out = await inlineCriticalCss(page(), publicDir);
    const deferred = out.match(/<link rel="stylesheet"[^>]*>/)?.[0];

    expect(deferred).toContain('media="print"');
    expect(deferred).toContain("data-defer-css");
    expect(out).not.toMatch(/\sonload\s*=/i);
    expect([...out.matchAll(/<script>/gi)]).toHaveLength(1);
    expect(out).toContain('querySelectorAll("link[data-defer-css]")');
    expect(out).toMatch(
      /<noscript><link rel="stylesheet" href="\/_nuxt\/entry\.css"[^>]*><\/noscript>/,
    );
  });

  // Nuxt inlines the only copy of the @font-face rules: text rendered later needs them all.
  it("leaves the page's existing inline styles whole and separate", async () => {
    const fonts =
      "<style>@font-face{font-family:Later;src:local(Arial)}.not-on-page{color:blue}</style>";
    const out = await inlineCriticalCss(page(LINK + fonts), publicDir);

    expect(out).toContain(fonts);
  });

  it("leaves the stylesheet file on disk whole", async () => {
    await inlineCriticalCss(page(), publicDir);

    expect(readFileSync(join(publicDir, "_nuxt/entry.css"), "utf8")).toBe(CSS);
  });

  it("returns a page without stylesheets byte for byte", async () => {
    const bare = page("<title>x</title>");

    expect(await inlineCriticalCss(bare, publicDir)).toBe(bare);
  });
});

describe("clientAssetsRoot (#177)", () => {
  it("finds the directory that holds _nuxt/ among the public assets", () => {
    expect(
      clientAssetsRoot([
        { baseURL: "/", dir: "/app/public" },
        { baseURL: "/_nuxt", dir: "/app/.nuxt/dist/client/_nuxt" },
      ]),
    ).toBe("/app/.nuxt/dist/client");
  });

  it("fails loudly when the build serves no /_nuxt directory", () => {
    expect(() =>
      clientAssetsRoot([{ baseURL: "/", dir: "/app/public" }]),
    ).toThrow(/\/_nuxt/);
  });
});

type PrerenderedRoute = { fileName?: string; contents?: string };
type Hook = (route: PrerenderedRoute, nitro: unknown) => Promise<void>;

describe("nuxt.config prerender hook (#177)", () => {
  afterEach(() => vi.unstubAllGlobals());

  const prerender = async (fileName: string, contents: string) => {
    vi.stubGlobal("defineNuxtConfig", (config: unknown) => config);
    const config = (await import("../nuxt.config")).default as {
      nitro?: { hooks?: Record<string, Hook> };
    };
    const route = { fileName, contents };
    await config.nitro?.hooks?.["prerender:generate"]?.(route, {
      options: {
        publicAssets: [{ baseURL: "/_nuxt", dir: join(publicDir, "_nuxt") }],
      },
    });
    return route.contents;
  };

  it.each([
    "/index.html",
    "/links/index.html",
    "/legal/privacy/index.html",
    "/legal/terms/index.html",
  ])("stops %s waiting on the entry stylesheet", async (fileName) => {
    const out = await prerender(fileName, page());

    expect(out).toContain('media="print" data-defer-css');
    expect(inlineStyles(out)).toContain(".hero{color:red}");
  });

  it("leaves prerendered files that are not HTML alone", async () => {
    const xml = `<urlset>${LINK}</urlset>`;

    expect(await prerender("/sitemap.xml", xml)).toBe(xml);
  });
});
