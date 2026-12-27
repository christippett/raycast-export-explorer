<script lang="ts" generics="T">
  import type { Snippet } from "svelte";

  let {
    title,
    id,
    items,
    row,
    actions,
  }: {
    title: string;
    id: string;
    items: T[];
    row: Snippet<[T]>;
    actions?: Snippet;
  } = $props();

  let expanded = $state(false);

  const totalCount = $derived(items.length);
  const collapsible = $derived(totalCount > 10);
  const visibleItems = $derived(expanded ? items : items.slice(0, 10));
</script>

<section {id} class="section" style="view-timeline-name: --section-{id}">
  <header class="section-header">
    <h2 class="section-title">
      {title}
      <span class="count-badge">{totalCount}</span>
    </h2>
    {#if actions}
      <div class="section-actions">
        {@render actions()}
      </div>
    {/if}
  </header>

  <div class="list-wrap">
    <div class="item-list">
      {#each visibleItems as item, i (i)}
        {@render row(item)}
      {/each}
    </div>

    {#if collapsible && !expanded}
      <div class="fade" aria-hidden="true"></div>
    {/if}
  </div>

  {#if collapsible}
    <div class="toggle-row">
      <button class="toggle-button" onclick={() => (expanded = !expanded)}>
        {expanded ? `Show less` : `Show all ${totalCount} items`}
      </button>
    </div>
  {/if}
</section>

<style>
  .section {
    width: 100%;
    scroll-margin-top: 6rem;
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin: 1.75rem 0 0.5rem;
  }

  .section-title {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 1.1rem;
    font-weight: 700;
  }

  .count-badge {
    font-size: 0.7rem;
    font-weight: 600;
    padding: 0.15em 0.6em;
    border-radius: 9999px;
    background: rgb(255, 255, 255, 0.08);
    border: 1px solid rgb(255, 255, 255, 0.12);
    color: rgb(156, 156, 157);
  }

  .section-actions {
    flex: none;
  }

  .list-wrap {
    position: relative;
  }

  .item-list {
    margin: 0;
    padding: 0;
    list-style: none;
    border-top: 1px solid rgb(255, 255, 255, 0.06);
    border-bottom: 1px solid rgb(255, 255, 255, 0.06);
  }

  .fade {
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    height: 5rem;
    pointer-events: none;
    background: linear-gradient(
      to top,
      rgb(7, 8, 10, 0.95),
      rgb(7, 8, 10, 0.6) 60%,
      transparent
    );
  }

  .toggle-row {
    display: flex;
    justify-content: center;
    padding-top: 0.75rem;
  }

  .toggle-button {
    font-size: 0.8rem;
    padding: 0.4rem 1rem;
    background: rgb(255, 255, 255, 0.06);
    color: rgb(229, 231, 235);
    border-radius: 9999px;
    border: 1px solid rgb(255, 255, 255, 0.12);
  }

  .toggle-button:hover {
    background: rgb(255, 255, 255, 0.12);
  }
</style>
