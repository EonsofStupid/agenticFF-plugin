<script lang="ts">
  import {
    SurfaceFrame,
    ContextStrip,
    StatusPill,
    ChipGroup,
    ActionRow,
    JsonInspector,
  } from "$lib/kit";
  import "$lib/kit/tokens.css";

  interface Props {
    onAction?: (detail: { action: string; data: Record<string, unknown> }) => void;
  }

  let { onAction }: Props = $props();

  type NavKey = "agentsMd" | "docs" | "instructions" | "boundaries" | "notes";

  const nodes: Record<
    NavKey,
    { label: string; path: string; blurb: string; present: boolean }
  > = {
    agentsMd: {
      label: "AGENTS.md",
      path: "AGENTS.md",
      blurb: "Canonical agent instructions at repo root.",
      present: true,
    },
    docs: {
      label: "docs/",
      path: ".ai/docs/",
      blurb: "Architecture and product docs.",
      present: true,
    },
    instructions: {
      label: "instructions/",
      path: ".ai/instructions/",
      blurb: "Operational runbooks for agents and humans.",
      present: true,
    },
    boundaries: {
      label: "boundaries/",
      path: ".ai/boundaries/",
      blurb: "Invariants and safety rails.",
      present: true,
    },
    notes: {
      label: "notes/",
      path: ".ai/notes/",
      blurb: "ADRs and working notes.",
      present: true,
    },
  };

  let focus = $state<NavKey>("agentsMd");
  let copyStatus = $state<string | null>(null);

  const relativeLink = $derived(nodes[focus].path);

  function emit(action: string, data: Record<string, unknown> = {}): void {
    onAction?.({ action, data });
  }

  async function copyLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(relativeLink);
      copyStatus = "Copied relative link";
      emit("copy_taxonomy_link", { path: relativeLink, focus });
    } catch {
      copyStatus = "Copy failed — inspect JSON below";
      emit("copy_taxonomy_link_failed", { path: relativeLink });
    }
    window.setTimeout(() => {
      copyStatus = null;
    }, 1800);
  }
</script>

<SurfaceFrame eyebrow="Taxonomy" title="AGENTS.md → .ai/ navigator">
  <ContextStrip
    items={[
      { label: "Project", value: "shippin" },
      { label: "Focus", value: nodes[focus].label },
      { label: "Health", value: nodes[focus].present ? "present" : "missing" },
    ]}
  />

  <ChipGroup
    name="taxonomy-nav"
    options={Object.values(nodes).map((n) => n.label)}
    value={nodes[focus].label}
    onSelect={(label) => {
      const entry = Object.entries(nodes).find(([, v]) => v.label === label);
      if (entry) focus = entry[0] as NavKey;
      emit("taxonomy_navigate", { focus, path: nodes[focus].path });
    }}
  />

  <div class="detail">
    <p>{nodes[focus].blurb}</p>
    <ActionRow align="between">
      {#snippet children()}
        <StatusPill
          label={nodes[focus].present ? "On disk" : "Missing"}
          tone={nodes[focus].present ? "ok" : "warn"}
        />
        <button type="button" class="copy" onclick={copyLink}>Copy relative link</button>
      {/snippet}
    </ActionRow>
    {#if copyStatus}
      <p class="copy-status">{copyStatus}</p>
    {/if}
  </div>

  <JsonInspector
    label="Navigator payload"
    value={{
      focus,
      relativePath: relativeLink,
      taxonomy: Object.fromEntries(
        Object.entries(nodes).map(([k, v]) => [k, { present: v.present, path: v.path }]),
      ),
    }}
  />
</SurfaceFrame>

<style>
  .detail p {
    margin: 0;
    line-height: 1.45;
    color: var(--kit-ink);
  }

  .copy {
    border: 1px solid var(--kit-border);
    background: var(--kit-panel);
    border-radius: 0.45rem;
    padding: 0.4rem 0.75rem;
    cursor: pointer;
    color: var(--kit-ink);
  }

  .copy-status {
    margin: 0;
    font-size: 0.82rem;
    color: var(--kit-ok);
  }
</style>