import fs from "node:fs/promises";
import {
  registerAppResource,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import type { McpServer } from "@modelcontextprotocol/server";

export const EXAMPLES_LAB_UI_URI = "ui://agenticff/examples-lab.html";

export function registerExamplesLabResource(
  server: McpServer,
  uiBundlePath: string,
): void {
  registerAppResource(
    server,
    "Examples Lab",
    EXAMPLES_LAB_UI_URI,
    {
      description:
        "Interactive Examples Lab for kit primitives, A2UI surfaces, and Clyffy interceptor patterns.",
      mimeType: RESOURCE_MIME_TYPE,
    },
    async () => {
      const html = await fs.readFile(uiBundlePath, "utf8");
      return {
        contents: [
          {
            uri: EXAMPLES_LAB_UI_URI,
            mimeType: RESOURCE_MIME_TYPE,
            text: html,
          },
        ],
      };
    },
  );
}
