export interface JsonRpcResponse {
  jsonrpc: "2.0";
  id: string | number | null;
  result?: unknown;
  error?: { code: number; message: string; data?: unknown };
}

let nextId = 1;

export async function mcpRequest(
  url: string,
  method: string,
  params?: unknown,
  sessionHeaders: Record<string, string> = {},
): Promise<JsonRpcResponse> {
  const id = nextId++;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      ...sessionHeaders,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method,
      params,
    }),
  });

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("text/event-stream")) {
    const text = await response.text();
    const dataLine = text
      .split("\n")
      .map((line) => line.trim())
      .find((line) => line.startsWith("data:"));
    if (!dataLine) {
      throw new Error(`SSE response missing data line:\n${text}`);
    }
    return JSON.parse(dataLine.slice("data:".length).trim()) as JsonRpcResponse;
  }

  return (await response.json()) as JsonRpcResponse;
}

export async function initializeSession(url: string): Promise<Record<string, string>> {
  const init = await mcpRequest(url, "initialize", {
    protocolVersion: "2025-03-26",
    capabilities: {},
    clientInfo: { name: "agenticff-tests", version: "0.0.0" },
  });
  if (init.error) {
    throw new Error(`initialize failed: ${init.error.message}`);
  }

  // Stateless Streamable HTTP may not require a session id; still send
  // notifications/initialized for hosts that expect the handshake.
  await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      method: "notifications/initialized",
    }),
  });

  return {};
}
