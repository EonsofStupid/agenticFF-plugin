<script lang="ts">
  interface Props {
    label: string;
    value: string | null;
  }

  let { label, value }: Props = $props();
</script>

<div class="path">
  <span class="label">{label}</span>
  <code class="value">{value ?? "—"}</code>
</div>

<style>
  .path {
    display: grid;
    gap: 0.2rem;
  }

  .label {
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--aff-muted, #5c6670);
  }

  .value {
    display: block;
    font-size: 0.82rem;
    line-height: 1.35;
    word-break: break-all;
    padding: 0.45rem 0.55rem;
    border-radius: 0.4rem;
    background: color-mix(in srgb, var(--aff-ink, #14212b) 6%, transparent);
    border: 1px solid color-mix(in srgb, var(--aff-ink, #14212b) 10%, transparent);
  }
</style>
