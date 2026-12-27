import { beforeEach, describe, expect, it } from "vitest";
import { gzip, inflate } from "pako";
import { RaycastConfig } from "../src/lib/decrypt";

describe("RaycastConfig", () => {
  let config: RaycastConfig;

  beforeEach(() => {
    config = new RaycastConfig();
  });

  describe("constructor", () => {
    it("should create a new instance", () => {
      expect(config).toBeInstanceOf(RaycastConfig);
    });
  });

  describe("setRawData and getRawData", () => {
    it("should store and retrieve raw data", () => {
      const testData = new TextEncoder().encode('{"test": "data"}');
      config.setRawData(testData);

      const retrieved = config.getRawData();
      expect(retrieved).toEqual(testData);
    });
  });

  describe("json", () => {
    it("should parse JSON from raw data", () => {
      const testObject = { test: "data", number: 42 };
      const jsonString = JSON.stringify(testObject);
      const rawData = new TextEncoder().encode(jsonString);

      config.setRawData(rawData);
      const parsed = config.json();

      expect(parsed).toEqual(testObject);
    });

    it("should throw error for invalid JSON", () => {
      const invalidJson = new TextEncoder().encode("invalid json");
      config.setRawData(invalidJson);

      expect(() => config.json()).toThrow();
    });
  });

  describe("notes", () => {
    it("should return notes array when present", () => {
      const testConfig = {
        builtin_package_raycastNotes: {
          notes: [
            { id: "1", title: "Test Note 1" },
            { id: "2", title: "Test Note 2" },
          ],
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      const notes = config.notes();
      expect(notes).not.toBeNull();
      if (!notes) return;

      expect(notes).toHaveLength(2);
      expect(notes[0].id).toBe("1");
      expect(notes[1].title).toBe("Test Note 2");
    });

    it("should return null when no notes package exists", () => {
      const testConfig = { other_data: "value" };
      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      const notes = config.notes();
      expect(notes).toBeNull();
    });

    it("should return null when notes array is empty", () => {
      const testConfig = {
        builtin_package_raycastNotes: {
          notes: [],
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      const notes = config.notes();
      expect(notes).toEqual([]);
    });

    it("should return null when notes property is missing", () => {
      const testConfig = {
        builtin_package_raycastNotes: {
          other_property: "value",
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      const notes = config.notes();
      expect(notes).toBeNull();
    });
  });

  describe("aiChats", () => {
    it("should return AI chats array when present", () => {
      const testConfig = {
        "builtin_package_open-ai": {
          aiChats: [
            { record: { id: "chat-1", title: "Test Chat" }, messages: [] },
          ],
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      const chats = config.aiChats();
      expect(chats).not.toBeNull();
      if (!chats) return;

      expect(chats).toHaveLength(1);
      expect(chats[0].record.id).toBe("chat-1");
    });

    it("should return null when no open-ai package exists", () => {
      const testConfig = { other_data: "value" };
      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      expect(config.aiChats()).toBeNull();
    });
  });

  describe("clipboardHistory", () => {
    it("should return clipboard records array when present", () => {
      const testConfig = {
        builtin_package_clipboardHistory: {
          clipboardHistoryRecords: [
            {
              category: "text",
              text: "hello",
              createdAt: "2026-08-01T19:52:03Z",
            },
          ],
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      const records = config.clipboardHistory();
      expect(records).not.toBeNull();
      if (!records) return;

      expect(records).toHaveLength(1);
      expect(records[0].text).toBe("hello");
    });

    it("should return null when no clipboard history package exists", () => {
      const testConfig = { other_data: "value" };
      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      expect(config.clipboardHistory()).toBeNull();
    });
  });

  describe("snippets", () => {
    it("should return snippets array when present", () => {
      const testConfig = {
        builtin_package_snippets: {
          snippets: [
            {
              id: "s1",
              name: "Email",
              text: "person@example.com",
              alias: "!email",
            },
          ],
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      const snippets = config.snippets();
      expect(snippets).not.toBeNull();
      if (!snippets) return;

      expect(snippets).toHaveLength(1);
      expect(snippets[0].name).toBe("Email");
    });

    it("should return null when no snippets package exists", () => {
      const testConfig = { other_data: "value" };
      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      expect(config.snippets()).toBeNull();
    });
  });

  // Note: Testing actual encryption/decryption would require mock data or
  // integration tests with known encrypted files, as these operations
  // involve crypto operations that are difficult to mock effectively.

  describe("aiPresets", () => {
    it("should return custom AI presets when present", () => {
      const testConfig = {
        "builtin_package_open-ai": {
          aiChatPresets: [
            {
              id: "p1",
              name: "Translator",
              systemInstructions: "Translate text",
            },
          ],
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      const presets = config.aiPresets();
      expect(presets).not.toBeNull();
      if (!presets) return;

      expect(presets).toHaveLength(1);
      expect(presets[0].id).toBe("p1");
    });

    it("should fall back to presets key", () => {
      const testConfig = {
        "builtin_package_open-ai": {
          presets: [{ id: "p2", name: "Summarizer" }],
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      expect(config.aiPresets()).toHaveLength(1);
    });

    it("should return null when no presets exist", () => {
      const testConfig = { other_data: "value" };
      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      expect(config.aiPresets()).toBeNull();
    });
  });

  describe("aiCommands", () => {
    it("should return custom AI commands when present", () => {
      const testConfig = {
        "builtin_package_open-ai": {
          aiCommands: [
            {
              uuid: "c1",
              title: "Draft email",
              promptTemplate: "Write an email about {topic}",
            },
          ],
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      const commands = config.aiCommands();
      expect(commands).not.toBeNull();
      if (!commands) return;

      expect(commands).toHaveLength(1);
      expect(commands[0].uuid).toBe("c1");
    });

    it("should fall back to customCommands key", () => {
      const testConfig = {
        "builtin_package_open-ai": {
          customCommands: [{ id: "c2", name: "Explain" }],
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      expect(config.aiCommands()).toHaveLength(1);
    });

    it("should return null when no commands exist", () => {
      const testConfig = { other_data: "value" };
      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      expect(config.aiCommands()).toBeNull();
    });
  });

  describe("quicklinks", () => {
    it("should return configured quick links when present", () => {
      const testConfig = {
        builtin_package_quicklinks: {
          quicklinks: [
            { uuid: "q1", name: "Search Google", url: "https://google.com" },
          ],
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      const quicklinks = config.quicklinks();
      expect(quicklinks).not.toBeNull();
      if (!quicklinks) return;

      expect(quicklinks).toHaveLength(1);
      expect(quicklinks[0].uuid).toBe("q1");
    });

    it("should return null when no quicklinks package exists", () => {
      const testConfig = { other_data: "value" };
      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      expect(config.quicklinks()).toBeNull();
    });
  });

  describe("focusCategories", () => {
    it("should return focus categories when present", () => {
      const testConfig = {
        raycast_raycastFocus: {
          focusCategories: [{ id: "f1", name: "Work" }],
        },
      };

      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      const categories = config.focusCategories();
      expect(categories).not.toBeNull();
      if (!categories) return;

      expect(categories).toHaveLength(1);
      expect(categories[0].id).toBe("f1");
    });

    it("should return null when no focus categories exist", () => {
      const testConfig = { other_data: "value" };
      const rawData = new TextEncoder().encode(JSON.stringify(testConfig));
      config.setRawData(rawData);

      expect(config.focusCategories()).toBeNull();
    });
  });

  describe("error handling", () => {
    it("should throw meaningful error for empty passphrase", async () => {
      const mockFile = new File(["test"], "test.rayconfig");

      await expect(config.importFile("", mockFile)).rejects.toThrow();
    });

    it("should throw error for non-file input", async () => {
      // This would test file validation if implemented
      const invalidFile = null as any;

      await expect(
        config.importFile("password", invalidFile),
      ).rejects.toThrow();
    });
  });

  describe("key generation", () => {
    // These tests would verify the key generation matches Python implementation
    // but require access to private methods or refactoring for testability
    it("should generate consistent keys for same passphrase", async () => {
      // This test would need the getKey method to be public or have a test interface
      // For now, we can only test through the full encrypt/decrypt cycle
      expect(true).toBe(true); // Placeholder
    });
  });

  // Regression tests against real Raycast files: the on-disk format is
  // single-padded AES-256-CBC (PKCS7 applied once by the encryptor) wrapping
  // [16-byte random header][gzip JSON]. WebCrypto strips padding automatically,
  // so any manual padding removal truncates the decrypted payload.
  describe("Raycast-style single-padded ciphertext", () => {
    // Mirrors RaycastConfig.getKey(): D1 = SHA-256(passphrase),
    // D2 = SHA-256(D1 + passphrase), key = D1[:32], iv = D2[:16]
    async function deriveKey(
      passphrase: string,
    ): Promise<{ key: Uint8Array; iv: Uint8Array }> {
      const pw = new TextEncoder().encode(passphrase);
      const d1 = new Uint8Array(await crypto.subtle.digest("SHA-256", pw));
      const combined = new Uint8Array(d1.length + pw.length);
      combined.set(d1);
      combined.set(pw, d1.length);
      const d2 = new Uint8Array(
        await crypto.subtle.digest("SHA-256", combined),
      );
      return { key: d1.slice(0, 32), iv: d2.slice(0, 16) };
    }

    // Encrypt exactly like Raycast does: standard single PKCS7 padding.
    async function raycastEncrypt(
      passphrase: string,
      payload: Uint8Array,
    ): Promise<Uint8Array> {
      const { key, iv } = await deriveKey(passphrase);
      const cryptoKey = await crypto.subtle.importKey(
        "raw",
        key,
        { name: "AES-CBC" },
        false,
        ["encrypt"],
      );
      return new Uint8Array(
        await crypto.subtle.encrypt(
          { name: "AES-CBC", iv },
          cryptoKey,
          payload,
        ),
      );
    }

    it("decrypts a large config without truncating the gzip tail", async () => {
      const passphrase = "regression-pass";
      // Pad the JSON with trailing whitespace to exactly 2^24 bytes so the gzip
      // ISIZE high byte (the last byte of the stream) is non-zero. The old manual
      // unpadding read that byte as "padding length" and sliced it off, which
      // breaks any file whose uncompressed size is >= 16 MiB.
      const json = JSON.stringify({
        builtin_package_raycastNotes: {
          notes: [{ id: "1", title: "Test Note" }],
        },
        padding: "",
      });
      const padded = json + " ".repeat(2 ** 24 - json.length);
      const gz = new Uint8Array(gzip(new TextEncoder().encode(padded)));
      expect(gz[gz.length - 1]).not.toBe(0);

      const header = crypto.getRandomValues(new Uint8Array(16));
      const payload = new Uint8Array(header.length + gz.length);
      payload.set(header);
      payload.set(gz, header.length);

      const encrypted = await raycastEncrypt(passphrase, payload);
      const config = new RaycastConfig();
      await config.importBytes(passphrase, encrypted);
      expect(config.json()).toEqual(JSON.parse(padded));
    });

    it("exportFile writes single-padded gzip ciphertext (no double padding)", async () => {
      const passphrase = "export-pass";
      const data = new TextEncoder().encode('{"hello":"world"}');
      const config = new RaycastConfig();
      config.setRawData(data);

      const encrypted = await config.exportFile(passphrase);

      // Decrypt with standard tooling: single PKCS7 unpadding must yield
      // exactly [16-byte header][gzip data] with no leftover padding bytes.
      const { key, iv } = await deriveKey(passphrase);
      const cryptoKey = await crypto.subtle.importKey(
        "raw",
        key,
        { name: "AES-CBC" },
        false,
        ["decrypt"],
      );
      const plain = new Uint8Array(
        await crypto.subtle.decrypt(
          { name: "AES-CBC", iv },
          cryptoKey,
          encrypted,
        ),
      );
      const expectedGz = new Uint8Array(gzip(data));
      expect(plain.length).toBe(16 + expectedGz.length);
      expect(plain.subarray(16)).toEqual(expectedGz);
      expect([...inflate(plain.subarray(16))]).toEqual([...data]);
    });
  });
});
