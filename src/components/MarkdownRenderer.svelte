<script lang="ts">
  let { content }: { content: string } = $props();

  function escapeHtml(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function sanitizeUrl(url: string): string {
    const trimmed = url.trim();
    if (/^(https?:|mailto:|raycast:)/i.test(trimmed)) return trimmed;
    return "#";
  }

  const INLINE_RE =
    /(`[^`]+`)|(\*\*[^*]+\*\*)|(\*[^*\n]+\*)|(~~[^~]+~~)|(~[^~\n]+~)|(\[[^\]]+\]\(([^)\s]+)\))/g;

  function renderInline(text: string): string {
    const escaped = escapeHtml(text);
    return escaped
      .replace(
        INLINE_RE,
        (match, code, bold, italic, strike, underline, linkText, url) => {
          if (code) return `<code>${code.slice(1, -1)}</code>`;
          if (bold) return `<strong>${bold.slice(2, -2)}</strong>`;
          if (italic) return `<em>${italic.slice(1, -1)}</em>`;
          if (strike) return `<del>${strike.slice(2, -2)}</del>`;
          if (underline) return `<u>${underline.slice(1, -1)}</u>`;
          if (linkText) {
            return `<a href="${sanitizeUrl(url)}" target="_blank" rel="noopener noreferrer">${linkText.slice(1, -1)}</a>`;
          }
          return match;
        },
      )
      .replace(/\n/g, "<br />");
  }

  function renderBlocks(markdown: string): string {
    const lines = markdown.replace(/\r\n/g, "\n").split("\n");
    const blocks: string[] = [];
    let i = 0;

    while (i < lines.length) {
      const trimmed = lines[i].trim();
      if (!trimmed) {
        i++;
        continue;
      }

      // Fenced code block
      const fence = /^```(\S*)\s*$/.exec(trimmed);
      if (fence) {
        const lang = fence[1];
        const codeLines: string[] = [];
        i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i].trim())) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // closing fence
        blocks.push(
          `<div class="code-block"><div class="code-block-header">` +
            (lang ? `<span class="code-lang">${escapeHtml(lang)}</span>` : "") +
            `<button type="button" data-copy>Copy</button></div>` +
            `<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre></div>`,
        );
        continue;
      }

      // Heading
      const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed);
      if (heading) {
        const level = heading[1].length;
        blocks.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
        i++;
        continue;
      }

      // Horizontal rule
      if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(trimmed)) {
        blocks.push(`<hr />`);
        i++;
        continue;
      }

      // Blockquote
      if (trimmed.startsWith(">")) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        blocks.push(
          `<blockquote>${renderBlocks(quoteLines.join("\n"))}</blockquote>`,
        );
        continue;
      }

      // List
      const listItem = /^([-*+]|\d+\.)\s+(.*)$/.exec(trimmed);
      if (listItem) {
        const ordered = /^\d+\./.test(listItem[1]);
        const items: string[] = [];
        while (i < lines.length) {
          const current = lines[i].trim();
          const nested = /^([-*+]|\d+\.)\s+(.*)$/.exec(current);
          if (!nested || /^\d+\./.test(nested[1]) !== ordered) break;
          const task = /^\[([ xX])\]\s+(.*)$/.exec(nested[2]);
          const body = task
            ? `<input type="checkbox" disabled ${task[1] !== " " ? "checked" : ""} /> ${renderInline(task[2])}`
            : renderInline(nested[2]);
          items.push(`<li>${body}</li>`);
          i++;
        }
        blocks.push(
          `<${ordered ? "ol" : "ul"}>${items.join("")}</${ordered ? "ol" : "ul"}>`,
        );
        continue;
      }

      // Paragraph
      const paraLines: string[] = [trimmed];
      i++;
      while (i < lines.length && lines[i].trim()) {
        const next = lines[i].trim();
        if (
          /^(#{1,6})\s+/.test(next) ||
          /^```/.test(next) ||
          /^(-{3,}|\*{3,}|_{3,})\s*$/.test(next) ||
          next.startsWith(">") ||
          /^([-*+]|\d+\.)\s+/.test(next)
        ) {
          break;
        }
        paraLines.push(next);
        i++;
      }
      blocks.push(`<p>${renderInline(paraLines.join("\n"))}</p>`);
    }

    return blocks.join("\n");
  }

  const html = $derived(renderBlocks(content));

  let container: HTMLDivElement;

  $effect(() => {
    const element = container;
    if (!element) return;
    element.addEventListener("click", handleCopy);
    return () => element.removeEventListener("click", handleCopy);
  });

  function handleCopy(event: MouseEvent) {
    const target = (event.target as HTMLElement).closest("button[data-copy]");
    if (!target) return;
    const code =
      target.closest(".code-block")?.querySelector("code")?.innerText ?? "";
    void navigator.clipboard.writeText(code);
    const button = target as HTMLButtonElement;
    const original = button.textContent;
    button.textContent = "Copied!";
    window.setTimeout(() => {
      button.textContent = original;
    }, 1500);
  }
</script>

<div class="markdown" bind:this={container}>
  {@html html}
</div>

<style>
  .markdown {
    font-size: 0.9rem;
    line-height: 1.6;
    color: rgb(229, 231, 235);
    overflow-wrap: break-word;
  }

  :global(.markdown > :first-child) {
    margin-top: 0;
  }

  :global(.markdown h1),
  :global(.markdown h2),
  :global(.markdown h3),
  :global(.markdown h4),
  :global(.markdown h5),
  :global(.markdown h6) {
    font-weight: 700;
    margin: 1.25em 0 0.5em;
    line-height: 1.3;
  }

  :global(.markdown h1) {
    font-size: 1.4rem;
  }

  :global(.markdown h2) {
    font-size: 1.2rem;
  }

  :global(.markdown h3) {
    font-size: 1.05rem;
  }

  :global(.markdown h4),
  :global(.markdown h5),
  :global(.markdown h6) {
    font-size: 0.95rem;
  }

  :global(.markdown p) {
    margin: 0.5em 0;
  }

  :global(.markdown ul),
  :global(.markdown ol) {
    margin: 0.5em 0;
    padding-left: 1.5em;
  }

  :global(.markdown ul) {
    list-style: disc;
  }

  :global(.markdown ol) {
    list-style: decimal;
  }

  :global(.markdown li) {
    margin: 0.25em 0;
  }

  :global(.markdown li input[type="checkbox"]) {
    margin-right: 0.4em;
    vertical-align: -0.15em;
  }

  :global(.markdown blockquote) {
    margin: 0.75em 0;
    padding: 0.25em 1em;
    border-left: 3px solid rgb(255, 255, 255, 0.25);
    color: rgb(156, 156, 157);
  }

  :global(.markdown hr) {
    margin: 1.5em 0;
    border: 0;
    border-top: 1px solid rgb(255, 255, 255, 0.1);
  }

  :global(.markdown code) {
    font-family: "Red Hat Mono", monospace;
    font-size: 0.85em;
    background: rgb(255, 255, 255, 0.08);
    border-radius: 4px;
    padding: 0.1em 0.35em;
  }

  :global(.markdown a) {
    color: rgb(96, 165, 250);
    text-decoration: underline;
  }

  :global(.markdown .code-block) {
    margin: 0.75em 0;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid rgb(255, 255, 255, 0.08);
    background: rgb(15, 17, 21);
  }

  :global(.markdown .code-block-header) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.35em 0.75em;
    background: rgb(255, 255, 255, 0.04);
    border-bottom: 1px solid rgb(255, 255, 255, 0.08);
  }

  :global(.markdown .code-lang) {
    font-size: 0.75rem;
    color: rgb(156, 156, 157);
    font-family: "Red Hat Mono", monospace;
  }

  :global(.markdown .code-block-header button) {
    font-size: 0.75rem;
    padding: 0.2em 0.6em;
    background: rgb(255, 255, 255, 0.08);
    color: rgb(229, 231, 235);
    border-radius: 4px;
  }

  :global(.markdown .code-block-header button:hover) {
    background: rgb(255, 255, 255, 0.16);
  }

  :global(.markdown .code-block pre) {
    margin: 0;
    padding: 0.75em 1em;
    overflow-x: auto;
  }

  :global(.markdown .code-block pre code) {
    background: none;
    padding: 0;
    font-size: 0.82rem;
    line-height: 1.5;
    white-space: pre;
  }
</style>
