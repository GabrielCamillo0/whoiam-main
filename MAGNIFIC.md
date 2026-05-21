# Magnific pipeline (hero / OG assets)

## 1. API key

1. Open [Magnific Developers → API key](https://www.magnific.com/developers/dashboard/api-key).
2. Create or copy a valid key.
3. Set it in `~/.cursor/mcp.json` under `mcpServers.magnific.env.MAGNIFIC_API_KEY`.
4. In Cursor: **Settings → MCP → Restart** the `magnific` server.

> MCP uses `mcp-remote@0.1.27` (newer `mcp-remote` can fail on Windows with a missing `default-browser` module).

## 2. MCP workflow (in Cursor)

1. `create_image_mystic` — prompt + `model`, `aspect_ratio`, `resolution`, `engine`
2. `get_mystic_task_status` — poll every 5–10s until `COMPLETED`
3. Download image URL from `generated[]` (or `download_resource_by_id` for stock assets)
4. `npm run optimize:images -- <input.png> <output.webp> [maxWidth]`

## 3. CLI test (no MCP)

```powershell
$env:MAGNIFIC_API_KEY = "your_key_here"
npm run magnific:test
```

Runs create → poll → download → WebP under `public/ai-generated/_magnific-test/` (gitignored).

## 4. Generate hero + OG (batch)

```powershell
$env:MAGNIFIC_API_KEY = "your_key_here"
npm run magnific:generate
```

Writes `hero-cinematic-bg.webp` and `creator-og.webp`; raw PNGs go to `public/ai-generated/_raw/` (gitignored).

## 5. Target assets (this site)

| Output | Folder |
|--------|--------|
| Hero background | `public/ai-generated/hero/hero-cinematic-bg.webp` |
| OG image | `public/ai-generated/og/creator-og.webp` |

Suggested Mystic params: `model: zen` or `flexible`, `engine: magnific_illusio`, `resolution: 2k`, `aspect_ratio: widescreen_16_9`.
