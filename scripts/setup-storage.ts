import { existsSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

function readTokenFile(): string {
  const fromHome = path.join(os.homedir(), ".config", "rootx-jarvis", "github_token");
  if (existsSync(fromHome)) return readFileSync(fromHome, "utf8").trim();
  return "";
}

const token = (process.env.GITHUB_STORAGE_TOKEN || process.env.GITHUB_TOKEN || readTokenFile()).trim();
const repo = (process.env.GITHUB_STORAGE_REPO || "RootXMod-eng/rootx-img-data").trim();

if (!token) {
  console.error("Missing GitHub token. Set GITHUB_STORAGE_TOKEN in the environment.");
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "rootx-img-setup",
};

async function main() {
  const existing = await fetch(`https://api.github.com/repos/${repo}`, { headers });
  if (existing.status === 404) {
    const [owner, name] = repo.split("/");
    const createUrl =
      owner.toLowerCase() === (await currentLogin()).toLowerCase()
        ? "https://api.github.com/user/repos"
        : `https://api.github.com/orgs/${owner}/repos`;
    const created = await fetch(createUrl, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        private: true,
        auto_init: true,
        description: "Private image storage for RootX Img",
      }),
    });
    if (!created.ok) {
      console.error("Could not create storage repo:", created.status, await created.text());
      process.exit(1);
    }
    console.log(`created private repo ${repo}`);
  } else if (existing.ok) {
    console.log(`storage repo exists: ${repo}`);
  } else {
    console.error("Storage repo check failed:", existing.status, await existing.text());
    process.exit(1);
  }

  const marker = "i/.keep";
  const check = await fetch(`https://api.github.com/repos/${repo}/contents/${marker}`, { headers });
  if (check.status === 404) {
    const put = await fetch(`https://api.github.com/repos/${repo}/contents/${marker}`, {
      method: "PUT",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "init: uploads directory",
        content: Buffer.from("rootx-img uploads\n").toString("base64"),
      }),
    });
    if (!put.ok) {
      console.error("Could not initialize uploads directory:", put.status, await put.text());
      process.exit(1);
    }
    console.log("initialized uploads directory");
  }
  console.log(`storage ready: ${repo}`);
}

async function currentLogin(): Promise<string> {
  const res = await fetch("https://api.github.com/user", { headers });
  if (!res.ok) return "";
  const data = (await res.json()) as { login?: string };
  return data.login || "";
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
