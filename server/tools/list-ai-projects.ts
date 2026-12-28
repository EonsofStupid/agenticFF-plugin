import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import type { AssignmentStore } from "../registry/assignments.js";
import { BOT_ASSIGNMENT_UI_URI } from "../resources/bot-assignment.js";

export function registerListAiProjectsTool(
  server: McpServer,
  store: AssignmentStore,
): void {
  registerAppTool(
    server,
    "list_ai_projects",
    {
      title: "List .ai projects",
      description:
        "List discovered local projects that contain a .ai/ folder under configured project roots.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
      _meta: {
        ui: {
          resourceUri: BOT_ASSIGNMENT_UI_URI,
          visibility: ["app"],
        },
      },
    },
    async () => {
      const projects = store.listProjects();
      return {
        content: [
          {
            type: "text",
            text: `Discovered ${projects.length} project(s) with .ai/ folders.`,
          },
        ],
        structuredContent: { projects },
      };
    },
  );
}
