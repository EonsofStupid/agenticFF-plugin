import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import type { AssignmentStore } from "../registry/assignments.js";
import { BOT_ASSIGNMENT_UI_URI } from "../resources/bot-assignment.js";

export function registerAssignBotProjectTool(
  server: McpServer,
  store: AssignmentStore,
): void {
  registerAppTool(
    server,
    "assign_bot_project",
    {
      title: "Assign bot to project",
      description:
        "Assign a bot to a discovered project that has a .ai/ folder. Persists the mapping in the local assignment registry.",
      inputSchema: z.object({
        botId: z.string().min(1).describe("Stable bot identifier."),
        projectRef: z
          .string()
          .min(1)
          .describe("Project name or absolute project / .ai path."),
        botName: z.string().optional().describe("Optional display name."),
      }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: false,
      },
      _meta: {
        ui: {
          resourceUri: BOT_ASSIGNMENT_UI_URI,
          visibility: ["app"],
        },
      },
    },
    async ({ botId, projectRef, botName }) => {
      try {
        const assignment = store.assign(botId, projectRef, botName);
        return {
          content: [
            {
              type: "text",
              text: `Assigned bot "${botName ?? botId}" to project "${assignment.projectName}".`,
            },
          ],
          structuredContent: { assignment },
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          isError: true,
          content: [{ type: "text", text: message }],
        };
      }
    },
  );
}
