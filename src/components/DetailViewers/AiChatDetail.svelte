<script lang="ts">
  import type { ParsedAiChat } from "@/lib/utils";
  import { formatDate } from "@/lib/utils";
  import MarkdownRenderer from "../MarkdownRenderer.svelte";

  let { chat }: { chat: ParsedAiChat } = $props();
</script>

<div class="chat-detail">
  <div class="meta-row">
    {#if chat.model}
      <span class="model-badge">{chat.model}</span>
    {/if}
    <span class="meta-text">{chat.dateLabel}: {formatDate(chat.date)}</span>
  </div>

  {#if chat.messages.length === 0}
    <p class="empty">No messages in this chat.</p>
  {:else}
    <ol class="conversation">
      {#each chat.messages as message, i (i)}
        <li
          class:user-message={message.role === "user"}
          class:system-message={message.role === "system"}
        >
          <div class="bubble">
            <span class="role-badge">
              {message.role === "user"
                ? "User"
                : message.role === "system"
                  ? "System"
                  : "Raycast AI"}
            </span>
            {#if message.role === "assistant"}
              <MarkdownRenderer content={message.text} />
            {:else}
              <p class="plain-text">{message.text}</p>
            {/if}
          </div>
        </li>
      {/each}
    </ol>
  {/if}

  <footer class="meta-footer">
    <span>ID: <code>{chat.id}</code></span>
    {#if chat.model}
      <span>Model: {chat.model}</span>
    {/if}
    <span
      >{chat.messages.length} message{chat.messages.length === 1
        ? ""
        : "s"}</span
    >
    <span>Created: {formatDate(chat.createdAt)}</span>
    <span>Modified: {formatDate(chat.modifiedAt)}</span>
  </footer>
</div>

<style>
  .chat-detail {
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

  .empty {
    font-size: 0.85rem;
    color: rgb(156, 156, 157);
  }

  .conversation {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .conversation li {
    display: flex;
  }

  .conversation li.user-message {
    justify-content: flex-end;
  }

  .conversation li.system-message {
    justify-content: center;
  }

  .bubble {
    max-width: 85%;
    padding: 0.65rem 0.9rem;
    border-radius: 10px;
    background: rgb(255, 255, 255, 0.05);
    border: 1px solid rgb(255, 255, 255, 0.08);
  }

  .user-message .bubble {
    background: rgb(96, 165, 250, 0.12);
    border-color: rgb(96, 165, 250, 0.25);
  }

  .system-message .bubble {
    background: rgb(234, 179, 8, 0.08);
    border-color: rgb(234, 179, 8, 0.2);
  }

  .role-badge {
    display: inline-block;
    font-size: 0.65rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 0.35rem;
    color: rgb(156, 156, 157);
  }

  .user-message .role-badge {
    color: rgb(147, 197, 253);
  }

  .plain-text {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.6;
    white-space: pre-wrap;
    overflow-wrap: break-word;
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
