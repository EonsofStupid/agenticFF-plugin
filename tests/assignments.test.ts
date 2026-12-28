import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { AssignmentStore } from "../server/registry/assignments.js";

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

describe("AssignmentStore", () => {
  it("resolves Generalist when unassigned and persists assign/reset", () => {
    const root = makeTempRoot("aff-assign-root-");
    const registryPath = path.join(makeTempRoot("aff-reg-"), "bots.json");
    const project = path.join(root, "shippin");
    fs.mkdirSync(path.join(project, ".ai", "docs"), { recursive: true });
    fs.mkdirSync(path.join(project, ".ai", "instructions"), { recursive: true });
    fs.mkdirSync(path.join(project, ".ai", "boundaries"), { recursive: true });
    fs.mkdirSync(path.join(project, ".ai", "notes"), { recursive: true });
    fs.writeFileSync(path.join(project, ".ai", "project.json"), "{}\n");
    fs.writeFileSync(path.join(project, "AGENTS.md"), "# shippin\n");

    const store = new AssignmentStore(registryPath, [root]);

    const generalist = store.resolve("bot-1", "Alpha");
    expect(generalist.mode).toBe("generalist");
    expect(generalist.projectPath).toBeNull();

    const assigned = store.assign("bot-1", "shippin", "Alpha");
    expect(assigned.mode).toBe("assigned");
    expect(assigned.projectName).toBe("shippin");
    expect(assigned.aiPath).toBe(path.join(project, ".ai"));
    expect(fs.existsSync(registryPath)).toBe(true);

    const again = store.resolve("BOT-1");
    expect(again.mode).toBe("assigned");
    expect(again.projectName).toBe("shippin");

    const reset = store.resetToGeneralist("bot-1", "Alpha");
    expect(reset.mode).toBe("generalist");
    expect(store.resolve("bot-1").mode).toBe("generalist");
  });
});
