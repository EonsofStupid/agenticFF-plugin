<script lang="ts">
  import {
    SurfaceFrame,
    ContextStrip,
    ChipGroup,
    FieldCard,
    ConfirmBar,
    StatusPill,
    JsonInspector,
  } from "$lib/kit";
  import "$lib/kit/tokens.css";

  interface Props {
    onAction?: (detail: { action: string; data: Record<string, unknown> }) => void;
  }

  let { onAction }: Props = $props();

  let env = $state("staging");
  let host = $state("mesh-primary");
  let confirmStep = $state<0 | 1>(0);

  const checklist = $state([
    { id: "backup", label: "Snapshot taken in last 24h", checked: false },
    { id: "notify", label: "On-call acknowledged blast window", checked: false },
    { id: "rollback", label: "Rollback command rehearsed", checked: true },
    { id: "feature-flag", label: "Feature flag kill-switch verified", checked: false },
  ]);

  const allChecked = $derived(checklist.every((item) => item.checked));

  const blastPayload = $derived({
    env,
    host,
    checklist: checklist.map(({ id, checked }) => ({ id, checked })),
    approved: confirmStep === 1 && allChecked,
  });

  function emit(action: string, data: Record<string, unknown> = {}): void {
    onAction?.({ action, data });
  }

  function toggleItem(id: string): void {
    const row = checklist.find((item) => item.id === id);
    if (row) row.checked = !row.checked;
    emit("blast_checklist_toggle", { id, checked: row?.checked });
  }
</script>

<SurfaceFrame eyebrow="Safety" title="Blast-radius guardrail">
  <ContextStrip
    items={[
      { label: "Environment", value: env },
      { label: "Host", value: host },
      { label: "Gate", value: confirmStep === 0 ? "Review" : "Final confirm" },
    ]}
  />

  <FieldCard label="Target environment" prompt="Where will this change land?">
    {#snippet children()}
      <ChipGroup
        name="env"
        options={["dev", "staging", "prod"]}
        value={env}
        onSelect={(value) => {
          env = value;
          confirmStep = 0;
          emit("blast_env_select", { env: value });
        }}
      />
    {/snippet}
  </FieldCard>

  <FieldCard label="Host group" prompt="Pick the mesh edge receiving traffic.">
    {#snippet children()}
      <ChipGroup
        name="host"
        options={["mesh-primary", "mesh-canary", "portal-api"]}
        value={host}
        onSelect={(value) => {
          host = value;
          confirmStep = 0;
          emit("blast_host_select", { host: value });
        }}
      />
    {/snippet}
  </FieldCard>

  <ul class="checklist" aria-label="Pre-flight checklist">
    {#each checklist as item (item.id)}
      <li>
        <button
          type="button"
          class="check"
          class:on={item.checked}
          aria-pressed={item.checked}
          onclick={() => toggleItem(item.id)}
        >
          <span class="box" aria-hidden="true">{item.checked ? "✓" : ""}</span>
          {item.label}
        </button>
      </li>
    {/each}
  </ul>

  <StatusPill
    label={allChecked ? "Checklist complete" : "Incomplete checklist"}
    tone={allChecked ? "ok" : "warn"}
  />

  {#if confirmStep === 0}
    <ConfirmBar
      primaryLabel="Review blast radius"
      secondaryLabel="Reset checks"
      primaryDisabled={!allChecked}
      onPrimary={() => {
        confirmStep = 1;
        emit("blast_review", blastPayload);
      }}
      onSecondary={() => {
        for (const item of checklist) item.checked = false;
        checklist[2].checked = true;
        emit("blast_reset", {});
      }}
    />
  {:else}
    <p class="confirm-copy">
      You are about to apply <strong>{env}</strong> changes to <strong>{host}</strong>. This is
      reversible only via the rehearsed rollback path.
    </p>
    <ConfirmBar
      primaryLabel="Confirm deploy"
      secondaryLabel="Edit checklist"
      onPrimary={() => emit("blast_confirm", blastPayload)}
      onSecondary={() => {
        confirmStep = 0;
        emit("blast_edit", {});
      }}
    />
  {/if}

  <JsonInspector label="Blast payload" value={blastPayload} />
</SurfaceFrame>

<style>
  .checklist {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 0.35rem;
  }

  .check {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    text-align: left;
    border: 1px solid var(--kit-border);
    border-radius: 0.45rem;
    padding: 0.45rem 0.55rem;
    background: var(--kit-panel);
    color: var(--kit-ink);
    cursor: pointer;
    font-size: 0.88rem;
  }

  .check.on {
    border-color: color-mix(in srgb, var(--kit-ok) 45%, var(--kit-border));
    background: color-mix(in srgb, var(--kit-ok) 8%, var(--kit-panel));
  }

  .box {
    width: 1.1rem;
    height: 1.1rem;
    border-radius: 0.2rem;
    border: 1px solid var(--kit-border);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 0.75rem;
    font-weight: 700;
  }

  .confirm-copy {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.45;
    color: var(--kit-muted);
  }
</style>