import test from "node:test";
import assert from "node:assert/strict";
import {
  buildPublicUrl,
  detectImageType,
  makeImageId,
  parseStoredFile,
  sanitizeFileName,
  storagePathFor,
} from "../lib/image";
import { checkRateLimit, resetRateLimits } from "../lib/rate";

const bytes = (...values: number[]) => new Uint8Array(values);
const blob = (...parts: Array<string | ArrayLike<number>>) =>
  Uint8Array.from(
    parts.flatMap((part) =>
      typeof part === "string" ? Array.from(part, (c) => c.charCodeAt(0)) : Array.from(part),
    ),
  );

test("detects jpeg, png, gif, webp and avif signatures", () => {
  assert.equal(detectImageType(bytes(0xff, 0xd8, 0xff, 0xe0)), "jpg");
  assert.equal(detectImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00)), "png");
  assert.equal(detectImageType(blob("GIF89a")), "gif");
  assert.equal(detectImageType(blob("GIF87a")), "gif");
  assert.equal(detectImageType(blob("RIFF", [0, 0, 0, 0], "WEBP")), "webp");
  assert.equal(detectImageType(blob([0, 0, 0, 24], "ftyp", "avif")), "avif");
});

test("rejects non-images and spoofed containers", () => {
  assert.equal(detectImageType(blob("<svg xmlns='http://www.w3.org/2000/svg'></svg>")), null);
  assert.equal(detectImageType(blob("<html><script>alert(1)</script></html>")), null);
  assert.equal(detectImageType(blob("hello world")), null);
  assert.equal(detectImageType(new Uint8Array()), null);
  assert.equal(detectImageType(bytes(0x89, 0x50)), null);
  assert.equal(detectImageType(blob([0, 0, 0, 24], "ftyp", "heic")), null);
  assert.equal(detectImageType(blob("RIFF", [0, 0, 0, 0], "AVI ")), null);
});

test("ids are url-safe, correctly sized and unique", () => {
  const ids = new Set<string>();
  for (let i = 0; i < 200; i += 1) {
    const id = makeImageId();
    assert.equal(id.length, 10);
    assert.match(id, /^[A-Za-z0-9]{10}$/);
    ids.add(id);
  }
  assert.equal(ids.size, 200);
  assert.equal(makeImageId(16).length, 16);
});

test("storage paths are sharded and parse back safely", () => {
  const id = "Ab12Cd34Ef";
  assert.equal(storagePathFor(id, "webp"), "i/Ab/Ab12Cd34Ef.webp");
  assert.deepEqual(parseStoredFile("Ab12Cd34Ef.webp"), { id, ext: "webp" });
  assert.equal(parseStoredFile("../secret.png"), null);
  assert.equal(parseStoredFile("abc.png"), null);
  assert.equal(parseStoredFile("Ab12Cd34Ef.svg"), null);
  assert.equal(parseStoredFile("Ab12Cd34Ef.png.exe"), null);
  assert.equal(parseStoredFile("Ab12Cd34Ef.png/.."), null);
  assert.equal(parseStoredFile(""), null);
});

test("public urls are normalized", () => {
  assert.equal(buildPublicUrl("https://rootx-img.vercel.app", "Ab12Cd34Ef", "png"), "https://rootx-img.vercel.app/i/Ab12Cd34Ef.png");
  assert.equal(buildPublicUrl("https://rootx-img.vercel.app///", "Ab12Cd34Ef", "jpg"), "https://rootx-img.vercel.app/i/Ab12Cd34Ef.jpg");
});

test("file names are sanitized for display", () => {
  assert.equal(sanitizeFileName("my photo (1).png"), "my photo (1).png");
  assert.equal(sanitizeFileName("../../etc/passwd"), "..-..-etc-passwd");
  assert.equal(sanitizeFileName("a\u0000b\nc.jpg"), "abc.jpg");
  assert.equal(sanitizeFileName(""), "image");
  assert.equal(sanitizeFileName(undefined), "image");
  assert.equal(sanitizeFileName("x".repeat(300)).length, 120);
});

test("rate limiter blocks after the limit and resets", () => {
  resetRateLimits();
  const start = 1_000_000;
  for (let i = 0; i < 30; i += 1) {
    assert.equal(checkRateLimit("ip-a", start + i).allowed, true);
  }
  const blocked = checkRateLimit("ip-a", start + 50);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);
  assert.equal(checkRateLimit("ip-b", start + 50).allowed, true);
  assert.equal(checkRateLimit("ip-a", start + 10 * 60 * 1000).allowed, true);
});
