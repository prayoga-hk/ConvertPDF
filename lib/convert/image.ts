import { convertedName, getExtension } from "./formats";
import {
  ConversionError,
  type ConvertedFile,
  type OutputFormat,
  type ProgressHandler,
} from "./types";

const MAX_DIMENSION = 8192;
const PAGE_MARGIN = 28;
const A4: [number, number] = [595.28, 841.89];

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function scaledSize(width: number, height: number): { width: number; height: number } {
  const largest = Math.max(width, height);
  if (largest <= MAX_DIMENSION) {
    return { width, height };
  }

  const ratio = MAX_DIMENSION / largest;
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

function drawToCanvas(
  source: CanvasImageSource,
  width: number,
  height: number,
  background?: string,
): HTMLCanvasElement {
  const size = scaledSize(width, height);
  const canvas = createCanvas(size.width, size.height);
  const context = canvas.getContext("2d");

  if (!context) {
    throw new ConversionError("Browser tidak dapat menyiapkan area gambar.");
  }

  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, size.width, size.height);
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(source, 0, 0, size.width, size.height);
  return canvas;
}

async function loadWithImageElement(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  const image = new Image();

  try {
    image.src = url;
    if (typeof image.decode === "function") {
      await image.decode();
    } else {
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("decode failed"));
      });
    }
    return image;
  } finally {
    // The bitmap stays usable after the URL is revoked in modern browsers.
    URL.revokeObjectURL(url);
  }
}

async function tiffToCanvas(file: File): Promise<HTMLCanvasElement> {
  const loaded = await import("utif");
  const UTIF =
    (loaded as unknown as { default?: typeof loaded }).default ?? loaded;
  const buffer = await file.arrayBuffer();

  let ifds: ReturnType<typeof UTIF.decode>;
  try {
    ifds = UTIF.decode(buffer);
    if (!ifds.length) {
      throw new Error("empty tiff");
    }
    UTIF.decodeImage(buffer, ifds[0]);
  } catch {
    throw new ConversionError("File TIFF tidak dapat dibaca. Coba simpan ulang sebagai JPG.");
  }

  const frame = ifds[0];
  const rgba = UTIF.toRGBA8(frame);
  const canvas = createCanvas(frame.width, frame.height);
  const context = canvas.getContext("2d");

  if (!context) {
    throw new ConversionError("Browser tidak dapat menyiapkan area gambar.");
  }

  const pixels = new Uint8ClampedArray(rgba);
  context.putImageData(new ImageData(pixels, frame.width, frame.height), 0, 0);
  return canvas;
}

async function fileToCanvas(file: File): Promise<HTMLCanvasElement> {
  const extension = getExtension(file.name);

  if (extension === "tif" || extension === "tiff") {
    return tiffToCanvas(file);
  }

  try {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: "from-image",
    });
    const canvas = drawToCanvas(bitmap, bitmap.width, bitmap.height);
    bitmap.close();
    return canvas;
  } catch {
    try {
      const image = await loadWithImageElement(file);
      return drawToCanvas(image, image.naturalWidth, image.naturalHeight);
    } catch {
      throw new ConversionError(
        "File gambar tidak dapat dibaca browser ini. Coba format JPG, PNG, atau WebP.",
      );
    }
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
          reject(new ConversionError("Gambar gagal disimpan. Coba format lain."));
        }
      },
      mime,
      quality,
    );
  });
}

export async function imageToImage(
  file: File,
  format: Extract<OutputFormat, "jpg" | "png" | "webp">,
  onProgress: ProgressHandler,
): Promise<ConvertedFile[]> {
  onProgress(10);
  const canvas = await fileToCanvas(file);
  onProgress(60);

  let output: Blob;
  if (format === "jpg") {
    const whiteCanvas = drawToCanvas(canvas, canvas.width, canvas.height, "#ffffff");
    output = await canvasToBlob(whiteCanvas, "image/jpeg", 0.92);
  } else if (format === "webp") {
    output = await canvasToBlob(canvas, "image/webp", 0.92);
  } else {
    output = await canvasToBlob(canvas, "image/png");
  }

  onProgress(100);
  return [
    {
      name: convertedName(file.name, format),
      blob: output,
      mime: output.type,
    },
  ];
}

export async function imagesToPdf(
  files: File[],
  onProgress: ProgressHandler,
): Promise<ConvertedFile[]> {
  const { PDFDocument } = await import("pdf-lib");
  const document = await PDFDocument.create();
  document.setProducer("ConvertNow");
  document.setCreator("ConvertNow");
  document.setTitle(files.length > 1 ? "Gabungan gambar" : "Gambar");

  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    const canvas = await fileToCanvas(file);
    const isJpeg = getExtension(file.name) === "jpg" || getExtension(file.name) === "jpeg";
    const imageBytes = await canvasToBlob(
      isJpeg ? drawToCanvas(canvas, canvas.width, canvas.height, "#ffffff") : canvas,
      isJpeg ? "image/jpeg" : "image/png",
      isJpeg ? 0.92 : undefined,
    );
    const bytes = new Uint8Array(await imageBytes.arrayBuffer());
    const embedded = isJpeg
      ? await document.embedJpg(bytes)
      : await document.embedPng(bytes);

    const page = document.addPage(A4);
    const availableWidth = A4[0] - PAGE_MARGIN * 2;
    const availableHeight = A4[1] - PAGE_MARGIN * 2;
    const scale = Math.min(
      availableWidth / embedded.width,
      availableHeight / embedded.height,
      1,
    );
    const width = embedded.width * scale;
    const height = embedded.height * scale;

    page.drawImage(embedded, {
      x: (A4[0] - width) / 2,
      y: (A4[1] - height) / 2,
      width,
      height,
    });

    onProgress(Math.round(((index + 1) / files.length) * 92));
  }

  const bytes = await document.save();
  onProgress(100);

  return [
    {
      name:
        files.length > 1
          ? "gambar-gabungan-converted.pdf"
          : convertedName(files[0].name, "pdf"),
      blob: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
      mime: "application/pdf",
    },
  ];
}
