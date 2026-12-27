<script lang="ts">
  import type { ParsedQuicklink } from "@/lib/utils";
  import { formatDate } from "@/lib/utils";
  import MetaFooter from "./MetaFooter.svelte";

  let { quicklink }: { quicklink: ParsedQuicklink } = $props();
  let copied = $state(false);

  async function copyUrl() {
    await navigator.clipboard.writeText(quicklink.url);
    copied = true;
    window.setTimeout(() => {
      copied = false;
    }, 1500);
  }
</script>

<div class="quicklink-detail">
  <div class="meta-row">
    <span class="status-badge" class:enabled={quicklink.isEnabled}>
      {quicklink.isEnabled ? "Enabled" : "Disabled"}
    </span>
    <span class="meta-text">
      {quicklink.dateLabel}: {formatDate(quicklink.date)}
    </span>
  </div>

  <div class="quicklink-body">
    <div class="quicklink-header">
      <span class="quicklink-lang">URL</span>
      <div class="header-actions">
        {#if quicklink.url && quicklink.url !== "#"}
          <a
            class="open-link"
            href={quicklink.url}
            target="_blank"
            rel="noreferrer"
          >
            Open Link
          </a>
        {/if}
        <button class="copy-button" onclick={copyUrl}>
          {copied ? "Copied!" : "Copy URL"}
        </button>
      </div>
    </div>
    <pre><code>{quicklink.url}</code></pre>
  </div>

  <MetaFooter>
    <span>ID: <code>{quicklink.id}</code></span>
    <span>Created: {formatDate(quicklink.createdAt)}</span>
    <span>Modified: {formatDate(quicklink.modifiedAt)}</span>
  </MetaFooter>
</div>

<style>
  .quicklink-detail {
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

  .status-badge {
    font-size: 0.7rem;
    font-weight: 600;
    padding: 0.2em 0.6em;
    border-radius: 9999px;
    background: rgb(156, 156, 157, 0.12);
    border: 1px solid rgb(156, 156, 157, 0.3);
    color: rgb(156, 156, 157);
  }

  .status-badge.enabled {
    background: rgb(74, 222, 128, 0.12);
    border-color: rgb(74, 222, 128, 0.3);
    color: rgb(134, 239, 172);
  }

  .quicklink-body {
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid rgb(255, 255, 255, 0.08);
    background: rgb(15, 17, 21);
  }

  .quicklink-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.4em 0.85em;
    background: rgb(255, 255, 255, 0.04);
    border-bottom: 1px solid rgb(255, 255, 255, 0.08);
  }

  .quicklink-lang {
    font-size: 0.75rem;
    color: rgb(156, 156, 157);
    font-family: "Red Hat Mono", monospace;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .open-link {
    font-size: 0.75rem;
    padding: 0.2em 0.6em;
    background: rgb(96, 165, 250, 0.15);
    color: rgb(147, 197, 253);
    border-radius: 4px;
    text-decoration: none;
  }

  .open-link:hover {
    background: rgb(96, 165, 250, 0.25);
  }

  .copy-button {
    font-size: 0.75rem;
    padding: 0.2em 0.6em;
    background: rgb(255, 255, 255, 0.08);
    color: rgb(229, 231, 235);
    border-radius: 4px;
  }

  .copy-button:hover {
    background: rgb(255, 255, 255, 0.16);
  }

  .quicklink-body pre {
    margin: 0;
    padding: 0.85em 1em;
    overflow-x: auto;
  }

  .quicklink-body pre code {
    font-family: "Red Hat Mono", monospace;
    font-size: 0.85rem;
    line-height: 1.5;
    white-space: pre-wrap;
    overflow-wrap: break-word;
    color: rgb(229, 231, 235);
  }
</style>
