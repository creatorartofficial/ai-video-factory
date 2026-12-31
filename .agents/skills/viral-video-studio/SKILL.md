---
name: viral-video-studio
description: Master autonomous skill for creating viral 2D and 3D videos across all trending styles using Remotion, Three.js, SVG, and Edge-TTS.
---

# Master Viral Video Creation & 3D Studio Rules

When the user requests a video, **never ask questions**. Automatically choose the best matching style below, write a high-retention script, generate audio + word timestamps, code the Remotion project, and render `out/final.mp4`.

---

## 1. Viral Script & Voiceover (`edge-tts`)
1. **3-Second Hook:** Start immediately with a shocking fact, bold question, or pattern-interrupt line. Never start with "Hello guys" or "Welcome back".
2. **Pacing:** Keep sentences short (5–8 words max). Change visual scenes every **2 to 3 seconds**.
3. **Voices:**
   - **Hinglish / Hindi Male:** `hi-IN-MadhurNeural` (`--rate="+10%"`)
   - **Hinglish / Hindi Female:** `hi-IN-SwaraNeural` (`--rate="+8%"`)
   - **English (Indian):** `en-IN-PrabhatNeural` or `en-IN-NeerjaNeural`
   - **Horror / Suspense:** `hi-IN-MadhurNeural` (`--pitch="-12Hz" --rate="-5%"`)
   - Command:
     `edge-tts --voice "VOICE_NAME" --rate="+10%" --text "SCRIPT" --write-media public/voice.mp3 --write-subtitles public/subs.vtt`
4. **Exact Duration:** Run `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 public/voice.mp3` and set Remotion `durationInFrames = Math.ceil(duration * 30)`.

---

## 2. Trending Visual Styles (2D & 3D)

### Style A: Kinetic Typography Reel (Default for Motivation, Facts, Business)
- **Background:** Deep dark gradient (`#09090b` to `#18181b`) with subtle animated grid or glowing orbs.
- **Visuals:** Show 2–4 words at a time in bold sans-serif (`85px–110px`). Highlight key words in Neon Yellow (`#facc15`) or Emerald (`#10b981`) using `spring()` pop-in animations. Add clean animated inline SVGs.

### Style B: Stick-Figure / 2D Character Story (Psychology, Stories, Comedy)
- **Background:** Warm paper (`#f8fafc`) or dark slate (`#111827`).
- **Visuals:** Draw articulated `<svg>` stick-figures or minimal cartoon characters with separate `<g>` groups (`head`, `eyes`, `mouth`, `arms`, `body`). Animate nodding, arm gestures, and facial expressions per scene.

### Style C: 3D Cyber / Tech / Space Scene (`@remotion/three`)
- **Engine:** Use `<ThreeCanvas width={width} height={height}>` from `@remotion/three` with `@react-three/fiber` and `@react-three/drei`.
- **3D Rules:**
  - Always drive 3D rotations, positions, and camera movements using Remotion's `useCurrentFrame()` and `interpolate()` (never use `useFrame()` for critical timeline animations so renders stay deterministic).
  - Add `<ambientLight intensity={0.6} />` and `<pointLight position={[10, 10, 10]} intensity={1.5} />` so 3D objects are clearly visible.
  - Create glowing wireframe spheres, 3D floating geometric structures, `<Stars />`, or 3D floating glass panels.

### Style D: Finance, Data & Growth Charts (Money, Economy, Stats)
- **Visuals:** Animate smooth SVG line graphs (`strokeDashoffset`), rising bar charts, and rolling number counters (`Math.floor(interpolate(...))`) on a dark navy (`#0f172a`) background with green (`#22c55e`) and red (`#ef4444`) accents.

### Style E: Dark Horror / Mystery (Scary Stories, True Crime)
- **Visuals:** Pitch black (`#000000`) background with pulsing red vignette (`rgba(153, 27, 27, 0.35)`), slow zoom (`scale: 1 -> 1.15`), and glitchy typewriter text.

---

## 3. Mandatory Retention Polish
1. **Top Progress Bar:** Add a `6px` glowing progress bar at the top edge (`width: ${(frame / durationInFrames) * 100}%`).
2. **Synced Captions:** Parse `public/subs.vtt` accurately and display bold captions in the safe zone (`bottom: 280px` for 9:16 vertical).
3. **Audio:** Include `<Audio src={staticFile('voice.mp3')} />`.

---

## 4. Cloud Render & Verification (CPU / WebGL Safe)
1. Set resolution to `1080x1920` (9:16 vertical) at `30fps` unless 16:9 landscape is requested.
2. Always render with `--gl=swangle` so 3D Three.js scenes render smoothly on CPU-only servers without a GPU:
   `npx remotion render src/index.ts MainVideo out/final.mp4 --gl=swangle --browser-executable=/usr/bin/chromium-browser`
3. Verify `out/final.mp4` exists and is larger than 100KB before finishing.
