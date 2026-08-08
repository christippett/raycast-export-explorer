<script lang="ts">
    import type { ParsedItem } from "../lib/utils";
    let { item }: { item: ParsedItem } = $props();

    function formatDate(date: Date): string {
        return date.toLocaleDateString() + " " + date.toLocaleTimeString();
    }

    function formatId(id: string) {
        return id.split("-")[0];
    }
</script>

<li class="flex items-center justify-between gap-x-6 py-5">
    <div class="min-w-0 flex-1">
        <p
            class="text-sm/6 break-all font-semibold text-gray-900 dark:text-white text-ellipsis overflow-hidden"
        >
            {item.title}
        </p>
        <div
            class="mt-1 justify-between sm:justify-start flex items-center gap-x-2 text-xs/5 text-code"
        >
            <p class="whitespace-nowrap">
                {item.dateLabel}
                {#if item.date}
                    <time datetime={item.date.toISOString()}
                        >{formatDate(item.date)}</time
                    >
                {:else}
                    Unknown
                {/if}
            </p>
            {#if item.id}
                <span class="inline-flex items-center">{formatId(item.id)}</span>
            {/if}
        </div>
    </div>
</li>
