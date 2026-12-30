import { parseStoredFile } from "@/lib/image";
import { getImage, getStoreConfig, StoreError } from "@/lib/github";
import { IMAGE_MIME } from "@/lib/limits";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NOT_FOUND_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Image not found — RootX Img</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #07080d; color: #f4f5fb; font-family: ui-sans-serif, system-ui, sans-serif; }
  main { text-align: center; padding: 32px; }
  h1 { font-size: 28px; margin: 0 0 8px; }
  p { color: #9aa0b5; margin: 0 0 24px; }
  a { color: #0b0c11; background: linear-gradient(135deg, #7c5cff, #22d3ee); padding: 12px 22px; border-radius: 12px; text-decoration: none; font-weight: 600; }
</style>
</head>
<body>
<main>
  <h1>Image not found</h1>
  <p>This link is broken or the image does not exist.</p>
  <a href="/">Upload an image</a>
</main>
</body>
</html>`;

function errorResponse(status: number, message: string): Response {
  const headers: Record<string, string> = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (status === 503) {
    const body = NOT_FOUND_HTML.replace("Image not found", "Image unavailable").replace(
      "This link is broken or the image does not exist.",
      message,
    );
    return new Response(body, { status, headers });
  }
  return new Response(NOT_FOUND_HTML, { status, headers });
}

async function handle(file: string): Promise<Response> {
  let decoded: string;
  try {
    decoded = decodeURIComponent(file);
  } catch {
    return errorResponse(404, "");
  }
  const parsed = parseStoredFile(decoded);
  if (!parsed) return errorResponse(404, "");

  try {
    const config = getStoreConfig();
    const image = await getImage(config, parsed.id, parsed.ext);
    if (!image) return errorResponse(404, "");
    return new Response(image.bytes as unknown as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": IMAGE_MIME[parsed.ext] || image.contentType,
        "Content-Length": String(image.bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Cross-Origin-Resource-Policy": "cross-origin",
        "Access-Control-Allow-Origin": "*",
        "Content-Disposition": `inline; filename="${parsed.id}.${parsed.ext}"`,
      },
    });
  } catch (error) {
    if (error instanceof StoreError) {
      console.error("serve_failed", error.message, error.status);
      return errorResponse(503, "Image storage is temporarily unavailable.");
    }
    console.error("serve_failed", error);
    return errorResponse(503, "Image storage is temporarily unavailable.");
  }
}

export async function GET(_request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  return handle(file);
}

export async function HEAD(_request: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  const response = await handle(file);
  return new Response(null, { status: response.status, headers: response.headers });
}
