import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { ServerConfig } from "../server/config/env.js";
import { createServer } from "../server/create-server.js";
import {
  startStreamableHttpServer,
  type RunningHttpServer,
} from "../server/http/streamable.js";
import { RESOURCE_MIME_TYPE } from "@modelcontextprotocol/ext-apps/server";
import { initializeSession, mcpRequest } from "./helpers/mcp-http.js";

const tempDirs: string[] = [];
let running: RunningHttpServer | null = null;

function makeTempRoot(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

function writeMinimalUiBundle(filePath: string, marker: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(
    filePath,
    `<!doctype html><html><body><div id='app'>${marker}</div></body></html>\n`,
    "utf8",
  );
}

beforeEach(async () => {
  const root = makeTempRoot("aff-mcp-root-");
  const project = path.join(root, "demo");
  fs.mkdirSync(path.join(project, ".ai", "docs"), { recursive: true });
  fs.writeFileSync(path.join(project, "AGENTS.md"), "# demo\n");

  const uiDir = makeTempRoot("aff-ui-");
  const uiBundlePath = path.join(uiDir, "bot-assignment.html");
  const examplesLabBundlePath = path.join(uiDir, "examples-lab.html");
  writeMinimalUiBundle(uiBundlePath, "bot-assignment");
  writeMinimalUiBundle(examplesLabBundlePath, "examples-lab");

  const config: ServerConfig = {
    host: "127.0.0.1",
    port: 0,
    mcpPath: "/mcp",
    projectRoots: [root],
    registryPath: path.join(makeTempRoot("aff-mcp-reg-"), "registry.json"),
    uiBundlePath,
    examplesLabBundlePath,
  };

  running = await startStreamableHttpServer(config, () => createServer(config));
  const address = running.httpServer.address();
  if (!address || typeof address === "string") {
    throw new Error("expected TCP address");
  }
  config.port = address.port;
  running.url = `http://127.0.0.1:${address.port}/mcp`;
});

afterEach(async () => {
  if (running) {
    await running.close();
    running = null;
  }
  for (const dir of tempDirs.splice(0)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

describe("Streamable HTTP MCP endpoints", () => {
  it("lists tools, calls show_bot_assignment, and reads ui:// HTML", async () => {
    const url = running!.url;
    await initializeSession(url);

    const listed = await mcpRequest(url, "tools/list", {});
    expect(listed.error).toBeUndefined();
    const tools = (listed.result as { tools: Array<{ name: string; _meta?: unknown }> })
      .tools;
    const names = tools.map((tool) => tool.name).sort();
    expect(names).toEqual([
      "assign_bot_project",
      "list_ai_projects",
      "reset_bot_generalist",
      "show_bot_assignment",
      "show_examples_lab",
    ]);

    const show = tools.find((tool) => tool.name === "show_bot_assignment")!;
    expect(JSON.stringify(show._meta)).toContain("ui://agenticff/bot-assignment.html");

    const called = await mcpRequest(url, "tools/call", {
      name: "show_bot_assignment",
      arguments: { botId: "test-bot", botName: "Test Bot" },
    });
    expect(called.error).toBeUndefined();
    const callResult = called.result as {
      structuredContent?: { assignment?: { mode?: string } };
      content?: Array<{ type: string; text?: string }>;
    };
    expect(callResult.structuredContent?.assignment?.mode).toBe("generalist");
    expect(callResult.content?.[0]?.text).toMatch(/Generalist/i);

    const resource = await mcpRequest(url, "resources/read", {
      uri: "ui://agenticff/bot-assignment.html",
    });
    expect(resource.error).toBeUndefined();
    const contents = (
      resource.result as {
        contents: Array<{ uri: string; mimeType: string; text: string }>;
      }
    ).contents;
    expect(contents).toHaveLength(1);
    expect(contents[0].uri).toBe("ui://agenticff/bot-assignment.html");
    expect(contents[0].mimeType).toBe(RESOURCE_MIME_TYPE);
    expect(contents[0].mimeType).toBe("text/html;profile=mcp-app");
    expect(contents[0].text).toContain("bot-assignment");
  });

  it("calls show_examples_lab and reads ui://agenticff/examples-lab.html", async () => {
    const url = running!.url;
    await initializeSession(url);

    const called = await mcpRequest(url, "tools/call", {
      name: "show_examples_lab",
      arguments: { exampleId: "costar-hydration" },
    });
    expect(called.error).toBeUndefined();
    const callResult = called.result as {
      structuredContent?: { lab?: string; exampleId?: string; resourceUri?: string };
    };
    expect(callResult.structuredContent?.lab).toBe("examples");
    expect(callResult.structuredContent?.exampleId).toBe("costar-hydration");
    expect(callResult.structuredContent?.resourceUri).toBe(
      "ui://agenticff/examples-lab.html",
    );

    const resource = await mcpRequest(url, "resources/read", {
      uri: "ui://agenticff/examples-lab.html",
    });
    expect(resource.error).toBeUndefined();
    const contents = (
      resource.result as {
        contents: Array<{ uri: string; mimeType: string; text: string }>;
      }
    ).contents;
    expect(contents[0].uri).toBe("ui://agenticff/examples-lab.html");
    expect(contents[0].mimeType).toBe("text/html;profile=mcp-app");
    expect(contents[0].text).toContain("examples-lab");
  });
});
