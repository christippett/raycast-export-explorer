<script lang="ts">
  import type { ParsedListItem } from "@/lib/utils";
  let {
    item,
    onSelect,
  }: { item: ParsedListItem; onSelect: (item: ParsedListItem) => void } =
    $props();

  function formatDate(date: Date): string {
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  }

  function formatId(id: string) {
    return id.split("-")[0];
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(item);
    }
  }
</script>

<div
  class="item-row"
  role="button"
  tabindex="0"
  onclick={() => onSelect(item)}
  onkeydown={handleKeydown}
>
  <div class="min-w-0 flex-1">
    <p
      class="text-sm/6 break-all font-semibold text-gray-900 dark:text-white text-ellipsis overflow-hidden"
    >
      {item.title}
    </p>
    <div
      class="mt-1 justify-between sm:justify-start flex items-center gap-x-2 text-xs/5 text-code"
    >
      <p class="whitespace-nowrap">
        {item.dateLabel}
        {#if item.date}
          <time datetime={item.date.toISOString()}>{formatDate(item.date)}</time
          >
        {:else}
          Unknown
        {/if}
      </p>
      {#if item.id}
        <span class="inline-flex items-center">{formatId(item.id)}</span>
      {/if}
    </div>
  </div>
</div>

<style>
  .item-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    padding: 1.25rem 0.5rem;
    cursor: pointer;
    border-radius: 6px;
    transition: background-color 0.15s;
  }

  .item-row:hover,
  .item-row:focus-visible {
    background: rgb(255, 255, 255, 0.04);
    outline: none;
  }
</style>
