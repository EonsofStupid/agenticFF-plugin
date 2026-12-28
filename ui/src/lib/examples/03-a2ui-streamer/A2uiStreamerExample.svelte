<script lang="ts">
  import {
    SurfaceFrame,
    ContextStrip,
    ActionRow,
    StatusPill,
    JsonInspector,
  } from "$lib/kit";
  import { SurfaceStore, applyA2uiMessage, A2UISurface } from "$lib/a2ui";
  import type { A2uiAgentMessage } from "$lib/a2ui";
  import "$lib/kit/tokens.css";

  interface Props {
    onAction?: (detail: { action: string; data: Record<string, unknown> }) => void;
  }

  let { onAction }: Props = $props();

  const store = new SurfaceStore();
  const surfaceId = "demo-stream";
  let step = $state(0);
  let streaming = $state(false);
  let tick = $state(0);

  const surface = $derived.by(() => {
    tick;
    return store.get(surfaceId);
  });

  const stream: A2uiAgentMessage[] = [
    {
      createSurface: {
        surfaceId,
        catalogId: "clyffy.basic",
        components: [
          {
            id: "root",
            component: {
              Column: { children: ["headline", "body"] },
            },
          },
          {
            id: "headline",
            component: { Text: { text: "Streaming A2UI 1.0" } },
          },
          {
            id: "body",
            component: { Text: { text: "Components arrive incrementally." } },
          },
        ],
        dataModel: { status: "booting" },
      },
    },
    {
      updateComponents: {
        surfaceId,
        components: [
          {
            id: "body",
            component: {
              Text: { text: "Second step: components updated in place." },
            },
          },
        ],
      },
    },
    {
      updateDataModel: {
        surfaceId,
        path: "/status",
        value: "hydrated",
      },
    },
  ];

  const labels = ["createSurface", "updateComponents", "updateDataModel"];

  function emit(action: string, data: Record<string, unknown> = {}): void {
    onAction?.({ action, data });
  }

  function applyAt(index: number): void {
    applyA2uiMessage(store, stream[index]);
    tick += 1;
  }

  async function playStream(): Promise<void> {
    if (streaming) return;
    streaming = true;
    store.clear();
    tick += 1;
    step = 0;
    for (let i = 0; i < stream.length; i += 1) {
      step = i;
      applyAt(i);
      emit("a2ui_message_applied", { index: i, message: stream[i], kind: labels[i] });
      await new Promise((r) => window.setTimeout(r, 850));
    }
    step = stream.length;
    streaming = false;
    emit("a2ui_stream_complete", { surfaceId, steps: stream.length });
  }

  function applyStep(index: number): void {
    if (streaming) return;
    if (index === 0) {
      store.clear();
      tick += 1;
    }
    applyAt(index);
    step = index + 1;
    emit("a2ui_message_applied", { index, message: stream[index], kind: labels[index] });
  }
</script>

<SurfaceFrame eyebrow="A2UI" title="Incremental surface stream">
  <ContextStrip
    items={[
      { label: "Surface", value: surfaceId },
      { label: "Step", value: `${Math.min(step, stream.length)} / ${stream.length}` },
      { label: "Mode", value: streaming ? "Streaming" : "Manual" },
    ]}
  />

  <ActionRow align="between">
    {#snippet children()}
      <div class="steps">
        {#each labels as label, i (label)}
          <button
            type="button"
            class="step"
            class:done={step > i}
            class:current={step === i && streaming}
            disabled={streaming}
            onclick={() => applyStep(i)}
          >
            {label}
          </button>
        {/each}
      </div>
      <button type="button" class="play" disabled={streaming} onclick={playStream}>
        {streaming ? "Streaming…" : "Play stream"}
      </button>
    {/snippet}
  </ActionRow>

  <StatusPill
    label={step >= stream.length ? "Data model synced" : labels[Math.min(step, labels.length - 1)]}
    tone={step >= stream.length ? "ok" : "accent"}
  />

  <div class="surface-host">
    {#if surface}
      <A2UISurface {surface} />
    {:else}
      <p class="placeholder">Run step 1 to create the surface.</p>
    {/if}
  </div>

  <JsonInspector
    label="Last message"
    value={step > 0 ? stream[Math.min(step - 1, stream.length - 1)] : null}
  />
</SurfaceFrame>

<style>
  .steps {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
  }

  .step {
    border: 1px solid var(--kit-border);
    background: transparent;
    border-radius: 999px;
    padding: 0.3rem 0.65rem;
    font-size: 0.78rem;
    cursor: pointer;
    color: var(--kit-ink);
  }

  .step.done {
    border-color: var(--kit-ok);
    color: var(--kit-ok);
  }

  .step.current {
    background: color-mix(in srgb, var(--kit-accent) 18%, transparent);
  }

  .step:disabled {
    opacity: 0.7;
    cursor: wait;
  }

  .play {
    border: none;
    border-radius: 0.45rem;
    padding: 0.45rem 0.85rem;
    background: var(--kit-accent);
    color: var(--kit-accent-ink);
    cursor: pointer;
    font-weight: 600;
  }

  .play:disabled {
    opacity: 0.6;
    cursor: wait;
  }

  .surface-host {
    min-height: 6rem;
    border: 1px dashed var(--kit-border);
    border-radius: calc(var(--kit-radius) - 0.1rem);
    padding: 0.65rem;
  }

  .placeholder {
    margin: 0;
    color: var(--kit-muted);
    font-size: 0.88rem;
  }
</style>