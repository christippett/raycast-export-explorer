<script lang="ts">
  export interface TocSection {
    id: string;
    title: string;
    count: number;
  }

  let { sections }: { sections: TocSection[] } = $props();

  let activeId = $state("");
  let observer: IntersectionObserver | null = null;
  const intersecting = new Set<string>();

  $effect(() => {
    observer?.disconnect();
    intersecting.clear();
    if (sections.length === 0) return;
    activeId = sections[0].id;
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            intersecting.add(entry.target.id);
          } else {
            intersecting.delete(entry.target.id);
          }
        }
        if (intersecting.size > 0) {
          // Prefer the last section in DOM order within the band
          for (const section of sections) {
            if (intersecting.has(section.id)) activeId = section.id;
          }
        } else if (window.scrollY < 10) {
          // Page top: the header may push the first section below
          // the active band, so fall back to the first section
          activeId = sections[0].id;
        }
        // Mid-page gaps and the footer keep the previous active section
      },
      // Active band: 30%-40% down the viewport
      { rootMargin: "-30% 0px -60% 0px" },
    );
    for (const section of sections) {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    }
    return () => observer?.disconnect();
  });

  function scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }
</script>

<nav class="toc" aria-label="Table of contents">
  {#each sections as section (section.id)}
    <a
      href="#{section.id}"
      class="toc-link"
      class:active={activeId === section.id}
      aria-current={activeId === section.id ? "true" : undefined}
      style="--timeline: --section-{section.id}"
      onclick={(event) => {
        event.preventDefault();
        scrollToSection(section.id);
      }}
    >
      <span class="toc-count">{section.count}</span>
      {section.title}
    </a>
  {/each}
</nav>

<style lang="postcss">
  @reference "tailwindcss";

  .toc {
    position: fixed;
    right: 1.5rem;
    top: 6rem;
    z-index: 40;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    padding: 0.5rem;
    border-radius: 10px;
    border: 1px solid rgb(255, 255, 255, 0.08);
    background: rgb(15, 17, 21, 0.9);
    backdrop-filter: blur(4px);
    max-width: 16rem;
  }

  .toc-link {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.35rem 0.6rem;
    font-size: 0.8rem;
    border-radius: 6px;
    border-left: 2px solid transparent;
    color: rgb(156, 156, 157);
    text-decoration: none;
    opacity: 0.55;
    /* Scroll-driven progress: dim while the section is out of view,
           full while it traverses the viewport. Falls back to the
           IntersectionObserver active class where unsupported. */
    animation: toc-progress linear both;
    animation-timeline: var(--timeline);
    animation-range: entry 0% exit 100%;
  }

  .toc-link:hover {
    color: rgb(229, 231, 235);
    opacity: 1;
  }

  .toc-link.active {
    color: rgb(255, 255, 255);
    border-left-color: var(--color-brand);
    opacity: 1;
  }

  .toc-count {
    font-size: 0.65rem;
    font-weight: 600;
    min-width: 1.5rem;
    text-align: center;
    padding: 0.1em 0.4em;
    border-radius: 9999px;
    background: rgb(255, 255, 255, 0.08);
    color: rgb(156, 156, 157);
  }

  .toc-link.active .toc-count {
    background: color-mix(in srgb, var(--color-brand), black 80%);
    color: var(--color-brand);
  }

  @keyframes toc-progress {
    0%,
    100% {
      opacity: 0.55;
    }
    15%,
    85% {
      opacity: 1;
    }
  }

  @media (max-width: 768px) {
    .toc {
      right: auto;
      top: auto;
      bottom: 1rem;
      left: 50%;
      translate: -50% 0;
      flex-direction: row;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.1rem;
      max-width: calc(100vw - 2rem);
    }

    .toc-link {
      border-left: none;
      border-bottom: 2px solid transparent;
    }

    .toc-link.active {
      border-left-color: transparent;
      border-bottom-color: rgb(248, 113, 113);
    }
  }
</style>
