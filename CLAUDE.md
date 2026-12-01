# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**TheRecruitingCompass Landing Site** is a static marketing website built with Nuxt 3 and Vue 3. It drives sign-ups for the main app (web at myrecruitingcompass.com, iOS via the App Store) and captures emails for the monthly recruiting-dates list via Resend. It targets parents of high school athletes in 19 sports. Launch state (App Store badges, Smart App Banner) is driven by `iosLive` in `data/site.ts`.

**Key Characteristics:**

- Static Site Generation (SSG) deployed to Vercel
- Single-page landing site (only `/pages/index.vue`)
- Mobile responsive with Tailwind CSS custom design system
- TypeScript with strict type checking
- ESLint and Prettier enforced via CI/CD pipeline

---

## Development Commands

### Setup

```bash
npm install
cp .env.example .env
# Edit .env with Resend keys and domain URLs
```

### Development

```bash
npm run dev               # Local dev server with hot reload
npm run type-check       # TypeScript validation
npm run lint             # Run ESLint
npm run lint:fix         # Auto-fix ESLint issues
npm run format           # Format code with Prettier
```

### Production

```bash
npm run build            # Build for production (SSG)
npm run generate         # Alias for SSG build
npm run preview          # Preview production build locally
```

### Common Workflows

- **Before committing:** `npm run lint:fix && npm run format && npm run type-check`
- **Full validation:** `npm run type-check && npm run lint && npm run build`
- **Single test/check:** Use individual commands above

---

## Architecture & Key Concepts

### Directory Structure

- **`/pages/`** — File-based routing (currently only `index.vue` homepage)
- **`/layouts/`** — `default.vue` wraps all pages with header, navigation, and footer
- **`/components/`** — Reusable Vue components; `/icons/` contains SVG icon components
- **`/assets/css/`** — `main.css`: the Tailwind entry point, the theme, and a few base styles
- **`/public/`** — Static assets (favicon, robots.txt, etc.)

### Technology Stack

- **Nuxt 3.12.0** — Meta-framework for SSG and server-side rendering
- **Vue 3.5.25** — Reactive component framework with `<script setup>` syntax
- **Tailwind CSS 4** — Utility-first CSS through `@tailwindcss/postcss`; the theme is a CSS `@theme` block (same setup as the web app)
- **TypeScript 5.9.3** — Static type checking
- **Nitro** — Nuxt's server engine (handles SSG prerendering)

### Configuration Files

- **`nuxt.config.ts`** — Main configuration (SSG prerendering, CSS pipeline, app head metadata, runtime env vars)
- **`assets/css/main.css`** — Tailwind entry point; design tokens (custom grays, fonts, border radius) live in its `@theme` block. There is no `tailwind.config.*`.
- **`package.json`** — Dependencies and npm scripts
- **`.env.example`** — Template for environment variables (Typeform Form ID, domain URLs, analytics)
- **`.github/workflows/`** — GitHub Actions: `ci.yml` checks pull requests; `deploy-prod.yml` deploys every push to `main` to production

### Data Flow & External Integrations

1. **Typeform Integration** — Form ID injected via `NUXT_PUBLIC_TYPEFORM_FORM_ID` at build time
2. **Cross-Domain CTAs** — Links to `myrecruitingcompass.com` (main app) and `blog.therecruitingcompass.com` configured in `.env`
3. **Static Deployment** — Built as HTML/CSS/JS, served via Vercel for fast loading

### Build & Deployment Pipeline

- **Local:** Nuxt dev server with HMR
- **CI:** every pull request to `main` runs the audit, lint, type check, tests and build ("Lint, Type Check & Build" is required to merge)
- **Production:** every merge to `main` deploys to Vercel production automatically. There is no staging or QA site, so check visual changes locally (or on a phone over Wi-Fi) before merging; see `docs/VERCEL_SETUP.md`
- **Output:** Static site built and deployed via Vercel

### Design System & Styling

- **Colors:** Tailwind's default palette (mostly green/emerald/teal) plus the custom grays defined in the theme
- **Icons:** SVG icon components in `components/icons/` (e.g., `CompassIcon.vue`)
- **Responsive:** Mobile-first approach with Tailwind breakpoints

### Code Patterns

- **Vue 3 Composition API** — Use `<script setup>` syntax for components
- **Nuxt Composables** — Use `useHead()`, `definePageMeta()`, `useRouter()` for Nuxt-specific features
- **Type Safety** — Components receive typed props; no `any` types
- **CSS Scoping** — Use scoped styles (`<style scoped>`) in Vue components

---

## Important Notes

### Environment Variables

- **Required for build:** `TYPEFORM_FORM_ID`, `NUXT_PUBLIC_SITE_URL`, `NUXT_PUBLIC_APP_URL`
- **Runtime public vars** — Prefixed with `NUXT_PUBLIC_` to be accessible in the browser
- See `.env.example` for complete list

### Security Headers

- Configure in Vercel (project settings or `vercel.json`): HSTS, CSP, X-Frame-Options, X-Content-Type-Options, etc.

### SEO & Meta Tags

- Configured in `nuxt.config.ts` with app-wide defaults
- Individual pages can override via `useHead()` composable
- Critical for organic search visibility

### Single Page vs. Multi-Page

- Currently a single-page landing site
- To add pages: create new `.vue` file in `/pages/` and Nuxt auto-routes it
- Share common layout via `/layouts/default.vue`

---

## Git & Workflow

- **Feature branches** — Create branches for changes; never push directly to `main`
- **Conventional commits** — Use `feat:`, `fix:`, `docs:`, `style:`, `refactor:` prefixes in imperative mood
- **Pre-commit validation** — Run `npm run lint:fix && npm run format && npm run type-check` before committing
- **Deployment** — Merging to `main` deploys to production straight away; there is no staging site (see `docs/VERCEL_SETUP.md`).

---

## Debugging & Troubleshooting

- **Type errors** — Run `npm run type-check` and address all errors before commit
- **Build failures** — Check `.env` file has correct Typeform Form ID and domain URLs
- **Style issues** — Check the `@theme` block in `assets/css/main.css`; Tailwind only scans the `@source` folders listed in main.css, so add one for any new folder that holds classes, or those classes are silently left out
- **Deployment issues** — Check `docs/VERCEL_SETUP.md` and GitHub Actions secrets (VERCEL*TOKEN, VERCEL_PROJECT_ID*\*); verify Node 20 in workflow
