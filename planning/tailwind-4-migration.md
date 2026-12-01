# Tailwind 3 → 4 migration (landing)

Status: planned, not started. Replaces Dependabot PR #132, which bumps `tailwindcss` alone and fails CI with "trying to use `tailwindcss` directly as a PostCSS plugin".

## Why bother

- The web app is already on Tailwind 4.3.5 (`@tailwindcss/postcss` plus a CSS `@theme`). So is the landing `design/` package (4.1.12). Two majors in one product means two sets of class semantics to remember.
- Tailwind 3 only gets security fixes. Dependabot will keep reopening #132.
- There's no user-facing benefit, so this is maintenance and should be scheduled, not urgent.

## Current surface (small)

| Piece | Today | v4 |
|---|---|---|
| Package | `tailwindcss@^3.4.17` + `autoprefixer` | `tailwindcss@^4` + `@tailwindcss/postcss`. Drop `autoprefixer`, since v4 uses Lightning CSS. |
| PostCSS | `nuxt.config.ts` → `postcss.plugins: { tailwindcss, autoprefixer }` | `postcss.plugins: { "@tailwindcss/postcss": {} }`, same as web |
| Entry CSS | `assets/css/main.css`: `@tailwind base/components/utilities`, one `@layer base`, three `@apply` button classes | `@import "tailwindcss";`. `@layer components` classes become `@utility` or stay as plain CSS. |
| Config | `tailwind.config.cjs`: `primary`, `baseball` and `gray` palettes, Inter as the sans/display font, spacing 18/88/128, radius xl/2xl | Move to an `@theme` block in `main.css`, matching web. Delete the `.cjs`. |
| Content globs | listed in the config | Automatic source detection. Check that `data/*.ts` class strings are still picked up (add `@source` if not). |

## Breaking changes that affect this site

Counted on `main` 2026-12-01:

1. **Default border color:** `gray-200` becomes `currentColor`. There are **21 bare `border` classes** (no color). Highest visual risk. Either add `border-gray-200` explicitly or set the v3-compatible base rule from the upgrade guide.
2. **Scale renames:** `shadow-sm`→`shadow-xs`, `shadow`→`shadow-sm`, `rounded`→`rounded-sm`, `blur-sm`→`blur-xs`, `blur`→`blur-sm`, `outline-none`→`outline-hidden`. These are used across the sections (`rounded` alone appears ~48 times). The upgrade tool renames them; review the diff.
3. **`space-x/y-*` selector change:** 7 uses. The margin now goes on the elements after the first (`:not(:last-child)` → different selector). Check each list visually.
4. **Buttons get `cursor: default`:** 10 `<button>` elements, 2 with `cursor-pointer`. Add the base rule `button { cursor: pointer }` or add the class.
5. **`hover:` only applies on devices that support hover.** This is an improvement on iPhone (no sticky hover on tap), but check that the FAQ accordion and the CTA buttons still look right on touch.
6. **Custom `gray` palette overrides the default.** v4's default gray is oklch. Keep our hex grays in `@theme` (`--color-gray-*`) so nothing shifts.

## Steps

0. **Delete dead styling first, in its own commit:** the `.btn-primary`, `.btn-secondary` and `.btn-outline` classes in `main.css` are not used by any component. They are also the only users of the `primary` (blue) and `baseball` (orange) palettes. Remove the three classes and both palettes. That leaves only `gray`, the fonts, spacing and radius to port.
1. Branch off `origin/main` in a worktree. Run `npx @tailwindcss/upgrade` (it rewrites the config into `@theme`, renames utilities and updates PostCSS). Commit its output as is, so the review can tell the tool's changes from ours.
2. Fix what it misses, using the list above: borders, button cursor, `space-*` spots and Nuxt's `postcss` block (the tool may not edit `nuxt.config.ts`).
3. Remove `autoprefixer` and `tailwind.config.cjs`. Close #132 in favour of this PR.
4. Add a test in `tests/` that reads `assets/css/main.css` and fails if it contains `@tailwind ` or `nuxt.config.ts` lists `tailwindcss:` as a PostCSS plugin. That stops a partial revert.

## Verification

- `npm test`, `npm run type-check`, `npm run lint`, `npm run generate`, and the CI audit gate.
- **Visual diff:** generate `main` and the branch, serve both, and take full-page Playwright screenshots of `/`, `/links`, `/legal/terms` and `/legal/privacy` at 390×844 and 1440×900. Compare them side by side. Expect no differences beyond the deliberate ones; any border-color or spacing shift is a bug.
- Compare CSS size: `ls -l .output/public/_nuxt/*.css` before and after. v4 is usually smaller; a big jump means content detection is pulling in too much.
- Lighthouse on the preview deploy: no regression in performance or accessibility (contrast).
- Check on a real iPhone on staging (hover behaviour, accordion, CTA).

Estimate: half a day including the visual review.

## Open questions

1. Move the theme to CSS `@theme` (matches web, recommended), or keep `tailwind.config.cjs` through `@config` for a smaller diff?
2. When to schedule it: next train, or whenever Dependabot's #132 next gets in the way?
