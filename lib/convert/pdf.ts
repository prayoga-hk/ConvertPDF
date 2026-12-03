import { convertedName } from "./formats";
import {
  ConversionError,
  type ConvertedFile,
  type OutputFormat,
  type ProgressHandler,
} from "./types";

type PdfJsModule = typeof import("pdfjs-dist");

let pdfJsPromise: Promise<PdfJsModule> | null = null;

async function loadPdfJs(): Promise<PdfJsModule> {
  if (!pdfJsPromise) {
    pdfJsPromise = import("pdfjs-dist").then((pdfjs) => {
      const origin = typeof window === "undefined" ? "" : window.location.origin;
      pdfjs.GlobalWorkerOptions.workerSrc = `${origin}/pdf.worker.min.mjs`;
      return pdfjs;
    });
  }
  return pdfJsPromise;
}

async function openPdf(file: File) {
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data });

  try {
    const pdfDocument = await loadingTask.promise;
    return { pdfDocument, loadingTask };
  } catch (error) {
    await loadingTask.destroy();
    const name = error instanceof Error ? error.name : "";

    if (name === "PasswordException") {
      throw new ConversionError(
        "PDF ini terkunci dengan kata sandi. Buka kuncinya lalu coba lagi.",
      );
    }

    throw new ConversionError(
      "PDF tidak dapat dibaca. Pastikan file tidak rusak atau terkunci.",
    );
  }
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mime: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new ConversionError("Halaman PDF gagal diubah menjadi gambar."));
        }
      },
      mime,
      quality,
    );
  });
}

export async function pdfToImages(
  file: File,
  format: Extract<OutputFormat, "jpg" | "png">,
  onProgress: ProgressHandler,
): Promise<ConvertedFile[]> {
  const { pdfDocument, loadingTask } = await openPdf(file);
  const outputs: ConvertedFile[] = [];

  try {
    const pageCount = pdfDocument.numPages;
    if (!pageCount) {
      throw new ConversionError("PDF tidak memiliki halaman.");
    }

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const page = await pdfDocument.getPage(pageNumber);
      const baseViewport = page.getViewport({ scale: 1 });
      const largestSide = Math.max(baseViewport.width, baseViewport.height);
      const scale = Math.min(2, 4000 / largestSide);
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const context = canvas.getContext("2d", { alpha: false });

      if (!context) {
        throw new ConversionError("Browser tidak dapat menyiapkan halaman gambar.");
      }

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvas, viewport }).promise;

      const blob = await canvasToBlob(
        canvas,
        format === "jpg" ? "image/jpeg" : "image/png",
        format === "jpg" ? 0.92 : undefined,
      );

      outputs.push({
        name: convertedName(file.name, format, `page-${pageNumber}`),
        blob,
        mime: blob.type,
      });

      page.cleanup();
      canvas.width = 0;
      canvas.height = 0;
      onProgress(Math.round((pageNumber / pageCount) * 100));
    }

    return outputs;
  } finally {
    await loadingTask.destroy();
  }
}

export async function pdfToText(
  file: File,
  onProgress: ProgressHandler,
): Promise<ConvertedFile[]> {
  const { pdfDocument, loadingTask } = await openPdf(file);

  try {
    const pageCount = pdfDocument.numPages;
    if (!pageCount) {
      throw new ConversionError("PDF tidak memiliki halaman.");
    }

    const pages: string[] = [];

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const page = await pdfDocument.getPage(pageNumber);
      const content = await page.getTextContent();
      let text = "";

      for (const item of content.items) {
        if (!("str" in item)) {
          continue;
        }

        text += item.str;
        if (item.hasEOL) {
          text += "\n";
        } else if (item.str && !/\s$/.test(item.str)) {
          text += " ";
        }
      }

      const cleaned = text
        .replace(/[ \t]+\n/g, "\n")
        .replace(/[ \t]{2,}/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      if (cleaned) {
        pages.push(cleaned);
      }

      page.cleanup();
      onProgress(Math.round((pageNumber / pageCount) * 100));
    }

    const fullText = pages.join("\n\n").trim();
    if (!fullText) {
      throw new ConversionError(
        "PDF ini tidak memiliki teks yang bisa diambil. Kemungkinan hasil pindaian.",
      );
    }

    return [
      {
        name: convertedName(file.name, "txt"),
        blob: new Blob([fullText], { type: "text/plain;charset=utf-8" }),
        mime: "text/plain;charset=utf-8",
      },
    ];
  } finally {
    await loadingTask.destroy();
  }
}
