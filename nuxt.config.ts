import { defineOrganization } from "nuxt-schema-org/schema";

// www is the served host; the apex 30x-redirects to it, so canonical/og URLs must use www.
const siteUrl =
  process.env.NUXT_PUBLIC_SITE_URL || "https://www.therecruitingcompass.com";

export default defineNuxtConfig({
  devtools: { enabled: true },

  // Compatibility date
  compatibilityDate: "2026-01-10",

  // SEO modules (@nuxtjs/seo bundles robots, sitemap, og-image, schema-org)
  modules: ["@nuxtjs/seo", "@nuxt/image", "@nuxt/fonts"],

  // Site-wide SEO foundation — drives canonical URLs, sitemap, robots, schema
  site: {
    url: siteUrl,
    name: "The Recruiting Compass",
    description:
      "Track schools, manage coach relationships and navigate NCAA recruiting. The college recruiting platform for athletes and families in 19 sports.",
    defaultLocale: "en",
  },

  // Organization identity for JSON-LD structured data
  schemaOrg: {
    identity: defineOrganization({
      name: "The Recruiting Compass",
      url: siteUrl,
      logo: "/images/logo.svg",
      sameAs: [
        "https://www.facebook.com/TheRecruitingCompass",
        "https://www.instagram.com/therecruitingcompass",
        "https://x.com/recruitCompass",
        "https://www.tiktok.com/@therecruitingcompass",
      ],
    }),
  },

  // Dynamic OG generation disabled — we ship a static social card
  // (/og-image.png) referenced via app.head. Avoids the satori/resvg native
  // dependency chain, which is the right call for a single landing page.
  ogImage: {
    enabled: false,
  },

  // Prod HTML embedded a build ID whose /_payload.json and /_nuxt/builds/meta
  // files 404'd (NUXT_E5002). Single static page: inline the payload and skip
  // the build manifest so nothing depends on build-ID-matched side files.
  experimental: {
    appManifest: false,
    payloadExtraction: false,
  },

  // Self-hosted at build time. Weights are the ones the templates use
  // (font-medium/semibold/bold/extrabold plus the 400 body default); Poppins and
  // Source Sans 3 only appear in the inline brand SVG, so they're declared here
  // because the font scanner can't see SVG font-family attributes.
  fonts: {
    defaults: { styles: ["normal"], weights: [400, 500, 600, 700, 800] },
    families: [
      { name: "Inter", provider: "google", weights: [400, 500, 600, 700, 800] },
      { name: "Poppins", provider: "google", weights: [600] },
      { name: "Source Sans 3", provider: "google", weights: [400] },
    ],
  },

  // Static site generation
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ["/", "/links", "/legal/privacy", "/legal/terms"],
    },
    // Vercel Skew Protection. Right after a prod deploy the CDN can still hand
    // out the previous deploy's HTML, whose hashed /_nuxt/ assets the new
    // deploy doesn't have, so the page renders unstyled (the #139 deploy).
    // With a deployment ID, Nitro sets a __vdpl cookie on page loads and
    // Vercel serves that page's assets from the deploy that rendered it.
    // CI builds with `vercel build` before the deployment exists, so Vercel's
    // own VERCEL_DEPLOYMENT_ID isn't set: the deploy workflow supplies one and
    // it is pinned in .vercel/output/config.json for Vercel to adopt.
    vercel: process.env.VERCEL_DEPLOYMENT_ID
      ? {
          skewProtection: true,
          config: { deploymentId: process.env.VERCEL_DEPLOYMENT_ID },
        }
      : {},
  },

  // /links is a link-in-bio hub: keep it out of search and the sitemap so it
  // never competes with the home page.
  routeRules: {
    "/links": { robots: false },
  },

  // CSS configuration
  css: ["~/assets/css/main.css"],

  // PostCSS configuration
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },

  // App configuration
  app: {
    head: {
      title: "College Recruiting: Athletes & Parents",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content:
            "Track schools, manage coach relationships and navigate NCAA recruiting. The college recruiting platform for athletes and families in 19 sports.",
        },
        { name: "author", content: "The Recruiting Compass" },
        {
          property: "og:title",
          content:
            "The Recruiting Compass — College Recruiting Platform for 19 Sports",
        },
        {
          property: "og:description",
          content:
            "Track schools, manage coach relationships, and navigate NCAA recruiting — built for student athletes and their families. 19 sports. No recruiting service required.",
        },
        { property: "og:type", content: "website" },
        {
          property: "og:image",
          content: `${siteUrl}/og-image.png`,
        },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        {
          property: "og:image:alt",
          content:
            "The Recruiting Compass — college recruiting platform for student athletes and families",
        },
        { name: "twitter:card", content: "summary_large_image" },
        {
          name: "twitter:image",
          content: `${siteUrl}/og-image.png`,
        },
        {
          name: "twitter:title",
          content:
            "The Recruiting Compass — College Recruiting Platform for 19 Sports",
        },
        {
          name: "twitter:description",
          content:
            "Track schools, manage coach relationships, and navigate NCAA recruiting — built for student athletes and their families.",
        },
      ],
      link: [
        { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      ],
    },
  },

  // Runtime configuration
  runtimeConfig: {
    resendApiKey: "", // injected from NUXT_RESEND_API_KEY
    resendAudienceId: "", // injected from NUXT_RESEND_AUDIENCE_ID
    public: {
      // PostHog project tokens are write-only and public by design (the web
      // app ships the same one in its HTML). Committed so the static build
      // never depends on a CI secret; NUXT_PUBLIC_POSTHOG_KEY overrides it.
      posthogKey: "phc_wRXw7PHY9TzplJjZPHbxgu5y0BdUNlKsTfMOrWhUQZT",
    },
  },
});
