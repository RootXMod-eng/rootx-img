# RootX Img

**Live:** https://rootx-img.vercel.app

Free image hosting with instant direct links — upload an image, get a permanent CDN-backed URL. No signup required.

Built with Next.js (App Router) and deployed on Vercel. Uploaded images are stored in a private GitHub repository and served through the app's own `/i/<id>.<ext>` route with immutable CDN caching, so links stay clean and fast.

## Features

- Drag & drop, file picker, multi-upload and clipboard paste (`Ctrl + V`)
- Automatic in-browser optimization: images over 3 MB are resized and converted to WebP so they fit the 4 MB upload limit
- Instant direct links with one-click copy, plus HTML / BBCode / Markdown snippets
- Recent uploads history saved locally in the browser (never on the server)
- Server-side magic-byte validation (JPG, PNG, GIF, WebP, AVIF only), per-IP rate limiting and safe serving headers

## How it works

| Route | Purpose |
| --- | --- |
| `/` | Upload page |
| `POST /api/upload` | Validates the image, uploads it to the storage repo, returns the public link |
| `GET /i/<id>.<ext>` | Serves the image from GitHub with `Cache-Control: immutable` (cached at the edge) |

Storage layout inside the storage repository: `i/<first 2 chars>/<10-char id>.<ext>`.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `GITHUB_STORAGE_TOKEN` | Yes | GitHub token with read/write access to the storage repo (falls back to `GITHUB_TOKEN`) |
| `GITHUB_STORAGE_REPO` | Yes | `owner/name` of the storage repository, e.g. `RootXMod-eng/rootx-img-data` |
| `GITHUB_STORAGE_BRANCH` | No | Branch used for storage (default `main`) |
| `NEXT_PUBLIC_BASE_URL` | No | Public origin used in generated links (defaults to the request host) |

## Local development

```bash
npm install
cp .env.example .env.local   # fill in the variables above
npm run setup-storage        # creates the private storage repo + uploads folder
npm run dev
```

## Checks

```bash
npm test
npm run typecheck
npm run build
```

## Deploy

1. Create a Vercel project named `rootx-img`.
2. Set `GITHUB_STORAGE_TOKEN`, `GITHUB_STORAGE_REPO` and `GITHUB_STORAGE_BRANCH` in the project's environment variables.
3. Deploy. Production alias: `https://rootx-img.vercel.app`.
