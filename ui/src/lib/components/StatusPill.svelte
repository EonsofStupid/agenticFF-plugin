<script lang="ts">
  interface Props {
    label: string;
    tone?: "ok" | "warn" | "muted" | "accent";
  }

  let { label, tone = "muted" }: Props = $props();
</script>

<span class="pill tone-{tone}">{label}</span>

<style>
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
    background: color-mix(in srgb, currentColor 10%, transparent);
  }

  .tone-ok {
    color: var(--aff-ok, #1f7a4d);
  }

  .tone-warn {
    color: var(--aff-warn, #9a6700);
  }

  .tone-muted {
    color: var(--aff-muted, #5c6670);
  }

  .tone-accent {
    color: var(--aff-accent, #0b6e4f);
  }
</style>
