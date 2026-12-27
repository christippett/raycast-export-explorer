<script lang="ts">
  import type { ParsedSnippet } from "@/lib/utils";
  import { formatDate } from "@/lib/utils";
  import CopyBlock from "./CopyBlock.svelte";
  import MetaFooter from "./MetaFooter.svelte";

  let { snippet }: { snippet: ParsedSnippet } = $props();
</script>

<div class="snippet-detail">
  <div class="meta-row">
    {#if snippet.keyword}
      <span class="keyword-badge">{snippet.keyword}</span>
    {/if}
    <span class="meta-text">
      {snippet.dateLabel}: {formatDate(snippet.date)}
    </span>
  </div>

  <CopyBlock label="Snippet" copyText={snippet.text}>
    <pre><code>{snippet.text}</code></pre>
  </CopyBlock>

  <MetaFooter>
    <span>ID: <code>{snippet.id}</code></span>
    {#if snippet.keyword}
      <span>Keyword: {snippet.keyword}</span>
    {/if}
    <span>Created: {formatDate(snippet.createdAt)}</span>
    <span>Modified: {formatDate(snippet.modifiedAt)}</span>
  </MetaFooter>
</div>

<style>
  .snippet-detail {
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

  .keyword-badge {
    font-size: 0.7rem;
    font-weight: 600;
    padding: 0.2em 0.6em;
    border-radius: 9999px;
    background: rgb(74, 222, 128, 0.12);
    border: 1px solid rgb(74, 222, 128, 0.3);
    color: rgb(134, 239, 172);
  }

  .snippet-detail pre {
    margin: 0;
    padding: 0.85em 1em;
    overflow-x: auto;
  }

  .snippet-detail pre code {
    font-family: "Red Hat Mono", monospace;
    font-size: 0.85rem;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: break-word;
    color: rgb(229, 231, 235);
  }
</style>
