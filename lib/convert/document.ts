import { convertedName } from "./formats";
import {
  blocksFromHtml,
  blocksFromPlainText,
  blocksToPdf,
  type TextBlock,
} from "./text-pdf";
import {
  ConversionError,
  type ConvertedFile,
  type ProgressHandler,
} from "./types";

const OFFICE_NS = "urn:oasis:names:tc:opendocument:xmlns:office:1.0";
const TEXT_NS = "urn:oasis:names:tc:opendocument:xmlns:text:1.0";

type MammothApi = typeof import("mammoth");

async function loadMammoth(): Promise<MammothApi> {
  const loaded = await import("mammoth");
  return ((loaded as unknown as { default?: MammothApi }).default ??
    loaded) as MammothApi;
}

function textFile(name: string, text: string): ConvertedFile {
  return {
    name,
    blob: new Blob([text], { type: "text/plain;charset=utf-8" }),
    mime: "text/plain;charset=utf-8",
  };
}

export async function docxToText(
  file: File,
  onProgress: ProgressHandler,
): Promise<ConvertedFile[]> {
  onProgress(15);
  const mammoth = await loadMammoth();
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  onProgress(85);

  const text = result.value.replace(/\r\n?/g, "\n").trim();
  if (!text) {
    throw new ConversionError("Dokumen Word tidak berisi teks yang bisa diambil.");
  }

  onProgress(100);
  return [textFile(convertedName(file.name, "txt"), text)];
}

export async function docxToPdf(
  file: File,
  onProgress: ProgressHandler,
): Promise<ConvertedFile[]> {
  onProgress(10);
  const mammoth = await loadMammoth();
  const arrayBuffer = await file.arrayBuffer();

  let html: string;
  try {
    const result = await mammoth.convertToHtml({ arrayBuffer });
    html = result.value;
  } catch {
    throw new ConversionError(
      "Dokumen Word tidak dapat dibaca. Simpan ulang dengan format DOCX lalu coba lagi.",
    );
  }

  onProgress(45);
  const blocks = blocksFromHtml(html);
  if (!blocks.length) {
    throw new ConversionError(
      "Dokumen Word tidak berisi teks. Untuk dokumen berisi gambar saja, ubah ke PDF terlebih dahulu.",
    );
  }

  onProgress(70);
  const blob = await blocksToPdf(blocks);
  onProgress(100);

  return [
    {
      name: convertedName(file.name, "pdf"),
      blob,
      mime: "application/pdf",
    },
  ];
}

function odtNodeText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.nodeValue ?? "";
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return "";
  }

  const element = node as Element;
  switch (element.localName) {
    case "s": {
      const count = Number(element.getAttributeNS(TEXT_NS, "c") ?? "1");
      return " ".repeat(Number.isFinite(count) && count > 0 ? count : 1);
    }
    case "tab":
      return "\t";
    case "line-break":
      return "\n";
    case "bookmark":
      return "";
    default:
      return Array.from(element.childNodes).map(odtNodeText).join("");
  }
}

function normalizeOdtText(value: string): string {
  return value
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function readOdtBlocks(file: File): Promise<TextBlock[]> {
  const { unzipSync, strFromU8 } = await import("fflate");
  const arrayBuffer = await file.arrayBuffer();

  let content: Uint8Array | undefined;
  try {
    const archive = unzipSync(new Uint8Array(arrayBuffer));
    content = archive["content.xml"];
  } catch {
    throw new ConversionError("File ODT tidak dapat dibuka. Pastikan file tidak rusak.");
  }

  if (!content) {
    throw new ConversionError("File ODT tidak memiliki isi dokumen yang dikenali.");
  }

  const parsed = new DOMParser().parseFromString(strFromU8(content), "application/xml");
  if (parsed.querySelector("parsererror")) {
    throw new ConversionError("Isi dokumen ODT tidak dapat dibaca.");
  }

  const body =
    parsed.getElementsByTagNameNS(OFFICE_NS, "text")[0] ?? parsed.documentElement;
  const blocks: TextBlock[] = [];

  const walk = (parent: Element) => {
    for (const element of Array.from(parent.children)) {
      if (element.localName === "p" || element.localName === "h") {
        const text = normalizeOdtText(odtNodeText(element));
        if (!text) {
          continue;
        }

        let inList = false;
        let ancestor: Element | null = element.parentElement;
        while (ancestor) {
          if (ancestor.localName === "list-item") {
            inList = true;
            break;
          }
          ancestor = ancestor.parentElement;
        }

        if (element.localName === "h") {
          const outline = Number(
            element.getAttributeNS(TEXT_NS, "outline-level") ?? "1",
          );
          blocks.push({
            type: "heading",
            level: Math.min(3, Math.max(1, outline || 1)) as 1 | 2 | 3,
            text,
          });
        } else if (inList) {
          blocks.push({ type: "list", text });
        } else {
          blocks.push({ type: "paragraph", text });
        }
        continue;
      }

      if (element.localName === "list-item") {
        walk(element);
        continue;
      }

      walk(element);
    }
  };

  walk(body);
  return blocks;
}

export async function odtToText(
  file: File,
  onProgress: ProgressHandler,
): Promise<ConvertedFile[]> {
  onProgress(20);
  const blocks = await readOdtBlocks(file);
  if (!blocks.length) {
    throw new ConversionError("Dokumen ODT tidak berisi teks yang bisa diambil.");
  }

  const text = blocks
    .map((block) => (block.type === "list" ? `- ${block.text}` : block.text))
    .join("\n\n");
  onProgress(100);

  return [textFile(convertedName(file.name, "txt"), text)];
}

export async function odtToPdf(
  file: File,
  onProgress: ProgressHandler,
): Promise<ConvertedFile[]> {
  onProgress(20);
  const blocks = await readOdtBlocks(file);
  if (!blocks.length) {
    throw new ConversionError("Dokumen ODT tidak berisi teks.");
  }

  onProgress(60);
  const blob = await blocksToPdf(blocks);
  onProgress(100);

  return [
    {
      name: convertedName(file.name, "pdf"),
      blob,
      mime: "application/pdf",
    },
  ];
}

export async function textToPdf(
  file: File,
  onProgress: ProgressHandler,
): Promise<ConvertedFile[]> {
  onProgress(15);
  const rawText = (await file.text()).replace(/^\uFEFF/, "");
  const blocks = blocksFromPlainText(rawText);

  if (!blocks.length) {
    throw new ConversionError("File teks kosong dan tidak dapat dikonversi.");
  }

  onProgress(50);
  const blob = await blocksToPdf(blocks);
  onProgress(100);

  return [
    {
      name: convertedName(file.name, "pdf"),
      blob,
      mime: "application/pdf",
    },
  ];
}
