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
  // Support the common Windows local-dev layout when running under Wine/WSL-style paths.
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
  const uiBundlePath =
    env.AGENTICFF_UI_BUNDLE ?? defaultUiBundlePath(moduleDir);

  return {
    host,
    port: Number.isFinite(port) ? port : 4311,
    mcpPath: mcpPath.startsWith("/") ? mcpPath : `/${mcpPath}`,
    projectRoots: splitRoots(env.AGENTICFF_PROJECT_ROOTS),
    registryPath: normalizeRoot(registryPath),
    uiBundlePath,
  };
}

export function mcpUrl(config: ServerConfig): string {
  return `http://${config.host}:${config.port}${config.mcpPath}`;
}

function defaultUiBundlePath(moduleDir: string): string {
  // Compiled: dist/server/config → dist/ui
  // Source/tsx: server/config → dist/ui
  const candidates = [
    path.resolve(moduleDir, "../../ui/bot-assignment.html"),
    path.resolve(moduleDir, "../../dist/ui/bot-assignment.html"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  return candidates[0];
}
