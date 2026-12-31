---
name: viral-video-studio
description: 100% pure-code autonomous video studio. Generates multi-scene videos across 8 distinct viral formats (Chat Stories, Reddit Cards, 2D Vector Scenes, Whiteboard Explainers, Bar Races, 3D Worlds, Kinetic Reels, and Horror) using only React, Remotion, SVG, Three.js, Edge-TTS, and FFmpeg—zero external media APIs.
---

# Pure-Code Universal Video Director (Zero External Media)

You must create **every visual element purely through code** (SVG illustrations, CSS UI mockups, Canvas, or `@remotion/three`). Never fetch external images or videos. Never produce a single static screen.

---

## Step 1: Script, Voiceover & Procedural Audio (`edge-tts` + `ffmpeg`)
1. **Retention Structure:** Write a punchy script matching the requested length (approx 135 words/min). Start with a 3-second hook. Split into **5 to 8 distinct `<Sequence>` scenes** (3–5 seconds per scene).
2. **Pronunciation:** Use clean English spelling for English words inside Hinglish scripts (e.g., `"Venus"`, `"Everest"`, `"WhatsApp"`).
3. **Generate Voice & VTT:**
   ```bash
   edge-tts --voice "hi-IN-MadhurNeural" --rate="+12%" --text "SCRIPT" --write-media public/voice.mp3 --write-subtitles public/subs.vtt
   ```
   *(Use `hi-IN-SwaraNeural` for female voice, `en-IN-PrabhatNeural` for English, `hi-IN-MadhurNeural` with `--pitch="-12Hz" --rate="-5%"` for horror/mystery).*
4. **Convert VTT to JSON (`src/captions.json`):**
   Always run a quick Python script to parse `public/subs.vtt` into `src/captions.json` (`[{"start": 0.1, "end": 1.4, "text": "..."}]`) so captions render reliably.
5. **Procedural Background Music (`public/bgm.mp3`):**
   ```bash
   DURATION=\$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 public/voice.mp3)
   ffmpeg -y -f lavfi -i "sine=frequency=65:duration=\$DURATION" -f lavfi -i "sine=frequency=98:duration=\$DURATION" -filter_complex "[0:a][1:a]amix=inputs=2:duration=first,lowpass=f=220,volume=0.14" public/bgm.mp3
   ```

---

## Step 2: Pure-Code Format Router (Select Best Format Automatically)

Analyze the user's request and build the entire video using the matching pure-code engine below:

### Format 1: WhatsApp / Mobile Chat Story (Conversations, Drama, Comedy, Suspense)
- **Coded UI:** Render a full-screen sleek dark-mode mobile chat interface (`#0b141a` wallpaper with subtle SVG doodle pattern).
- **Animation:** Show a top contact header (Name + `"online"` status). Pop in incoming (`#202c33`, left) and outgoing (`#005c4b`, right) chat bubbles synced with the script, complete with timestamps, blue double-ticks, and an animated `"typing..."` bubble before major twists.

### Format 2: Reddit / Social Post Story Card (True Stories, Confessions, Viral Threads)
- **Coded UI:** Render a realistic dark-mode Reddit/X post card (`#111827`) with subreddit badge, user avatar SVG, viral title, and animated upvote counter (`1.2k -> 24.8k`).
- **Animation:** Smoothly scroll/reveal story paragraphs with glowing yellow marker highlights (`background: rgba(250, 204, 21, 0.25)`) synced to the narration.

### Format 3: Full 2D Vector Art & Character Storytelling (Moral Stories, Psychology, Life Lessons)
- **Coded Art:** Build multi-layered `<svg>` scenes—sky gradient, parallax mountains/cityscape, ground, and expressive 2D characters (`head`, `eyes`, `mouth`, `arms`, `body` in separate `<g>` groups).
- **Animation:** Animate character walking/gesturing (`Math.sin(frame / 5)`), blinking eyes, mouth movement during speech, and change the background scenery (day, sunset, night) across `<Sequence>` scenes.

### Format 4: Whiteboard / Blueprint Explainer (Tutorials, Science, How-It-Works)
- **Coded Art:** Clean off-white (`#f8fafc`) or dark blueprint (`#0f172a`) grid canvas.
- **Animation:** Draw custom SVG diagrams, flowcharts, and connecting arrows live on screen using animated `strokeDasharray` and `strokeDashoffset` with `interpolate()`, paired with numbered step cards (`01`, `02`, `03`).

### Format 5: Bar Chart Race & Finance Dashboard (Money, Economy, Comparisons, Rankings)
- **Coded UI:** Sleek fintech dashboard (`#090d16`) with glowing glassmorphism panels.
- **Animation:** Animate horizontal bars overtaking each other, rising SVG area charts, pie slices, and fast-rolling `₹` / `$` number counters (`Math.floor(interpolate(...))`).

### Format 6: 3D Worlds & Cyber Explainers (`@remotion/three`)
- **CRITICAL Rule:** Always call `const frame = useCurrentFrame()` in the parent component and pass `frame` as a prop to 3D children (never call `useCurrentFrame()` inside `<ThreeCanvas>`).
- **Coded 3D:** Combine shaded 3D geometries (`<meshStandardMaterial metalness={0.7} roughness={0.2} />`), `<Stars />`, and camera fly-throughs with 2D glassmorphism data cards layered on top.

### Format 7: Hormozi Kinetic Typography Reel (Motivation, Quotes, Quick Facts)
- **Coded Motion:** Deep dark background (`#09090b`) with pulsing neon orbs, massive bold words popping in via `spring()`, neon highlight boxes (`#facc15`), and crisp animated `<svg>` icons per scene.

### Format 8: Dark Horror & Mystery (Scary Stories, True Crime, Paranormal)
- **Coded Atmosphere:** Pitch-black (`#000000`) background, pulsing red radial vignette (`rgba(153, 27, 27, 0.4)`), slow creepy camera zoom (`scale: 1 -> 1.15`), subtle jitter/shake on jump scares, and glowing SVG silhouettes (eyes in the dark, trees, clocks).

---

## Step 3: Mandatory Quality Standards (Every Video)
1. **Multi-Scene Rule:** Never leave one static visual for more than 4 seconds. Every `<Sequence>` must introduce a new visual element, color shift, or camera angle.
2. **Viral Captions (Except Chat/Reddit UI where text is already large):** Render `src/captions.json` at `bottom: 300px` (`width: 90%`, centered) in `66px` extra-bold uppercase white text inside a dark rounded pill (`rgba(0,0,0,0.8)`) with a neon yellow (`#facc15`) border and `spring()` bounce.
3. **Top Progress Bar:** Add an `8px` glowing progress bar at the top edge.
4. **Audio & Render:** Mix `<Audio src={staticFile('voice.mp3')} volume={1.0} />` + `<Audio src={staticFile('bgm.mp3')} volume={0.22} />` and render at `1080x1920`, `30fps`:
   ```bash
   npx remotion render src/index.ts MainVideo out/final.mp4 --gl=swangle --browser-executable=/usr/bin/chromium-browser
   ```
