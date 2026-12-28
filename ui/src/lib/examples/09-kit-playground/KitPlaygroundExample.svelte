<script lang="ts">
  import {
    SurfaceFrame,
    ContextStrip,
    FieldCard,
    ChipGroup,
    StatusPill,
    ConfirmBar,
    TermTooltip,
    ActionRow,
    JsonInspector,
  } from "$lib/kit";
  import type { A2uiAgentMessage } from "$lib/a2ui";
  import "$lib/kit/tokens.css";

  interface Props {
    onAction?: (detail: { action: string; data: Record<string, unknown> }) => void;
  }

  let { onAction }: Props = $props();

  let frameTitle = $state("Kit playground");
  let frameEyebrow = $state("Primitives");
  let chip = $state("Alpha");
  let pillTone = $state<"ok" | "warn" | "muted" | "accent" | "danger">("accent");
  let showInspector = $state(true);

  const a2uiSnippet = $derived.by((): A2uiAgentMessage => ({
    createSurface: {
      surfaceId: "kit-playground",
      catalogId: "clyffy.basic",
      components: [
        {
          id: "root",
          component: {
            Column: {
              children: ["title", "pill", "btn"],
            },
          },
        },
        {
          id: "title",
          component: { Text: { text: frameTitle } },
        },
        {
          id: "pill",
          component: {
            StatusPill: { label: `Tone: ${pillTone}`, tone: pillTone },
          },
        },
        {
          id: "btn",
          component: {
            Button: { label: `Chip: ${chip}`, action: "kit.playground.click" },
          },
        },
      ],
    },
  }));

  const snippetText = $derived(JSON.stringify(a2uiSnippet, null, 2));

  function emit(action: string, data: Record<string, unknown> = {}): void {
    onAction?.({ action, data });
  }

  async function copySnippet(): Promise<void> {
    try {
      await navigator.clipboard.writeText(snippetText);
      emit("kit_copy_a2ui_snippet", { bytes: snippetText.length });
    } catch {
      emit("kit_copy_a2ui_snippet_failed", {});
    }
  }
</script>

<SurfaceFrame eyebrow={frameEyebrow} title={frameTitle}>
  <ContextStrip
    items={[
      { label: "Chip", value: chip },
      { label: "Pill", value: pillTone },
      { label: "Inspector", value: showInspector ? "open" : "closed" },
    ]}
  />

  <FieldCard label="SurfaceFrame copy" prompt="Live-bind title and eyebrow.">
    {#snippet children()}
      <label class="field">
        Title
        <input bind:value={frameTitle} />
      </label>
      <label class="field">
        Eyebrow
        <input bind:value={frameEyebrow} />
      </label>
    {/snippet}
  </FieldCard>

  <FieldCard label="ChipGroup">
    {#snippet children()}
      <ChipGroup
        name="play-chip"
        options={["Alpha", "Beta", "Gamma"]}
        value={chip}
        onSelect={(value) => {
          chip = value;
          emit("kit_chip", { value });
        }}
      />
    {/snippet}
  </FieldCard>

  <FieldCard label="StatusPill tone">
    {#snippet children()}
      <ChipGroup
        name="pill-tone"
        options={["ok", "warn", "muted", "accent", "danger"]}
        value={pillTone}
        onSelect={(value) => {
          pillTone = value as typeof pillTone;
          emit("kit_pill_tone", { tone: value });
        }}
      />
      <StatusPill label={`Preview: ${pillTone}`} tone={pillTone} />
    {/snippet}
  </FieldCard>

  <ActionRow align="between">
    {#snippet children()}
      <TermTooltip term="A2UI" definition="Agent-to-user interface surfaces composed from catalog components." />
      <ConfirmBar
        primaryLabel="Copy A2UI JSON"
        secondaryLabel={showInspector ? "Hide JSON" : "Show JSON"}
        onPrimary={copySnippet}
        onSecondary={() => {
          showInspector = !showInspector;
          emit("kit_toggle_inspector", { open: showInspector });
        }}
      />
    {/snippet}
  </ActionRow>

  {#if showInspector}
    <JsonInspector label="A2UI createSurface snippet" value={a2uiSnippet} />
  {/if}
</SurfaceFrame>

<style>
  .field {
    display: grid;
    gap: 0.25rem;
    font-size: 0.82rem;
    color: var(--kit-muted);
  }

  .field input {
    border: 1px solid var(--kit-border);
    border-radius: 0.4rem;
    padding: 0.4rem 0.55rem;
    background: var(--kit-panel);
    color: var(--kit-ink);
  }
</style>