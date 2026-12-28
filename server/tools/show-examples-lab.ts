import { registerAppTool } from "@modelcontextprotocol/ext-apps/server";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { EXAMPLES_LAB_UI_URI } from "../resources/examples-lab.js";

export function registerShowExamplesLabTool(server: McpServer): void {
  registerAppTool(
    server,
    "show_examples_lab",
    {
      title: "Show Examples Lab",
      description:
        "Open the agenticFF Examples Lab with 10 interactive UI + A2UI examples (kit primitives, CoSTAR interceptor, surface streamer, taxonomy explorer, and more).",
      inputSchema: z.object({
        exampleId: z
          .string()
          .optional()
          .describe(
            "Optional example id to focus (e.g. costar-hydration, a2ui-streamer).",
          ),
      }),
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
      _meta: {
        ui: {
          resourceUri: EXAMPLES_LAB_UI_URI,
          visibility: ["model", "app"],
        },
      },
    },
    async ({ exampleId }) => {
      const focus = exampleId?.trim() || null;
      return {
        content: [
          {
            type: "text",
            text: focus
              ? `Opening Examples Lab focused on "${focus}".`
              : "Opening Examples Lab with all interactive examples.",
          },
        ],
        structuredContent: {
          lab: "examples",
          exampleId: focus,
          resourceUri: EXAMPLES_LAB_UI_URI,
        },
      };
    },
  );
}
