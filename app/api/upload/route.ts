import { NextRequest } from "next/server";
import { detectImageType, makeImageId, buildPublicUrl, sanitizeFileName } from "@/lib/image";
import { getStoreConfig, putImage, StoreError } from "@/lib/github";
import { checkRateLimit } from "@/lib/rate";
import { MAX_UPLOAD_BYTES } from "@/lib/limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function jsonError(message: string, status: number, headers?: HeadersInit): Response {
  return Response.json({ ok: false, error: message }, { status, headers });
}

function clientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

function publicBaseUrl(request: NextRequest): string {
  const configured = (process.env.NEXT_PUBLIC_BASE_URL || "").trim();
  if (configured) return configured.replace(/\/+$/, "");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "localhost:3000";
  const proto = request.headers.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function POST(request: NextRequest) {
  const limit = checkRateLimit(`upload:${clientIp(request)}`);
  if (!limit.allowed) {
    return jsonError("Too many uploads. Please wait a few minutes and try again.", 429, {
      "Retry-After": String(limit.retryAfterSeconds),
    });
  }

  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
    return jsonError("Send the image as multipart/form-data.", 400);
  }

  const declaredLength = Number(request.headers.get("content-length") || "0");
  if (declaredLength > MAX_UPLOAD_BYTES + 512 * 1024) {
    return jsonError("Image is too large. Maximum size is 4 MB.", 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return jsonError("Could not read the upload.", 400);
  }

  const entry = form.get("file");
  if (!entry || typeof entry === "string") {
    return jsonError("No image file was provided.", 400);
  }

  if (entry.size === 0) {
    return jsonError("The file is empty.", 400);
  }
  if (entry.size > MAX_UPLOAD_BYTES) {
    return jsonError("Image is too large. Maximum size is 4 MB.", 413);
  }

  const bytes = new Uint8Array(await entry.arrayBuffer());
  const ext = detectImageType(bytes);
  if (!ext) {
    return jsonError("Unsupported file. Upload a JPG, PNG, WEBP, GIF or AVIF image.", 415);
  }

  const id = makeImageId();
  try {
    const config = getStoreConfig();
    await putImage(config, id, ext, bytes);
    const url = buildPublicUrl(publicBaseUrl(request), id, ext);
    return Response.json(
      {
        ok: true,
        image: {
          id,
          ext,
          size: bytes.length,
          name: sanitizeFileName(entry.name),
          url,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof StoreError) {
      return jsonError(error.message, error.status);
    }
    console.error("upload_failed", error);
    return jsonError("Upload failed. Please try again.", 500);
  }
}
