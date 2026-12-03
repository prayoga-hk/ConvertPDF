import type { PDFFont, PDFPage } from "pdf-lib";

export type TextBlock =
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; text: string; ordered?: boolean; index?: number }
  | { type: "quote"; text: string }
  | { type: "code"; text: string };

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const MARGIN = 56;
const BOTTOM_MARGIN = 42;
const CONTENT_WIDTH = A4_WIDTH - MARGIN * 2;

function cleanInline(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, " ").trim();
}

function toWinAnsi(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/[\u2018\u2019\u201a\u201b\u2032]/g, "'")
    .replace(/[\u201c\u201d\u201e\u201f\u2033]/g, '"')
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00a0/g, " ")
    .replace(/[^\n\t\x20-\x7e\xa0-\xff]/g, "?");
}

export function blocksFromPlainText(rawText: string): TextBlock[] {
  const normalized = rawText.replace(/\r\n?/g, "\n").trim();
  if (!normalized) {
    return [];
  }

  return normalized
    .split(/\n\s*\n/)
    .map((paragraph) => cleanInline(paragraph))
    .filter(Boolean)
    .map((text) => ({ type: "paragraph", text }));
}

export function blocksFromHtml(html: string): TextBlock[] {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  const blocks: TextBlock[] = [];

  const walk = (parent: Element) => {
    for (const element of Array.from(parent.children)) {
      const tag = element.tagName.toLowerCase();

      if (/^h[1-6]$/.test(tag)) {
        const text = cleanInline(element.textContent);
        if (text) {
          const level = Math.min(3, Math.max(1, Number(tag[1]))) as 1 | 2 | 3;
          blocks.push({ type: "heading", level, text });
        }
        continue;
      }

      if (tag === "p") {
        const text = cleanInline(element.textContent);
        if (text) {
          blocks.push({ type: "paragraph", text });
        }
        continue;
      }

      if (tag === "ul" || tag === "ol") {
        const items = Array.from(element.children).filter(
          (child) => child.tagName.toLowerCase() === "li",
        );
        items.forEach((item, index) => {
          const text = cleanInline(item.textContent);
          if (text) {
            blocks.push({
              type: "list",
              text,
              ordered: tag === "ol",
              index: index + 1,
            });
          }
        });
        continue;
      }

      if (tag === "li") {
        const text = cleanInline(element.textContent);
        if (text) {
          blocks.push({ type: "list", text });
        }
        continue;
      }

      if (tag === "blockquote") {
        const text = cleanInline(element.textContent);
        if (text) {
          blocks.push({ type: "quote", text });
        }
        continue;
      }

      if (tag === "pre") {
        const text = (element.textContent ?? "").replace(/\r\n?/g, "\n").trimEnd();
        if (text) {
          blocks.push({ type: "code", text });
        }
        continue;
      }

      if (tag === "table") {
        const rows = Array.from(element.querySelectorAll("tr"));
        for (const row of rows) {
          const cells = Array.from(row.querySelectorAll("th,td"))
            .map((cell) => cleanInline(cell.textContent))
            .filter(Boolean);
          if (cells.length) {
            blocks.push({ type: "paragraph", text: cells.join("  |  ") });
          }
        }
        continue;
      }

      walk(element);
    }
  };

  walk(parsed.body);
  return blocks;
}

function wrapLine(
  text: string,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string[] {
  const sanitized = toWinAnsi(text).replace(/\t/g, "    ");
  const words = sanitized.split(/\s+/).filter(Boolean);

  if (!words.length) {
    return [""];
  }

  const lines: string[] = [];
  let current = "";

  const pushCharacters = (word: string) => {
    let chunk = "";
    for (const character of word) {
      const next = chunk + character;
      if (font.widthOfTextAtSize(next, size) > maxWidth && chunk) {
        lines.push(chunk);
        chunk = character;
      } else {
        chunk = next;
      }
    }
    return chunk;
  };

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;

    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
      current = "";
    }

    if (font.widthOfTextAtSize(word, size) > maxWidth) {
      const remainder = pushCharacters(word);
      if (remainder) {
        current = remainder;
      }
    } else {
      current = word;
    }
  }

  if (current) {
    lines.push(current);
  }

  return lines.length ? lines : [""];
}

export async function blocksToPdf(blocks: TextBlock[]): Promise<Blob> {
  if (!blocks.length) {
    throw new Error("empty document");
  }

  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const document = await PDFDocument.create();
  document.setProducer("ConvertNow");
  document.setCreator("ConvertNow");

  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const mono = await document.embedFont(StandardFonts.Courier);

  const ink = rgb(0.055, 0.07, 0.12);
  const muted = rgb(0.38, 0.4, 0.46);

  let page: PDFPage = document.addPage([A4_WIDTH, A4_HEIGHT]);
  let cursorY = A4_HEIGHT - MARGIN;

  const newPage = () => {
    page = document.addPage([A4_WIDTH, A4_HEIGHT]);
    cursorY = A4_HEIGHT - MARGIN;
  };

  const ensureSpace = (height: number) => {
    if (cursorY - height < BOTTOM_MARGIN) {
      newPage();
    }
  };

  const addSpace = (height: number) => {
    if (cursorY - height < BOTTOM_MARGIN) {
      newPage();
    } else {
      cursorY -= height;
    }
  };

  const drawLine = (
    text: string,
    font: PDFFont,
    size: number,
    lineHeight: number,
    x: number,
    color = ink,
  ) => {
    ensureSpace(lineHeight);
    cursorY -= lineHeight;
    page.drawText(text, {
      x,
      y: cursorY + (lineHeight - size) * 0.72,
      size,
      font,
      color,
    });
  };

  const drawWrapped = (
    text: string,
    options: {
      font: PDFFont;
      size: number;
      lineHeight: number;
      indent?: number;
      prefix?: string;
      color?: typeof ink;
    },
  ) => {
    const { font, size, lineHeight, indent = 0, prefix, color = ink } = options;
    const prefixWidth = prefix ? 16 : 0;
    const available = CONTENT_WIDTH - indent - prefixWidth;
    const lines = wrapLine(text, font, size, available);

    lines.forEach((line, index) => {
      ensureSpace(lineHeight);
      cursorY -= lineHeight;
      const baseline = cursorY + (lineHeight - size) * 0.72;

      if (prefix && index === 0) {
        page.drawText(prefix, {
          x: MARGIN + indent,
          y: baseline,
          size,
          font,
          color,
        });
      }

      page.drawText(line, {
        x: MARGIN + indent + prefixWidth,
        y: baseline,
        size,
        font,
        color,
      });
    });
  };

  for (const block of blocks) {
    switch (block.type) {
      case "heading": {
        const size = block.level === 1 ? 21 : block.level === 2 ? 16 : 13;
        const lineHeight = size * 1.35;
        addSpace(block.level === 1 ? 18 : 14);
        drawWrapped(block.text, {
          font: bold,
          size,
          lineHeight,
        });
        addSpace(6);
        break;
      }
      case "paragraph": {
        drawWrapped(block.text, {
          font: regular,
          size: 11,
          lineHeight: 16.5,
        });
        addSpace(8);
        break;
      }
      case "list": {
        const prefix = block.ordered ? `${block.index ?? 1}.` : "\u2022";
        drawWrapped(block.text, {
          font: regular,
          size: 11,
          lineHeight: 16.5,
          indent: 4,
          prefix,
        });
        addSpace(4);
        break;
      }
      case "quote": {
        drawWrapped(block.text, {
          font: regular,
          size: 11,
          lineHeight: 16.5,
          indent: 16,
          color: muted,
        });
        addSpace(8);
        break;
      }
      case "code": {
        addSpace(4);
        const lines = toWinAnsi(block.text).split("\n");
        for (const codeLine of lines) {
          const wrapped = wrapLine(codeLine || " ", mono, 8.5, CONTENT_WIDTH - 14);
          for (const line of wrapped) {
            drawLine(line, mono, 8.5, 12, MARGIN + 14, muted);
          }
        }
        addSpace(10);
        break;
      }
    }
  }

  const pages = document.getPages();
  const total = pages.length;
  pages.forEach((currentPage, index) => {
    const label = `${index + 1} / ${total}`;
    const width = regular.widthOfTextAtSize(label, 8.5);
    currentPage.drawText(label, {
      x: (A4_WIDTH - width) / 2,
      y: 26,
      size: 8.5,
      font: regular,
      color: muted,
    });
  });

  const bytes = await document.save();
  return new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
}
