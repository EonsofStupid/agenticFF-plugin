<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    children?: Snippet;
    align?: "start" | "end" | "between";
  }

  let { children, align = "start" }: Props = $props();
</script>

<div class="row align-{align}">
  {@render children?.()}
</div>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    align-items: center;
  }

  .align-end {
    justify-content: flex-end;
  }

  .align-between {
    justify-content: space-between;
  }
</style>
