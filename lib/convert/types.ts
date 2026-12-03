export type SourceKind = "image" | "pdf" | "docx" | "odt" | "txt";

export type OutputFormat = "jpg" | "png" | "webp" | "pdf" | "txt";

export type ConvertedFile = {
  name: string;
  blob: Blob;
  mime: string;
};

export type ProgressHandler = (percent: number) => void;

export class ConversionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConversionError";
  }
}

export const MAX_FILE_SIZE = 25 * 1024 * 1024;
export const MAX_FILES = 10;
export const RESULT_TTL_MS = 15 * 60 * 1000;
