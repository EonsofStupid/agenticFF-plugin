import { createMcpExpressApp } from "@modelcontextprotocol/express";
import { NodeStreamableHTTPServerTransport } from "@modelcontextprotocol/node";
import type { McpServer } from "@modelcontextprotocol/server";
import cors from "cors";
import type { Express, Request, Response } from "express";
import type { Server } from "node:http";
import type { ServerConfig } from "../config/env.js";
import { mcpUrl } from "../config/env.js";

export interface RunningHttpServer {
  app: Express;
  httpServer: Server;
  url: string;
  close: () => Promise<void>;
}

/**
 * Start a Streamable HTTP MCP server in stateless mode (one server instance per request).
 */
export async function startStreamableHttpServer(
  config: ServerConfig,
  createServer: () => McpServer,
): Promise<RunningHttpServer> {
  const app = createMcpExpressApp({ host: config.host });
  app.use(cors());

  app.get("/healthz", (_req, res) => {
    res.json({ ok: true, service: "agenticff-plugin" });
  });

  app.all(config.mcpPath, async (req: Request, res: Response) => {
    const server = createServer();
    const transport = new NodeStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    res.on("close", () => {
      transport.close().catch(() => {});
      server.close().catch(() => {});
    });

    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      console.error("MCP error:", error);
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: "2.0",
          error: { code: -32603, message: "Internal server error" },
          id: null,
        });
      }
    }
  });

  const httpServer = await new Promise<Server>((resolve, reject) => {
    const server = app.listen(config.port, config.host, (err?: Error) => {
      if (err) reject(err);
      else resolve(server);
    });
  });

  const url = mcpUrl(config);
  console.log(`agenticff MCP listening on ${url}`);

  return {
    app,
    httpServer,
    url,
    close: () =>
      new Promise((resolve, reject) => {
        httpServer.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}
