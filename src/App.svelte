<script lang="ts">
  import { RaycastConfig } from "./lib/decrypt";
  import {
    parseAllNotes,
    parseAiChats,
    parseClipboardHistory,
    parseSnippets,
    parseAiPresets,
    parseAiCommands,
    parseQuicklinks,
    parseFocusCategories,
    downloadFullExportZip,
    type ParsedNote,
    type ParsedAiChat,
    type ParsedSnippet,
    type ParsedAiPreset,
    type ParsedAiCommand,
    type ParsedQuicklink,
    type ParsedFocusCategory,
    type ParsedItem,
    type ParsedItemUnion,
  } from "@/lib/utils";
  import zip from "./assets/zip.svg?raw";
  import InputForm from "./components/InputForm.svelte";
  import Divider from "./components/Divider.svelte";
  import Alert from "./components/Alert.svelte";
  import Note from "./components/Note.svelte";
  import Item from "./components/Item.svelte";
  import SectionContainer from "./components/SectionContainer.svelte";
  import TableOfContents, {
    type TocSection,
  } from "./components/TableOfContents.svelte";
  import ItemDetailModal from "./components/ItemDetailModal.svelte";
  import type { ParsedListItem } from "@/lib/utils";

  let files: FileList | null = null;
  let passphrase = "";
  let loading = false;
  let error = "";
  let success = "";
  let config: RaycastConfig | null = null;
  let notes: ParsedNote[] = [];
  let aiChats: ParsedAiChat[] = [];
  let clipboardHistory: ParsedItem[] = [];
  let snippets: ParsedSnippet[] = [];
  let aiPresets: ParsedAiPreset[] = [];
  let aiCommands: ParsedAiCommand[] = [];
  let quicklinks: ParsedQuicklink[] = [];
  let focusCategories: ParsedFocusCategory[] = [];
  let showResults = false;
  let downloadingZip = false;
  let selectedItem: ParsedItemUnion | null = null;

  async function handleFileDecrypt() {
    if (!files || files.length === 0) {
      error = "Please select a .rayconfig file";
      return;
    }

    if (!passphrase.trim()) {
      error = "Please enter your passphrase";
      return;
    }

    loading = true;
    error = "";
    success = "";

    try {
      const file = files[0];
      config = new RaycastConfig();

      await config.importFile(passphrase, file);

      // Try to parse notes
      notes = parseAllNotes(config.notes() ?? []);

      // Try to parse other data sections
      aiChats = parseAiChats(config.aiChats() ?? []);
      clipboardHistory = parseClipboardHistory(config.clipboardHistory() ?? []);
      snippets = parseSnippets(config.snippets() ?? []);
      aiPresets = parseAiPresets(config.aiPresets() ?? []);
      aiCommands = parseAiCommands(config.aiCommands() ?? []);
      quicklinks = parseQuicklinks(config.quicklinks() ?? []);
      focusCategories = parseFocusCategories(config.focusCategories() ?? []);

      const counts: string[] = [];
      if (notes.length > 0) counts.push(formatCount(notes.length, "note"));
      if (aiChats.length > 0)
        counts.push(formatCount(aiChats.length, "AI chat"));
      if (clipboardHistory.length > 0)
        counts.push(formatCount(clipboardHistory.length, "clipboard item"));
      if (snippets.length > 0)
        counts.push(formatCount(snippets.length, "snippet"));
      if (aiPresets.length > 0)
        counts.push(formatCount(aiPresets.length, "AI preset"));
      if (aiCommands.length > 0)
        counts.push(formatCount(aiCommands.length, "AI command"));
      if (quicklinks.length > 0)
        counts.push(formatCount(quicklinks.length, "quick link"));
      if (focusCategories.length > 0)
        counts.push(formatCount(focusCategories.length, "focus category"));

      success = counts.length
        ? `Successfully decrypted! Found ${counts.join(", ")}.`
        : "Successfully decrypted! No data found in this config.";
      showResults = counts.length > 0;
      simpleSections = buildSimpleSections();
    } catch (err) {
      error = err instanceof Error ? err.message : "Failed to decrypt file";
      config = null;
      notes = [];
      aiChats = [];
      clipboardHistory = [];
      snippets = [];
      aiPresets = [];
      aiCommands = [];
      quicklinks = [];
      focusCategories = [];
      simpleSections = [];
      showResults = false;
    } finally {
      loading = false;
    }
  }

  function formatCount(count: number, label: string): string {
    return `${count} ${label}${count === 1 ? "" : "s"}`;
  }

  async function handleFullDownload() {
    if (!config || (notes.length === 0 && aiChats.length === 0)) return;

    downloadingZip = true;
    error = "";

    try {
      await downloadFullExportZip(config.json(), notes, aiChats);
    } catch (err) {
      error = err instanceof Error ? err.message : "Failed to create ZIP file";
    } finally {
      downloadingZip = false;
    }
  }

  function tocSections(): TocSection[] {
    const sections: TocSection[] = [];
    if (notes.length > 0)
      sections.push({
        id: "section-notes",
        title: "Notes",
        count: notes.length,
      });
    if (aiChats.length > 0)
      sections.push({
        id: "section-aichats",
        title: "AI Chat History",
        count: aiChats.length,
      });
    if (aiPresets.length > 0)
      sections.push({
        id: "section-aipresets",
        title: "Custom AI Presets",
        count: aiPresets.length,
      });
    if (aiCommands.length > 0)
      sections.push({
        id: "section-aicommands",
        title: "Custom AI Commands",
        count: aiCommands.length,
      });
    if (snippets.length > 0)
      sections.push({
        id: "section-snippets",
        title: "Snippets",
        count: snippets.length,
      });
    if (quicklinks.length > 0)
      sections.push({
        id: "section-quicklinks",
        title: "Quicklinks",
        count: quicklinks.length,
      });
    if (focusCategories.length > 0)
      sections.push({
        id: "section-focuscategories",
        title: "Focus Categories",
        count: focusCategories.length,
      });
    return sections;
  }

  interface SimpleSection {
    id: string;
    title: string;
    items: ParsedListItem[];
  }

  let simpleSections: SimpleSection[] = [];

  function buildSimpleSections(): SimpleSection[] {
    return [
      {
        id: "section-aichats",
        title: "AI Chat History",
        items: aiChats,
      },
      {
        id: "section-aipresets",
        title: "Custom AI Presets",
        items: aiPresets,
      },
      {
        id: "section-aicommands",
        title: "Custom AI Commands",
        items: aiCommands,
      },
      {
        id: "section-snippets",
        title: "Snippets",
        items: snippets,
      },
      {
        id: "section-quicklinks",
        title: "Quicklinks",
        items: quicklinks,
      },
      {
        id: "section-focuscategories",
        title: "Focus Categories",
        items: focusCategories,
      },
    ].filter((section) => section.items.length > 0);
  }
</script>

<main>
  <div class="flex gap-8 items-center flex-col max-w-3xl my-0 mx-auto">
    <header class="flex flex-col items-center">
      <img height="192" width="192" src="raycast.webp" alt="Icon" />
      <h1 class="text-3xl font-bold my-4">Raycast Export Explorer</h1>
      <p class="text-muted text-center">
        Decrypts and parses your exported Raycast configuration file.
      </p>
      <p class="text-muted text-center">
        View and download your Raycast Notes as Markdown.
      </p>
    </header>

    {#if !showResults}
      <InputForm bind:files bind:passphrase {loading} {handleFileDecrypt} />
    {/if}

    {#if error}
      <Alert error message={error} />
    {/if}

    {#if success}
      <Alert success message={success} />
    {/if}

    {#if showResults}
      <TableOfContents sections={tocSections()} />

      {#if notes.length > 0}
        <SectionContainer
          title="Raycast Notes"
          id="section-notes"
          items={notes}
        >
          {#snippet actions()}
            <button
              onclick={handleFullDownload}
              class="download"
              disabled={downloadingZip}
            >
              <span class="h-4 w-4">{@html zip}</span>
              {downloadingZip ? "Creating Archive..." : "Download All"}
            </button>
          {/snippet}
          {#snippet row(item)}
            <Note note={item} onSelect={(item) => (selectedItem = item)} />
          {/snippet}
        </SectionContainer>
      {/if}

      {#each simpleSections as section (section.id)}
        <SectionContainer
          title={section.title}
          id={section.id}
          items={section.items}
        >
          {#snippet row(item)}
            <Item {item} onSelect={(item) => (selectedItem = item)} />
          {/snippet}
        </SectionContainer>
      {/each}

      <Divider text="End of Export" />

      <ItemDetailModal
        item={selectedItem}
        onClose={() => (selectedItem = null)}
      />
    {/if}
  </div>
</main>

<style>
  @reference "tailwindcss";
  button.download {
    @apply text-sm bg-red-700/50 text-red-50 outline-1 outline-red-500/50;
  }

  @media (max-width: 768px) {
    main {
      padding-bottom: 7rem;
    }
  }
</style>
