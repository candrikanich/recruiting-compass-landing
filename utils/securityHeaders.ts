// No imports: nuxt.config.ts loads this through jiti, which can't resolve the
// `~/` aliases landingAnalytics.ts uses. The spec checks these hosts still
// match its POSTHOG_HOST.
const posthogIngest = "https://us.i.posthog.com";
// posthog-js lazy-loads extension bundles from the assets host.
const posthogAssets = "https://us-assets.i.posthog.com";

// script-src keeps 'unsafe-inline': the prerendered pages carry Nuxt's inline
// payload and the JSON-LD blocks, whose hashes change every build. The
// directives that matter for a static marketing page are framing, plugins,
// base and form targets, which this locks down.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${posthogAssets}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data:",
  `connect-src 'self' ${posthogIngest} ${posthogAssets}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

export const securityHeaders = {
  "Content-Security-Policy": contentSecurityPolicy,
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
};
