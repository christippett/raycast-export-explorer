<script lang="ts">
  import type { ParsedFocusCategory } from "@/lib/utils";
  import { formatDate } from "@/lib/utils";

  let { category }: { category: ParsedFocusCategory } = $props();
</script>

<div class="category-detail">
  <div class="meta-row">
    {#if category.color}
      <span class="color-badge">
        <span class="swatch" style="background: {category.color}"></span>
        {category.color}
      </span>
    {/if}
    <span class="meta-text">
      {category.dateLabel}: {formatDate(category.date)}
    </span>
  </div>

  <p class="category-title">{category.title}</p>

  {#if category.apps.length > 0}
    <div class="filters">
      <h3 class="filters-title">Apps</h3>
      <ul class="filter-list">
        {#each category.apps as app (app)}
          <li><code>{app}</code></li>
        {/each}
      </ul>
    </div>
  {/if}

  {#if category.websites.length > 0}
    <div class="filters">
      <h3 class="filters-title">Websites</h3>
      <ul class="filter-list">
        {#each category.websites as website (website)}
          <li><code>{website}</code></li>
        {/each}
      </ul>
    </div>
  {/if}

  <footer class="meta-footer">
    <span>ID: <code>{category.id}</code></span>
    {#if category.color}
      <span>Color: {category.color}</span>
    {/if}
    <span>Created: {formatDate(category.createdAt)}</span>
    <span>Modified: {formatDate(category.modifiedAt)}</span>
  </footer>
</div>

<style>
  .category-detail {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .meta-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    font-size: 0.8rem;
    color: rgb(156, 156, 157);
  }

  .color-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.4em;
    font-size: 0.7rem;
    font-weight: 600;
    padding: 0.2em 0.6em;
    border-radius: 9999px;
    background: rgb(255, 255, 255, 0.08);
    border: 1px solid rgb(255, 255, 255, 0.12);
    color: rgb(156, 156, 157);
  }

  .swatch {
    display: inline-block;
    width: 0.7rem;
    height: 0.7rem;
    border-radius: 9999px;
    border: 1px solid rgb(255, 255, 255, 0.2);
  }

  .category-title {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    color: rgb(229, 231, 235);
  }

  .filters {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  .filters-title {
    margin: 0;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: rgb(156, 156, 157);
  }

  .filter-list {
    margin: 0;
    padding: 0.6rem 0.9rem;
    list-style: none;
    border-radius: 10px;
    border: 1px solid rgb(255, 255, 255, 0.08);
    background: rgb(15, 17, 21);
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  .filter-list code {
    font-family: "Red Hat Mono", monospace;
    font-size: 0.8rem;
    line-height: 1.5;
    overflow-wrap: break-word;
    color: rgb(229, 231, 235);
  }

  .meta-footer {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem 1.25rem;
    font-size: 0.75rem;
    color: rgb(156, 156, 157);
    border-top: 1px solid rgb(255, 255, 255, 0.08);
    padding-top: 0.75rem;
  }

  .meta-footer code {
    font-family: "Red Hat Mono", monospace;
    font-size: 0.72rem;
    color: rgb(229, 231, 235);
  }
</style>
