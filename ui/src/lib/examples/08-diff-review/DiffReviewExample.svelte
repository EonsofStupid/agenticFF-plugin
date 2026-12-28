<script lang="ts">
  import {
    SurfaceFrame,
    ContextStrip,
    ActionRow,
    ConfirmBar,
    JsonInspector,
    StatusPill,
  } from "$lib/kit";
  import "$lib/kit/tokens.css";

  interface Props {
    onAction?: (detail: { action: string; data: Record<string, unknown> }) => void;
  }

  let { onAction }: Props = $props();

  type Verdict = "approve" | "request_edit" | "comment" | null;

  const hunks = $state([
    {
      id: "h1",
      file: "ui/src/lib/examples/registry.ts",
      summary: "Register lab examples",
      lines: ["+ export const examples = [...]", "+ import BotAssignmentExample ..."],
      verdict: null as Verdict,
      comment: "",
    },
    {
      id: "h2",
      file: "ui/src/lib/a2ui/surface-store.ts",
      summary: "Surface apply helper",
      lines: [" export function applyA2uiMessage(", "+   store: SurfaceStore,"],
      verdict: null as Verdict,
      comment: "",
    },
  ]);

  const verdictDoc = $derived({
    file: "examples-lab-review",
    hunks: hunks.map(({ id, file, verdict, comment }) => ({
      id,
      file,
      verdict,
      comment: comment.trim() || null,
    })),
    summary: {
      approved: hunks.filter((h) => h.verdict === "approve").length,
      edits: hunks.filter((h) => h.verdict === "request_edit").length,
      comments: hunks.filter((h) => h.verdict === "comment").length,
    },
    complete: hunks.every((h) => h.verdict != null),
  });

  function emit(action: string, data: Record<string, unknown> = {}): void {
    onAction?.({ action, data });
  }

  function setVerdict(id: string, verdict: Verdict): void {
    const hunk = hunks.find((h) => h.id === id);
    if (!hunk || !verdict) return;
    hunk.verdict = verdict;
    emit("diff_hunk_verdict", { id, verdict, file: hunk.file });
  }

  function setComment(id: string, comment: string): void {
    const hunk = hunks.find((h) => h.id === id);
    if (!hunk) return;
    hunk.comment = comment;
  }

  function submitReview(): void {
    emit("diff_review_submit", { verdict: verdictDoc });
  }
</script>

<SurfaceFrame eyebrow="Review" title="Diff hunk verdicts">
  <ContextStrip
    items={[
      { label: "Hunks", value: String(hunks.length) },
      { label: "Approved", value: String(verdictDoc.summary.approved) },
      { label: "Complete", value: verdictDoc.complete ? "yes" : "no" },
    ]}
  />

  {#each hunks as hunk (hunk.id)}
    <article class="hunk">
      <header>
        <code>{hunk.file}</code>
        <StatusPill
          label={hunk.verdict ?? "pending"}
          tone={hunk.verdict === "approve"
            ? "ok"
            : hunk.verdict === "request_edit"
              ? "danger"
              : hunk.verdict === "comment"
                ? "warn"
                : "muted"}
        />
      </header>
      <p class="summary">{hunk.summary}</p>
      <pre class="diff">{hunk.lines.join("\n")}</pre>
      <ActionRow>
        {#snippet children()}
          <button type="button" onclick={() => setVerdict(hunk.id, "approve")}>Approve</button>
          <button type="button" class="danger" onclick={() => setVerdict(hunk.id, "request_edit")}
            >Request edit</button
          >
          <button type="button" class="warn" onclick={() => setVerdict(hunk.id, "comment")}
            >Comment</button
          >
        {/snippet}
      </ActionRow>
      <label class="comment">
        <span>Comment</span>
        <input
          type="text"
          placeholder="Optional note"
          value={hunk.comment}
          oninput={(e) => setComment(hunk.id, e.currentTarget.value)}
        />
      </label>
    </article>
  {/each}

  <JsonInspector label="Review JSON" value={verdictDoc} />

  <ConfirmBar
    primaryLabel="Submit review"
    secondaryLabel="Reset hunks"
    primaryDisabled={!verdictDoc.complete}
    onPrimary={submitReview}
    onSecondary={() => {
      for (const hunk of hunks) {
        hunk.verdict = null;
        hunk.comment = "";
      }
      emit("diff_review_reset", {});
    }}
  />
</SurfaceFrame>

<style>
  .hunk {
    border: 1px solid var(--kit-border);
    border-radius: calc(var(--kit-radius) - 0.1rem);
    padding: 0.65rem 0.75rem;
    display: grid;
    gap: 0.45rem;
  }

  header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.35rem;
    align-items: center;
  }

  code {
    font-family: var(--kit-mono);
    font-size: 0.78rem;
  }

  .summary {
    margin: 0;
    font-size: 0.88rem;
    color: var(--kit-muted);
  }

  .diff {
    margin: 0;
    padding: 0.45rem 0.55rem;
    border-radius: 0.35rem;
    background: color-mix(in srgb, var(--kit-ink) 5%, var(--kit-panel));
    font-family: var(--kit-mono);
    font-size: 0.76rem;
    overflow: auto;
  }

  .action-row button,
  button {
    border: 1px solid var(--kit-border);
    border-radius: 0.4rem;
    padding: 0.35rem 0.65rem;
    background: var(--kit-panel);
    cursor: pointer;
    color: var(--kit-ink);
    font-size: 0.82rem;
  }

  .danger {
    border-color: color-mix(in srgb, var(--kit-danger) 40%, var(--kit-border));
    color: var(--kit-danger);
  }

  .warn {
    border-color: color-mix(in srgb, var(--kit-warn) 40%, var(--kit-border));
    color: var(--kit-warn);
  }

  .comment {
    display: grid;
    gap: 0.25rem;
    font-size: 0.78rem;
    color: var(--kit-muted);
  }

  .comment input {
    border: 1px solid var(--kit-border);
    border-radius: 0.4rem;
    padding: 0.4rem 0.55rem;
    background: var(--kit-panel);
    color: var(--kit-ink);
  }
</style>