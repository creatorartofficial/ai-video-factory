#!/usr/bin/env python3
"""Convert a WebVTT subtitle file (e.g. from edge-tts) into src/captions.json.

Usage:
    python3 tools/vtt_to_json.py public/subs.vtt src/captions.json
"""
import json
import re
import sys
from pathlib import Path

TIME_RE = re.compile(
    r"(?:(\d{2}):)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(?:(\d{2}):)?(\d{2}):(\d{2})[.,](\d{3})"
)
TAG_RE = re.compile(r"<[^>]+>")


def to_seconds(h, m, s, ms):
    return (int(h or 0) * 3600) + (int(m) * 60) + int(s) + (int(ms) / 1000.0)


def parse_vtt(text: str):
    cues = []
    blocks = re.split(r"\r?\n\r?\n+", text.strip())
    for block in blocks:
        lines = [ln.strip() for ln in block.splitlines() if ln.strip()]
        if not lines or lines[0].startswith("WEBVTT") or lines[0].startswith("NOTE"):
            continue
        time_idx = next((i for i, ln in enumerate(lines) if "-->" in ln), None)
        if time_idx is None:
            continue
        m = TIME_RE.search(lines[time_idx])
        if not m:
            continue
        start = to_seconds(*m.groups()[:4])
        end = to_seconds(*m.groups()[4:])
        raw_text = " ".join(lines[time_idx + 1 :])
        clean = re.sub(r"\s+", " ", TAG_RE.sub("", raw_text)).strip()
        if not clean or end <= start:
            continue
        cues.append({"start": round(start, 3), "end": round(end, 3), "text": clean})
    return cues


def main():
    if len(sys.argv) != 3:
        sys.exit("Usage: python3 tools/vtt_to_json.py <input.vtt> <output.json>")
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    if not src.is_file():
        sys.exit(f"ERROR: Subtitle file not found: {src}")
    cues = parse_vtt(src.read_text(encoding="utf-8-sig"))
    if not cues:
        sys.exit(f"ERROR: No valid subtitle cues found in {src}")
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(json.dumps(cues, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {len(cues)} captions to {dst}")


if __name__ == "__main__":
    main()
