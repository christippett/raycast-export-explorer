<script lang="ts">
  import type { Snippet } from "svelte";

  let {
    isOpen,
    title,
    onClose,
    children,
  }: {
    isOpen: boolean;
    title: string;
    onClose: () => void;
    children?: Snippet;
  } = $props();

  $effect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", handleKey);
    };
  });
</script>

{#if isOpen}
  <div
    class="modal-backdrop"
    role="presentation"
    onclick={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}
  >
    <div class="modal" role="dialog" aria-modal="true" aria-label={title}>
      <header class="modal-header">
        <h2 class="modal-title">{title}</h2>
        <button class="modal-close" onclick={onClose} aria-label="Close">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="1.5"
            stroke="currentColor"
            class="w-4 h-4"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M6 18 18 6M6 6l12 12"
            />
          </svg>
        </button>
      </header>
      <div class="modal-body">
        {@render children?.()}
      </div>
    </div>
  </div>
{/if}

<style>
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 50;
    display: grid;
    place-items: center;
    padding: 1rem;
    background: rgb(0, 0, 0, 0.7);
    backdrop-filter: blur(4px);
  }

  .modal {
    width: 100%;
    max-width: 48rem;
    max-height: 85vh;
    display: flex;
    flex-direction: column;
    border-radius: 12px;
    background: rgb(15, 17, 21);
    border: 1px solid rgb(255, 255, 255, 0.1);
    box-shadow: 0 24px 64px rgb(0, 0, 0, 0.5);
  }

  .modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 1rem 1.25rem;
    border-bottom: 1px solid rgb(255, 255, 255, 0.08);
    flex: none;
  }

  .modal-title {
    font-size: 1rem;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .modal-close {
    flex: none;
    padding: 0.35rem;
    background: rgb(255, 255, 255, 0.06);
    color: rgb(229, 231, 235);
    border-radius: 6px;
  }

  .modal-close:hover {
    background: rgb(255, 255, 255, 0.14);
  }

  .modal-body {
    padding: 1.25rem;
    overflow-y: auto;
  }
</style>
