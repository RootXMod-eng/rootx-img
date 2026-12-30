import { randomBytes } from "node:crypto";
import { ID_LENGTH, type ImageExt } from "./limits";

const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const ID_PATTERN = /^[A-Za-z0-9]{6,32}$/;
const FILE_PATTERN = /^([A-Za-z0-9]{6,32})\.(jpg|png|gif|webp|avif)$/;

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false;
  for (let i = 0; i < signature.length; i += 1) {
    if (bytes[offset + i] !== signature[i]) return false;
  }
  return true;
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  if (bytes.length < start + length) return "";
  let out = "";
  for (let i = 0; i < length; i += 1) out += String.fromCharCode(bytes[start + i]);
  return out;
}

export function detectImageType(bytes: Uint8Array): ImageExt | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (startsWith(bytes, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) || startsWith(bytes, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61])) {
    return "gif";
  }
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return "webp";
  if (ascii(bytes, 4, 4) === "ftyp") {
    const brand = ascii(bytes, 8, 4);
    if (brand === "avif" || brand === "avis") return "avif";
  }
  return null;
}

export function makeImageId(length = ID_LENGTH): string {
  const bytes = randomBytes(length);
  let id = "";
  for (let i = 0; i < length; i += 1) id += ALPHABET[bytes[i] % ALPHABET.length];
  return id;
}

export function isValidId(id: string): boolean {
  return ID_PATTERN.test(id);
}

export function storagePathFor(id: string, ext: ImageExt): string {
  return `i/${id.slice(0, 2)}/${id}.${ext}`;
}

export function parseStoredFile(file: string): { id: string; ext: ImageExt } | null {
  const match = FILE_PATTERN.exec(file);
  if (!match) return null;
  return { id: match[1], ext: match[2] as ImageExt };
}

export function buildPublicUrl(baseUrl: string, id: string, ext: ImageExt): string {
  return `${baseUrl.replace(/\/+$/, "")}/i/${id}.${ext}`;
}

export function sanitizeFileName(name: string | undefined | null): string {
  const cleaned = (name || "image")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[\\/]+/g, "-")
    .trim()
    .slice(0, 120);
  return cleaned || "image";
}
