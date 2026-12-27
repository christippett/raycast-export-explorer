import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  astToMarkdown,
  createFullExportZip,
  createNoteBlob,
  downloadFullExportZip,
  generateChatFilename,
  generateNoteFilename,
  parseAiChats,
  parseAiCommands,
  parseAiPresets,
  parseAllNotes,
  parseClipboardHistory,
  parseFocusCategories,
  parseNote,
  parseQuicklinks,
  parseSnippets,
  sanitizeTitle,
  type ParsedAiChat,
  type ParsedNote,
  type RaycastNote,
} from "../src/lib/utils";

function aiChat(id: string, title: string): ParsedAiChat {
  return {
    id,
    title,
    date: null,
    dateLabel: "Created",
    model: "gpt-4o",
    createdAt: null,
    modifiedAt: null,
    messages: [{ role: "user", text: "Summarize", date: null }],
    type: "aichat",
  };
}

describe("utils", () => {
  describe("astToMarkdown", () => {
    it("should convert text nodes", () => {
      const textNode = {
        type: "text",
        text: "Hello world",
      };

      const result = astToMarkdown(textNode);
      expect(result).toBe("Hello world");
    });

    it("should convert text with bold marks", () => {
      const boldNode = {
        type: "text",
        text: "Bold text",
        marks: [{ type: "bold" }],
      };

      const result = astToMarkdown(boldNode);
      expect(result).toBe("**Bold text**");
    });

    it("should convert text with italic marks", () => {
      const italicNode = {
        type: "text",
        text: "Italic text",
        marks: [{ type: "italic" }],
      };

      const result = astToMarkdown(italicNode);
      expect(result).toBe("*Italic text*");
    });

    it("should convert text with underline marks", () => {
      const underlineNode = {
        type: "text",
        text: "Underlined text",
        marks: [{ type: "underline" }],
      };

      const result = astToMarkdown(underlineNode);
      expect(result).toBe("~Underlined text~");
    });

    it("should convert text with strike marks", () => {
      const strikeNode = {
        type: "text",
        text: "Strikethrough text",
        marks: [{ type: "strike" }],
      };

      const result = astToMarkdown(strikeNode);
      expect(result).toBe("~~Strikethrough text~~");
    });

    it("should convert text with code marks", () => {
      const codeNode = {
        type: "text",
        text: "code text",
        marks: [{ type: "code" }],
      };

      const result = astToMarkdown(codeNode);
      expect(result).toBe("`code text`");
    });

    it("should convert text with link marks", () => {
      const linkNode = {
        type: "text",
        text: "Link text",
        marks: [
          {
            type: "link",
            attrs: { href: "https://example.com" },
          },
        ],
      };

      const result = astToMarkdown(linkNode);
      expect(result).toBe("[Link text](https://example.com)");
    });

    it("should prioritize code marks over other marks", () => {
      const codeNode = {
        type: "text",
        text: "code text",
        marks: [{ type: "bold" }, { type: "code" }],
      };

      const result = astToMarkdown(codeNode);
      expect(result).toBe("`code text`");
    });

    it("should convert paragraphs", () => {
      const paragraphNode = {
        type: "paragraph",
        content: [{ type: "text", text: "This is a paragraph." }],
      };

      const result = astToMarkdown(paragraphNode);
      expect(result).toBe("This is a paragraph.\n");
    });

    it("should convert headings", () => {
      const headingNode = {
        type: "heading",
        attrs: { level: 2 },
        content: [{ type: "text", text: "Heading Text" }],
      };

      const result = astToMarkdown(headingNode);
      expect(result).toBe("## Heading Text\n");
    });

    it("should convert code blocks", () => {
      const codeBlockNode = {
        type: "codeBlock",
        attrs: { language: "javascript" },
        content: [{ type: "text", text: 'console.log("Hello");' }],
      };

      const result = astToMarkdown(codeBlockNode);
      expect(result).toBe('```javascript\nconsole.log("Hello");\n```\n');
    });

    it("should convert blockquotes", () => {
      const blockquoteNode = {
        type: "blockquote",
        content: [
          { type: "text", text: "This is a quote\nwith multiple lines" },
        ],
      };

      const result = astToMarkdown(blockquoteNode);
      expect(result).toBe("> This is a quote\n> with multiple lines\n");
    });

    it("should convert horizontal rules", () => {
      const hrNode = {
        type: "horizontalRule",
      };

      const result = astToMarkdown(hrNode);
      expect(result).toBe("\n---\n\n");
    });

    it("should convert bullet lists", () => {
      const listNode = {
        type: "list",
        attrs: { kind: "bullet" },
        content: [{ type: "text", text: "First item" }],
      };

      const result = astToMarkdown(listNode);
      expect(result).toBe("- First item\n");
    });

    it("should convert ordered lists", () => {
      const listNode = {
        type: "list",
        attrs: { kind: "ordered" },
        content: [{ type: "text", text: "First item" }],
      };

      const result = astToMarkdown(listNode, 1);
      expect(result).toBe("1. First item\n");
    });

    it("should convert task lists", () => {
      const checkedTaskNode = {
        type: "list",
        attrs: { kind: "task", checked: true },
        content: [{ type: "text", text: "Completed task" }],
      };

      const uncheckedTaskNode = {
        type: "list",
        attrs: { kind: "task", checked: false },
        content: [{ type: "text", text: "Incomplete task" }],
      };

      const checkedResult = astToMarkdown(checkedTaskNode);
      const uncheckedResult = astToMarkdown(uncheckedTaskNode);

      expect(checkedResult).toBe("- [x] Completed task\n");
      expect(uncheckedResult).toBe("- [ ] Incomplete task\n");
    });

    it("should convert complex nested structures", () => {
      const docNode = {
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 1 },
            content: [{ type: "text", text: "Title" }],
          },
          {
            type: "paragraph",
            content: [
              { type: "text", text: "This is " },
              { type: "text", text: "bold", marks: [{ type: "bold" }] },
              { type: "text", text: " text." },
            ],
          },
        ],
      };

      const result = astToMarkdown(docNode);
      expect(result).toBe("# Title\nThis is **bold** text.\n");
    });
  });

  describe("sanitizeTitle", () => {
    it("should replace problematic characters", () => {
      const title = 'File/with\\problematic:characters?<>|*"';
      const result = sanitizeTitle(title);
      expect(result).toBe("File-with-problematic-characters------");
    });

    it("should limit title length", () => {
      const longTitle = "a".repeat(200);
      const result = sanitizeTitle(longTitle);
      expect(result.length).toBe(150);
    });

    it("should trim whitespace", () => {
      const title = "  Title with spaces  ";
      const result = sanitizeTitle(title);
      expect(result).toBe("Title with spaces");
    });

    it("should handle empty titles", () => {
      const result = sanitizeTitle("");
      expect(result).toBe("");
    });
  });

  describe("parseNote", () => {
    it("should parse a valid note", () => {
      const astDocument = {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "Test content" }],
          },
        ],
      };

      const note: RaycastNote = {
        id: "test-id",
        title: "Test Title",
        document: btoa(JSON.stringify(astDocument)),
        modifiedAt: "2024-01-01T12:00:00Z",
      };

      const result = parseNote(note);

      expect(result.id).toBe("test-id");
      expect(result.title).toBe("Test Title");
      expect(result.content).toBe("Test content\n");
      expect(result.modifiedAt).toBeInstanceOf(Date);
    });

    it("should sanitize problematic titles", () => {
      const astDocument = {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "Content" }],
          },
        ],
      };

      const note: RaycastNote = {
        id: "test-id",
        title: "Title/with\\problems",
        document: btoa(JSON.stringify(astDocument)),
        modifiedAt: "2024-01-01T12:00:00Z",
      };

      const result = parseNote(note);
      expect(result.title).toBe("Title-with-problems");
    });

    it("should throw error for invalid base64", () => {
      const note: RaycastNote = {
        id: "test-id",
        title: "Test Title",
        document: "invalid-base64",
        modifiedAt: "2024-01-01T12:00:00Z",
      };

      expect(() => parseNote(note)).toThrow();
    });

    it("should throw error for invalid JSON", () => {
      const note: RaycastNote = {
        id: "test-id",
        title: "Test Title",
        document: btoa("invalid json"),
        modifiedAt: "2024-01-01T12:00:00Z",
      };

      expect(() => parseNote(note)).toThrow();
    });
  });

  describe("parseAllNotes", () => {
    it("should parse all valid notes", () => {
      const astDocument = {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "Content" }],
          },
        ],
      };

      const notes: RaycastNote[] = [
        {
          id: "note1",
          title: "Note 1",
          document: btoa(JSON.stringify(astDocument)),
          modifiedAt: "2024-01-01T12:00:00Z",
        },
        {
          id: "note2",
          title: "Note 2",
          document: btoa(JSON.stringify(astDocument)),
          modifiedAt: "2024-01-02T12:00:00Z",
        },
      ];

      const result = parseAllNotes(notes);
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe("note2");
      expect(result[1].id).toBe("note1");
    });

    it("should sort notes strictly descending by modified date", () => {
      const astDocument = {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "Content" }],
          },
        ],
      };

      const notes: RaycastNote[] = [
        {
          id: "oldest",
          title: "Oldest",
          document: btoa(JSON.stringify(astDocument)),
          modifiedAt: "2023-01-01T12:00:00Z",
        },
        {
          id: "newest",
          title: "Newest",
          document: btoa(JSON.stringify(astDocument)),
          modifiedAt: "2025-01-01T12:00:00Z",
        },
        {
          id: "middle",
          title: "Middle",
          document: btoa(JSON.stringify(astDocument)),
          modifiedAt: "2024-01-01T12:00:00Z",
        },
      ];

      const result = parseAllNotes(notes);
      expect(result.map((note) => note.id)).toEqual([
        "newest",
        "middle",
        "oldest",
      ]);
    });

    it("should filter out notes with missing required fields", () => {
      const astDocument = {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "Content" }],
          },
        ],
      };

      const notes: RaycastNote[] = [
        {
          id: "note1",
          title: "Note 1",
          document: btoa(JSON.stringify(astDocument)),
          modifiedAt: "2024-01-01T12:00:00Z",
        },
        {
          id: "",
          title: "Note 2",
          document: btoa(JSON.stringify(astDocument)),
          modifiedAt: "2024-01-02T12:00:00Z",
        },
        {
          id: "note3",
          title: "Note 3",
          document: "",
          modifiedAt: "2024-01-03T12:00:00Z",
        },
      ];

      const result = parseAllNotes(notes);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("note1");
    });

    it("should filter out notes that fail to parse", () => {
      const astDocument = {
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [{ type: "text", text: "Content" }],
          },
        ],
      };

      const notes: RaycastNote[] = [
        {
          id: "note1",
          title: "Note 1",
          document: btoa(JSON.stringify(astDocument)),
          modifiedAt: "2024-01-01T12:00:00Z",
        },
        {
          id: "note2",
          title: "Note 2",
          document: "invalid-base64",
          modifiedAt: "2024-01-02T12:00:00Z",
        },
      ];

      const result = parseAllNotes(notes);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("note1");
    });
  });

  describe("generateNoteFilename", () => {
    it("should generate filename with id and title", () => {
      const note: ParsedNote = {
        id: "test-id",
        title: "Test Title",
        content: "Content",
        type: "note",
        modifiedAt: new Date(),
      };

      const result = generateNoteFilename(note);
      expect(result).toBe("test-id-Test Title.md");
    });

    it("should handle untitled notes", () => {
      const note: ParsedNote = {
        id: "test-id",
        title: "",
        content: "Content",
        type: "note",
        modifiedAt: new Date(),
      };

      const result = generateNoteFilename(note);
      expect(result).toBe("test-id-untitled.md");
    });

    it("should sanitize problematic characters in filename", () => {
      const note: ParsedNote = {
        id: "test-id",
        title: "Title/with\\problems",
        content: "Content",
        type: "note",
        modifiedAt: new Date(),
      };

      const result = generateNoteFilename(note);
      expect(result).toBe("test-id-Title-with-problems.md");
    });
  });

  describe("createNoteBlob", () => {
    it("should create markdown blob", () => {
      const note: ParsedNote = {
        id: "test-id",
        title: "Test Title",
        content: "# Test Content\nThis is a test.",
        type: "note",
        modifiedAt: new Date(),
      };

      const blob = createNoteBlob(note);
      expect(blob.type).toBe("text/markdown");
      expect(blob.size).toBeGreaterThan(0);
    });
  });

  describe("parseAiChats", () => {
    it("should parse chats with record title and modified date", () => {
      const chats = [
        {
          record: {
            id: "chat-1",
            title: "Fix the build",
            modifiedAt: "2024-01-01T12:00:00Z",
            createdAt: "2024-01-01T11:00:00Z",
          },
          messages: [{ text: "How do I fix the build?" }],
        },
      ];

      const result = parseAiChats(chats);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("chat-1");
      expect(result[0].title).toBe("Fix the build");
      expect(result[0].dateLabel).toBe("Modified");
      expect(result[0].date?.toISOString()).toBe("2024-01-01T12:00:00.000Z");
    });

    it("should fall back to first message text and created date", () => {
      const chats = [
        {
          record: { id: "chat-2", createdAt: "2024-01-02T12:00:00Z" },
          messages: [
            { text: "Summarize this meeting transcript" },
            { text: "Here is the summary..." },
          ],
        },
      ];

      const result = parseAiChats(chats);
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe("Summarize this meeting transcript");
      expect(result[0].dateLabel).toBe("Created");
    });

    it("should skip chats without a title or messages", () => {
      const chats = [
        { record: { id: "chat-3" }, messages: [] },
        "not-an-object",
      ];

      const result = parseAiChats(chats);
      expect(result).toEqual([]);
    });

    it("should extract user and assistant message roles", () => {
      const chats = [
        {
          record: {
            id: "chat-4",
            title: "Debug session",
            model: "gpt-4o",
            modifiedAt: "2024-01-01T12:00:00Z",
          },
          messages: [
            { role: "user", content: "Why is this failing?" },
            {
              role: "assistant",
              content: "It fails because of a race condition.",
            },
            { role: "system", content: "Context loaded." },
          ],
        },
      ];

      const result = parseAiChats(chats);
      expect(result).toHaveLength(1);
      expect(result[0].type).toBe("aichat");
      expect(result[0].model).toBe("gpt-4o");
      expect(result[0].messages).toHaveLength(3);
      expect(result[0].messages[0]).toEqual({
        role: "user",
        text: "Why is this failing?",
        date: null,
      });
      expect(result[0].messages[1].role).toBe("assistant");
      expect(result[0].messages[1].text).toContain("race condition");
      expect(result[0].messages[2].role).toBe("system");
    });

    it("should extract messages from paired prompt/response records", () => {
      const chats = [
        {
          record: {
            id: "chat-5",
            title: "Paired chat",
            prompt: "Summarize this",
            response: "Here is the summary.",
            createdAt: "2024-01-01T12:00:00Z",
          },
        },
      ];

      const result = parseAiChats(chats);
      expect(result[0].messages).toEqual([
        { role: "user", text: "Summarize this", date: expect.any(Date) },
        {
          role: "assistant",
          text: "Here is the summary.",
          date: expect.any(Date),
        },
      ]);
    });

    it("should sort chats strictly descending by latest date", () => {
      const chats = [
        {
          record: {
            id: "old",
            title: "Old",
            createdAt: "2023-01-01T12:00:00Z",
          },
          messages: [{ text: "old message" }],
        },
        {
          record: {
            id: "new",
            title: "New",
            createdAt: "2025-01-01T12:00:00Z",
          },
          messages: [{ text: "new message" }],
        },
        {
          record: {
            id: "mid",
            title: "Mid",
            createdAt: "2024-01-01T12:00:00Z",
          },
          messages: [{ text: "mid message" }],
        },
      ];

      const result = parseAiChats(chats);
      expect(result.map((chat) => chat.id)).toEqual(["new", "mid", "old"]);
    });
  });

  describe("parseClipboardHistory", () => {
    it("should parse text records with created date", () => {
      const records = [
        {
          category: "text",
          text: "Hello world",
          createdAt: "2024-01-01T12:00:00Z",
        },
      ];

      const result = parseClipboardHistory(records);
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe("Hello world");
      expect(result[0].dateLabel).toBe("Created");
    });

    it("should label image and file records", () => {
      const records = [
        {
          category: "image",
          filePath: "/tmp/abc.png",
          createdAt: "2024-01-01T12:00:00Z",
        },
        {
          category: "file",
          filePath: "/Users/me/Documents/report.pdf",
          createdAt: "2024-01-02T12:00:00Z",
        },
      ];

      const result = parseClipboardHistory(records);
      expect(result[0].title).toBe("Image");
      expect(result[1].title).toBe("report.pdf");
    });

    it("should skip records with no label", () => {
      const records = [
        { category: "text", text: "   ", createdAt: "2024-01-01T12:00:00Z" },
      ];

      const result = parseClipboardHistory(records);
      expect(result).toEqual([]);
    });
  });

  describe("parseSnippets", () => {
    it("should parse snippets with name and modified date", () => {
      const snippets = [
        {
          id: "s1",
          name: "Email",
          text: "person@example.com",
          alias: "!email",
          modifiedAt: "2024-01-01T12:00:00Z",
          createdAt: "2023-01-01T12:00:00Z",
        },
      ];

      const result = parseSnippets(snippets);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("s1");
      expect(result[0].title).toBe("Email");
      expect(result[0].dateLabel).toBe("Modified");
    });

    it("should default unnamed snippets to Untitled", () => {
      const snippets = [
        { id: "s2", text: "Body", createdAt: "2024-01-02T12:00:00Z" },
      ];

      const result = parseSnippets(snippets);
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe("Untitled");
      expect(result[0].dateLabel).toBe("Created");
    });

    it("should extract snippet text and keyword", () => {
      const snippets = [
        {
          id: "s3",
          name: "Email",
          text: "person@example.com",
          keyword: "!email",
          createdAt: "2024-01-02T12:00:00Z",
        },
        {
          id: "s4",
          name: "Greeting",
          text: "Hello there",
          alias: "!hi",
          createdAt: "2024-01-03T12:00:00Z",
        },
        {
          id: "s5",
          name: "Plain",
          text: "No keyword",
          createdAt: "2024-01-04T12:00:00Z",
        },
      ];

      const result = parseSnippets(snippets);
      const byId = Object.fromEntries(
        result.map((snippet) => [snippet.id, snippet]),
      );
      expect(byId.s3.type).toBe("snippet");
      expect(byId.s3.text).toBe("person@example.com");
      expect(byId.s3.keyword).toBe("!email");
      expect(byId.s4.keyword).toBe("!hi");
      expect(byId.s5.keyword).toBeNull();
    });

    it("should sort snippets strictly descending by latest date", () => {
      const snippets = [
        { id: "old", name: "Old", createdAt: "2023-01-01T12:00:00Z" },
        { id: "new", name: "New", createdAt: "2025-01-01T12:00:00Z" },
        { id: "mid", name: "Mid", createdAt: "2024-01-01T12:00:00Z" },
      ];

      const result = parseSnippets(snippets);
      expect(result.map((snippet) => snippet.id)).toEqual([
        "new",
        "mid",
        "old",
      ]);
    });
  });

  describe("parseAiPresets", () => {
    it("should parse presets with name, systemInstructions, and model", () => {
      const presets = [
        {
          id: "p1",
          name: "Translator",
          systemInstructions: "Translate the text to French.",
          model: "gpt-4o",
          modifiedAt: "2025-05-08 07:48:02.814",
        },
      ];

      const result = parseAiPresets(presets);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("p1");
      expect(result[0].title).toBe("Translator");
      expect(result[0].instructions).toBe("Translate the text to French.");
      expect(result[0].model).toBe("gpt-4o");
      expect(result[0].type).toBe("aipreset");
      expect(result[0].dateLabel).toBe("Modified");
      expect(result[0].modifiedAt?.getTime()).toBe(
        new Date("2025-05-08 07:48:02.814").getTime(),
      );
    });

    it("should fall back to title and instructions keys and default empty name", () => {
      const presets = [
        {
          id: "p2",
          title: "Summarizer",
          instructions: "Summarize concisely.",
          createdAt: "2025-06-02T12:00:00Z",
        },
        {
          id: "p3",
          name: "",
          systemInstructions: "Unnamed preset instructions",
        },
      ];

      const result = parseAiPresets(presets);
      expect(result).toHaveLength(2);
      expect(result[0].title).toBe("Summarizer");
      expect(result[0].instructions).toBe("Summarize concisely.");
      expect(result[0].dateLabel).toBe("Created");
      expect(result[1].title).toBe("Untitled");
      expect(result[1].instructions).toBe("Unnamed preset instructions");
    });

    it("should sort presets strictly descending by latest date", () => {
      const presets = [
        { id: "old", name: "Old", createdAt: "2023-01-01T12:00:00Z" },
        { id: "new", name: "New", createdAt: "2025-01-01T12:00:00Z" },
        { id: "mid", name: "Mid", createdAt: "2024-01-01T12:00:00Z" },
      ];

      const result = parseAiPresets(presets);
      expect(result.map((preset) => preset.id)).toEqual(["new", "mid", "old"]);
    });
  });

  describe("parseAiCommands", () => {
    it("should parse commands with title, promptTemplate, and model", () => {
      const commands = [
        {
          uuid: "1258CF0F-018D-42F4-8552-AF92BABD4AFA",
          title: "Nano Banana",
          promptTemplate: "proof read this {selection}",
          model: "~google/gemini-flash-latest",
          modifiedAt: "2026-08-08T07:07:43Z",
        },
      ];

      const result = parseAiCommands(commands);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("1258CF0F-018D-42F4-8552-AF92BABD4AFA");
      expect(result[0].title).toBe("Nano Banana");
      expect(result[0].prompt).toBe("proof read this {selection}");
      expect(result[0].model).toBe("~google/gemini-flash-latest");
      expect(result[0].type).toBe("aicommand");
    });

    it("should fall back to prompt key and default title", () => {
      const commands = [{ prompt: "Explain {topic} simply." }];

      const result = parseAiCommands(commands);
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe("Untitled");
      expect(result[0].prompt).toBe("Explain {topic} simply.");
    });

    it("should sort commands strictly descending by latest date", () => {
      const commands = [
        { id: "old", name: "Old", createdAt: "2023-01-01T12:00:00Z" },
        { id: "new", name: "New", createdAt: "2025-01-01T12:00:00Z" },
        { id: "mid", name: "Mid", createdAt: "2024-01-01T12:00:00Z" },
      ];

      const result = parseAiCommands(commands);
      expect(result.map((command) => command.id)).toEqual([
        "new",
        "mid",
        "old",
      ]);
    });
  });

  describe("parseQuicklinks", () => {
    it("should parse quick links with name, url, and enabled state", () => {
      const quicklinks = [
        {
          uuid: "q1",
          name: "Search Google",
          url: "https://google.com/search?q={argument}",
          isEnabled: true,
          updatedAt: "2025-06-01T12:00:00Z",
        },
      ];

      const result = parseQuicklinks(quicklinks);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("q1");
      expect(result[0].title).toBe("Search Google");
      expect(result[0].url).toBe("https://google.com/search?q={argument}");
      expect(result[0].isEnabled).toBe(true);
      expect(result[0].type).toBe("quicklink");
      expect(result[0].dateLabel).toBe("Modified");
    });

    it("should default missing url to # and missing isEnabled to true", () => {
      const quicklinks = [{ name: "Broken", isEnabled: false }];

      const result = parseQuicklinks(quicklinks);
      expect(result[0].url).toBe("#");
      expect(result[0].isEnabled).toBe(false);
    });

    it("should sort quick links strictly descending by latest date", () => {
      const quicklinks = [
        { id: "old", name: "Old", createdAt: "2023-01-01T12:00:00Z" },
        { id: "new", name: "New", createdAt: "2025-01-01T12:00:00Z" },
        { id: "mid", name: "Mid", createdAt: "2024-01-01T12:00:00Z" },
      ];

      const result = parseQuicklinks(quicklinks);
      expect(result.map((link) => link.id)).toEqual(["new", "mid", "old"]);
    });
  });

  describe("parseFocusCategories", () => {
    it("should parse object entries with color", () => {
      const categories = [
        {
          id: "f1",
          name: "Deep Work",
          color: "#FF6B6B",
          createdAt: "2025-06-01T12:00:00Z",
        },
      ];

      const result = parseFocusCategories(categories);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe("f1");
      expect(result[0].title).toBe("Deep Work");
      expect(result[0].color).toBe("#FF6B6B");
    });

    it("should parse the real export shape with categoryId, apps, and websites", () => {
      const categories = [
        {
          title: "Vibe Coding",
          categoryId: "vibe-coding",
          apps: [
            "com.mitchellh.ghostty",
            "com.apple.Safari",
            "com.brave.Browser",
            "dev.zed.Zed",
            "com.DanPristupov.Fork",
          ],
          websites: ["github.com", "chatgpt.com"],
          createdAt: "2026-08-09T14:03:41Z",
          modifiedAt: "2026-08-09T14:03:41Z",
        },
        {
          categoryId: "remote-desktop",
          title: "Remote Desktop",
          apps: ["com.microsoft.rdc.macos", "com.edovia.screens.mac-setapp"],
          websites: [],
          modifiedAt: "2026-08-09T14:09:13Z",
        },
      ];

      const result = parseFocusCategories(categories);
      expect(result).toHaveLength(2);
      // Sorted latest-first: Remote Desktop (14:09) before Vibe Coding (14:03)
      const byId = Object.fromEntries(
        result.map((category) => [category.id, category]),
      );
      expect(byId["vibe-coding"].title).toBe("Vibe Coding");
      expect(byId["vibe-coding"].apps).toEqual([
        "com.mitchellh.ghostty",
        "com.apple.Safari",
        "com.brave.Browser",
        "dev.zed.Zed",
        "com.DanPristupov.Fork",
      ]);
      expect(byId["vibe-coding"].websites).toEqual([
        "github.com",
        "chatgpt.com",
      ]);
      expect(byId["remote-desktop"].apps).toHaveLength(2);
      expect(byId["remote-desktop"].websites).toEqual([]);
    });

    it("should sort categories strictly descending by latest date", () => {
      const categories = [
        { id: "old", name: "Old", createdAt: "2023-01-01T12:00:00Z" },
        { id: "new", name: "New", createdAt: "2025-01-01T12:00:00Z" },
        { id: "mid", name: "Mid", createdAt: "2024-01-01T12:00:00Z" },
      ];

      const result = parseFocusCategories(categories);
      expect(result.map((category) => category.id)).toEqual([
        "new",
        "mid",
        "old",
      ]);
    });
  });

  describe("generateChatFilename", () => {
    function chat(id: string, title: string): ParsedAiChat {
      return {
        id,
        title,
        date: null,
        dateLabel: "Created",
        model: null,
        createdAt: null,
        modifiedAt: null,
        messages: [],
        type: "aichat",
      };
    }

    it("should generate filename with id and sanitized title", () => {
      expect(
        generateChatFilename(chat("chat-123", "Fix the build/Release")),
      ).toBe("chat-123-Fix the build-Release.json");
    });

    it("should fall back to chat-untitled", () => {
      expect(generateChatFilename(chat("", ""))).toBe("chat-untitled.json");
    });
  });

  describe("createFullExportZip", () => {
    it("should create ZIP with config.json, Notes/, and Chat/", async () => {
      const configJson = { builtin_package_raycastNotes: { notes: [] } };
      const notes: ParsedNote[] = [
        {
          id: "note1",
          title: "First Note",
          content: "# First Note\nContent 1",
          type: "note",
          modifiedAt: new Date("2025-01-01T12:00:00Z"),
        },
      ];
      const aiChats = [aiChat("chat1", "Meeting Summary")];

      const zipBlob = await createFullExportZip(configJson, notes, aiChats);
      expect(zipBlob.type).toBe("application/zip");

      const { default: JSZip } = await import("jszip");
      const zip = await JSZip.loadAsync(zipBlob);

      const configFile = zip.file("config.json");
      expect(configFile).not.toBeNull();
      if (!configFile) return;
      const parsed = JSON.parse(await configFile.async("text"));
      expect(parsed).toEqual(configJson);

      const noteFile = zip.file("Notes/note1-First Note.md");
      expect(noteFile).not.toBeNull();
      if (!noteFile) return;
      expect(await noteFile.async("text")).toContain("# First Note");

      const chatFile = zip.file("Chat/chat1-Meeting Summary.json");
      expect(chatFile).not.toBeNull();
      if (!chatFile) return;
      const parsedChat = JSON.parse(await chatFile.async("text"));
      expect(parsedChat.id).toBe("chat1");
      expect(parsedChat.messages).toHaveLength(1);
    });

    it("should DEFLATE-compress entries so the blob is far smaller than the raw payload", async () => {
      // Highly repetitive payload — a rayconfig's base64 note documents and
      // chat JSON are exactly this kind of text. STORE would emit ~raw size.
      const configJson = { padding: "x".repeat(300000) };
      const notes: ParsedNote[] = [];
      const aiChats: ParsedAiChat[] = [];

      const zipBlob = await createFullExportZip(configJson, notes, aiChats);
      const rawSize = JSON.stringify(configJson).length;
      expect(zipBlob.size).toBeLessThan(rawSize / 10);

      // And the compressed entries still load back intact
      const { default: JSZip } = await import("jszip");
      const zip = await JSZip.loadAsync(zipBlob);
      const configFile = zip.file("config.json");
      if (!configFile) throw new Error("config.json missing");
      const parsed = JSON.parse(await configFile.async("text"));
      expect(parsed.padding.length).toBe(300000);
    });
  });

  describe("downloadFullExportZip", () => {
    // Mock DOM elements for download testing
    const mockCreateElement = vi.fn();
    const mockAppendChild = vi.fn();
    const mockRemoveChild = vi.fn();
    const mockClick = vi.fn();
    const mockCreateObjectURL = vi.fn();
    const mockRevokeObjectURL = vi.fn();

    // Assigning to jsdom globals requires an unchecked cast; vitest/jsdom
    // type them as read-only globals.
    const testGlobal = globalThis as unknown as {
      document: { createElement: unknown; body: unknown };
      URL: { createObjectURL: unknown; revokeObjectURL: unknown };
    };

    beforeEach(() => {
      testGlobal.document = {
        ...(testGlobal.document || {}),
        createElement: mockCreateElement.mockReturnValue({
          click: mockClick,
          href: "",
          download: "",
        }),
        body: {
          appendChild: mockAppendChild,
          removeChild: mockRemoveChild,
        },
      };

      testGlobal.URL = {
        ...(testGlobal.URL || {}),
        createObjectURL: mockCreateObjectURL.mockReturnValue("mock-url"),
        revokeObjectURL: mockRevokeObjectURL,
      };
    });

    afterEach(() => {
      vi.clearAllMocks();
    });

    it("should download Raycast.zip with config, notes, and chats", async () => {
      const configJson = { test: true };
      const notes: ParsedNote[] = [
        {
          id: "note1",
          title: "Test Note",
          content: "Content",
          type: "note",
          modifiedAt: new Date(),
        },
      ];
      const aiChats = [aiChat("chat1", "Chat")];

      await downloadFullExportZip(configJson, notes, aiChats);

      expect(mockCreateElement).toHaveBeenCalledWith("a");
      expect(mockCreateObjectURL).toHaveBeenCalled();
      expect(mockClick).toHaveBeenCalled();
      expect(mockRemoveChild).toHaveBeenCalled();
      expect(mockRevokeObjectURL).toHaveBeenCalled();
    });
  });
});
