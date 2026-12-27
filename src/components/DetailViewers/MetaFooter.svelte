<script lang="ts">
  import type { Snippet } from "svelte";

  let { children }: { children: Snippet } = $props();
</script>

<footer class="meta-footer">
  {@render children()}
</footer>

<style>
  .meta-footer {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.25rem;
    font-size: 0.75rem;
    color: rgb(156, 156, 157);
    border-top: 1px solid rgb(255, 255, 255, 0.08);
    padding-top: 0.75rem;
  }

  .meta-footer :global(code) {
    font-family: "Red Hat Mono", monospace;
    font-size: 0.72rem;
    color: rgb(229, 231, 235);
  }
</style>
