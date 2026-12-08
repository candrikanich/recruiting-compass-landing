import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const workflow = readFileSync(
  join(root, ".github/workflows/deploy-prod.yml"),
  "utf8",
);

interface JobSplit {
  jobs: Array<[id: string, block: string]>;
  unparsed: string[];
}

// No YAML parser is a dependency, so this splits text. Every non-comment line
// at exactly 2 spaces under `jobs:` starts a job, whatever follows its key (a
// comment, a quoted id, a flow mapping). Anything that can't be read as a job
// is returned as `unparsed` and fails the test: a job the parser misses must
// never be silently dropped or merged into a guarded neighbour.
function splitJobs(source: string): JobSplit {
  const afterJobs = source.split(/^jobs:[ \t]*(?:#.*)?\r?$/m)[1] ?? "";
  const jobsSection = afterJobs.split(/^(?=[^\s#])/m)[0] ?? "";
  const jobs: JobSplit["jobs"] = [];
  const unparsed: string[] = [];
  for (const chunk of jobsSection.split(/^(?=  [^\s#])/m)) {
    const id = chunk.match(/^ {2}["']?([\w-]+)["']?[ \t]*:/)?.[1];
    if (id) jobs.push([id, chunk]);
    else if (/^[ \t]*[^\s#]/m.test(chunk)) unparsed.push(chunk);
  }
  return { jobs, unparsed };
}

// workflow_dispatch lets anyone with write access run this workflow against
// any branch (`gh workflow run --ref <branch>`), and the Production
// environment has no branch policy. Without a main-only guard on the deploying
// job, that would ship an unreviewed branch straight to production.
describe("deploy-prod.yml", () => {
  const { jobs, unparsed } = splitJobs(workflow);
  const deployingJobs = jobs.filter(([, block]) => /\bvercel\b/i.test(block));

  it("parses every job under jobs:", () => {
    expect(unparsed).toEqual([]);
  });

  it("finds the deploying job", () => {
    expect(deployingJobs.map(([id]) => id)).toEqual(["deploy"]);
  });

  // The guard must sit at 4 spaces in the job's own block: a flow-style job
  // (`  hotfix: {...}`) has no such line, so it can't pass by inheritance.
  it.each(deployingJobs)("job %s only runs on refs/heads/main", (_id, block) => {
    expect(block).toMatch(
      /^ {4}if:[ \t]*github\.ref == 'refs\/heads\/main'[ \t]*\r?$/m,
    );
  });
});
