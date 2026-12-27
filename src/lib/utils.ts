export function formatDate(date: Date | null): string {
  if (!date) return "Unknown";
  return date.toLocaleDateString() + " " + date.toLocaleTimeString();
}

interface ASTNode {
  type: string;
  content?: ASTNode[];
  attrs?: Record<string, any>;
  text?: string;
  marks?: Mark[];
}

interface Mark {
  type: string;
  attrs?: Record<string, any>;
}

/**
 * Convert Raycast note AST to Markdown string
 */
export function astToMarkdown(node: ASTNode, index: number = 1): string {
  let markdown = "";
  const nodeType = node.type;
  const nodeContent = node.content || [];
  const nodeAttrs = node.attrs || {};

  const childContent: string[] = [];
  let currentIndex = index;

  for (let i = 0; i < nodeContent.length; i++) {
    const child = nodeContent[i];

    if (nodeType === "list" && child.type === "list") {
      // nested list
      childContent.push("  ");
      currentIndex = 1;
    }

    childContent.push(astToMarkdown(child, currentIndex));

    if (child.type === "list" && child.attrs?.kind === "ordered") {
      currentIndex++;
    }
  }

  const textContent = childContent.join("").trimEnd();

  if (nodeType === "text") {
    let text = node.text || "";
    const marks = node.marks || [];

    // Process marks in reverse order
    for (let i = marks.length - 1; i >= 0; i--) {
      const mark = marks[i];

      if (mark.type === "code") {
        text = `\`${text}\``;
        break; // Code mark takes precedence
      }

      if (mark.type === "bold") {
        text = `**${text}**`;
      } else if (mark.type === "italic") {
        text = `*${text}*`;
      } else if (mark.type === "underline") {
        text = `~${text}~`;
      } else if (mark.type === "strike") {
        text = `~~${text}~~`;
      } else if (mark.type === "link") {
        const href = mark.attrs?.href || "";
        text = `[${text}](${href})`;
      }
    }

    return markdown + text;
  } else if (nodeType === "doc") {
    markdown += textContent;
  } else if (nodeType === "horizontalRule") {
    markdown += "\n---\n";
  } else if (nodeType === "heading") {
    const level = nodeAttrs.level || 1;
    markdown += "#".repeat(level) + ` ${textContent}`;
  } else if (nodeType === "paragraph") {
    markdown += textContent;
  } else if (nodeType === "codeBlock") {
    const language = nodeAttrs.language || "";
    markdown += `\`\`\`${language}\n${textContent}\n\`\`\``;
  } else if (nodeType === "blockquote") {
    const blockContent: string[] = [];
    for (const line of textContent.split("\n")) {
      blockContent.push(`> ${line}`.trimEnd());
    }
    markdown += blockContent.join("\n");
  } else if (nodeType === "list") {
    const kind = nodeAttrs.kind || "bullet";
    const checked = nodeAttrs.checked || false;

    const listTemplates: Record<string, string> = {
      bullet: "- {item}",
      ordered: "{index}. {item}",
      task: "- [{check}] {item}",
    };

    const template = listTemplates[kind];
    const checkMark = checked ? "x" : " ";

    markdown += template
      .replace("{index}", currentIndex.toString())
      .replace("{item}", textContent)
      .replace("{check}", checkMark);
  }

  return markdown + "\n";
}

/**
 * Parse Raycast notes and convert them to Markdown
 */
export interface RaycastNote {
  id: string;
  title: string;
  document: string; // Base64 encoded JSON
  modifiedAt: string;
}

export interface ParsedNote {
  id: string;
  title: string;
  content: string;
  modifiedAt: Date;
  type: "note";
}

/**
 * Parse a single note from Raycast format to Markdown
 */
export function parseNote(note: RaycastNote): ParsedNote {
  const { id, title, document, modifiedAt } = note;

  // Decode base64 document
  const documentJson = JSON.parse(atob(document));

  // Convert AST to Markdown
  const content = astToMarkdown(documentJson);

  // Parse ISO date
  const modifiedDate = new Date(modifiedAt);

  return {
    id,
    title: sanitizeTitle(title),
    content,
    modifiedAt: modifiedDate,
    type: "note",
  };
}

/**
 * Sanitize title for use as filename
 */
export function sanitizeTitle(title: string): string {
  // Replace forward slashes and other problematic characters
  return title
    .replace(/[/\\:*?"<>|]/g, "-")
    .substring(0, 150) // Limit length
    .trim();
}

/**
 * Parse all notes from a Raycast config
 */
export function parseAllNotes(notes: RaycastNote[]): ParsedNote[] {
  return notes
    .filter((note) => note.id && note.document && note.modifiedAt)
    .map((note) => {
      try {
        return parseNote(note);
      } catch (error) {
        console.error(`Error parsing note ${note.id}-${note.title}:`, error);
        return null;
      }
    })
    .filter((note): note is ParsedNote => note !== null)
    .sort((a, b) => b.modifiedAt.getTime() - a.modifiedAt.getTime());
}

/**
 * Generate a downloadable filename for a note
 */
export function generateNoteFilename(note: ParsedNote): string {
  const sanitizedTitle = sanitizeTitle(note.title || "untitled");
  return `${note.id}-${sanitizedTitle}.md`;
}

/**
 * Create a downloadable blob for a note
 */
export function createNoteBlob(note: ParsedNote): Blob {
  return new Blob([note.content], { type: "text/markdown" });
}

/**
 * Download a note as a Markdown file
 */
export function downloadNote(note: ParsedNote): void {
  const blob = createNoteBlob(note);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = generateNoteFilename(note);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Generate a filename for an AI chat JSON export
 */
export function generateChatFilename(chat: ParsedAiChat): string {
  const sanitizedTitle = sanitizeTitle(chat.title || "untitled");
  return `${chat.id || "chat"}-${sanitizedTitle}.json`;
}

/**
 * Create a ZIP file containing the full config, notes, and AI chats
 */
export async function createFullExportZip(
  configJson: any,
  notes: ParsedNote[],
  aiChats: ParsedAiChat[],
): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();

  zip.file("config.json", JSON.stringify(configJson, null, 2));

  const notesFolder = zip.folder("Notes");
  notes.forEach((note) => {
    notesFolder?.file(generateNoteFilename(note), note.content, {
      date: note.modifiedAt,
    });
  });

  const chatFolder = zip.folder("Chat");
  aiChats.forEach((chat) => {
    chatFolder?.file(
      generateChatFilename(chat),
      JSON.stringify(chat, null, 2),
      {
        date: chat.modifiedAt ?? chat.createdAt ?? undefined,
      },
    );
  });

  return await zip.generateAsync({ type: "blob", compression: "DEFLATE" });
}

/**
 * Download the full export as a single ZIP file
 */
export async function downloadFullExportZip(
  configJson: any,
  notes: ParsedNote[],
  aiChats: ParsedAiChat[],
): Promise<void> {
  try {
    const zipBlob = await createFullExportZip(configJson, notes, aiChats);
    const url = URL.createObjectURL(zipBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Raycast.zip";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Error creating ZIP file:", error);
    throw new Error("Failed to create ZIP file");
  }
}

/**
 * A parsed entry from the Raycast clipboard history section
 */
export interface ParsedItem {
  id: string;
  title: string;
  date: Date | null;
  dateLabel: "Modified" | "Created";
}

export interface ParsedAiChatMessage {
  role: "user" | "assistant" | "system";
  text: string;
  date: Date | null;
}

export interface ParsedAiChat {
  id: string;
  title: string;
  date: Date | null;
  dateLabel: "Modified" | "Created";
  model: string | null;
  createdAt: Date | null;
  modifiedAt: Date | null;
  messages: ParsedAiChatMessage[];
  type: "aichat";
}

export interface ParsedSnippet {
  id: string;
  title: string;
  date: Date | null;
  dateLabel: "Modified" | "Created";
  text: string;
  keyword: string | null;
  createdAt: Date | null;
  modifiedAt: Date | null;
  type: "snippet";
}

export interface ParsedAiPreset {
  id: string;
  title: string;
  instructions: string;
  model: string | null;
  date: Date | null;
  dateLabel: "Modified" | "Created";
  createdAt: Date | null;
  modifiedAt: Date | null;
  type: "aipreset";
}

export interface ParsedAiCommand {
  id: string;
  title: string;
  prompt: string;
  model: string | null;
  date: Date | null;
  dateLabel: "Modified" | "Created";
  createdAt: Date | null;
  modifiedAt: Date | null;
  type: "aicommand";
}

export interface ParsedQuicklink {
  id: string;
  title: string;
  url: string;
  isEnabled: boolean;
  date: Date | null;
  dateLabel: "Modified" | "Created";
  createdAt: Date | null;
  modifiedAt: Date | null;
  type: "quicklink";
}

export interface ParsedFocusCategory {
  id: string;
  title: string;
  color: string | null;
  apps: string[];
  websites: string[];
  date: Date | null;
  dateLabel: "Modified" | "Created";
  createdAt: Date | null;
  modifiedAt: Date | null;
  type: "focuscategory";
}

export type ParsedItemUnion =
  | ParsedNote
  | ParsedAiChat
  | ParsedSnippet
  | ParsedAiPreset
  | ParsedAiCommand
  | ParsedQuicklink
  | ParsedFocusCategory;

export type ParsedListItem =
  | ParsedAiChat
  | ParsedSnippet
  | ParsedAiPreset
  | ParsedAiCommand
  | ParsedQuicklink
  | ParsedFocusCategory;

function parseDate(value: unknown): Date | null {
  if (!value) return null;
  const date = new Date(value as string | number);
  return isNaN(date.getTime()) ? null : date;
}

/** Extract the first meaningful text from a message-shaped value */
function messageText(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number") {
    return String(value).trim();
  }
  if (Array.isArray(value)) {
    for (const entry of value) {
      const text = messageText(entry);
      if (text) return text;
    }
    return "";
  }
  if (typeof value === "object") {
    for (const key of [
      "text",
      "content",
      "markdown",
      "body",
      "message",
      "value",
    ]) {
      const text = messageText((value as Record<string, unknown>)[key]);
      if (text) return text;
    }
  }
  return "";
}

function normalizeRole(value: unknown): ParsedAiChatMessage["role"] {
  const raw = String(value ?? "")
    .trim()
    .toLowerCase();
  if (
    raw === "user" ||
    raw === "human" ||
    raw === "prompt" ||
    raw === "question" ||
    raw === "input"
  ) {
    return "user";
  }
  if (raw === "system") return "system";
  return "assistant";
}

/**
 * First non-empty message text of an AI chat, truncated for list display
 */
function firstMessageText(messages: unknown): string {
  if (!Array.isArray(messages)) return "";
  for (const message of messages) {
    const text = messageText(message);
    if (text) return text.slice(0, 120);
  }
  return "";
}

/**
 * Extract the message thread of an AI chat, handling message arrays and
 * paired prompt/response records
 */
function extractMessages(
  chat: Record<string, any>,
  record: Record<string, any>,
): ParsedAiChatMessage[] {
  const source = Array.isArray(chat.messages)
    ? chat.messages
    : Array.isArray(record.messages)
      ? record.messages
      : null;
  const messages: ParsedAiChatMessage[] = [];

  if (source) {
    for (const entry of source) {
      if (typeof entry === "string") {
        const text = entry.trim();
        if (text) messages.push({ role: "assistant", text, date: null });
        continue;
      }
      if (!entry || typeof entry !== "object") continue;
      const text = messageText(entry);
      if (!text) continue;
      const raw = entry as Record<string, any>;
      messages.push({
        role: normalizeRole(
          raw.role ?? raw.type ?? raw.authorRole ?? raw.author?.role,
        ),
        text,
        date: parseDate(raw.createdAt ?? raw.timestamp ?? raw.date),
      });
    }
    return messages;
  }

  for (const [userKey, assistantKey] of [
    ["prompt", "response"],
    ["question", "answer"],
    ["input", "output"],
  ] as const) {
    const userText = messageText(record[userKey]);
    const assistantText = messageText(record[assistantKey]);
    if (!userText && !assistantText) continue;
    const date = parseDate(record.createdAt ?? record.timestamp ?? record.date);
    if (userText) messages.push({ role: "user", text: userText, date });
    if (assistantText)
      messages.push({ role: "assistant", text: assistantText, date });
    break;
  }
  return messages;
}

/**
 * Parse Raycast AI chat history into detail-rich items, latest first
 */
export function parseAiChats(chats: any[]): ParsedAiChat[] {
  const items: ParsedAiChat[] = [];
  for (const chat of chats) {
    if (!chat || typeof chat !== "object") continue;
    const record = chat.record ?? chat;
    const rawTitle = record?.title ?? record?.name;
    const title =
      (typeof rawTitle === "string" ? rawTitle.trim() : "") ||
      firstMessageText(chat.messages ?? record.messages);
    if (!title) continue;

    const messages = extractMessages(chat, record);
    const modifiedAt = parseDate(record?.modifiedAt ?? chat?.modifiedAt);
    const createdAt = parseDate(record?.createdAt ?? chat?.createdAt);
    const rawModel = record?.model ?? record?.modelName ?? chat?.model;
    items.push({
      id: String(record?.id ?? chat?.id ?? ""),
      title,
      date: modifiedAt ?? createdAt,
      dateLabel: modifiedAt ? "Modified" : "Created",
      model:
        typeof rawModel === "string" && rawModel.trim()
          ? rawModel.trim()
          : null,
      createdAt,
      modifiedAt,
      messages,
      type: "aichat",
    });
  }
  return items.sort(
    (a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0),
  );
}

/**
 * Parse Raycast clipboard history into list items
 */
export function parseClipboardHistory(records: any[]): ParsedItem[] {
  const items: ParsedItem[] = [];
  for (const record of records) {
    if (!record || typeof record !== "object") continue;

    const category = record?.category;
    const text = typeof record?.text === "string" ? record.text.trim() : "";
    let title: string;
    if (category === "image") {
      title = "Image";
    } else if (category === "file") {
      const filePath = record?.filePath;
      title =
        (typeof filePath === "string" ? filePath.split("/").pop() : "") ||
        "File";
    } else {
      title = text.slice(0, 200);
    }
    if (!title) continue;

    items.push({
      id: "",
      title,
      date: parseDate(record?.createdAt),
      dateLabel: "Created",
    });
  }
  return items;
}

/**
 * Parse Raycast snippets into detail-rich items, latest first
 */
export function parseSnippets(snippets: any[]): ParsedSnippet[] {
  const items: ParsedSnippet[] = [];
  for (const snippet of snippets) {
    if (!snippet || typeof snippet !== "object") continue;

    const rawName = snippet?.name;
    const title =
      (typeof rawName === "string" ? rawName.trim() : "") || "Untitled";
    const rawKeyword = snippet?.keyword ?? snippet?.alias;

    const modifiedAt = parseDate(snippet?.modifiedAt);
    const createdAt = parseDate(snippet?.createdAt);
    items.push({
      id: String(snippet?.id ?? ""),
      title,
      date: modifiedAt ?? createdAt,
      dateLabel: modifiedAt ? "Modified" : "Created",
      text: typeof snippet?.text === "string" ? snippet.text : "",
      keyword:
        typeof rawKeyword === "string" && rawKeyword.trim()
          ? rawKeyword.trim()
          : null,
      createdAt,
      modifiedAt,
      type: "snippet",
    });
  }
  return items.sort(
    (a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0),
  );
}

/**
 * Parse Raycast custom AI presets into detail-rich items, latest first
 */
export function parseAiPresets(presets: any[]): ParsedAiPreset[] {
  const items: ParsedAiPreset[] = [];
  for (const preset of presets) {
    if (!preset || typeof preset !== "object") continue;

    const rawName = preset?.name ?? preset?.title;
    const title =
      (typeof rawName === "string" ? rawName.trim() : "") || "Untitled";
    const instructions = messageText(
      preset?.systemInstructions ?? preset?.instructions,
    );
    const rawModel = preset?.model;

    const modifiedAt = parseDate(preset?.modifiedAt);
    const createdAt = parseDate(preset?.createdAt);
    items.push({
      id: String(preset?.id ?? preset?.uuid ?? ""),
      title,
      instructions,
      model:
        typeof rawModel === "string" && rawModel.trim()
          ? rawModel.trim()
          : null,
      date: modifiedAt ?? createdAt,
      dateLabel: modifiedAt ? "Modified" : "Created",
      createdAt,
      modifiedAt,
      type: "aipreset",
    });
  }
  return items.sort(
    (a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0),
  );
}

/**
 * Parse Raycast custom AI commands into detail-rich items, latest first
 */
export function parseAiCommands(commands: any[]): ParsedAiCommand[] {
  const items: ParsedAiCommand[] = [];
  for (const command of commands) {
    if (!command || typeof command !== "object") continue;

    const rawName = command?.title ?? command?.name;
    const title =
      (typeof rawName === "string" ? rawName.trim() : "") || "Untitled";
    const prompt = messageText(command?.promptTemplate ?? command?.prompt);
    const rawModel = command?.model;

    const modifiedAt = parseDate(command?.modifiedAt);
    const createdAt = parseDate(command?.createdAt);
    items.push({
      id: String(command?.id ?? command?.uuid ?? ""),
      title,
      prompt,
      model:
        typeof rawModel === "string" && rawModel.trim()
          ? rawModel.trim()
          : null,
      date: modifiedAt ?? createdAt,
      dateLabel: modifiedAt ? "Modified" : "Created",
      createdAt,
      modifiedAt,
      type: "aicommand",
    });
  }
  return items.sort(
    (a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0),
  );
}

/**
 * Parse Raycast quick links into detail-rich items, latest first
 */
export function parseQuicklinks(quicklinks: any[]): ParsedQuicklink[] {
  const items: ParsedQuicklink[] = [];
  for (const quicklink of quicklinks) {
    if (!quicklink || typeof quicklink !== "object") continue;

    const rawName = quicklink?.name ?? quicklink?.title;
    const title =
      (typeof rawName === "string" ? rawName.trim() : "") || "Untitled";
    const rawUrl = quicklink?.url ?? quicklink?.link;

    const modifiedAt = parseDate(quicklink?.modifiedAt ?? quicklink?.updatedAt);
    const createdAt = parseDate(quicklink?.createdAt);
    items.push({
      id: String(quicklink?.id ?? quicklink?.uuid ?? ""),
      title,
      url: typeof rawUrl === "string" && rawUrl.trim() ? rawUrl.trim() : "#",
      isEnabled: quicklink?.isEnabled !== false,
      date: modifiedAt ?? createdAt,
      dateLabel: modifiedAt ? "Modified" : "Created",
      createdAt,
      modifiedAt,
      type: "quicklink",
    });
  }
  return items.sort(
    (a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0),
  );
}

/**
 * Parse Raycast focus categories into detail-rich items, latest first
 */
export function parseFocusCategories(categories: any[]): ParsedFocusCategory[] {
  const items: ParsedFocusCategory[] = [];
  for (const category of categories) {
    if (!category || typeof category !== "object") continue;

    const rawName = category?.name ?? category?.title ?? category?.label;
    const title = (typeof rawName === "string" ? rawName.trim() : "") || "";
    if (!title) continue;

    const rawColor = category?.color;
    const rawApps = category?.apps;
    const rawWebsites = category?.websites;
    const modifiedAt = parseDate(category?.modifiedAt);
    const createdAt = parseDate(category?.createdAt);
    items.push({
      id: String(
        category?.categoryId ??
          category?.id ??
          category?.uuid ??
          category?.key ??
          "",
      ),
      title,
      color:
        typeof rawColor === "string" && rawColor.trim()
          ? rawColor.trim()
          : null,
      apps: Array.isArray(rawApps)
        ? rawApps.filter((app): app is string => typeof app === "string")
        : [],
      websites: Array.isArray(rawWebsites)
        ? rawWebsites.filter(
            (website): website is string => typeof website === "string",
          )
        : [],
      date: modifiedAt ?? createdAt,
      dateLabel: modifiedAt ? "Modified" : "Created",
      createdAt,
      modifiedAt,
      type: "focuscategory",
    });
  }
  return items.sort(
    (a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0),
  );
}
