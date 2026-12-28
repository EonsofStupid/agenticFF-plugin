<script lang="ts">
  import { onDestroy, onMount } from "svelte";
  import { createMcpAppBridge, type McpAppBridge } from "$lib/bridge";
  import PathBlock from "$lib/components/PathBlock.svelte";
  import StatusPill from "$lib/components/StatusPill.svelte";
  import TaxonomyGrid from "$lib/components/TaxonomyGrid.svelte";
  import type { BotAssignmentView, DiscoveredProject } from "./types";

  let bridge: McpAppBridge | null = null;
  let rootEl: HTMLElement | null = $state(null);

  let loading = $state(true);
  let busy = $state(false);
  let error = $state<string | null>(null);
  let assignment = $state<BotAssignmentView | null>(null);
  let projects = $state<DiscoveredProject[]>([]);
  let selectedProject = $state("");

  const displayName = $derived(
    assignment?.botName?.trim() || assignment?.botId || "bot",
  );

  function readAssignment(payload: unknown): BotAssignmentView | null {
    if (!payload || typeof payload !== "object") return null;
    const record = payload as Record<string, unknown>;
    if (record.assignment && typeof record.assignment === "object") {
      return record.assignment as BotAssignmentView;
    }
    if ("mode" in record && "botId" in record) {
      return record as unknown as BotAssignmentView;
    }
    return null;
  }

  function readProjects(payload: unknown): DiscoveredProject[] {
    if (!payload || typeof payload !== "object") return [];
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.projects)) {
      return record.projects as DiscoveredProject[];
    }
    return [];
  }

  async function refreshProjects(): Promise<void> {
    if (!bridge) return;
    const result = await bridge.callTool({ name: "list_ai_projects" });
    if (result.isError) {
      throw new Error(
        result.content?.find((part) => part.type === "text")?.text ??
          "Failed to list projects",
      );
    }
    projects = readProjects(result.structuredContent);
    if (!selectedProject && projects[0]) {
      selectedProject = projects[0].name;
    }
  }

  async function applyAssignment(next: BotAssignmentView | null): Promise<void> {
    assignment = next;
    if (next?.mode === "assigned" && next.projectName) {
      selectedProject = next.projectName;
    }
  }

  async function assignSelected(): Promise<void> {
    if (!bridge || !assignment || !selectedProject) return;
    busy = true;
    error = null;
    try {
      const result = await bridge.callTool({
        name: "assign_bot_project",
        arguments: {
          botId: assignment.botId,
          botName: assignment.botName,
          projectRef: selectedProject,
        },
      });
      if (result.isError) {
        throw new Error(
          result.content?.find((part) => part.type === "text")?.text ??
            "Assign failed",
        );
      }
      await applyAssignment(readAssignment(result.structuredContent));
      await refreshProjects();
    } catch (err) {
      error = err instanceof Error ? err.message : String(err);
    } finally {
      busy = false;
      bridge.notifySizeChanged();
    }
  }

  async function resetGeneralist(): Promise<void> {
    if (!bridge || !assignment) return;
    busy = true;
    error = null;
    try {
      const result = await bridge.callTool({
        name: "reset_bot_generalist",
        arguments: {
          botId: assignment.botId,
          botName: assignment.botName,
        },
      });
      if (result.isError) {
        throw new Error(
          result.content?.find((part) => part.type === "text")?.text ??
            "Reset failed",
        );
      }
      await applyAssignment(readAssignment(result.structuredContent));
    } catch (err) {
      error = err instanceof Error ? err.message : String(err);
    } finally {
      busy = false;
      bridge.notifySizeChanged();
    }
  }

  onMount(async () => {
    bridge = createMcpAppBridge();
    bridge.onToolResult = (result) => {
      const next = readAssignment(result.structuredContent);
      if (next) void applyAssignment(next);
      loading = false;
      bridge?.notifySizeChanged();
    };
    bridge.onToolInput = (params) => {
      if (!params || typeof params !== "object") return;
      const args = (params as { arguments?: Record<string, unknown> }).arguments;
      if (!args) return;
      if (typeof args.botId === "string" && !assignment) {
        assignment = {
          botId: args.botId,
          botName: typeof args.botName === "string" ? args.botName : undefined,
          mode: "generalist",
          projectName: null,
          projectPath: null,
          aiPath: null,
          taxonomy: null,
          updatedAt: null,
        };
      }
    };
    bridge.onError = (err) => {
      error = err instanceof Error ? err.message : String(err);
      loading = false;
    };

    try {
      await bridge.connect({
        name: "agenticff-bot-assignment",
        version: "0.1.0",
        rootEl,
      });
      await refreshProjects();
    } catch (err) {
      error = err instanceof Error ? err.message : String(err);
    } finally {
      loading = false;
      bridge.notifySizeChanged();
    }
  });

  onDestroy(() => {
    bridge?.disconnect();
  });
</script>

<section class="card" bind:this={rootEl}>
  <header class="header">
    <div>
      <p class="eyebrow">agenticFF · bot assignment</p>
      <h1>{displayName}</h1>
    </div>
    {#if assignment?.mode === "generalist"}
      <StatusPill label="Generalist" tone="accent" />
    {:else if assignment?.mode === "assigned"}
      <StatusPill label="Assigned" tone="ok" />
    {:else}
      <StatusPill label="Waiting" tone="muted" />
    {/if}
  </header>

  {#if loading}
    <p class="status">Connecting to host…</p>
  {:else if !assignment}
    <p class="status">
      Waiting for <code>show_bot_assignment</code> tool result…
    </p>
  {:else if assignment.mode === "generalist"}
    <p class="lead">
      This bot is a <strong>Generalist</strong> — no project folder or
      <code>.ai/</code> path is assigned.
    </p>
  {:else}
    <p class="lead">
      Assigned to <strong>{assignment.projectName}</strong>. Taxonomy health for
      <code>AGENTS.md</code> and <code>.ai/</code> is shown below.
    </p>
    <div class="paths">
      <PathBlock label="Project folder" value={assignment.projectPath} />
      <PathBlock label=".ai folder" value={assignment.aiPath} />
    </div>
    <div class="taxonomy">
      <h2>Taxonomy health</h2>
      <TaxonomyGrid taxonomy={assignment.taxonomy} />
    </div>
  {/if}

  {#if error}
    <p class="error" role="alert">{error}</p>
  {/if}

  <div class="switcher">
    <h2>Switch assignment</h2>
    <div class="row">
      <label>
        <span>Discovered project</span>
        <select bind:value={selectedProject} disabled={busy || projects.length === 0}>
          {#if projects.length === 0}
            <option value="">No .ai projects found</option>
          {:else}
            {#each projects as project}
              <option value={project.name}>
                {project.name}{project.partial ? " (partial .ai)" : ""}
              </option>
            {/each}
          {/if}
        </select>
      </label>
    </div>
    <div class="actions">
      <button
        type="button"
        class="primary"
        disabled={busy || !assignment || !selectedProject}
        onclick={() => void assignSelected()}
      >
        Assign project
      </button>
      <button
        type="button"
        class="ghost"
        disabled={busy || !assignment || assignment.mode === "generalist"}
        onclick={() => void resetGeneralist()}
      >
        Set Generalist
      </button>
    </div>
  </div>
</section>

<style>
  .card {
    margin: 0;
    padding: 1rem 1.1rem 1.15rem;
    border: 1px solid var(--aff-border);
    border-radius: 0.85rem;
    background:
      linear-gradient(
        160deg,
        color-mix(in srgb, var(--aff-accent) 8%, var(--aff-panel)),
        var(--aff-panel) 42%
      );
    color: var(--aff-ink);
  }

  .header {
    display: flex;
    justify-content: space-between;
    gap: 0.75rem;
    align-items: flex-start;
  }

  .eyebrow {
    margin: 0 0 0.2rem;
    font-size: 0.72rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--aff-muted);
  }

  h1,
  h2 {
    margin: 0;
    font-weight: 700;
  }

  h1 {
    font-size: 1.2rem;
    letter-spacing: -0.02em;
  }

  h2 {
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--aff-muted);
    margin-bottom: 0.45rem;
  }

  .lead,
  .status {
    margin: 0.85rem 0 0;
    line-height: 1.45;
    font-size: 0.95rem;
  }

  .paths,
  .taxonomy,
  .switcher {
    margin-top: 0.95rem;
  }

  .paths {
    display: grid;
    gap: 0.55rem;
  }

  .row label {
    display: grid;
    gap: 0.3rem;
    font-size: 0.8rem;
    color: var(--aff-muted);
  }

  select {
    width: 100%;
    padding: 0.55rem 0.65rem;
    border-radius: 0.45rem;
    border: 1px solid var(--aff-border);
    background: var(--aff-panel);
    color: var(--aff-ink);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: 0.7rem;
  }

  button {
    border-radius: 0.45rem;
    padding: 0.55rem 0.85rem;
    border: 1px solid transparent;
    cursor: pointer;
  }

  button:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }

  .primary {
    background: var(--aff-accent);
    color: #fff;
  }

  .ghost {
    background: transparent;
    border-color: var(--aff-border);
    color: var(--aff-ink);
  }

  .error {
    margin: 0.75rem 0 0;
    color: #b42318;
    font-size: 0.9rem;
  }

  code {
    font-family: "IBM Plex Mono", ui-monospace, monospace;
    font-size: 0.86em;
  }
</style>
