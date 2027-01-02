#!/usr/bin/env python3
"""Validate rendered MP4 output using ffprobe.

Checks: file exists & non-empty, video stream is 1080x1920, audio stream exists,
and reports duration/fps/size.

Usage:
    python3 tools/validate_video.py out/final.mp4
"""
import json
import subprocess
import sys
from pathlib import Path


def main():
    if len(sys.argv) != 2:
        sys.exit("Usage: python3 tools/validate_video.py <video.mp4>")
    path = Path(sys.argv[1])
    if not path.is_file() or path.stat().st_size == 0:
        sys.exit(f"ERROR: Missing or empty video file: {path}")

    try:
        res = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-print_format",
                "json",
                "-show_format",
                "-show_streams",
                str(path),
            ],
            capture_output=True,
            text=True,
            check=True,
        )
    except FileNotFoundError:
        sys.exit("ERROR: ffprobe is not installed or not on PATH")
    except subprocess.CalledProcessError as exc:
        sys.exit(f"ERROR: ffprobe failed ({exc.returncode}): {exc.stderr.strip()}")
    info = json.loads(res.stdout)
    streams = info.get("streams", [])
    video = next((s for s in streams if s.get("codec_type") == "video"), None)
    audio = next((s for s in streams if s.get("codec_type") == "audio"), None)

    if not video:
        sys.exit("ERROR: No video stream found")
    if not audio:
        sys.exit("ERROR: No audio stream found")

    w, h = int(video.get("width", 0)), int(video.get("height", 0))
    dur = float(info.get("format", {}).get("duration", 0))
    size_mb = path.stat().st_size / (1024 * 1024)
    print(f"OK: {path} | {w}x{h} | {video.get('r_frame_rate')} fps | {dur:.2f}s | {size_mb:.2f} MB")
    if (w, h) != (1080, 1920):
        print(f"WARNING: Expected 1080x1920, got {w}x{h}")


if __name__ == "__main__":
    main()
