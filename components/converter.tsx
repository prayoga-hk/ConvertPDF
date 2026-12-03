"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ACCEPT_ATTRIBUTE,
  formatBytes,
  isTargetAllowed,
  SOURCE_LABELS,
  TARGETS,
  defaultTarget,
  validateFile,
} from "@/lib/convert/formats";
import { convertFile, convertImagesToPdf, userMessage } from "@/lib/convert";
import {
  MAX_FILES,
  RESULT_TTL_MS,
  type ConvertedFile,
  type OutputFormat,
  type SourceKind,
} from "@/lib/convert/types";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  Check,
  CheckCircle,
  Download,
  FilePdf,
  FileText,
  ImageIcon,
  Layers,
  Loader,
  Lock,
  Plus,
  Sparkles,
  Trash,
  UploadCloud,
  X,
} from "./icons";

type Status = "ready" | "converting" | "done" | "error";
type OutputState = "ready" | "downloaded" | "expired";

type OutputRecord = {
  id: string;
  name: string;
  size: number;
  mime: string;
  url: string | null;
  blob: Blob | null;
  expiresAt: number;
  state: OutputState;
};

type QueueItem = {
  id: string;
  file: File;
  kind: SourceKind;
  preview: string | null;
  target: OutputFormat;
  status: Status;
  progress: number;
  error: string | null;
  outputs: OutputRecord[];
};

type MergedState = {
  status: "idle" | "converting" | "done" | "error";
  progress: number;
  error: string | null;
  outputs: OutputRecord[];
};

const EMPTY_MERGED: MergedState = {
  status: "idle",
  progress: 0,
  error: null,
  outputs: [],
};

function makeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const KIND_STYLES: Record<SourceKind, string> = {
  image: "bg-blue-50 text-brand",
  pdf: "bg-rose-50 text-rose-600",
  docx: "bg-sky-50 text-sky-700",
  odt: "bg-amber-50 text-amber-700",
  txt: "bg-stone-100 text-stone-600",
};

const OUTPUT_STYLES: Record<string, string> = {
  PDF: "bg-rose-50 text-rose-600",
  JPG: "bg-blue-50 text-brand",
  PNG: "bg-blue-50 text-brand",
  WEBP: "bg-blue-50 text-brand",
  TXT: "bg-stone-100 text-stone-600",
};

function SourceIcon({ kind, className }: { kind: SourceKind; className?: string }) {
  if (kind === "image") {
    return <ImageIcon className={className} />;
  }
  if (kind === "pdf") {
    return <FilePdf className={className} />;
  }
  return <FileText className={className} />;
}

function outputExtension(name: string): string {
  return name.split(".").pop()?.toUpperCase() ?? "FILE";
}

function OutputRow({
  output,
  onDownload,
}: {
  output: OutputRecord;
  onDownload: () => void;
}) {
  const extension = outputExtension(output.name);

  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-line/80 bg-[#faf9f5] p-2.5">
      <span
        className={`grid size-9 shrink-0 place-items-center rounded-lg text-[9px] font-bold tracking-wide ${
          OUTPUT_STYLES[extension] ?? "bg-stone-100 text-stone-600"
        }`}
      >
        {extension}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] font-semibold leading-5 text-ink">
          {output.name}
        </p>
        <p className="text-[10px] leading-4 text-muted">
          {formatBytes(output.size)}
          {output.state === "ready" && " · Tersedia 15 menit"}
          {output.state === "downloaded" && " · Dihapus setelah diunduh"}
          {output.state === "expired" && " · Kedaluwarsa"}
        </p>
      </div>

      {output.state === "ready" ? (
        <button
          type="button"
          onClick={onDownload}
          aria-label={`Unduh ${output.name}`}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-ink px-3 text-[11px] font-semibold text-white transition hover:bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          <Download className="size-3.5" />
          Unduh
        </button>
      ) : output.state === "downloaded" ? (
        <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-emerald-700">
          <CheckCircle className="size-3.5" />
          Terunduh
        </span>
      ) : (
        <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-muted">
          <AlertCircle className="size-3.5" />
          Kedaluwarsa
        </span>
      )}
    </div>
  );
}

function TargetPicker({
  kind,
  value,
  disabled,
  fileName,
  onChange,
}: {
  kind: SourceKind;
  value: OutputFormat;
  disabled: boolean;
  fileName: string;
  onChange: (format: OutputFormat) => void;
}) {
  return (
    <div
      className="mt-3 flex flex-wrap items-center gap-1.5"
      role="group"
      aria-label={`Format tujuan untuk ${fileName}`}
    >
      <span className="mr-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
        Ke
      </span>
      {TARGETS[kind].map((target) => {
        const active = target.value === value;
        return (
          <button
            key={target.value}
            type="button"
            aria-pressed={active}
            title={target.description}
            disabled={disabled}
            onClick={() => onChange(target.value)}
            className={`h-7 rounded-md border px-2.5 text-[10px] font-semibold transition ${
              active
                ? "border-brand bg-brand text-white shadow-sm"
                : "border-line bg-white text-ink/70 hover:border-ink/25 hover:text-ink"
            } disabled:cursor-not-allowed disabled:opacity-60`}
          >
            {target.label}
          </button>
        );
      })}
    </div>
  );
}

function FileCard({
  item,
  index,
  busy,
  mergeActive,
  mergeProgress,
  onRemove,
  onTargetChange,
  onDownload,
  onResetTarget,
}: {
  item: QueueItem;
  index: number;
  busy: boolean;
  mergeActive: boolean;
  mergeProgress: number;
  onRemove: () => void;
  onTargetChange: (format: OutputFormat) => void;
  onDownload: (output: OutputRecord) => void;
  onResetTarget: () => void;
}) {
  const isConverting = item.status === "converting";
  const statusLabel =
    item.status === "ready"
      ? "Siap"
      : item.status === "converting"
        ? "Memproses"
        : item.status === "done"
          ? "Selesai"
          : "Gagal";

  return (
    <li className="rounded-2xl border border-line bg-white p-3">
      <div className="flex items-start gap-3">
        <span
          className={`relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl ${
            KIND_STYLES[item.kind]
          }`}
        >
          {item.preview ? (
            <span
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url("${item.preview}")` }}
              aria-hidden="true"
            />
          ) : (
            <SourceIcon kind={item.kind} className="size-5" />
          )}
          {mergeActive && (
            <span className="absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full border-2 border-white bg-ink text-[8px] font-bold text-white">
              {index + 1}
            </span>
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[12px] font-semibold leading-5 text-ink">
                {item.file.name}
              </p>
              <p className="text-[10px] leading-4 text-muted">
                {formatBytes(item.file.size)} · {SOURCE_LABELS[item.kind]}
                {mergeActive && ` · Halaman ${index + 1}`}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                  item.status === "done"
                    ? "bg-emerald-50 text-emerald-700"
                    : item.status === "error"
                      ? "bg-rose-50 text-rose-600"
                      : item.status === "converting"
                        ? "bg-blue-50 text-brand"
                        : "bg-stone-100 text-stone-500"
                }`}
              >
                <span
                  className={`size-1 rounded-full ${
                    item.status === "done"
                      ? "bg-emerald-500"
                      : item.status === "error"
                        ? "bg-rose-500"
                        : item.status === "converting"
                          ? "animate-pulse bg-brand"
                          : "bg-stone-400"
                  }`}
                />
                {statusLabel}
              </span>
              <button
                type="button"
                onClick={onRemove}
                disabled={busy}
                aria-label={`Hapus ${item.file.name}`}
                className="grid size-7 place-items-center rounded-md text-muted transition hover:bg-stone-100 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>

          {!mergeActive && (
            <TargetPicker
              kind={item.kind}
              value={item.target}
              disabled={busy}
              fileName={item.file.name}
              onChange={onTargetChange}
            />
          )}

          {isConverting && !mergeActive && (
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-[10px] text-muted">
                <span>Mengonversi…</span>
                <span className="font-mono">{item.progress}%</span>
              </div>
              <div
                role="progressbar"
                aria-label={`Progres konversi ${item.file.name}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={item.progress}
                className="h-1.5 overflow-hidden rounded-full bg-stone-100"
              >
                <div
                  className="h-full rounded-full bg-brand transition-[width] duration-300"
                  style={{ width: `${item.progress}%` }}
                />
              </div>
            </div>
          )}

          {mergeActive && isConverting && (
            <p className="mt-2 text-[10px] text-brand">
              Memproses gabungan… {mergeProgress}%
            </p>
          )}

          {item.status === "error" && item.error && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-rose-100 bg-rose-50 px-2.5 py-2 text-[11px] leading-5 text-rose-700"
            >
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
              <span>{item.error}</span>
            </div>
          )}

          {item.outputs.length > 0 && (
            <div className="mt-3 space-y-2">
              {item.outputs.map((output) => (
                <OutputRow
                  key={output.id}
                  output={output}
                  onDownload={() => onDownload(output)}
                />
              ))}
            </div>
          )}

          {item.status === "done" &&
            !mergeActive &&
            item.outputs.every((output) => output.state !== "ready") && (
              <p className="mt-2 text-[10px] text-muted">
                {item.outputs.length === 0
                  ? "Hasil sudah dihapus dari memori."
                  : "Hasil sudah diunduh atau kedaluwarsa."}{" "}
                <button
                  type="button"
                  onClick={onResetTarget}
                  className="font-semibold text-brand underline-offset-2 hover:underline"
                >
                  Konversi ulang
                </button>
              </p>
            )}
        </div>
      </div>
    </li>
  );
}

export function Converter() {
  const inputId = useId();
  const [items, setItems] = useState<QueueItem[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [mergeMode, setMergeMode] = useState(false);
  const [merged, setMerged] = useState<MergedState>(EMPTY_MERGED);
  const [busy, setBusy] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const dragDepth = useRef(0);
  const urls = useRef(new Set<string>());
  const mounted = useRef(true);

  const trackUrl = useCallback((url: string) => {
    urls.current.add(url);
    return url;
  }, []);

  const releaseUrl = useCallback((url: string | null) => {
    if (!url) {
      return;
    }
    URL.revokeObjectURL(url);
    urls.current.delete(url);
  }, []);

  useEffect(() => {
    mounted.current = true;
    const tracked = urls.current;
    return () => {
      mounted.current = false;
      tracked.forEach((url) => URL.revokeObjectURL(url));
      tracked.clear();
    };
  }, []);

  const canMerge = items.length > 1 && items.every((item) => item.kind === "image");
  const mergeActive = mergeMode && canMerge;
  const pendingItems = items.filter(
    (item) => item.status === "ready" || item.status === "error",
  );
  const allDone = items.length > 0 && pendingItems.length === 0 && !busy;

  const overallProgress = useMemo(() => {
    if (mergeActive) {
      return merged.progress;
    }
    if (!items.length) {
      return 0;
    }
    const total = items.reduce(
      (sum, item) => sum + (item.status === "done" ? 100 : item.progress),
      0,
    );
    return Math.round(total / items.length);
  }, [items, mergeActive, merged.progress]);

  const readyOutputCount = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + item.outputs.filter((output) => output.state === "ready").length,
        0,
      ) +
      merged.outputs.filter((output) => output.state === "ready").length,
    [items, merged.outputs],
  );

  const makeOutputs = useCallback(
    (files: ConvertedFile[]): OutputRecord[] =>
      files.map((file) => {
        const url = trackUrl(URL.createObjectURL(file.blob));
        return {
          id: makeId(),
          name: file.name,
          size: file.blob.size,
          mime: file.mime,
          url,
          blob: file.blob,
          expiresAt: Date.now() + RESULT_TTL_MS,
          state: "ready",
        };
      }),
    [trackUrl],
  );

  const resetMerged = useCallback(() => {
    setMerged((previous) => {
      previous.outputs.forEach((output) => releaseUrl(output.url));
      return EMPTY_MERGED;
    });
  }, [releaseUrl]);

  const addFiles = useCallback(
    (fileList: FileList | File[]) => {
      if (busy) {
        return;
      }

      const incoming = Array.from(fileList);
      if (!incoming.length) {
        return;
      }

      const nextErrors: string[] = [];
      const accepted: QueueItem[] = [];
      let count = items.length;

      for (const file of incoming) {
        if (count >= MAX_FILES) {
          nextErrors.push(`Maksimal ${MAX_FILES} file dalam satu proses.`);
          break;
        }

        const validation = validateFile(file);
        if (!validation.ok) {
          nextErrors.push(`${file.name}: ${validation.message}`);
          continue;
        }

        const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
        const preview =
          validation.kind === "image" && !["tif", "tiff"].includes(extension)
            ? trackUrl(URL.createObjectURL(file))
            : null;

        accepted.push({
          id: makeId(),
          file,
          kind: validation.kind,
          preview,
          target: defaultTarget(validation.kind),
          status: "ready",
          progress: 0,
          error: null,
          outputs: [],
        });
        count += 1;
      }

      if (accepted.length) {
        const resultingKinds = [
          ...items.map((item) => item.kind),
          ...accepted.map((item) => item.kind),
        ];
        const stillMergeable =
          resultingKinds.length > 1 &&
          resultingKinds.every((kind) => kind === "image");

        if (mergeMode) {
          items.forEach((item) =>
            item.outputs.forEach((output) => releaseUrl(output.url)),
          );
          resetMerged();
          if (!stillMergeable) {
            setMergeMode(false);
          }
          setItems([
            ...items.map((item) => ({
              ...item,
              status: "ready" as const,
              progress: 0,
              error: null,
              outputs: [],
            })),
            ...accepted,
          ]);
        } else {
          setItems((previous) => [...previous, ...accepted]);
        }

        setAnnouncement(
          `${accepted.length} file ditambahkan. Pilih format tujuan lalu konversi.`,
        );
        setErrors([]);
      }

      if (nextErrors.length) {
        setErrors(nextErrors);
        setAnnouncement("Beberapa file tidak dapat ditambahkan.");
      }
    },
    [busy, items, mergeMode, releaseUrl, resetMerged, trackUrl],
  );

  const resetAll = useCallback(() => {
    items.forEach((item) => {
      releaseUrl(item.preview);
      item.outputs.forEach((output) => releaseUrl(output.url));
    });
    setMerged((previous) => {
      previous.outputs.forEach((output) => releaseUrl(output.url));
      return EMPTY_MERGED;
    });
    setItems([]);
    setErrors([]);
    setMergeMode(false);
    setBusy(false);
    setAnnouncement("Semua file dan hasil konversi dihapus dari memori.");
  }, [items, releaseUrl]);

  const removeItem = useCallback(
    (id: string) => {
      if (busy) {
        return;
      }

      const target = items.find((item) => item.id === id);
      if (!target) {
        return;
      }

      releaseUrl(target.preview);
      target.outputs.forEach((output) => releaseUrl(output.url));

      if (mergeActive) {
        setMerged((previous) => {
          previous.outputs.forEach((output) => releaseUrl(output.url));
          return EMPTY_MERGED;
        });
        const remaining = items.filter((item) => item.id !== id);
        setItems(
          remaining.map((item) => ({
            ...item,
            status: "ready",
            progress: 0,
            error: null,
            outputs: [],
          })),
        );
        if (remaining.length < 2) {
          setMergeMode(false);
        }
      } else {
        setItems((previous) => previous.filter((item) => item.id !== id));
      }

      setAnnouncement(`${target.file.name} dihapus dari daftar.`);
    },
    [busy, items, mergeActive, releaseUrl],
  );

  const changeTarget = useCallback(
    (id: string, format: OutputFormat) => {
      if (busy) {
        return;
      }

      const target = items.find((item) => item.id === id);
      if (!target || !isTargetAllowed(target.kind, format)) {
        return;
      }

      target.outputs.forEach((output) => releaseUrl(output.url));
      setItems((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                target: format,
                status: "ready",
                progress: 0,
                error: null,
                outputs: [],
              }
            : item,
        ),
      );
    },
    [busy, items, releaseUrl],
  );

  const resetItemStatus = useCallback((id: string) => {
    setItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, status: "ready", progress: 0, error: null, outputs: [] }
          : item,
      ),
    );
  }, []);

  const toggleMerge = useCallback(() => {
    if (busy || !canMerge) {
      return;
    }

    const next = !mergeMode;
    resetMerged();

    if (next) {
      setItems((previous) =>
        previous.map((item) => {
          item.outputs.forEach((output) => releaseUrl(output.url));
          return {
            ...item,
            status: "ready" as const,
            progress: 0,
            error: null,
            outputs: [],
          };
        }),
      );
    } else {
      setItems((previous) =>
        previous.map((item) => ({
          ...item,
          status: "ready" as const,
          progress: 0,
          error: null,
          outputs: [],
        })),
      );
    }

    setMergeMode(next);
  }, [busy, canMerge, mergeMode, releaseUrl, resetMerged]);

  const runMerge = useCallback(async () => {
    if (busy || items.length < 2) {
      return;
    }

    setBusy(true);
    setMerged({ status: "converting", progress: 0, error: null, outputs: [] });
    setItems((previous) =>
      previous.map((item) => ({
        ...item,
        status: "converting",
        progress: 0,
        error: null,
        outputs: [],
      })),
    );

    try {
      const outputs = await convertImagesToPdf(
        items.map((item) => item.file),
        (progress) => {
          setMerged((previous) => ({ ...previous, progress }));
        },
      );
      if (!mounted.current) {
        return;
      }
      const records = makeOutputs(outputs);
      setMerged({ status: "done", progress: 100, error: null, outputs: records });
      setItems((previous) =>
        previous.map((item) => ({
          ...item,
          status: "done",
          progress: 100,
          error: null,
        })),
      );
      setAnnouncement(
        `${items.length} gambar berhasil digabung menjadi satu PDF.`,
      );
    } catch (error) {
      const message = userMessage(error);
      setMerged({ status: "error", progress: 0, error: message, outputs: [] });
      setItems((previous) =>
        previous.map((item) => ({
          ...item,
          status: "error",
          progress: 0,
          error: message,
        })),
      );
      setAnnouncement("Gabungan gambar gagal. Silakan coba lagi.");
    } finally {
      setBusy(false);
    }
  }, [busy, items, makeOutputs]);

  const runConversion = useCallback(async () => {
    if (busy) {
      return;
    }

    if (mergeActive) {
      await runMerge();
      return;
    }

    const queue = items.filter(
      (item) => item.status === "ready" || item.status === "error",
    );
    if (!queue.length) {
      return;
    }

    setBusy(true);
    resetMerged();

    for (const item of queue) {
      setItems((previous) =>
        previous.map((current) =>
          current.id === item.id
            ? {
                ...current,
                status: "converting",
                progress: 0,
                error: null,
                outputs: [],
              }
            : current,
        ),
      );

      try {
        const outputs = await convertFile(
          item.file,
          item.kind,
          item.target,
          (progress) => {
            setItems((previous) =>
              previous.map((current) =>
                current.id === item.id ? { ...current, progress } : current,
              ),
            );
          },
        );

        if (!mounted.current) {
          return;
        }

        const records = makeOutputs(outputs);
        setItems((previous) =>
          previous.map((current) =>
            current.id === item.id
              ? {
                  ...current,
                  status: "done",
                  progress: 100,
                  error: null,
                  outputs: records,
                }
              : current,
          ),
        );
      } catch (error) {
        const message = userMessage(error);
        setItems((previous) =>
          previous.map((current) =>
            current.id === item.id
              ? {
                  ...current,
                  status: "error",
                  progress: 0,
                  error: message,
                }
              : current,
          ),
        );
      }
    }

    setBusy(false);
    setAnnouncement("Proses konversi selesai. Periksa hasil dan unduh file.");
  }, [busy, items, makeOutputs, mergeActive, resetMerged, runMerge]);

  const patchItemOutput = useCallback(
    (itemId: string, outputId: string, patch: Partial<OutputRecord>) => {
      setItems((previous) =>
        previous.map((item) =>
          item.id === itemId
            ? {
                ...item,
                outputs: item.outputs.map((output) =>
                  output.id === outputId ? { ...output, ...patch } : output,
                ),
              }
            : item,
        ),
      );
    },
    [],
  );

  const patchMergedOutput = useCallback(
    (outputId: string, patch: Partial<OutputRecord>) => {
      setMerged((previous) => ({
        ...previous,
        outputs: previous.outputs.map((output) =>
          output.id === outputId ? { ...output, ...patch } : output,
        ),
      }));
    },
    [],
  );

  const downloadOutput = useCallback(
    (
      output: OutputRecord,
      context: { kind: "item"; itemId: string } | { kind: "merged" },
    ) => {
      if (output.state !== "ready" || !output.url) {
        return;
      }

      if (Date.now() > output.expiresAt) {
        releaseUrl(output.url);
        const expired = { state: "expired" as const, url: null, blob: null };
        if (context.kind === "item") {
          patchItemOutput(context.itemId, output.id, expired);
        } else {
          patchMergedOutput(output.id, expired);
        }
        setAnnouncement("Hasil konversi sudah kedaluwarsa dan dihapus dari memori.");
        return;
      }

      const link = document.createElement("a");
      link.href = output.url;
      link.download = output.name;
      link.rel = "noopener";
      document.body.appendChild(link);
      link.click();
      link.remove();

      const patch = { state: "downloaded" as const };
      if (context.kind === "item") {
        patchItemOutput(context.itemId, output.id, patch);
      } else {
        patchMergedOutput(output.id, patch);
      }

      setAnnouncement(`${output.name} diunduh dan dihapus dari memori.`);

      const url = output.url;
      window.setTimeout(() => {
        releaseUrl(url);
        const cleared = { url: null, blob: null };
        if (context.kind === "item") {
          patchItemOutput(context.itemId, output.id, cleared);
        } else {
          patchMergedOutput(output.id, cleared);
        }
      }, 1500);
    },
    [patchItemOutput, patchMergedOutput, releaseUrl],
  );

  const sweepExpired = useCallback(() => {
    const now = Date.now();
    const expire = (output: OutputRecord) => {
      if (output.state !== "ready" || output.expiresAt > now) {
        return output;
      }
      releaseUrl(output.url);
      return { ...output, state: "expired" as const, url: null, blob: null };
    };

    setItems((previous) => {
      let changed = false;
      const next = previous.map((item) => {
        if (!item.outputs.length) {
          return item;
        }
        const outputs = item.outputs.map(expire);
        if (outputs.some((output, index) => output !== item.outputs[index])) {
          changed = true;
          return { ...item, outputs };
        }
        return item;
      });
      return changed ? next : previous;
    });

    setMerged((previous) => {
      if (!previous.outputs.length) {
        return previous;
      }
      const outputs = previous.outputs.map(expire);
      if (!outputs.some((output, index) => output !== previous.outputs[index])) {
        return previous;
      }
      return { ...previous, outputs };
    });
  }, [releaseUrl]);

  useEffect(() => {
    const timer = window.setInterval(sweepExpired, 15_000);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        sweepExpired();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [sweepExpired]);

  const handleInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    addFiles(event.target.files ?? []);
    event.target.value = "";
  };

  const handleDragEnter = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepth.current += 1;
    setDragging(true);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = "copy";
    }
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) {
      setDragging(false);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    if (!busy) {
      addFiles(event.dataTransfer.files);
    }
  };

  const convertLabel = mergeActive
    ? `Gabungkan ${items.length} gambar jadi PDF`
    : pendingItems.some((item) => item.status === "error")
      ? "Coba konversi lagi"
      : pendingItems.length === 1
        ? "Konversi file"
        : `Konversi ${pendingItems.length} file`;

  return (
    <div id="konverter" className="relative">
      <div
        aria-hidden="true"
        className="absolute -inset-x-5 -top-5 -bottom-8 rounded-[36px] bg-gradient-to-b from-brand/8 via-transparent to-transparent blur-2xl"
      />
      <div className="relative rounded-[28px] border border-line bg-white p-4 shadow-[0_30px_80px_-42px_rgba(11,16,32,0.45)] sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-brand">
              Konverter
            </p>
            <h2 className="mt-1 text-[19px] font-semibold tracking-[-0.035em] text-ink">
              Ubah file Anda
            </h2>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-[#faf9f5] px-2.5 py-1 text-[9px] font-semibold text-muted">
            <Sparkles className="size-3 text-brand" />
            Gratis
          </span>
        </div>

        <span id={`${inputId}-help`} className="sr-only">
          Pilih hingga 10 file, maksimal 25 MB per file. Format yang didukung:
          JPG, PNG, WebP, GIF, BMP, TIFF, PDF, DOCX, ODT, dan TXT.
        </span>

        {items.length === 0 ? (
          <label
            htmlFor={inputId}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-5 py-9 text-center transition focus-within:ring-2 focus-within:ring-brand focus-within:ring-offset-2 focus-within:ring-offset-paper ${
              dragging
                ? "border-brand bg-brand/[0.06]"
                : "border-line bg-[#fbfaf7] hover:border-brand/50 hover:bg-brand/[0.025]"
            } ${busy ? "pointer-events-none opacity-60" : ""}`}
          >
            <input
              id={inputId}
              type="file"
              accept={ACCEPT_ATTRIBUTE}
              multiple
              disabled={busy}
              onChange={handleInput}
              className="sr-only"
              aria-describedby={`${inputId}-help`}
            />
            <span
              className={`grid size-12 place-items-center rounded-2xl transition ${
                dragging ? "bg-brand text-white" : "bg-white text-brand shadow-sm"
              }`}
            >
              <UploadCloud className="size-6" />
            </span>
            <span className="mt-3.5 text-[13px] font-semibold text-ink">
              {dragging ? "Lepaskan file di sini" : "Tarik & lepas file di sini"}
            </span>
            <span className="mt-1 text-[11px] text-muted">
              atau{" "}
              <span className="font-semibold text-brand underline decoration-brand/30 underline-offset-2">
                pilih dari perangkat
              </span>
            </span>
            <span className="mt-4 max-w-[270px] text-[10px] leading-4 text-muted">
              JPG, PNG, WebP, GIF, BMP, TIFF, PDF, DOCX, ODT, TXT · maks. 25 MB ·
              10 file
            </span>
            <span className="mt-2 inline-flex items-center gap-1 text-[9px] text-muted/70">
              <Camera className="size-3" />
              Di ponsel, pilih dari galeri atau kamera
            </span>
          </label>
        ) : (
          <>
            <div className="mt-4 flex items-center justify-between gap-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                {items.length} file dipilih
              </p>
              <button
                type="button"
                onClick={resetAll}
                disabled={busy}
                className="inline-flex items-center gap-1 text-[10px] font-medium text-muted transition hover:text-rose-600 disabled:opacity-40"
              >
                <Trash className="size-3" />
                Hapus semua
              </button>
            </div>

            <ul className="mt-2.5 max-h-[330px] space-y-2 overflow-y-auto pr-0.5">
              {items.map((item, index) => (
                <FileCard
                  key={item.id}
                  item={item}
                  index={index}
                  busy={busy}
                  mergeActive={mergeActive}
                  mergeProgress={merged.progress}
                  onRemove={() => removeItem(item.id)}
                  onTargetChange={(format) => changeTarget(item.id, format)}
                  onDownload={(output) =>
                    downloadOutput(output, { kind: "item", itemId: item.id })
                  }
                  onResetTarget={() => resetItemStatus(item.id)}
                />
              ))}
            </ul>

            {items.length < MAX_FILES && (
              <label
                htmlFor={inputId}
                onDragEnter={handleDragEnter}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`mt-3 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed px-3 py-2.5 text-[10px] font-medium transition focus-within:ring-2 focus-within:ring-brand focus-within:ring-offset-2 focus-within:ring-offset-paper ${
                  dragging
                    ? "border-brand bg-brand/[0.06] text-brand"
                    : "border-line text-muted hover:border-brand/50 hover:text-brand"
                } ${busy ? "pointer-events-none opacity-50" : ""}`}
              >
                <input
                  id={inputId}
                  type="file"
                  accept={ACCEPT_ATTRIBUTE}
                  multiple
                  disabled={busy}
                  onChange={handleInput}
                  className="sr-only"
                  aria-describedby={`${inputId}-help`}
                />
                <Plus className="size-3.5" />
                Tambah file
                <span className="text-muted/60">
                  ({MAX_FILES - items.length} slot tersisa)
                </span>
              </label>
            )}
          </>
        )}

        {errors.length > 0 && (
          <div
            role="alert"
            className="mt-3 rounded-xl border border-rose-100 bg-rose-50 p-3"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-rose-500" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold text-rose-700">
                  File tidak dapat ditambahkan
                </p>
                <ul className="mt-1 space-y-0.5 text-[10px] leading-4 text-rose-600">
                  {errors.slice(0, 4).map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                  {errors.length > 4 && (
                    <li>+{errors.length - 4} pesan lainnya</li>
                  )}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => setErrors([])}
                aria-label="Tutup pesan kesalahan"
                className="grid size-6 shrink-0 place-items-center rounded-md text-rose-400 hover:bg-rose-100 hover:text-rose-700"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        )}

        {canMerge && (
          <label
            className={`mt-3 flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
              mergeActive
                ? "border-brand/40 bg-brand/[0.04]"
                : "border-line bg-[#fbfaf7] hover:border-ink/20"
            } ${busy ? "cursor-not-allowed opacity-60" : ""}`}
          >
            <input
              type="checkbox"
              checked={mergeMode}
              onChange={toggleMerge}
              disabled={busy}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`relative h-5 w-9 shrink-0 rounded-full transition peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2 ${
                mergeActive ? "bg-brand" : "bg-stone-300"
              }`}
            >
              <span
                className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${
                  mergeActive ? "left-[18px]" : "left-0.5"
                }`}
              />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                <Layers className="size-3.5 text-brand" />
                Gabungkan jadi satu PDF
              </span>
              <span className="mt-0.5 block text-[10px] leading-4 text-muted">
                {items.length} gambar → 1 file PDF, satu halaman per gambar.
              </span>
            </span>
          </label>
        )}

        {mergeActive && merged.status === "error" && merged.error && (
          <div
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-50 p-3 text-[11px] leading-5 text-rose-700"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{merged.error}</span>
          </div>
        )}

        {mergeActive && merged.outputs.length > 0 && (
          <div className="mt-3 rounded-xl border border-line bg-[#fbfaf7] p-3">
            <p className="mb-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted">
              Hasil gabungan
            </p>
            <div className="space-y-2">
              {merged.outputs.map((output) => (
                <OutputRow
                  key={output.id}
                  output={output}
                  onDownload={() =>
                    downloadOutput(output, { kind: "merged" })
                  }
                />
              ))}
            </div>
          </div>
        )}

        {busy ? (
          <div className="mt-4 rounded-2xl bg-ink p-4 text-white">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-[12px] font-semibold">
                <Loader className="size-4 animate-spin text-[#c9f56a]" />
                {mergeActive ? "Menggabungkan gambar…" : "Mengonversi file…"}
              </span>
              <span className="font-mono text-[10px] text-white/70">
                {overallProgress}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Progres konversi keseluruhan"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={overallProgress}
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15"
            >
              <div
                className="h-full rounded-full bg-[#c9f56a] transition-[width] duration-300"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
            <p className="mt-2 text-[9px] text-white/55">
              Tetap di halaman ini. File diproses di perangkat Anda.
            </p>
          </div>
        ) : allDone ? (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-600 text-white">
              <Check className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-emerald-900">
                Konversi selesai
              </p>
              <p className="text-[9px] leading-4 text-emerald-700">
                {readyOutputCount > 0
                  ? "Unduh hasilnya. File dihapus dari memori setelah diunduh atau dalam 15 menit."
                  : "Semua hasil sudah dihapus dari memori. Mulai baru untuk mengonversi lagi."}
              </p>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="shrink-0 rounded-lg border border-emerald-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-emerald-800 transition hover:border-emerald-300"
            >
              Mulai baru
            </button>
          </div>
        ) : (
          pendingItems.length > 0 && (
            <button
              type="button"
              onClick={runConversion}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink text-[13px] font-semibold text-white shadow-[0_12px_24px_-12px_rgba(11,16,32,0.65)] transition hover:bg-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
            >
              <Sparkles className="size-4 text-[#c9f56a]" />
              {convertLabel}
              <ArrowRight className="size-4" />
            </button>
          )
        )}

        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10px] text-muted">
          <Lock className="size-3 text-emerald-600" />
          Tidak ada file yang diunggah. Semua diproses di browser Anda.
        </p>

        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </div>
    </div>
  );
}
