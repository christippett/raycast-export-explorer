<script lang="ts">
  import type { ParsedAiCommand } from "@/lib/utils";
  import { formatDate } from "@/lib/utils";
  import MarkdownRenderer from "../MarkdownRenderer.svelte";
  import CopyBlock from "./CopyBlock.svelte";
  import MetaFooter from "./MetaFooter.svelte";

  let { command }: { command: ParsedAiCommand } = $props();
</script>

<div class="command-detail">
  <div class="meta-row">
    {#if command.model}
      <span class="model-badge">{command.model}</span>
    {/if}
    <span class="meta-text">
      {command.dateLabel}: {formatDate(command.date)}
    </span>
  </div>

  <CopyBlock label="Prompt" copyText={command.prompt}>
    {#if command.prompt}
      <div class="body-wrap">
        <MarkdownRenderer content={command.prompt} />
      </div>
    {:else}
      <p class="empty">No prompt.</p>
    {/if}
  </CopyBlock>

  <MetaFooter>
    <span>ID: <code>{command.id}</code></span>
    {#if command.model}
      <span>Model: <span class="model-badge">{command.model}</span></span>
    {/if}
    <span>Created: {formatDate(command.createdAt)}</span>
    <span>Modified: {formatDate(command.modifiedAt)}</span>
  </MetaFooter>
</div>

<style>
  .command-detail {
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
