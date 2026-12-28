import { McpServer } from "@modelcontextprotocol/server";
import type { ServerConfig } from "./config/env.js";
import { AssignmentStore } from "./registry/assignments.js";
import { registerBotAssignmentResource } from "./resources/bot-assignment.js";
import { registerExamplesLabResource } from "./resources/examples-lab.js";
import { registerAllTools } from "./tools/index.js";

export function createAssignmentStore(config: ServerConfig): AssignmentStore {
  return new AssignmentStore(config.registryPath, config.projectRoots);
}

export function createServer(config: ServerConfig): McpServer {
  const server = new McpServer({
    name: "agenticff-plugin",
    version: "0.1.0",
  });

  const store = createAssignmentStore(config);
  registerAllTools(server, store);
  registerBotAssignmentResource(server, config.uiBundlePath);
  registerExamplesLabResource(server, config.examplesLabBundlePath);
  return server;
}
