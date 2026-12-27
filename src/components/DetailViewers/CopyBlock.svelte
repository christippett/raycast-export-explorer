<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    label,
    copyText,
    children,
  }: {
    label: string;
    copyText: string;
    children: Snippet;
  } = $props();

  let copied = $state(false);

  async function copy() {
    await navigator.clipboard.writeText(copyText);
    copied = true;
    window.setTimeout(() => {
      copied = false;
    }, 1500);
  }
</script>

<div class="copy-block">
  <div class="block-header">
    <span class="block-lang">{label}</span>
    <button class="copy-button" onclick={copy}>
      {copied ? "Copied!" : `Copy ${label}`}
    </button>
  </div>
  {@render children()}
</div>

<style>
  .copy-block {
    border-radius: 10px;
    overflow: hidden;
    border: 1px solid rgb(255, 255, 255, 0.08);
    background: rgb(15, 17, 21);
  }

  .block-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.4em 0.85em;
    background: rgb(255, 255, 255, 0.04);
    border-bottom: 1px solid rgb(255, 255, 255, 0.08);
  }

  .block-lang {
    font-size: 0.75rem;
    color: rgb(156, 156, 157);
    font-family: "Red Hat Mono", monospace;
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
</style>
