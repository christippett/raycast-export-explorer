<script lang="ts">
  import type { ParsedItemUnion } from "@/lib/utils";
  import Modal from "./Modal.svelte";
  import NoteDetail from "./DetailViewers/NoteDetail.svelte";
  import AiChatDetail from "./DetailViewers/AiChatDetail.svelte";
  import SnippetDetail from "./DetailViewers/SnippetDetail.svelte";
  import AiPresetDetail from "./DetailViewers/AiPresetDetail.svelte";
  import AiCommandDetail from "./DetailViewers/AiCommandDetail.svelte";
  import QuicklinkDetail from "./DetailViewers/QuicklinkDetail.svelte";
  import FocusCategoryDetail from "./DetailViewers/FocusCategoryDetail.svelte";

  let { item, onClose }: { item: ParsedItemUnion | null; onClose: () => void } =
    $props();

  const isOpen = $derived(item !== null);
  const title = $derived(item?.title || "");
</script>

<Modal {isOpen} {title} {onClose}>
  {#if item?.type === "note"}
    <NoteDetail note={item} />
  {:else if item?.type === "aichat"}
    <AiChatDetail chat={item} />
  {:else if item?.type === "snippet"}
    <SnippetDetail snippet={item} />
  {:else if item?.type === "aipreset"}
    <AiPresetDetail preset={item} />
  {:else if item?.type === "aicommand"}
    <AiCommandDetail command={item} />
  {:else if item?.type === "quicklink"}
    <QuicklinkDetail quicklink={item} />
  {:else if item?.type === "focuscategory"}
    <FocusCategoryDetail category={item} />
  {/if}
</Modal>
