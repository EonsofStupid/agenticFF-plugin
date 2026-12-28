<script lang="ts">
  import {
    SurfaceFrame,
    ContextStrip,
    FieldCard,
    ChipGroup,
    ConfirmBar,
    JsonInspector,
    StatusPill,
  } from "$lib/kit";
  import "$lib/kit/tokens.css";

  interface Props {
    onAction?: (detail: { action: string; data: Record<string, unknown> }) => void;
  }

  let { onAction }: Props = $props();

  let step = $state(0);

  const goalOptions = [
    "Ship MCP plugin",
    "Harden interceptor",
    "Polish branding",
    "Write eval suite",
  ];
  const constraintOptions = ["1 week", "No server changes", "Kit-only UI", "Docs-first"];
  const deliverableOptions = [
    "Working demo",
    "PR + tests",
    "Architecture note",
    "Video walkthrough",
  ];

  let goal = $state<string | null>(null);
  let constraints = $state<string[]>([]);
  let deliverables = $state<string[]>([]);

  const brief = $derived({
    step: step + 1,
    goal,
    constraints,
    deliverables,
    ready: Boolean(goal) && constraints.length > 0 && deliverables.length > 0,
  });

  const titles = ["Goal", "Constraints", "Deliverables"] as const;

  function emit(action: string, data: Record<string, unknown> = {}): void {
    onAction?.({ action, data });
  }

  function next(): void {
    if (step < 2) step += 1;
    emit("intake_step", { step, brief });
  }

  function back(): void {
    if (step > 0) step -= 1;
    emit("intake_step", { step, brief });
  }

  function submitBrief(): void {
    emit("intake_brief", { brief });
  }
</script>

<SurfaceFrame eyebrow="Intake" title="3-step structured brief">
  <ContextStrip
    items={[
      { label: "Wizard", value: `${step + 1} / 3` },
      { label: "Phase", value: titles[step] },
      { label: "Status", value: brief.ready ? "Complete" : "In progress" },
    ]}
  />

  {#if step === 0}
    <FieldCard label="Primary goal" prompt="What outcome are we driving?" required>
      {#snippet children()}
        <ChipGroup
          name="goal"
          options={goalOptions}
          value={goal}
          onSelect={(value) => {
            goal = value;
            emit("intake_goal", { goal: value });
          }}
        />
      {/snippet}
    </FieldCard>
  {:else if step === 1}
    <FieldCard label="Constraints" prompt="Select all that apply (multi)." required>
      {#snippet children()}
        <ChipGroup
          name="constraints"
          multi
          options={constraintOptions}
          values={constraints}
          onChange={(values) => {
            constraints = values;
            emit("intake_constraints", { constraints: values });
          }}
        />
      {/snippet}
    </FieldCard>
  {:else}
    <FieldCard label="Deliverables" prompt="What should land in the repo or portal?" required>
      {#snippet children()}
        <ChipGroup
          name="deliverables"
          multi
          options={deliverableOptions}
          values={deliverables}
          onChange={(values) => {
            deliverables = values;
            emit("intake_deliverables", { deliverables: values });
          }}
        />
      {/snippet}
    </FieldCard>
    <StatusPill
      label={brief.ready ? "Brief ready to export" : "Finish selections"}
      tone={brief.ready ? "ok" : "warn"}
    />
    <JsonInspector label="Structured brief" value={brief} />
  {/if}

  <div class="nav">
    {#if step > 0}
      <button type="button" class="ghost" onclick={back}>Back</button>
    {/if}
    {#if step < 2}
      <ConfirmBar
        primaryLabel="Next"
        secondaryLabel="Clear step"
        primaryDisabled={step === 0 ? !goal : constraints.length === 0}
        onPrimary={next}
        onSecondary={() => {
          if (step === 0) goal = null;
          if (step === 1) constraints = [];
          emit("intake_clear_step", { step });
        }}
      />
    {:else}
      <ConfirmBar
        primaryLabel="Emit brief JSON"
        secondaryLabel="Restart"
        primaryDisabled={!brief.ready}
        onPrimary={submitBrief}
        onSecondary={() => {
          step = 0;
          goal = null;
          constraints = [];
          deliverables = [];
          emit("intake_restart", {});
        }}
      />
    {/if}
  </div>
</SurfaceFrame>

<style>
  .nav {
    display: grid;
    gap: 0.45rem;
  }

  .ghost {
    justify-self: start;
    border: 1px solid var(--kit-border);
    background: transparent;
    border-radius: 0.45rem;
    padding: 0.4rem 0.75rem;
    cursor: pointer;
    color: var(--kit-ink);
  }
</style>