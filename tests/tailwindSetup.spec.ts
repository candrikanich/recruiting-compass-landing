import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");

// Tailwind 4, set up the same way as the web app. A half-reverted setup
// (v3 directives or the old PostCSS plugin) builds with unstyled pages or
// fails only in CI, so these checks fail fast instead.
describe("Tailwind 4 setup", () => {
  it("main.css imports Tailwind 4 and holds the theme", () => {
    const css = read("assets/css/main.css");
    expect(css).toContain("@theme");
    expect(css).not.toMatch(/@tailwind\s/);
  });

  // Automatic detection would also scan design/ (a separate app) and the
  // docs, nearly quadrupling the CSS, so scanning is limited to the site.
  it("only scans the site's own source folders for classes", () => {
    const css = read("assets/css/main.css");
    expect(css).toContain('@import "tailwindcss" source(none);');
    for (const dir of ["components", "layouts", "pages"]) {
      expect(css).toContain(`@source "../../${dir}";`);
    }
    expect(css).not.toContain('@source "../../design');
  });

  it("PostCSS uses @tailwindcss/postcss, not the v3 plugin", () => {
    const config = read("nuxt.config.ts");
    expect(config).toContain('"@tailwindcss/postcss": {}');
    expect(config).not.toMatch(/^\s*tailwindcss: \{\}/m);
    expect(config).not.toContain("autoprefixer");
  });

  it("there is no JavaScript Tailwind config", () => {
    expect(existsSync(join(root, "tailwind.config.cjs"))).toBe(false);
    expect(existsSync(join(root, "tailwind.config.js"))).toBe(false);
  });

  it("depends on Tailwind 4 and its PostCSS plugin", () => {
    const pkg = JSON.parse(read("package.json"));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(deps.tailwindcss).toMatch(/^\^?4\./);
    expect(deps["@tailwindcss/postcss"]).toMatch(/^\^?4\./);
    expect(deps.autoprefixer).toBeUndefined();
  });
});
