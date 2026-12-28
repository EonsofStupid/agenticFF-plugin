import fs from "node:fs";
import path from "node:path";
import {
  AI_TAXONOMY_DIRS,
  type DiscoveredProject,
  type TaxonomyHealth,
} from "./types.js";

function dirExists(target: string): boolean {
  try {
    return fs.statSync(target).isDirectory();
  } catch {
    return false;
  }
}

function fileExists(target: string): boolean {
  try {
    return fs.statSync(target).isFile();
  } catch {
    return false;
  }
}

export function inspectTaxonomy(
  projectPath: string,
  aiPath: string,
): TaxonomyHealth {
  const taxonomy: TaxonomyHealth = {
    docs: false,
    instructions: false,
    boundaries: false,
    notes: false,
    projectJson: false,
    agentsMd: false,
  };

  if (!dirExists(aiPath)) {
    taxonomy.agentsMd = fileExists(path.join(projectPath, "AGENTS.md"));
    return taxonomy;
  }

  for (const name of AI_TAXONOMY_DIRS) {
    taxonomy[name] = dirExists(path.join(aiPath, name));
  }
  taxonomy.projectJson = fileExists(path.join(aiPath, "project.json"));
  taxonomy.agentsMd = fileExists(path.join(projectPath, "AGENTS.md"));
  return taxonomy;
}

export function isPartialTaxonomy(taxonomy: TaxonomyHealth): boolean {
  return (
    !taxonomy.docs ||
    !taxonomy.instructions ||
    !taxonomy.boundaries ||
    !taxonomy.notes ||
    !taxonomy.projectJson ||
    !taxonomy.agentsMd
  );
}

/**
 * Discover projects under configured roots.
 * A project is any immediate child directory that contains a `.ai/` folder
 * (even if the taxonomy inside is incomplete).
 */
export function discoverProjects(projectRoots: string[]): DiscoveredProject[] {
  const byPath = new Map<string, DiscoveredProject>();

  for (const root of projectRoots) {
    if (!dirExists(root)) continue;

    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(root, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith(".")) continue;

      const projectPath = path.join(root, entry.name);
      const aiPath = path.join(projectPath, ".ai");
      if (!dirExists(aiPath)) continue;

      const taxonomy = inspectTaxonomy(projectPath, aiPath);
      const discovered: DiscoveredProject = {
        name: entry.name,
        projectPath,
        aiPath,
        taxonomy,
        partial: isPartialTaxonomy(taxonomy),
      };
      byPath.set(path.normalize(projectPath), discovered);
    }

    // Also treat the root itself as a project when it has `.ai/`
    // (useful when AGENTICFF_PROJECT_ROOTS points at a single repo).
    const rootAi = path.join(root, ".ai");
    if (dirExists(rootAi)) {
      const taxonomy = inspectTaxonomy(root, rootAi);
      const name = path.basename(root) || "project";
      byPath.set(path.normalize(root), {
        name,
        projectPath: root,
        aiPath: rootAi,
        taxonomy,
        partial: isPartialTaxonomy(taxonomy),
      });
    }
  }

  return [...byPath.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function findProjectByNameOrPath(
  projects: DiscoveredProject[],
  projectRef: string,
): DiscoveredProject | undefined {
  const normalized = path.normalize(projectRef);
  return projects.find(
    (project) =>
      project.name === projectRef ||
      path.normalize(project.projectPath) === normalized ||
      path.normalize(project.aiPath) === normalized,
  );
}
