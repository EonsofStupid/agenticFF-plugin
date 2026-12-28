import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export interface ServerConfig {
  host: string;
  port: number;
  mcpPath: string;
  projectRoots: string[];
  registryPath: string;
  uiBundlePath: string;
  examplesLabBundlePath: string;
}

function splitRoots(raw: string | undefined): string[] {
  if (!raw || !raw.trim()) return defaultProjectRoots();
  return raw
    .split(/[;,]/)
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map(normalizeRoot);
}

function normalizeRoot(root: string): string {
  if (root.startsWith("~")) {
    return path.join(os.homedir(), root.slice(1));
  }
  return root;
}

function defaultProjectRoots(): string[] {
  const homeLocal = path.join(os.homedir(), ".localdev");
  const windowsLocal = "D:/.localdev";
  return [homeLocal, windowsLocal, process.cwd()];
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const port = Number.parseInt(env.AGENTICFF_PORT ?? env.PORT ?? "4311", 10);
  const host = env.AGENTICFF_HOST ?? "127.0.0.1";
  const mcpPath = env.AGENTICFF_MCP_PATH ?? "/mcp";

  const registryPath =
    env.AGENTICFF_REGISTRY_PATH ??
    path.join(os.homedir(), ".agenticff", "bot-assignments.json");

  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const uiDirCandidates = [
    path.resolve(moduleDir, "../../ui"),
    path.resolve(moduleDir, "../../dist/ui"),
  ];
  const uiDir =
    uiDirCandidates.find((dir) => fs.existsSync(dir)) ?? uiDirCandidates[1]!;

  return {
    host,
    port: Number.isFinite(port) ? port : 4311,
    mcpPath: mcpPath.startsWith("/") ? mcpPath : `/${mcpPath}`,
    projectRoots: splitRoots(env.AGENTICFF_PROJECT_ROOTS),
    registryPath: normalizeRoot(registryPath),
    uiBundlePath:
      env.AGENTICFF_UI_BUNDLE ?? path.join(uiDir, "bot-assignment.html"),
    examplesLabBundlePath:
      env.AGENTICFF_EXAMPLES_LAB_BUNDLE ??
      path.join(uiDir, "examples-lab.html"),
  };
}

export function mcpUrl(config: ServerConfig): string {
  return `http://${config.host}:${config.port}${config.mcpPath}`;
}
