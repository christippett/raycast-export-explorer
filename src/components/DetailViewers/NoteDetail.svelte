<script lang="ts">
  import type { ParsedNote } from "@/lib/utils";
  import { formatDate, downloadNote } from "@/lib/utils";
  import MarkdownRenderer from "../MarkdownRenderer.svelte";

  let { note }: { note: ParsedNote } = $props();

  function deepLink(id: string) {
    const context = encodeURIComponent(JSON.stringify({ id: id }));
    return `raycast://extensions/raycast/raycast-notes/raycast-notes?context=${context}`;
  }

  const wordCount = $derived(
    note.content.trim() ? note.content.trim().split(/\s+/).length : 0,
  );
  const charCount = $derived(note.content.length);
</script>

<div class="note-detail">
  <div class="meta-row">
    <span class="badge">Note</span>
    <span class="meta-text">
      Modified
      <time datetime={note.modifiedAt.toISOString()}>
        {formatDate(note.modifiedAt)}
      </time>
    </span>
  </div>

  <div class="actions">
    <a class="action-link" href={deepLink(note.id)}> Open in Raycast </a>
    <button class="action-button" onclick={() => downloadNote(note)}>
      Download Markdown
    </button>
  </div>

  <div class="note-body">
    <MarkdownRenderer content={note.content} />
  </div>

  <footer class="meta-footer">
    <span>ID: <code>{note.id}</code></span>
    <span>{charCount.toLocaleString()} characters</span>
    <span>{wordCount.toLocaleString()} words</span>
    <span>Modified: {formatDate(note.modifiedAt)}</span>
  </footer>
</div>

<style>
  .note-detail {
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

  .badge {
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding: 0.2em 0.6em;
    border-radius: 9999px;
    background: rgb(255, 255, 255, 0.08);
    border: 1px solid rgb(255, 255, 255, 0.12);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .action-link {
    font-size: 0.8rem;
    padding: 0.4rem 0.75rem;
    border-radius: 6px;
    border: 1px solid rgb(255, 255, 255, 0.15);
    color: rgb(229, 231, 235);
    text-decoration: none;
  }

  .action-link:hover {
    background: rgb(255, 255, 255, 0.08);
  }

  .action-button {
    font-size: 0.8rem;
    padding: 0.4rem 0.75rem;
    border-radius: 6px;
    border: 1px solid rgb(255, 255, 255, 0.15);
    color: rgb(229, 231, 235);
    background: transparent;
  }

  .action-button:hover {
    background: rgb(255, 255, 255, 0.08);
  }

  .note-body {
    padding-top: 0.25rem;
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
