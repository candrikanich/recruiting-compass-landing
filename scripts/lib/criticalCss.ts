/**
 * Critical CSS for the prerendered pages (#177, ported from web#2241).
 *
 * The entry stylesheet is render-blocking and only discovered after the HTML
 * arrives. At prerender time the rules each page uses are inlined, and the full
 * sheet loads without blocking.
 *
 * Beasties' own deferral is `onload="this.media='all'"`. One inline script does
 * the switch instead, so the pages never depend on inline event handlers.
 *
 * Imported by nuxt.config.ts, so no `~`/`#` aliases here (they do not exist yet).
 */

import { dirname } from "node:path";

const ONLOAD_SWAP = / onload="this\.media='all'"/g;

// Switches each deferred sheet to all media once it has loaded: a sheet whose
// media is flipped before it loads would block rendering again.
const ACTIVATE_DEFERRED_CSS =
  '<script>document.querySelectorAll("link[data-defer-css]").forEach(function(l){' +
  'function a(){l.media="all"}l.sheet?a():l.addEventListener("load",a)})</script>';

/**
 * Prerendering runs before Nitro copies the client build into the output
 * directory, so the stylesheets are read from where Vite wrote them: the
 * directory that holds `_nuxt/` (Beasties resolves `/_nuxt/x.css` against it).
 */
export const clientAssetsRoot = (
  publicAssets: ReadonlyArray<{ baseURL?: string; dir: string }>,
): string => {
  const assets = publicAssets.find((asset) => asset.baseURL === "/_nuxt");
  if (!assets) throw new Error("no public asset directory serves /_nuxt");
  return dirname(assets.dir);
};

export const inlineCriticalCss = async (
  html: string,
  assetsRoot: string,
): Promise<string> => {
  if (!/<link\b[^>]*rel="stylesheet"/.test(html)) return html;

  // Loaded here, not at the top: nuxt.config.ts imports this file for every Nuxt command.
  const { default: Beasties } = await import("beasties");
  const beasties = new Beasties({
    path: assetsRoot,
    publicPath: "/",
    preload: "media",
    // The full sheet stays as is: the page needs the rest once the app takes over.
    pruneSource: false,
    // Nuxt's inline styles hold the only copy of the @font-face rules; pruning
    // them would drop faces that text rendered after hydration needs.
    reduceInlineStyles: false,
    // Its own <style>: the page's other inline styles keep their own place in the cascade.
    mergeStylesheets: false,
    logLevel: "warn",
  });
  const inlined = (await beasties.process(html)).replace(
    ONLOAD_SWAP,
    " data-defer-css",
  );
  return inlined.replace("</head>", `${ACTIVATE_DEFERRED_CSS}</head>`);
};
