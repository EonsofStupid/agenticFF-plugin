import fs from "node:fs/promises";
import {
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import type { McpServer } from "@modelcontextprotocol/server";

export const BOT_ASSIGNMENT_UI_URI = "ui://agenticff/bot-assignment.html";

export function registerBotAssignmentResource(
  server: McpServer,
  uiBundlePath: string,
): void {
  registerAppResource(
    server,
    "Bot assignment card",
    BOT_ASSIGNMENT_UI_URI,
    {
      description:
        "Interactive card for inspecting and updating bot ↔ project assignments.",
      mimeType: RESOURCE_MIME_TYPE,
    },
    async () => {
      const html = await fs.readFile(uiBundlePath, "utf8");
      return {
        contents: [
          {
            uri: BOT_ASSIGNMENT_UI_URI,
            mimeType: RESOURCE_MIME_TYPE,
            text: html,
          },
        ],
      };
    },
  );
}
