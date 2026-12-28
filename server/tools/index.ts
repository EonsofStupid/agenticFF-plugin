import type { McpServer } from "@modelcontextprotocol/server";
import type { AssignmentStore } from "../registry/assignments.js";
import { registerAssignBotProjectTool } from "./assign-bot-project.js";
import { registerListAiProjectsTool } from "./list-ai-projects.js";
import { registerResetBotGeneralistTool } from "./reset-bot-generalist.js";
import { registerShowBotAssignmentTool } from "./show-bot-assignment.js";
import { registerShowExamplesLabTool } from "./show-examples-lab.js";

export function registerAllTools(
  server: McpServer,
  store: AssignmentStore,
): void {
  registerShowBotAssignmentTool(server, store);
  registerShowExamplesLabTool(server);
  registerListAiProjectsTool(server, store);
  registerAssignBotProjectTool(server, store);
  registerResetBotGeneralistTool(server, store);
}
