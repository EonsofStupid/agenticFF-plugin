import { loadConfig } from "./config/env.js";
import { createServer } from "./create-server.js";
import { startStreamableHttpServer } from "./http/streamable.js";

async function main(): Promise<void> {
  const config = loadConfig();
  const running = await startStreamableHttpServer(config, () =>
    createServer(config),
  );

  const shutdown = async () => {
    console.log("\nShutting down agenticff MCP...");
    await running.close();
    process.exit(0);
  };

  process.on("SIGINT", () => {
    void shutdown();
  });
  process.on("SIGTERM", () => {
    void shutdown();
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
