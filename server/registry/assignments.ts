import fs from "node:fs";
import path from "node:path";
import {
  discoverProjects,
  findProjectByNameOrPath,
  inspectTaxonomy,
} from "./discover.js";
import type {
  AssignmentRegistryFile,
  BotAssignmentRecord,
  BotAssignmentView,
  DiscoveredProject,
} from "./types.js";

const EMPTY_REGISTRY: AssignmentRegistryFile = {
  version: 1,
  assignments: {},
};

function ensureParentDir(filePath: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

export function loadRegistry(registryPath: string): AssignmentRegistryFile {
  try {
    const raw = fs.readFileSync(registryPath, "utf8");
    const parsed = JSON.parse(raw) as AssignmentRegistryFile;
    if (!parsed || parsed.version !== 1 || typeof parsed.assignments !== "object") {
      return { ...EMPTY_REGISTRY, assignments: {} };
    }
    return {
      version: 1,
      assignments: parsed.assignments ?? {},
    };
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code === "ENOENT") return { ...EMPTY_REGISTRY, assignments: {} };
    throw error;
  }
}

export function saveRegistry(
  registryPath: string,
  registry: AssignmentRegistryFile,
): void {
  ensureParentDir(registryPath);
  const payload: AssignmentRegistryFile = {
    version: 1,
    assignments: registry.assignments,
  };
  fs.writeFileSync(registryPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

function normalizeBotKey(botId: string): string {
  return botId.trim().toLowerCase();
}

function toGeneralistView(botId: string, botName?: string): BotAssignmentView {
  return {
    botId,
    botName,
    mode: "generalist",
    projectName: null,
    projectPath: null,
    aiPath: null,
    taxonomy: null,
    updatedAt: null,
  };
}

function toAssignedView(
  record: BotAssignmentRecord,
  taxonomy = inspectTaxonomy(record.projectPath, record.aiPath),
): BotAssignmentView {
  return {
    botId: record.botId,
    botName: record.botName,
    mode: "assigned",
    projectName: record.projectName,
    projectPath: record.projectPath,
    aiPath: record.aiPath,
    taxonomy,
    updatedAt: record.updatedAt,
  };
}

export class AssignmentStore {
  constructor(
    private readonly registryPath: string,
    private readonly projectRoots: string[],
  ) {}

  listProjects(): DiscoveredProject[] {
    return discoverProjects(this.projectRoots);
  }

  resolve(botId: string, botName?: string): BotAssignmentView {
    const registry = loadRegistry(this.registryPath);
    const key = normalizeBotKey(botId);
    const record = registry.assignments[key];
    if (!record) return toGeneralistView(botId, botName);

    // Stale assignment → fall back to Generalist without deleting the record
    // until an explicit reset/assign; still surface paths for the UI.
    if (!fs.existsSync(record.projectPath) || !fs.existsSync(record.aiPath)) {
      return {
        ...toAssignedView(record),
        taxonomy: inspectTaxonomy(record.projectPath, record.aiPath),
      };
    }

    return toAssignedView({
      ...record,
      botName: botName ?? record.botName,
    });
  }

  assign(
    botId: string,
    projectRef: string,
    botName?: string,
  ): BotAssignmentView {
    const projects = this.listProjects();
    const project = findProjectByNameOrPath(projects, projectRef);
    if (!project) {
      throw new Error(
        `Project not found among discovered .ai/ roots: ${projectRef}`,
      );
    }

    const registry = loadRegistry(this.registryPath);
    const key = normalizeBotKey(botId);
    const record: BotAssignmentRecord = {
      botId,
      botName,
      projectName: project.name,
      projectPath: project.projectPath,
      aiPath: project.aiPath,
      updatedAt: new Date().toISOString(),
    };
    registry.assignments[key] = record;
    saveRegistry(this.registryPath, registry);
    return toAssignedView(record, project.taxonomy);
  }

  resetToGeneralist(botId: string, botName?: string): BotAssignmentView {
    const registry = loadRegistry(this.registryPath);
    const key = normalizeBotKey(botId);
    delete registry.assignments[key];
    saveRegistry(this.registryPath, registry);
    return toGeneralistView(botId, botName);
  }
}
