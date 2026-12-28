<script lang="ts">
  import { onMount } from "svelte";
  import {
    SurfaceFrame,
    ContextStrip,
    StatusPill,
    ChipGroup,
    ActionRow,
    ConfirmBar,
  } from "$lib/kit";
  import "$lib/kit/tokens.css";

  interface Props {
    onAction?: (detail: { action: string; data: Record<string, unknown> }) => void;
  }

  let { onAction }: Props = $props();

  const projectPath = "D:\\.localdev\\shippin\\.ai\\";
  const aiPath = `${projectPath}.ai\\`;

  let mode = $state<"assigned" | "generalist">("assigned");
  let bridgeHint = $state<string | null>(null);

  const taxonomy = {
    agentsMd: true,
    projectJson: true,
    docs: true,
    instructions: true,
    boundaries: false,
    notes: true,
  };

  const taxonomyRows = [
    { key: "agentsMd", label: "AGENTS.md", ok: taxonomy.agentsMd },
    { key: "docs", label: "docs/", ok: taxonomy.docs },
    { key: "instructions", label: "instructions/", ok: taxonomy.instructions },
    { key: "boundaries", label: "boundaries/", ok: taxonomy.boundaries },
    { key: "notes", label: "notes/", ok: taxonomy.notes },
    { key: "projectJson", label: "project.json", ok: taxonomy.projectJson },
  ] as const;

  function emit(action: string, data: Record<string, unknown> = {}): void {
    onAction?.({ action, data });
  }

  function setMode(next: "assigned" | "generalist"): void {
    mode = next;
    emit(next === "assigned" ? "assign_project" : "reset_generalist", {
      mode: next,
      projectPath: next === "assigned" ? projectPath : null,
      botId: "lab-demo-bot",
    });
  }

  onMount(async () => {
    try {
      const { createMcpAppBridge } = await import("$lib/bridge");
      const bridge = createMcpAppBridge();
      await bridge.connect({ name: "examples-lab-bot-assignment", version: "0.1.0" });
      bridgeHint = "Live MCP bridge detected — tool calls will route to host when wired.";
      bridge.disconnect?.();
    } catch {
      bridgeHint = "Lab-only local state (no MCP host). Toggle modes to emit sample JSON.";
    }
  });
</script>

<SurfaceFrame eyebrow="Assignment" title="Bot ↔ project ownership">
  <ContextStrip
    items={[
      { label: "Bot", value: "Interceptor Pilot" },
      { label: "Mode", value: mode === "assigned" ? "Assigned" : "Generalist" },
      { label: "Root", value: mode === "assigned" ? projectPath : "—" },
    ]}
  />

  <p class="hint">{bridgeHint}</p>

  <ChipGroup
    name="assignment-mode"
    options={["Assigned to shippin", "Generalist"]}
    value={mode === "assigned" ? "Assigned to shippin" : "Generalist"}
    onSelect={(label) =>
      setMode(label.startsWith("Assigned") ? "assigned" : "generalist")}
  />

  {#if mode === "assigned"}
    <div class="path-block">
      <code>{projectPath}</code>
      <span class="muted">· taxonomy at <code>{aiPath}</code></span>
    </div>

    <ActionRow align="between">
      {#snippet children()}
        <span class="label">.ai health</span>
        <div class="pills">
          {#each taxonomyRows as row (row.key)}
            <StatusPill
              label={row.label}
              tone={row.ok ? "ok" : "warn"}
            />
          {/each}
        </div>
      {/snippet}
    </ActionRow>

    <ConfirmBar
      primaryLabel="Confirm assignment"
      secondaryLabel="Switch to Generalist"
      onPrimary={() =>
        emit("confirm_assignment", { projectPath, taxonomy, mode: "assigned" })}
      onSecondary={() => setMode("generalist")}
    />
  {:else}
    <p class="muted generalist-copy">
      Generalist mode clears project-scoped instructions. The bot uses portal defaults until you
      assign a discovered <code>.ai/</code> project.
    </p>
    <ConfirmBar
      primaryLabel="Assign shippin project"
      secondaryLabel="Stay Generalist"
      onPrimary={() => setMode("assigned")}
      onSecondary={() => emit("stay_generalist", { mode: "generalist" })}
    />
  {/if}
</SurfaceFrame>

<style>
  .hint {
    margin: 0;
    font-size: 0.86rem;
    color: var(--kit-muted);
  }

  .path-block {
    display: grid;
    gap: 0.25rem;
    font-family: var(--kit-mono);
    font-size: 0.82rem;
    word-break: break-all;
  }

  .muted {
    color: var(--kit-muted);
    font-size: 0.88rem;
  }

  .generalist-copy {
    margin: 0;
    line-height: 1.45;
  }

  .label {
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--kit-muted);
  }

  .pills {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    justify-content: flex-end;
  }
</style>