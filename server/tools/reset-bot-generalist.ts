import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import type { AssignmentStore } from "../registry/assignments.js";
import { BOT_ASSIGNMENT_UI_URI } from "../resources/bot-assignment.js";

export function registerResetBotGeneralistTool(
  server: McpServer,
  store: AssignmentStore,
): void {
  registerAppTool(
    server,
    "reset_bot_generalist",
    {
      title: "Reset bot to Generalist",
      description:
        "Clear a bot's project assignment so it becomes a Generalist (unassigned).",
      inputSchema: z.object({
        botId: z.string().min(1).describe("Stable bot identifier."),
        botName: z.string().optional().describe("Optional display name."),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        openWorldHint: false,
      },
      _meta: {
        ui: {
          resourceUri: BOT_ASSIGNMENT_UI_URI,
          visibility: ["app"],
        },
      },
    },
    async ({ botId, botName }) => {
      const assignment = store.resetToGeneralist(botId, botName);
      return {
        content: [
          {
            type: "text",
            text: `Bot "${botName ?? botId}" is now a Generalist.`,
          },
        ],
        structuredContent: { assignment },
      };
    },
  );
}
