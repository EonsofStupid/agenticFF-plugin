import {
  registerAppTool,
} from "@modelcontextprotocol/ext-apps/server";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import type { AssignmentStore } from "../registry/assignments.js";
import { BOT_ASSIGNMENT_UI_URI } from "../resources/bot-assignment.js";

export function registerShowBotAssignmentTool(
  server: McpServer,
  store: AssignmentStore,
): void {
  registerAppTool(
    server,
    "show_bot_assignment",
    {
      title: "Show bot assignment",
      description:
        "Show whether a bot is assigned to a local project with a .ai/ folder, or is a Generalist when unassigned. Returns structured assignment data and an interactive card.",
      inputSchema: z.object({
        botId: z
          .string()
          .min(1)
          .describe("Stable bot identifier (id or unique name)."),
        botName: z
          .string()
          .optional()
          .describe("Optional human-readable bot display name."),
      }),
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
      _meta: {
        ui: {
          resourceUri: BOT_ASSIGNMENT_UI_URI,
          visibility: ["model", "app"],
        },
      },
    },
    async ({ botId, botName }) => {
      const assignment = store.resolve(botId, botName);
      const summary =
        assignment.mode === "generalist"
          ? `Bot "${botName ?? botId}" is a Generalist (no project assignment).`
          : `Bot "${botName ?? botId}" is assigned to project "${assignment.projectName}" (${assignment.projectPath}).`;

      return {
        content: [{ type: "text", text: summary }],
        structuredContent: { assignment },
      };
    },
  );
}
