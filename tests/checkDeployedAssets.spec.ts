import { describe, it, expect, vi } from "vitest";
import { checkDeployment } from "../scripts/check-deployed-assets.mjs";

const base = "https://example.com";
const noSleep = () => Promise.resolve();

const page = (...assets: string[]) =>
  assets.map((a) => `<link rel="stylesheet" href="${a}">`).join("");

/** Each key maps to the responses returned on successive calls; the last one repeats. */
function sequenced<T>(byPath: Record<string, T[]>, fallback: T) {
  const calls: Record<string, number> = {};
  const fn = vi.fn(async (url: URL) => {
    const path = url.pathname;
    const responses = byPath[path] ?? [fallback];
    const i = calls[path] ?? 0;
    calls[path] = i + 1;
    return responses[Math.min(i, responses.length - 1)] ?? fallback;
  });
  return { fn, calls };
}

function site(
  pages: Record<string, { status: number; body: string }[]>,
  assets: Record<string, number[]>,
) {
  const pageFetch = sequenced(pages, { status: 404, body: "" });
  const assetFetch = sequenced(
    Object.fromEntries(
      Object.entries(assets).map(([k, v]) => [k, v.map((status) => ({ status }))]),
    ),
    { status: 200 },
  );
  return {
    options: {
      fetchPage: pageFetch.fn,
      fetchAsset: assetFetch.fn,
      attempts: 5,
      sleep: noSleep,
    },
    pageCalls: pageFetch.calls,
    assetCalls: assetFetch.calls,
  };
}

describe("checkDeployment", () => {
  it("passes when a stale cached page links the previous deploy's assets and a later fetch is fresh", async () => {
    const { options, pageCalls } = site(
      {
        "/": [
          { status: 200, body: page("/_nuxt/entry.OLD.css") },
          { status: 200, body: page("/_nuxt/entry.NEW.css") },
        ],
      },
      { "/_nuxt/entry.OLD.css": [404] },
    );

    const failures = await checkDeployment(base, ["/"], options);

    expect(failures).toEqual([]);
    expect(pageCalls["/"]).toBe(2);
  });

  it("passes an asset that 404s during cutover and then appears", async () => {
    const { options } = site(
      { "/": [{ status: 200, body: page("/_nuxt/a.js") }] },
      { "/_nuxt/a.js": [404, 404, 200] },
    );

    expect(await checkDeployment(base, ["/"], options)).toEqual([]);
  });

  it("fails when fresh pages keep linking an asset that never appears, so a stale manifest still blocks the deploy", async () => {
    const { options, pageCalls } = site(
      { "/": [{ status: 200, body: page("/_nuxt/gone.js") }] },
      { "/_nuxt/gone.js": [404] },
    );

    const failures = await checkDeployment(base, ["/"], options);

    expect(failures).toEqual(["asset /_nuxt/gone.js → 404"]);
    expect(pageCalls["/"]).toBe(5);
  });

  it("checks a healthy site in a single round", async () => {
    const { options, pageCalls, assetCalls } = site(
      { "/": [{ status: 200, body: page("/_nuxt/ok.js") }] },
      {},
    );

    expect(await checkDeployment(base, ["/"], options)).toEqual([]);
    expect(pageCalls["/"]).toBe(1);
    expect(assetCalls["/_nuxt/ok.js"]).toBe(1);
  });

  it("reports a non-404 asset error without waiting it out", async () => {
    const { options, assetCalls } = site(
      { "/": [{ status: 200, body: page("/_nuxt/err.js") }] },
      { "/_nuxt/err.js": [500] },
    );

    expect(await checkDeployment(base, ["/"], options)).toEqual([
      "asset /_nuxt/err.js → 500",
    ]);
    expect(assetCalls["/_nuxt/err.js"]).toBe(1);
  });

  it("reports a page that is down or links no assets without retrying", async () => {
    const { options, pageCalls } = site(
      {
        "/": [{ status: 500, body: "" }],
        "/legal/terms": [{ status: 200, body: "<p>no assets</p>" }],
      },
      {},
    );

    expect(await checkDeployment(base, ["/", "/legal/terms"], options)).toEqual([
      "page / → 500",
      "page /legal/terms references no /_nuxt/ assets",
    ]);
    expect(pageCalls["/"]).toBe(1);
  });
});
