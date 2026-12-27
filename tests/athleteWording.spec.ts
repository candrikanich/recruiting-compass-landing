import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const COPY_FILES = ["components", "data", "layouts", "pages"].flatMap(
  (folder) =>
    readdirSync(join(root, folder), { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(vue|ts)$/.test(file))
      .map((file) => join(folder, file)),
);

describe("athlete wording", () => {
  it.each(COPY_FILES)("%s says athlete, not player", (file) => {
    // Whole words only, so names like PlayerParentSection don't count.
    const found = readFileSync(join(root, file), "utf8").match(
      /\bplayers?\b/gi,
    );
    expect(found).toBeNull();
  });
});
