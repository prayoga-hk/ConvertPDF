import {
  MAX_FILE_SIZE,
  type OutputFormat,
  type SourceKind,
} from "./types";

type TargetOption = {
  value: OutputFormat;
  label: string;
  description: string;
};

export const SOURCE_LABELS: Record<SourceKind, string> = {
  image: "Gambar",
  pdf: "Dokumen PDF",
  docx: "Dokumen Word",
  odt: "Dokumen OpenDocument",
  txt: "Teks",
};

export const TARGETS: Record<SourceKind, TargetOption[]> = {
  image: [
    { value: "jpg", label: "JPG", description: "Foto dengan ukuran lebih kecil" },
    { value: "png", label: "PNG", description: "Gambar tanpa kompresi lossy" },
    { value: "webp", label: "WebP", description: "Format modern yang ringan" },
    { value: "pdf", label: "PDF", description: "Satu gambar per halaman" },
  ],
  pdf: [
    { value: "jpg", label: "JPG", description: "Setiap halaman menjadi gambar" },
    { value: "png", label: "PNG", description: "Setiap halaman menjadi gambar" },
    { value: "txt", label: "TXT", description: "Ambil teks dari dokumen" },
  ],
  docx: [
    { value: "pdf", label: "PDF", description: "Dokumen siap dibagikan" },
    { value: "txt", label: "TXT", description: "Teks tanpa pemformatan" },
  ],
  odt: [
    { value: "pdf", label: "PDF", description: "Dokumen siap dibagikan" },
    { value: "txt", label: "TXT", description: "Teks tanpa pemformatan" },
  ],
  txt: [
    { value: "pdf", label: "PDF", description: "Teks dalam halaman A4" },
  ],
};

const EXTENSION_MAP: Record<string, SourceKind> = {
  jpg: "image",
  jpeg: "image",
  jfif: "image",
  png: "image",
  webp: "image",
  gif: "image",
  bmp: "image",
  tif: "image",
  tiff: "image",
  pdf: "pdf",
  docx: "docx",
  odt: "odt",
  txt: "txt",
};

const UNSUPPORTED_EXTENSIONS: Record<string, string> = {
  heic: "HEIC/HEIF belum didukung di browser. Ubah dulu ke JPG atau PNG.",
  heif: "HEIC/HEIF belum didukung di browser. Ubah dulu ke JPG atau PNG.",
  rtf: "RTF belum didukung pada versi ini. Simpan sebagai DOCX atau TXT.",
  doc: "Format DOC lama belum didukung. Simpan ulang sebagai DOCX.",
  svg: "SVG tidak didukung karena alasan keamanan. Gunakan PNG atau JPG.",
  exe: "File executable tidak diizinkan.",
  js: "File script tidak diizinkan.",
  html: "File HTML tidak diizinkan.",
  htm: "File HTML tidak diizinkan.",
};

const DANGEROUS_MIME =
  /(?:x-msdownload|x-executable|x-sh|x-msdos-program|text\/html|application\/javascript)/i;

export const ACCEPT_ATTRIBUTE = [
  ".jpg",
  ".jpeg",
  ".jfif",
  ".png",
  ".webp",
  ".gif",
  ".bmp",
  ".tif",
  ".tiff",
  ".pdf",
  ".docx",
  ".odt",
  ".txt",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/bmp",
  "image/tiff",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.oasis.opendocument.text",
  "text/plain",
].join(",");

export type ValidationResult =
  | { ok: true; kind: SourceKind }
  | { ok: false; message: string };

export function getExtension(fileName: string): string {
  const parts = fileName.toLowerCase().split(".");
  return parts.length > 1 ? parts.pop() ?? "" : "";
}

export function validateFile(file: File): ValidationResult {
  const extension = getExtension(file.name);

  if (!extension) {
    return { ok: false, message: "File tidak memiliki ekstensi yang dikenali." };
  }

  if (UNSUPPORTED_EXTENSIONS[extension]) {
    return { ok: false, message: UNSUPPORTED_EXTENSIONS[extension] };
  }

  if (DANGEROUS_MIME.test(file.type)) {
    return { ok: false, message: "Jenis file ini tidak diizinkan." };
  }

  const kind = EXTENSION_MAP[extension];
  if (!kind) {
    return {
      ok: false,
      message: "Format file tidak didukung. Gunakan gambar, PDF, DOCX, ODT, atau TXT.",
    };
  }

  if (file.size === 0) {
    return { ok: false, message: "File kosong dan tidak dapat dikonversi." };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      ok: false,
      message: `Ukuran file melebihi batas 25 MB (${formatBytes(file.size)}).`,
    };
  }

  return { ok: true, kind };
}

export function defaultTarget(kind: SourceKind): OutputFormat {
  switch (kind) {
    case "image":
      return "jpg";
    case "pdf":
      return "jpg";
    default:
      return "pdf";
  }
}

export function isTargetAllowed(kind: SourceKind, target: OutputFormat): boolean {
  return TARGETS[kind].some((option) => option.value === target);
}

export function outputLabel(format: OutputFormat): string {
  return format.toUpperCase();
}

export function outputMime(format: OutputFormat): string {
  switch (format) {
    case "jpg":
      return "image/jpeg";
    case "png":
      return "image/png";
    case "webp":
      return "image/webp";
    case "pdf":
      return "application/pdf";
    case "txt":
      return "text/plain;charset=utf-8";
  }
}

export function baseName(fileName: string): string {
  const withoutExtension = fileName.replace(/\.[^./\\]+$/, "");
  const safe = withoutExtension
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, " ")
    .replace(/^\.+/, "")
    .trim()
    .slice(0, 80);

  return safe || "file";
}

export function convertedName(
  fileName: string,
  format: OutputFormat,
  suffix?: string,
): string {
  const suffixPart = suffix ? `-${suffix}` : "";
  return `${baseName(fileName)}-converted${suffixPart}.${format}`;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;

  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }

  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: value >= 10 ? 0 : 1,
  }).format(value);

  return `${formatted} ${units[unit]}`;
}
