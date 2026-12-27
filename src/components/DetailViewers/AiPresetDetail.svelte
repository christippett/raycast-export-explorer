<script lang="ts">
  import type { ParsedAiPreset } from "@/lib/utils";
  import { formatDate } from "@/lib/utils";
  import MarkdownRenderer from "../MarkdownRenderer.svelte";
  import CopyBlock from "./CopyBlock.svelte";
  import MetaFooter from "./MetaFooter.svelte";

  let { preset }: { preset: ParsedAiPreset } = $props();
</script>

<div class="preset-detail">
  <div class="meta-row">
    {#if preset.model}
      <span class="model-badge">{preset.model}</span>
    {/if}
    <span class="meta-text">
      {preset.dateLabel}: {formatDate(preset.date)}
    </span>
  </div>

  <CopyBlock label="Instructions" copyText={preset.instructions}>
    {#if preset.instructions}
      <div class="body-wrap">
        <MarkdownRenderer content={preset.instructions} />
      </div>
    {:else}
      <p class="empty">No instructions.</p>
    {/if}
  </CopyBlock>

  <MetaFooter>
    <span>ID: <code>{preset.id}</code></span>
    {#if preset.model}
      <span>Model: {preset.model}</span>
    {/if}
    <span>Created: {formatDate(preset.createdAt)}</span>
    <span>Modified: {formatDate(preset.modifiedAt)}</span>
  </MetaFooter>
</div>

<style>
  .preset-detail {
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

  .model-badge {
    font-size: 0.7rem;
    font-weight: 600;
    padding: 0.2em 0.6em;
    border-radius: 9999px;
    background: rgb(96, 165, 250, 0.15);
    border: 1px solid rgb(96, 165, 250, 0.3);
    color: rgb(147, 197, 253);
  }

  .body-wrap {
    padding: 0.85em 1em;
    font-size: 0.9rem;
    line-height: 1.6;
    color: rgb(229, 231, 235);
  }

  .empty {
    margin: 0;
    padding: 0.85em 1em;
    font-size: 0.85rem;
    color: rgb(156, 156, 157);
  }
</style>
