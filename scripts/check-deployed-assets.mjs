#!/usr/bin/env node
/**
 * Post-deploy smoke check: fetches each page and confirms every /_nuxt/
 * asset it references actually exists on the deployment.
 *
 * Guards against the Oct 2026 outage where Vercel's restored build cache left
 * the server renderer with a stale client manifest — pages linked
 * entry.<old-hash>.css/js that the deploy never contained, so the site
 * rendered with no CSS while the deploy itself reported READY.
 *
 * Asset 404s are retried for ~60s, and every round re-fetches the pages
 * before re-checking. Right after `vercel deploy --prod` returns, the CDN can
 * still serve the previous deploy's HTML (linking assets the new deploy
 * doesn't have) or the new HTML before every new asset is live. Re-checking
 * only the first round's asset list failed #139 although the site was fine
 * once the HTML caught up. A stale manifest keeps linking missing assets from
 * fresh HTML, so it still fails.
 *
 * Usage:
 *   node scripts/check-deployed-assets.mjs <base-url> [path ...]
 *
 * Paths default to /, /legal/privacy, /legal/terms. Exits 1 on any miss.
 */

import { pathToFileURL } from "node:url";

const DEFAULT_PATHS = ["/", "/legal/privacy", "/legal/terms"];
const ASSET_REF = /(?:href|src)="(\/_nuxt\/[^"]+)"/g;
const NOT_FOUND = 404;

async function getPage(url) {
  const res = await fetch(url, { headers: { "cache-control": "no-cache" } });
  return { status: res.status, body: await res.text() };
}
const headAsset = (url) => fetch(url, { method: "HEAD" });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const assetRefs = (body) => [...body.matchAll(ASSET_REF)].map((m) => m[1]);

async function checkOnce(baseUrl, paths, { fetchPage, fetchAsset }) {
  const pages = await Promise.all(
    paths.map(async (path) => {
      const { status, body } = await fetchPage(new URL(path, baseUrl));
      return { path, status, refs: status === 200 ? assetRefs(body) : [] };
    }),
  );

  const pageFailures = pages.flatMap(({ path, status, refs }) => {
    if (status !== 200) return [`page ${path} → ${status}`];
    return refs.length === 0
      ? [`page ${path} references no /_nuxt/ assets`]
      : [];
  });

  const assets = [...new Set(pages.flatMap(({ refs }) => refs))];
  const assetResults = await Promise.all(
    assets.map(async (asset) => ({
      asset,
      status: (await fetchAsset(new URL(asset, baseUrl))).status,
    })),
  );
  const assetFailures = assetResults
    .filter(({ status }) => status !== 200)
    .map(({ asset, status }) => `asset ${asset} → ${status}`);

  const retryable =
    pageFailures.length === 0 &&
    assetResults.every(({ status }) => status === 200 || status === NOT_FOUND);

  return { failures: [...pageFailures, ...assetFailures], retryable };
}

/**
 * @param {string} baseUrl
 * @param {string[]} paths
 * @param {{
 *   fetchPage?: (url: URL) => Promise<{ status: number, body: string }>,
 *   fetchAsset?: (url: URL) => Promise<{ status: number }>,
 *   attempts?: number,
 *   delayMs?: number,
 *   sleep?: (ms: number) => Promise<void>,
 * }} [options]
 * @returns {Promise<string[]>} failures; empty when the deploy is healthy
 */
export async function checkDeployment(
  baseUrl,
  paths,
  {
    fetchPage = getPage,
    fetchAsset = headAsset,
    attempts = 13,
    delayMs = 5000,
    sleep = wait,
  } = {},
) {
  for (let attempt = 1; ; attempt++) {
    const { failures, retryable } = await checkOnce(baseUrl, paths, {
      fetchPage,
      fetchAsset,
    });
    if (failures.length === 0 || !retryable || attempt >= attempts) {
      return failures;
    }
    await sleep(delayMs);
  }
}

async function main() {
  const [baseUrl, ...rest] = process.argv.slice(2);
  if (!baseUrl) {
    console.error("Usage: check-deployed-assets.mjs <base-url> [path ...]");
    process.exit(2);
  }
  const paths = rest.length > 0 ? rest : DEFAULT_PATHS;

  const failures = await checkDeployment(baseUrl, paths);

  if (failures.length > 0) {
    console.error(`✗ ${failures.length} problem(s) on ${baseUrl}:`);
    failures.forEach((f) => console.error(`  - ${f}`));
    process.exit(1);
  }
  console.log(`✓ ${paths.length} page(s) and their assets OK on ${baseUrl}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
