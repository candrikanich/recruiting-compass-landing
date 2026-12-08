import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const workflow = readFileSync(
  join(root, ".github/workflows/deploy-prod.yml"),
  "utf8",
);

// Job ids are the 2-space-indented keys under the top-level `jobs:`; a job's
// own settings sit at 4 spaces, so `if:` is matched at that depth only.
function jobBlocks(source: string): Record<string, string> {
  const afterJobs = source.split(/^jobs:\s*$/m)[1] ?? "";
  const blocks: Record<string, string> = {};
  for (const chunk of afterJobs.split(/^(?=  [\w-]+:\s*$)/m)) {
    const id = chunk.match(/^ {2}([\w-]+):\s*$/m)?.[1];
    if (id) blocks[id] = chunk;
  }
  return blocks;
}

// workflow_dispatch lets anyone with write access run this workflow against
// any branch (`gh workflow run --ref <branch>`), and the Production
// environment has no branch policy. Without a main-only guard on the deploying
// job, that would ship an unreviewed branch straight to production.
describe("deploy-prod.yml", () => {
  const deployingJobs = Object.entries(jobBlocks(workflow)).filter(
    ([, block]) => block.includes("vercel deploy"),
  );

  it("finds the deploying job", () => {
    expect(deployingJobs.map(([id]) => id)).toEqual(["deploy"]);
  });

  it.each(deployingJobs)("job %s only runs on refs/heads/main", (_id, block) => {
    expect(block).toMatch(
      /^ {4}if:\s*github\.ref == 'refs\/heads\/main'\s*$/m,
    );
  });
});
