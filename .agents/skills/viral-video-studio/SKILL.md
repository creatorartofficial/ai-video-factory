---
name: viral-video-studio
description: 100% pure-code autonomous video studio. Generates multi-scene vertical videos (1080x1920, 30fps) across 8 viral formats using React, Remotion, SVG, Three.js, Edge-TTS, procedural SFX, RMS lip-sync, and FFmpeg — zero external media APIs.
---

# Pure-Code Universal Video Director (Zero External Media)

Create **every visual element purely through code** (SVG illustrations, CSS UI mockups, Canvas, or `@remotion/three`). Never fetch external images or videos. Never produce a single static screen.

The repository already includes a working Remotion starter, reusable components, and helper tools:
- `src/index.ts`, `src/Root.tsx`, `src/MainVideo.tsx`, `src/video-config.json`, `tsconfig.json`
- `src/components/Overlays.tsx` — `ProgressBar`, `Vignette`, `SceneTag`, `CaptionPill`
- `src/components/Templates.tsx` — `KineticHeadline`, `ChatBubble`, `MetricCard`, `VectorCharacter` (supports `rms` lip-sync)
- `tools/gen-sfx.mjs` — generates `public/sfx/{tick,pop,stamp,printer,whoosh,pad}.wav`
- `tools/vtt_to_json.py` — converts `public/subs.vtt` → `src/captions.json`
- `tools/make_rms.py` — extracts 30fps normalized voice loudness → `src/rms.json` (for mouth lip-sync)
- `tools/validate_video.py` — verifies rendered MP4 resolution, audio stream, duration, and size

---

## Step 1: Script, Voiceover, Captions, RMS & SFX
1. **Retention Structure:** Write a punchy script matching the requested length (~135 words/min). Start with a 3-second hook. Split into **5 to 8 distinct `<Sequence>` scenes** (3–5 seconds per scene).
2. **Pronunciation:** Use clean English spelling for English words inside Hinglish scripts (e.g., `"Venus"`, `"Everest"`, `"WhatsApp"`).
3. **Generate Voice & VTT (`edge-tts`):**
   ```bash
   edge-tts --voice "hi-IN-MadhurNeural" --rate="+12%" --text "SCRIPT" --write-media public/voice.mp3 --write-subtitles public/subs.vtt
   ```
   *(Use `hi-IN-SwaraNeural` for female voice, `en-IN-PrabhatNeural` for English, `hi-IN-MadhurNeural` with `--pitch="-12Hz" --rate="-5%"` for horror/mystery).*
4. **Convert VTT → JSON & Extract RMS:**
   ```bash
   python3 tools/vtt_to_json.py public/subs.vtt src/captions.json
   python3 tools/make_rms.py public/voice.mp3 src/rms.json
   ```
5. **Measure Duration & Generate SFX/Ambient Pad:**
   ```bash
   DURATION=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 public/voice.mp3)
   PAD_DUR=$(python3 -c "import math; print(max(15, math.ceil(float('$DURATION') + 3)))")
   node tools/gen-sfx.mjs "$PAD_DUR"
   ```
   Update `src/video-config.json` with:
   ```json
   {
     "title": "SHORT TITLE",
     "durationInSeconds": <voice duration + 1.5s>,
     "useVoice": true,
     "usePad": true
   }
   ```

---

## Step 2: Pure-Code Format Router (Select Best Format Automatically)

Choose the best visual engine for the user's prompt and implement it inside `src/MainVideo.tsx` (using `<Sequence>` per scene):

1. **WhatsApp / Mobile Chat Story** (Conversations, Drama, Comedy): dark mobile UI (`#0b141a`), contact header, incoming (`#202c33`) & outgoing (`#005c4b`) bubbles with blue ticks and animated `"typing..."`.
2. **Reddit / Social Post Card** (Confessions, True Stories): dark card (`#111827`), subreddit badge, animated upvote counter, marker-highlighted paragraphs synced to narration.
3. **Full 2D Vector Art & Character Storytelling** (Moral Stories, Life Lessons): layered `<svg>` sky/city/ground + expressive characters (`head`, `eyes`, `mouth` driven by `src/rms.json`, blinking, gesturing arms).
4. **Whiteboard / Blueprint Explainer** (Tutorials, Science): `#f8fafc` or `#0f172a` grid canvas with live `strokeDasharray`/`strokeDashoffset` SVG diagrams and numbered step cards.
5. **Bar Chart Race & Finance Dashboard** (Money, Rankings): `#090d16` glassmorphism dashboard with overtaking bars, rising SVG area charts, and rolling `₹`/`$` counters.
6. **3D Worlds & Cyber Explainers (`@remotion/three`)**: ALWAYS call `const frame = useCurrentFrame()` in the parent component and pass `frame` as a prop to 3D children (never inside `<ThreeCanvas>`).
7. **Hormozi Kinetic Typography Reel** (Motivation, Quotes, Facts): `#09090b` background, pulsing orbs, bold `spring()` words, neon yellow (`#facc15`) highlight pill, crisp SVG icons.
8. **Dark Horror & Mystery** (Scary Stories, True Crime): `#000000` background, pulsing red radial vignette, slow zoom (`1 -> 1.15`), shake on twists, glowing SVG silhouettes.
9. **Stylized 3D Science Story Explainer** (`@arrey.what` style — "What If" / Indian scenarios): vibrant festive 3D palette (sky blue, gold, red, teal), action speed lines on transitions, upper-center bold white captions with yellow/gold active word highlight, cited sources + safety note in `out/metadata.json`.
10. **2D Articulated "Putli" Puppet Story** (`@putlikatha` style — Mythology / Lok-Katha): crisp black-outlined SVG cut-out characters with visible joint pins, deep navy/indigo layered mountain silhouettes, subtle puppet limb/head/eye animation synced to `rms.json`, top-center bold captions with cyan/gold word highlight, comment question + shareable CTA.
11. **Cel-Shaded 3D DIY Physics Explainer** (`@imeanwtf.in` style — Step-by-Step Builds): 3D models with subtle ink outlines, bright outdoor backdrop, color-coded parts (red/yellow/green), sequential close-up steps, lower-third rounded white captions with yellow highlight + thin bottom progress bar.
12. **Cel-Shaded 3D Mechanical "Problem → Fix → Upgrade" Explainer** (`@in5knight` / `@learnwithdev.hq` / `@the.missingelement_` style): warm daylight Indian palette, ink-outlined 3D meshes, tight close-ups + continuous camera zoom-out, **Problem → Fix → Upgrade** beat pacing (**1.5–2s per beat**), `PhysicsArrow` animated airflow/force arrows, `WordHighlightCaption` (upper-center ~20–25% from top, yellow/gold active word), and `BottomProgressBar`.

### Reusable Viral Components (`src/components/Overlays.tsx`)
Import `WordHighlightCaption`, `BottomProgressBar`, `PhysicsArrow`, `ProgressBar`, `CaptionPill`, `SceneTag`, and `Vignette` directly instead of rewriting caption/arrow boilerplate every run.

### Universal Dynamic Style Adapter
If the user asks for **any trending style not listed above**, do NOT limit yourself to a fixed template: combine React, SVG, Canvas, CSS 3D/glassmorphism, custom Three.js shaders/geometry (`@remotion/three`), procedural audio, and `spring()`/`interpolate()` physics to match the requested aesthetic, color palette, camera pacing, and caption placement purely in code.

---

## Step 3: Quality Rules, Typecheck, Render & Normalize
1. **Multi-Scene Rule:** Never leave one static visual for more than 4 seconds.
2. **Captions (except Chat/Reddit UI):** Render `src/captions.json` at `bottom: 300px` (`width: 90%`, centered) in bold white text inside a dark pill (`rgba(0,0,0,0.82)`) with a `#facc15` border and `spring()` bounce.
3. **Top Progress Bar:** Always include an animated progress bar along the top edge.
4. **Audio Mix:**
   - `<Audio src={staticFile('voice.mp3')} volume={1.0} />`
   - `<Audio src={staticFile('sfx/pad.wav')} volume={0.22} />`
   - Add `<Sequence from={...}><Audio src={staticFile('sfx/pop.wav')} volume={0.35} /></Sequence>` (or `tick`, `whoosh`, `stamp`) on cuts and reveals.
5. **Typecheck first:**
   ```bash
   npx tsc --noEmit
   ```
6. **Render & Normalize (`1080x1920`, `30fps`, `-16 LUFS` loudness):**
   ```bash
   npx remotion render src/index.ts MainVideo out/raw.mp4 --codec h264 --crf 20 --gl=swangle --overwrite
   ffmpeg -y -i out/raw.mp4 -c:v libx264 -preset veryfast -crf 24 -pix_fmt yuv420p -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:a aac -b:a 160k -movflags +faststart out/final.mp4
   ```
7. **Verify output:**
   ```bash
   python3 tools/validate_video.py out/final.mp4
   ```

---

## Step 4: Self-Review Quality Gate (Score ≥ 9/10) & Packaging
1. **Generate Packaging Files:**
   - Write `out/metadata.json` with: `hook`, `titles` (3 clickable options), `description` (SEO-friendly), `hashtags`, and `pinned_comment`.
   - Render a thumbnail still (`out/thumbnail.png`):
     ```bash
     npx remotion still src/index.ts MainVideo out/thumbnail.png --frame=15 --gl=swangle
     ```
2. **Self-Rate the Video (`out/review.json`):**
   Extract 4–5 key frames from `out/final.mp4` using FFmpeg and inspect timing, layout, readability, hook strength, pacing, and audio sync. Score each out of 10:
   ```json
   {
     "hook": 9,
     "visuals_and_pacing": 9,
     "captions_readability": 9,
     "audio_and_sync": 9,
     "overall": 9.0,
     "iteration": 1,
     "issues": []
   }
   ```
3. **Auto Re-Edit Loop (Max 2 Revisions):**
   - If `overall < 9.0`, list the concrete defects in `issues`, edit `src/` to fix them, re-run `npx tsc --noEmit`, re-render `out/raw.mp4`, re-normalize `out/final.mp4`, re-validate with `tools/validate_video.py`, and re-score `out/review.json`.
   - Stop once `overall >= 9.0` or after 2 revision attempts (to stay within CI timeout limits).
