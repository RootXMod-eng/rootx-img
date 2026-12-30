export type ImageExt = "jpg" | "png" | "gif" | "webp" | "avif";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const CLIENT_TARGET_BYTES = 3 * 1024 * 1024;
export const MAX_FILES_PER_BATCH = 10;
export const ACCEPTED_INPUT = "image/jpeg,image/png,image/webp,image/gif,image/avif";
export const ACCEPTED_LABEL = "JPG, PNG, WEBP, GIF, AVIF";
export const ID_LENGTH = 10;

export const IMAGE_MIME: Record<ImageExt, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
};

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
