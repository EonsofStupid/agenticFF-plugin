import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { discoverProjects } from "../server/registry/discover.js";

const tempDirs: string[] = [];

function makeTempRoot(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("discoverProjects", () => {
  it("discovers projects with .ai/ folders and reports partial taxonomy", () => {
    const root = makeTempRoot("aff-discover-");
    const full = path.join(root, "full-project");
    const partial = path.join(root, "partial-project");
    const ignored = path.join(root, "no-ai");

    fs.mkdirSync(path.join(full, ".ai", "docs"), { recursive: true });
    fs.mkdirSync(path.join(full, ".ai", "instructions"), { recursive: true });
    fs.mkdirSync(path.join(full, ".ai", "boundaries"), { recursive: true });
    fs.mkdirSync(path.join(full, ".ai", "notes"), { recursive: true });
    fs.writeFileSync(path.join(full, ".ai", "project.json"), "{}\n");
    fs.writeFileSync(path.join(full, "AGENTS.md"), "# full\n");

    fs.mkdirSync(path.join(partial, ".ai", "docs"), { recursive: true });
    fs.mkdirSync(ignored, { recursive: true });

    const projects = discoverProjects([root]);
    expect(projects.map((p) => p.name).sort()).toEqual([
      "full-project",
      "partial-project",
    ]);

    const fullHit = projects.find((p) => p.name === "full-project")!;
    expect(fullHit.partial).toBe(false);
    expect(fullHit.taxonomy.agentsMd).toBe(true);
    expect(fullHit.taxonomy.projectJson).toBe(true);

    const partialHit = projects.find((p) => p.name === "partial-project")!;
    expect(partialHit.partial).toBe(true);
    expect(partialHit.taxonomy.docs).toBe(true);
    expect(partialHit.taxonomy.instructions).toBe(false);
    expect(partialHit.taxonomy.agentsMd).toBe(false);
  });

  it("handles missing roots and empty trees cleanly", () => {
    const missing = path.join(os.tmpdir(), `aff-missing-${Date.now()}`);
    const empty = makeTempRoot("aff-empty-");
    expect(discoverProjects([missing, empty])).toEqual([]);
  });
});
