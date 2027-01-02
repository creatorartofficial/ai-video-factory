#!/usr/bin/env python3
"""Extract per-frame (30 fps) normalized voice loudness RMS into src/rms.json.

Uses only Python stdlib + ffmpeg (no numpy required).

Usage:
    python3 tools/make_rms.py public/voice.mp3 src/rms.json
"""
import array
import json
import math
import subprocess
import sys
from pathlib import Path

FPS = 30
SR = 30000
CHUNK = SR // FPS  # 1000 samples per frame


def main():
    if len(sys.argv) != 3:
        sys.exit("Usage: python3 tools/make_rms.py <voice.mp3> <output.json>")
    src, dst = sys.argv[1], Path(sys.argv[2])
    if not Path(src).is_file():
        sys.exit(f"ERROR: Audio file not found: {src}")
    try:
        raw = subprocess.run(
            ["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
            capture_output=True,
            check=True,
        ).stdout
    except FileNotFoundError:
        sys.exit("ERROR: ffmpeg is not installed or not on PATH")
    except subprocess.CalledProcessError as exc:
        sys.exit(f"ERROR: ffmpeg failed ({exc.returncode}): {exc.stderr.decode(errors='replace').strip()}")
    samples = array.array("f")
    samples.frombytes(raw)
    if sys.byteorder != "little":
        samples.byteswap()
    n_frames = len(samples) // CHUNK
    rms = []
    for i in range(n_frames):
        offset = i * CHUNK
        total = 0.0
        for s in samples[offset : offset + CHUNK]:
            total += s * s
        rms.append(math.sqrt(total / CHUNK))
    peak = max(rms, default=1.0) or 1.0
    normalized = [round(v / peak, 3) for v in rms]
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(json.dumps(normalized), encoding="utf-8")
    print(f"Wrote {len(normalized)} RMS frames to {dst}")


if __name__ == "__main__":
    main()
