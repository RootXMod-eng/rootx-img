import { IMAGE_MIME, type ImageExt } from "./limits";
import { storagePathFor } from "./image";

export type StoreConfig = {
  token: string;
  repo: string;
  branch: string;
};

export class StoreError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = "StoreError";
    this.status = status;
  }
}

export function getStoreConfig(): StoreConfig {
  const token = (process.env.GITHUB_STORAGE_TOKEN || process.env.GITHUB_TOKEN || "").trim();
  const repo = (process.env.GITHUB_STORAGE_REPO || "").trim();
  const branch = (process.env.GITHUB_STORAGE_BRANCH || "main").trim();
  if (!token || !repo) {
    throw new StoreError("Image storage is not configured yet.", 503);
  }
  return { token, repo, branch };
}

function githubHeaders(config: StoreConfig, accept = "application/vnd.github+json"): HeadersInit {
  return {
    Authorization: `Bearer ${config.token}`,
    Accept: accept,
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "rootx-img",
  };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function putImage(
  config: StoreConfig,
  id: string,
  ext: ImageExt,
  bytes: Uint8Array,
): Promise<void> {
  const path = storagePathFor(id, ext);
  const body = JSON.stringify({
    message: `upload: ${id}.${ext}`,
    content: Buffer.from(bytes).toString("base64"),
    branch: config.branch,
  });
  const url = `https://api.github.com/repos/${config.repo}/contents/${path}`;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const res = await fetch(url, {
      method: "PUT",
      headers: { ...githubHeaders(config), "Content-Type": "application/json" },
      body,
      cache: "no-store",
    });
    if (res.ok) return;
    if (res.status === 409 && attempt < 2) {
      await sleep(250 * (attempt + 1));
      continue;
    }
    console.error("github_put_failed", res.status, (await res.text()).slice(0, 400));
    if (res.status === 401 || res.status === 403 || res.status === 404) {
      throw new StoreError("Image storage is unavailable right now. Please try again later.", 502);
    }
    if (res.status === 422) {
      throw new StoreError("GitHub rejected this upload.", 502);
    }
    throw new StoreError("Could not save the image. Please try again.", 502);
  }
  throw new StoreError("Could not save the image. Please try again.", 502);
}

export async function getImage(
  config: StoreConfig,
  id: string,
  ext: ImageExt,
): Promise<{ bytes: Uint8Array; contentType: string } | null> {
  const path = storagePathFor(id, ext);
  const url = `https://api.github.com/repos/${config.repo}/contents/${path}?ref=${encodeURIComponent(config.branch)}`;
  const res = await fetch(url, {
    headers: githubHeaders(config, "application/vnd.github.raw+json"),
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    console.error("github_get_failed", res.status, (await res.text()).slice(0, 300));
    throw new StoreError("Image storage is unavailable right now.", 502);
  }
  const bytes = new Uint8Array(await res.arrayBuffer());
  return { bytes, contentType: IMAGE_MIME[ext] };
}
