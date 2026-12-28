<script lang="ts">
  import { onMount } from "svelte";
  import {
    SurfaceFrame,
    ContextStrip,
    FieldCard,
    ChipGroup,
    TermTooltip,
    JsonInspector,
    ConfirmBar,
    StatusPill,
  } from "$lib/kit";
  import {
    validateInterceptorPayload,
    hydrateInterceptorSurface,
  } from "$lib/a2ui";
  import "$lib/kit/tokens.css";
  import examplePayload from "../../../../fixtures/a2ui/example-payload.json";

  interface Props {
    onAction?: (detail: { action: string; data: Record<string, unknown> }) => void;
  }

  let { onAction }: Props = $props();

  type Phase = "loading" | "transition" | "hydrate" | "ready" | "collapsed";

  let phase = $state<Phase>("loading");
  let loadIndex = $state(0);
  let validationError = $state<string | null>(null);
  let payload = $state<Record<string, unknown> | null>(null);
  let collapsed = $state(false);

  type FieldAnswer = { chip: string | null; override: string };
  let answers = $state<Record<string, FieldAnswer>>({});

  const passiveTerms = [
    { term: "ROTI", definition: "Return On Time Invested — interceptor copy for value framing." },
    { term: "CoSTAR", definition: "Context, Objective, Style, Tone, Audience, Response hydration grid." },
  ];

  const loadingMessages = $derived(
    ((payload?.intercept_state as { loading_sequence?: string[] })?.loading_sequence ??
      []) as string[],
  );

  const transitionMessage = $derived(
    String(
      (payload?.intercept_state as { transition_message?: string })?.transition_message ?? "",
    ),
  );

  const missingFields = $derived(
    ((payload?.costar_hydration as { missing_fields?: unknown[] })?.missing_fields ??
      []) as Array<{
      field: string;
      ui_prompt: string;
      suggested_options?: string[];
    }>,
  );

  const costarInferred = $derived.by(() => {
    if (!payload) return {};
    const base = {
      ...(((payload.costar_hydration as { inferred?: Record<string, string> })?.inferred ??
        {}) as Record<string, string>),
    };
    for (const row of missingFields) {
      const key = row.field.toLowerCase();
      const answer = answers[row.field];
      if (!answer) continue;
      const value = answer.override.trim() || answer.chip;
      if (value) base[key] = value;
    }
    return base;
  });

  function emit(action: string, data: Record<string, unknown> = {}): void {
    onAction?.({ action, data });
  }

  function beginHydration(raw: unknown): void {
    const result = validateInterceptorPayload(raw);
    if (!result.ok) {
      validationError =
        result.errors.join("; ") || "Payload failed interceptor validation.";
      phase = "ready";
      return;
    }
    validationError = null;
    const nextPayload = result.payload!;
    payload = nextPayload as unknown as Record<string, unknown>;
    hydrateInterceptorSurface(nextPayload);
    phase = "loading";
    loadIndex = 0;
    collapsed = false;
    const fields =
      ((nextPayload.costar_hydration as { missing_fields?: Array<{ field: string }> })
        ?.missing_fields ?? []);
    answers = {};
    for (const row of fields) {
      answers[row.field] = { chip: null, override: "" };
    }
    runLoadingSequence();
  }

  function runLoadingSequence(): void {
    const steps = loadingMessages.length ? loadingMessages : ["Processing…"];
    const tick = () => {
      if (phase !== "loading") return;
      if (loadIndex < steps.length - 1) {
        loadIndex += 1;
        window.setTimeout(tick, 720);
        return;
      }
      phase = "transition";
      window.setTimeout(() => {
        phase = "hydrate";
        window.setTimeout(() => {
          phase = "ready";
        }, 400);
      }, 900);
    };
    window.setTimeout(tick, 650);
  }

  function setChip(field: string, chip: string): void {
    answers[field] = { ...answers[field], chip };
    emit("costar_field_select", { field, chip });
  }

  function setOverride(field: string, override: string): void {
    answers[field] = { ...answers[field], override };
  }

  function confirmSurface(): void {
    collapsed = true;
    phase = "collapsed";
    emit("confirm_surface", {
      trace_id: payload?.trace_id,
      costar: costarInferred,
      surface: payload?.surface,
    });
  }

  function collapseReady(): void {
    collapsed = true;
    phase = "collapsed";
    emit("collapse_ready", { costar: costarInferred });
  }

  onMount(() => {
    beginHydration(examplePayload);
  });
</script>

<SurfaceFrame eyebrow="Interceptor" title="CoSTAR hydration intercept">
  <ContextStrip
    items={[
      { label: "Surface", value: String(payload?.surface ?? "intercept") },
      { label: "Trace", value: String(payload?.trace_id ?? "—") },
      { label: "Phase", value: phase },
    ]}
  />

  {#if validationError}
    <p class="error">{validationError}</p>
  {/if}

  {#if phase === "loading"}
    <div class="loading" aria-live="polite">
      <StatusPill label={loadingMessages[loadIndex] ?? "Processing…"} tone="accent" />
    </div>
  {:else if phase === "transition"}
    <div class="banner" role="status">
      {transitionMessage}
      <span class="terms">
        {#each passiveTerms as t (t.term)}
          <TermTooltip term={t.term} definition={t.definition} />
        {/each}
      </span>
    </div>
  {/if}

  {#if phase === "hydrate" || phase === "ready" || phase === "collapsed"}
    {#if !collapsed}
      <p class="context">
        {(payload?.costar_hydration as { inferred_context?: string })?.inferred_context}
      </p>

      {#each missingFields as row (row.field)}
        <FieldCard label={row.field} prompt={row.ui_prompt} required>
          {#snippet children()}
            <ChipGroup
              name={row.field}
              options={row.suggested_options ?? []}
              value={answers[row.field]?.chip}
              onSelect={(chip) => setChip(row.field, chip)}
            />
            <label class="override">
              <span>Free-text override</span>
              <input
                type="text"
                placeholder="Custom value"
                value={answers[row.field]?.override ?? ""}
                oninput={(e) => setOverride(row.field, e.currentTarget.value)}
              />
            </label>
          {/snippet}
        </FieldCard>
      {/each}

      <JsonInspector label="costar.inferred (live)" value={costarInferred} />

      <ConfirmBar
        primaryLabel="Collapse & confirm"
        secondaryLabel="Edit answers"
        onPrimary={collapseReady}
        onSecondary={() => emit("edit_answers", { answers })}
      />
    {:else}
      <div class="collapsed">
        <StatusPill label="Surface collapsed — ready to send" tone="ok" />
        <JsonInspector label="Confirmed CoSTAR" value={costarInferred} />
        <ConfirmBar
          primaryLabel="Confirm to host"
          secondaryLabel="Re-open fields"
          onPrimary={confirmSurface}
          onSecondary={() => {
            collapsed = false;
            phase = "ready";
          }}
        />
      </div>
    {/if}
  {/if}
</SurfaceFrame>

<style>
  .loading {
    min-height: 3rem;
    display: flex;
    align-items: center;
  }

  .banner {
    padding: 0.65rem 0.75rem;
    border-radius: calc(var(--kit-radius) - 0.1rem);
    border: 1px solid color-mix(in srgb, var(--kit-accent) 35%, var(--kit-border));
    background: color-mix(in srgb, var(--kit-accent) 10%, var(--kit-panel));
    font-size: 0.92rem;
    line-height: 1.45;
  }

  .terms {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-left: 0.35rem;
  }

  .context {
    margin: 0;
    color: var(--kit-muted);
    font-size: 0.9rem;
    line-height: 1.45;
  }

  .override {
    display: grid;
    gap: 0.3rem;
    font-size: 0.82rem;
    color: var(--kit-muted);
  }

  .override input {
    border: 1px solid var(--kit-border);
    border-radius: 0.4rem;
    padding: 0.45rem 0.55rem;
    background: var(--kit-panel);
    color: var(--kit-ink);
  }

  .collapsed {
    display: grid;
    gap: var(--kit-gap);
  }

  .error {
    margin: 0;
    color: var(--kit-danger);
    font-size: 0.88rem;
  }
</style>