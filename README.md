# AI Video Factory

Pure-code vertical video generator (`1080×1920`, `30fps`) — **topic bolo, MP4 banke ready**.  
Zero external stock-video/image APIs: visuals are built in **React + Remotion + SVG + Three.js**, voiceover via **Edge-TTS**, SFX & ambient pad generated in pure Node.js, lip-sync loudness via **FFmpeg**, and final loudness normalized to `-16 LUFS`.

## What's Included
- **`src/`** — Ready-to-render Remotion starter (`index.ts`, `Root.tsx`, `MainVideo.tsx`, `video-config.json`, `captions.json`, `rms.json`)
- **`tools/gen-sfx.mjs`** — Zero-dependency procedural SFX & ambient pad generator (`tick`, `pop`, `stamp`, `printer`, `whoosh`, `pad`)
- **`tools/vtt_to_json.py`** — Converts `edge-tts` WebVTT subtitles → `src/captions.json`
- **`tools/make_rms.py`** — Extracts 30fps normalized voice loudness → `src/rms.json` (stdlib + FFmpeg, no numpy needed)
- **`.agents/skills/viral-video-studio/SKILL.md`** — 8-format pure-code director skill for autonomous AI agents
- **`.github/workflows/generate.yml`** — Cloud GitHub Actions pipeline (fixed Telegram URL, PEP 668 `edge-tts`, Remotion browser, Noto Devanagari fonts, safe prompt passing, `ffprobe` verification)

## Setup (GitHub Actions — Cloud)
Add these repository secrets under **Settings → Secrets and variables → Actions**:
- `GEMINI_API_KEY` *(required)*
- `TELEGRAM_BOT_TOKEN` *(optional — auto-send MP4 to Telegram)*
- `TELEGRAM_CHAT_ID` *(optional — auto-send MP4 to Telegram)*

Then go to **Actions → Cloud 2D & 3D AI Video Factory → Run workflow**, enter your prompt, and download `out/final.mp4` from the Artifacts (or Telegram).

## Local Usage
```bash
npm install
npx remotion browser ensure
npm run sfx
npm run typecheck
npm run studio   # Preview in browser
npm run render && npm run normalize
```
