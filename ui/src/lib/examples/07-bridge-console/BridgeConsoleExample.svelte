<script lang="ts">
  import {
    SurfaceFrame,
    ContextStrip,
    ChipGroup,
    JsonInspector,
    ActionRow,
    StatusPill,
  } from "$lib/kit";
  import type { JsonRpcMessage } from "$lib/bridge/types";
  import "$lib/kit/tokens.css";

  interface Props {
    onAction?: (detail: { action: string; data: Record<string, unknown> }) => void;
  }

  let { onAction }: Props = $props();

  type SimKind =
    | "initialize"
    | "tool-input"
    | "tool-result"
    | "size-changed"
    | "tools/call";

  let log = $state<JsonRpcMessage[]>([]);
  let lastKind = $state<SimKind>("initialize");

  const presets: Record<SimKind, JsonRpcMessage> = {
    initialize: {
      jsonrpc: "2.0",
      id: 1,
      method: "ui/initialize",
      params: {
        appInfo: { name: "examples-lab", version: "0.1.0" },
        capabilities: { tools: { call: true } },
      },
    },
    "tool-input": {
      jsonrpc: "2.0",
      method: "notifications/tool/input",
      params: {
        name: "show_bot_assignment",
        arguments: { botId: "lab-bot" },
      },
    },
    "tool-result": {
      jsonrpc: "2.0",
      method: "notifications/tool/result",
      params: {
        content: [{ type: "text", text: "Assignment refreshed" }],
        structuredContent: { mode: "generalist" },
      },
    },
    "size-changed": {
      jsonrpc: "2.0",
      method: "notifications/ui/size-changed",
      params: { height: 640, width: 480 },
    },
    "tools/call": {
      jsonrpc: "2.0",
      id: 42,
      method: "tools/call",
      params: {
        name: "assign_bot_project",
        arguments: { botId: "lab-bot", projectRef: "shippin" },
      },
    },
  };

  function emit(action: string, data: Record<string, unknown> = {}): void {
    onAction?.({ action, data });
  }

  function simulate(kind: SimKind): void {
    const message = structuredClone(presets[kind]);
    log = [message, ...log].slice(0, 12);
    lastKind = kind;
    emit("bridge_simulate", { kind, message });
  }

  function clearLog(): void {
    log = [];
    emit("bridge_clear", {});
  }
</script>

<SurfaceFrame eyebrow="Bridge" title="MCP App message simulator">
  <ContextStrip
    items={[
      { label: "Transport", value: "JSON-RPC 2.0" },
      { label: "Last", value: lastKind },
      { label: "Buffered", value: String(log.length) },
    ]}
  />

  <ChipGroup
    name="bridge-kind"
    options={Object.keys(presets)}
    value={lastKind}
    onSelect={(label) => simulate(label as SimKind)}
  />

  <ActionRow align="between">
    {#snippet children()}
      <StatusPill label="Host → App + App → Host" tone="accent" />
      <button type="button" class="clear" onclick={clearLog}>Clear log</button>
    {/snippet}
  </ActionRow>

  <ul class="log" aria-label="Simulated bridge log">
    {#each log as entry, i (i)}
      <li>
        <JsonInspector label={String((entry as { method?: string }).method ?? "message")} value={entry} />
      </li>
    {/each}
    {#if log.length === 0}
      <li class="empty">Pick a message type to append a simulated frame.</li>
    {/if}
  </ul>
</SurfaceFrame>

<style>
  .log {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.45rem;
  }

  .empty {
    color: var(--kit-muted);
    font-size: 0.88rem;
  }

  .clear {
    border: 1px solid var(--kit-border);
    background: var(--kit-panel);
    border-radius: 0.45rem;
    padding: 0.35rem 0.7rem;
    cursor: pointer;
    color: var(--kit-ink);
  }
</style>