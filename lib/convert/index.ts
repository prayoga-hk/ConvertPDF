import { docxToPdf, docxToText, odtToPdf, odtToText, textToPdf } from "./document";
import { imageToImage, imagesToPdf } from "./image";
import { pdfToImages, pdfToText } from "./pdf";
import {
  ConversionError,
  type ConvertedFile,
  type OutputFormat,
  type ProgressHandler,
  type SourceKind,
} from "./types";

export async function convertFile(
  file: File,
  kind: SourceKind,
  target: OutputFormat,
  onProgress: ProgressHandler,
): Promise<ConvertedFile[]> {
  if (kind === "image") {
    if (target === "pdf") {
      return imagesToPdf([file], onProgress);
    }
    if (target === "jpg" || target === "png" || target === "webp") {
      return imageToImage(file, target, onProgress);
    }
  }

  if (kind === "pdf") {
    if (target === "jpg" || target === "png") {
      return pdfToImages(file, target, onProgress);
    }
    if (target === "txt") {
      return pdfToText(file, onProgress);
    }
  }

  if (kind === "docx") {
    if (target === "pdf") {
      return docxToPdf(file, onProgress);
    }
    if (target === "txt") {
      return docxToText(file, onProgress);
    }
  }

  if (kind === "odt") {
    if (target === "pdf") {
      return odtToPdf(file, onProgress);
    }
    if (target === "txt") {
      return odtToText(file, onProgress);
    }
  }

  if (kind === "txt" && target === "pdf") {
    return textToPdf(file, onProgress);
  }

  throw new ConversionError("Kombinasi format ini belum didukung.");
}

export async function convertImagesToPdf(
  files: File[],
  onProgress: ProgressHandler,
): Promise<ConvertedFile[]> {
  return imagesToPdf(files, onProgress);
}

export function userMessage(error: unknown): string {
  if (error instanceof ConversionError) {
    return error.message;
  }

  if (error instanceof Error) {
    switch (error.name) {
      case "PasswordException":
        return "PDF ini terkunci dengan kata sandi. Buka kuncinya lalu coba lagi.";
      case "InvalidPDFException":
        return "PDF tidak dapat dibaca. Pastikan file tidak rusak.";
      case "MissingPDFException":
        return "File PDF tidak ditemukan. Coba pilih ulang file.";
      case "AbortException":
        return "Konversi dihentikan sebelum selesai. Coba lagi.";
    }
  }

  return "Konversi gagal karena kesalahan tak terduga. Coba lagi atau gunakan file lain.";
}
