<script lang="ts">
    import { RaycastConfig } from "./lib/decrypt";
    import {
        parseAllNotes,
        parseAiChats,
        parseClipboardHistory,
        parseSnippets,
        downloadNotesZip,
        type ParsedNote,
        type ParsedItem,
    } from "./lib/utils";
    import zip from "./assets/zip.svg?raw";
    import InputForm from "./components/InputForm.svelte";
    import Divider from "./components/Divider.svelte";
    import Alert from "./components/Alert.svelte";
    import Note from "./components/Note.svelte";
    import Item from "./components/Item.svelte";

    let files: FileList | null = null;
    let passphrase = "";
    let loading = false;
    let error = "";
    let success = "";
    let config: RaycastConfig | null = null;
    let notes: ParsedNote[] = [];
    let aiChats: ParsedItem[] = [];
    let clipboardHistory: ParsedItem[] = [];
    let snippets: ParsedItem[] = [];
    let showResults = false;
    let downloadingZip = false;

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

            const counts: string[] = [];
            if (notes.length > 0) counts.push(formatCount(notes.length, "note"));
            if (aiChats.length > 0) counts.push(formatCount(aiChats.length, "AI chat"));
            if (clipboardHistory.length > 0)
                counts.push(formatCount(clipboardHistory.length, "clipboard item"));
            if (snippets.length > 0) counts.push(formatCount(snippets.length, "snippet"));

            success = counts.length
                ? `Successfully decrypted! Found ${counts.join(", ")}.`
                : "Successfully decrypted! No data found in this config.";
            showResults = counts.length > 0;
        } catch (err) {
            error =
                err instanceof Error ? err.message : "Failed to decrypt file";
            config = null;
            notes = [];
            aiChats = [];
            clipboardHistory = [];
            snippets = [];
            showResults = false;
        } finally {
            loading = false;
        }
    }

    function formatCount(count: number, label: string): string {
        return `${count} ${label}${count === 1 ? "" : "s"}`;
    }

    async function handleNotesDownload() {
        if (notes.length === 0) return;

        downloadingZip = true;
        error = "";

        try {
            await downloadNotesZip(notes);
        } catch (err) {
            error =
                err instanceof Error
                    ? err.message
                    : "Failed to create ZIP file";
        } finally {
            downloadingZip = false;
        }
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
            <InputForm
                bind:files
                bind:passphrase
                {loading}
                {handleFileDecrypt}
            />
        {/if}

        {#if error}
            <Alert error message={error} />
        {/if}

        {#if success}
            <Alert success message={success} />
        {/if}

        {#if showResults && notes.length > 0}
            <Divider text="Raycast Notes" />
            <section class="flex flex-col">
                <button
                    onclick={handleNotesDownload}
                    class="download mb-4 sm:self-end"
                    disabled={downloadingZip}
                >
                    <span class="h-4 w-4">{@html zip}</span>
                    {downloadingZip ? "Creating Archive..." : "Download All"}
                </button>

                <ul
                    role="list"
                    class="divide-y divide-gray-100 dark:divide-white/5"
                >
                    {#each notes as note}
                        <Note {note} />
                    {/each}
                </ul>
            </section>
        {/if}

        {#if showResults && aiChats.length > 0}
            <Divider text="AI Chat History" />
            <section class="flex flex-col">
                <ul
                    role="list"
                    class="divide-y divide-gray-100 dark:divide-white/5"
                >
                    {#each aiChats as item}
                        <Item {item} />
                    {/each}
                </ul>
            </section>
        {/if}

        {#if showResults && clipboardHistory.length > 0}
            <Divider text="Clipboard History" />
            <section class="flex flex-col">
                <ul
                    role="list"
                    class="divide-y divide-gray-100 dark:divide-white/5"
                >
                    {#each clipboardHistory as item}
                        <Item {item} />
                    {/each}
                </ul>
            </section>
        {/if}

        {#if showResults && snippets.length > 0}
            <Divider text="Snippets" />
            <section class="flex flex-col">
                <ul
                    role="list"
                    class="divide-y divide-gray-100 dark:divide-white/5"
                >
                    {#each snippets as item}
                        <Item {item} />
                    {/each}
                </ul>
            </section>
        {/if}
    </div>
</main>

<style>
    @reference "tailwindcss";
    button.download {
        @apply text-sm bg-red-700/50 text-red-50 outline-1 outline-red-500/50;
    }
</style>
