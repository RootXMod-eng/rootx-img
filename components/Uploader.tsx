"use client";

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  ACCEPTED_INPUT,
  ACCEPTED_LABEL,
  CLIENT_TARGET_BYTES,
  MAX_FILES_PER_BATCH,
  MAX_UPLOAD_BYTES,
  formatBytes,
  type ImageExt,
} from "@/lib/limits";

type HistoryItem = {
  id: string;
  url: string;
  name: string;
  size: number;
  ext: ImageExt;
  at: number;
};

type UploadItem = {
  key: string;
  name: string;
  size: number;
  preview: string;
  status: "queued" | "working" | "done" | "error";
  progress: number;
  stage: string;
  error?: string;
  result?: HistoryItem;
  optimized?: boolean;
};

type UploadApiResponse =
  | { ok: true; image: { id: string; ext: ImageExt; size: number; name: string; url: string } }
  | { ok: false; error: string };

type Toast = { message: string; tone: "success" | "warn" };

const HISTORY_KEY = "rootx_img_history_v1";
const HISTORY_LIMIT = 24;
const MAX_CONCURRENT = 2;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif", "image/avif"]);
const ALLOWED_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;

function isSupportedImage(file: File): boolean {
  if (ALLOWED_TYPES.has(file.type.toLowerCase())) return true;
  return !file.type && ALLOWED_EXT.test(file.name);
}

function isHistoryItem(value: unknown): value is HistoryItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.url === "string" &&
    item.url.startsWith("http") &&
    typeof item.name === "string" &&
    typeof item.size === "number" &&
    typeof item.ext === "string" &&
    typeof item.at === "number"
  );
}

function timeAgo(timestamp: number): string {
  const seconds = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}

async function decodeImage(file: Blob): Promise<{
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
    } catch {
      // fall through to <img> based decoding
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const element = await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Could not read this image."));
      img.src = url;
    });
    return {
      source: element,
      width: element.naturalWidth,
      height: element.naturalHeight,
      close: () => URL.revokeObjectURL(url),
    };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

function encodeCanvas(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), type, quality));
}

async function compressImage(file: File, targetBytes: number): Promise<Blob> {
  if (file.type === "image/gif") {
    throw new Error("GIFs over 3 MB can't be optimized. Please use a smaller GIF.");
  }
  const decoded = await decodeImage(file);
  try {
    let smallest: Blob | null = null;
    for (const maxDimension of [2560, 2048, 1600, 1280, 1024]) {
      const scale = Math.min(1, maxDimension / Math.max(decoded.width, decoded.height));
      const width = Math.max(1, Math.round(decoded.width * scale));
      const height = Math.max(1, Math.round(decoded.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Image optimization is not supported in this browser.");
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";
      context.drawImage(decoded.source, 0, 0, width, height);
      for (const quality of [0.9, 0.8, 0.68, 0.56]) {
        let blob = await encodeCanvas(canvas, "image/webp", quality);
        if (!blob) blob = await encodeCanvas(canvas, "image/jpeg", quality);
        if (!blob) break;
        if (!smallest || blob.size < smallest.size) smallest = blob;
        if (blob.size <= targetBytes) return blob;
      }
    }
    if (smallest && smallest.size <= MAX_UPLOAD_BYTES) return smallest;
    throw new Error("Could not shrink this image below 4 MB. Try a smaller image.");
  } finally {
    decoded.close();
  }
}

function uploadWithProgress(
  blob: Blob,
  fileName: string,
  onProgress: (percent: number) => void,
): Promise<Extract<UploadApiResponse, { ok: true }>> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.responseType = "json";
    xhr.timeout = 90000;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      const data = xhr.response as UploadApiResponse | null;
      if (xhr.status >= 200 && xhr.status < 300 && data && data.ok) {
        resolve(data);
        return;
      }
      const message = data && !data.ok && data.error ? data.error : `Upload failed (${xhr.status || "network"}).`;
      reject(new Error(message));
    };
    xhr.onerror = () => reject(new Error("Network error — check your connection and try again."));
    xhr.ontimeout = () => reject(new Error("Upload timed out. Please try again."));
    const form = new FormData();
    form.append("file", blob, fileName);
    xhr.send(form);
  });
}

function fallbackCopy(text: string) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(textarea);
  if (!ok) throw new Error("copy failed");
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function UploadCloudIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 18a4.5 4.5 0 0 1-.8-8.93A6 6 0 0 1 17.8 9.6 4.2 4.2 0 0 1 17 18" />
      <path d="M12 12v8M9 15l3-3 3 3" />
    </svg>
  );
}

export default function Uploader() {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const pendingRef = useRef<Array<{ key: string; file: File }>>([]);
  const activeRef = useRef(0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previewUrls = useRef(new Set<string>());

  const showToast = useCallback((message: string, tone: Toast["tone"] = "success") => {
    setToast({ message, tone });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const copyText = useCallback(
    async (text: string, label: string) => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
        else fallbackCopy(text);
        showToast(label);
      } catch {
        try {
          fallbackCopy(text);
          showToast(label);
        } catch {
          showToast("Couldn't copy — select the link and copy it manually.", "warn");
        }
      }
    },
    [showToast],
  );

  const updateItem = useCallback((key: string, patch: Partial<UploadItem>) => {
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, ...patch } : item)));
  }, []);

  const processJob = useCallback(
    async (key: string, file: File) => {
      updateItem(key, { status: "working", stage: "Preparing", progress: 0 });
      try {
        let payload: Blob = file;
        let fileName = file.name;
        let optimized = false;
        if (file.size > CLIENT_TARGET_BYTES) {
          updateItem(key, { stage: "Optimizing", progress: 2 });
          payload = await compressImage(file, CLIENT_TARGET_BYTES);
          const base = fileName.replace(/\.[^.]+$/, "") || "image";
          fileName = `${base}.webp`;
          optimized = true;
        }
        const response = await uploadWithProgress(payload, fileName, (percent) => {
          updateItem(key, { progress: Math.min(99, Math.max(4, percent)), stage: "Uploading" });
        });
        const entry: HistoryItem = {
          id: response.image.id,
          url: response.image.url,
          name: file.name || response.image.name,
          size: response.image.size,
          ext: response.image.ext,
          at: Date.now(),
        };
        updateItem(key, { status: "done", progress: 100, stage: "Done", result: entry, optimized });
        setHistory((prev) => [entry, ...prev.filter((item) => item.id !== entry.id)].slice(0, HISTORY_LIMIT));
      } catch (error) {
        updateItem(key, {
          status: "error",
          stage: "Failed",
          error: error instanceof Error ? error.message : "Upload failed. Please try again.",
        });
      }
    },
    [updateItem],
  );

  const pump = useCallback(() => {
    while (activeRef.current < MAX_CONCURRENT && pendingRef.current.length > 0) {
      const job = pendingRef.current.shift();
      if (!job) break;
      activeRef.current += 1;
      void processJob(job.key, job.file).finally(() => {
        activeRef.current -= 1;
        pump();
      });
    }
  }, [processJob]);

  const addFiles = useCallback(
    (incoming: File[]) => {
      if (incoming.length === 0) return;
      const images = incoming.filter(isSupportedImage);
      const skipped = incoming.length - images.length;
      if (skipped > 0) {
        showToast(`${skipped} file${skipped > 1 ? "s" : ""} skipped — only ${ACCEPTED_LABEL} images are supported.`, "warn");
      }
      if (images.length === 0) return;
      const batch = images.slice(0, MAX_FILES_PER_BATCH);
      if (images.length > MAX_FILES_PER_BATCH) {
        showToast(`Added the first ${MAX_FILES_PER_BATCH} images. Upload more in another batch.`, "warn");
      }
      const newItems: UploadItem[] = [];
      const jobs: Array<{ key: string; file: File }> = [];
      for (const file of batch) {
        const key = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
        const preview = URL.createObjectURL(file);
        previewUrls.current.add(preview);
        newItems.push({
          key,
          name: file.name || "Pasted image",
          size: file.size,
          preview,
          status: "queued",
          progress: 0,
          stage: "Queued",
        });
        jobs.push({ key, file });
      }
      setItems((prev) => [...newItems, ...prev].slice(0, 80));
      pendingRef.current.push(...jobs);
      pump();
    },
    [pump, showToast],
  );

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setHistory(parsed.filter(isHistoryItem).slice(0, HISTORY_LIMIT));
        }
      }
    } catch {
      // ignore corrupt history
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    } catch {
      // storage may be unavailable
    }
  }, [history, loaded]);

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const files = Array.from(event.clipboardData?.files ?? []);
      if (files.length > 0) {
        event.preventDefault();
        addFiles(files);
      }
    };
    const preventWindowDrop = (event: globalThis.DragEvent) => {
      if (event.dataTransfer?.types?.includes("Files")) event.preventDefault();
    };
    window.addEventListener("paste", onPaste);
    window.addEventListener("dragover", preventWindowDrop);
    window.addEventListener("drop", preventWindowDrop);
    return () => {
      window.removeEventListener("paste", onPaste);
      window.removeEventListener("dragover", preventWindowDrop);
      window.removeEventListener("drop", preventWindowDrop);
    };
  }, [addFiles]);

  useEffect(() => {
    const urls = previewUrls.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    addFiles(files);
  };

  const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepth.current += 1;
    if (event.dataTransfer?.types?.includes("Files")) setDragging(true);
  };

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
  };

  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDragging(false);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepth.current = 0;
    setDragging(false);
    const files = Array.from(event.dataTransfer?.files ?? []);
    addFiles(files);
  };

  const removeItem = (key: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.key === key);
      if (target) {
        URL.revokeObjectURL(target.preview);
        previewUrls.current.delete(target.preview);
      }
      return prev.filter((item) => item.key !== key);
    });
  };

  const removeHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const clearHistory = () => {
    setHistory([]);
    showToast("Recent uploads cleared");
  };

  const activeItems = items.filter((item) => item.status !== "done");
  const doneItems = items.filter((item) => item.status === "done" && item.result);
  const sessionIds = new Set(doneItems.map((item) => item.result!.id));
  const olderHistory = history.filter((entry) => !sessionIds.has(entry.id));
  const doneLinks = doneItems.map((item) => item.result!.url);

  return (
    <div className="uploader">
      <div className="uploader-bar" aria-hidden="true">
        <span className="win-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="win-title">rootx-img · upload</span>
        <span className="win-live">
          <span className="pulse-dot" />
          Secure upload
        </span>
      </div>
      <div
        className={`dropzone${dragging ? " dragging" : ""}`}
        onDragEnter={onDragEnter}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        aria-label="Upload images: click to browse or drop files here"
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_INPUT}
          multiple
          hidden
          onChange={onInputChange}
        />
        <div className="dropzone-icon">
          <UploadCloudIcon />
        </div>
        <p className="dropzone-title">
          {dragging ? "Drop your images here" : "Drag & drop images here"}
        </p>
        <p className="dropzone-or">
          or <span className="dropzone-browse">browse your files</span>
        </p>
        <p className="dropzone-paste">
          <kbd>Ctrl</kbd> + <kbd>V</kbd> to paste a screenshot
        </p>
        <div className="dropzone-chips">
          <span className="chip">{ACCEPTED_LABEL}</span>
          <span className="chip">Up to 4 MB</span>
          <span className="chip">Multi-upload</span>
        </div>
      </div>

      {activeItems.length > 0 && (
        <section className="upload-list" aria-label="Uploads in progress">
          {activeItems.map((item) => (
            <div className={`upload-row${item.status === "error" ? " is-error" : ""}`} key={item.key}>
              <div className="upload-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.preview} alt="" />
              </div>
              <div className="upload-info">
                <div className="upload-meta">
                  <span className="upload-name">{item.name}</span>
                  <span className="upload-size">{formatBytes(item.size)}</span>
                </div>
                {item.status === "error" ? (
                  <p className="upload-error">{item.error}</p>
                ) : (
                  <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={item.progress}>
                    <div className="progress-fill" style={{ width: `${Math.max(6, item.progress)}%` }} />
                  </div>
                )}
              </div>
              <div className="upload-side">
                {item.status === "error" ? (
                  <span className="upload-state error">Failed</span>
                ) : (
                  <span className="upload-state">{item.stage} {item.progress > 0 ? `${item.progress}%` : ""}</span>
                )}
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => removeItem(item.key)}
                  aria-label={`Remove ${item.name}`}
                >
                  <XIcon />
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {doneItems.length > 0 && (
        <section className="results" aria-label="Uploaded images">
          <div className="section-head results-head">
            <div>
              <h2>Your links are ready</h2>
              <p>{doneItems.length} image{doneItems.length > 1 ? "s" : ""} uploaded successfully.</p>
            </div>
            {doneItems.length > 1 && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => copyText(doneLinks.join("\n"), `Copied all ${doneItems.length} links`)}
              >
                <CopyIcon />
                Copy all links
              </button>
            )}
          </div>
          <div className="results-grid">
            {doneItems.map((item) => {
              const result = item.result!;
              return (
                <article className="result-card" key={item.key}>
                  <div className="result-top">
                    <div className="result-thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={result.url} alt={result.name} loading="lazy" />
                    </div>
                    <div className="result-meta">
                      <p className="result-name" title={result.name}>{result.name}</p>
                      <p className="result-sub">
                        {result.ext.toUpperCase()} · {formatBytes(result.size)}
                        {item.optimized && <span className="opt-badge">optimized</span>}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => removeItem(item.key)}
                      aria-label="Remove from results"
                    >
                      <XIcon />
                    </button>
                  </div>
                  <div className="link-box">
                    <input
                      readOnly
                      value={result.url}
                      onFocus={(event) => event.currentTarget.select()}
                      aria-label="Direct image link"
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-copy"
                      onClick={() => copyText(result.url, "Direct link copied")}
                    >
                      <CopyIcon />
                      Copy
                    </button>
                  </div>
                  <div className="result-actions">
                    <a className="btn btn-ghost btn-xs" href={result.url} target="_blank" rel="noopener noreferrer">
                      Open
                    </a>
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs"
                      onClick={() =>
                        copyText(`<a href="${result.url}" target="_blank" rel="noopener"><img src="${result.url}" alt="${result.name}" /></a>`, "HTML copied")
                      }
                    >
                      HTML
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs"
                      onClick={() => copyText(`[img]${result.url}[/img]`, "BBCode copied")}
                    >
                      BBCode
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs"
                      onClick={() => copyText(`![${result.name}](${result.url})`, "Markdown copied")}
                    >
                      Markdown
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {olderHistory.length > 0 && (
        <section className="history" aria-label="Recent uploads">
          <div className="section-head results-head">
            <div>
              <h2>Recent uploads</h2>
              <p>Saved on this device only — {olderHistory.length} link{olderHistory.length > 1 ? "s" : ""}.</p>
            </div>
            <button type="button" className="btn btn-ghost" onClick={clearHistory}>
              Clear
            </button>
          </div>
          <ul className="history-list">
            {olderHistory.map((entry) => (
              <li className="history-row" key={entry.id}>
                <span className="history-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={entry.url} alt="" loading="lazy" />
                </span>
                <div className="history-meta">
                  <span className="history-name" title={entry.name}>{entry.name}</span>
                  <span className="history-sub">
                    {entry.ext.toUpperCase()} · {formatBytes(entry.size)} · {timeAgo(entry.at)}
                  </span>
                </div>
                <div className="history-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs"
                    onClick={() => copyText(entry.url, "Direct link copied")}
                  >
                    <CopyIcon />
                    Copy
                  </button>
                  <a className="btn btn-ghost btn-xs" href={entry.url} target="_blank" rel="noopener noreferrer">
                    Open
                  </a>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => removeHistory(entry.id)}
                    aria-label={`Remove ${entry.name} from history`}
                  >
                    <XIcon />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="uploader-footnote">
        By uploading you confirm you have the right to share the image. Links are public and unlisted.
      </p>

      {toast && (
        <div className={`toast${toast.tone === "warn" ? " toast-warn" : ""}`} role="status" aria-live="polite">
          {toast.tone === "success" ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12.5l4.2 4.2L19 7" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 8v5M12 16.5v.01" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}
