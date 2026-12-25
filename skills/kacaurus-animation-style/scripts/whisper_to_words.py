#!/usr/bin/env python3
"""Convert Whisper word-level JSON into the word-timing array used by the
Remotion subtitle engine and the character lip-sync.

Usage:
  whisper master_voice.wav --language id --word_timestamps True --output_format json
  python whisper_to_words.py master_voice.json words.json --fps 30 [--speaker NARATOR]
  # optional per-speaker overrides by time range (seconds):
  python whisper_to_words.py master_voice.json words.json --speaker-map "0-12:NARATOR,12-40:RAKA,40-60:KAK SARI"

Output: [{"word","startFrame","endFrame","speaker"}, ...]
Also prints suggested caption chunks (2-4 words) as "captions" in words.json's
sibling file <out>.captions.json, matching the `captions` schema in
assets/episodeScript.example.json.
"""
import argparse, json, sys
from pathlib import Path


def parse_map(spec):
    ranges = []
    if not spec:
        return ranges
    for part in spec.split(","):
        rng, name = part.split(":", 1)
        a, b = rng.split("-")
        ranges.append((float(a), float(b), name.strip()))
    return ranges


def speaker_at(t, ranges, default):
    for a, b, name in ranges:
        if a <= t < b:
            return name
    return default


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--speaker", default="NARATOR")
    ap.add_argument("--speaker-map", default="")
    ap.add_argument("--chunk", type=int, default=3, help="max words per caption chunk (2-4)")
    ap.add_argument("--lead-frames", type=int, default=0,
                    help="show captions this many frames before the word is spoken")
    a = ap.parse_args()

    data = json.loads(Path(a.src).read_text(encoding="utf-8"))
    ranges = parse_map(a.speaker_map)
    words = []
    for seg in data.get("segments", []):
        for w in seg.get("words", []):
            text = (w.get("word") or w.get("text") or "").strip()
            if not text:
                continue
            s, e = float(w["start"]), float(w["end"])
            words.append({
                "word": text,
                "startFrame": max(0, round(s * a.fps) - a.lead_frames),
                "endFrame": round(e * a.fps),
                "speaker": speaker_at(s, ranges, a.speaker),
            })
    if not words:
        sys.exit("No word timestamps found. Re-run whisper with --word_timestamps True.")

    Path(a.dst).write_text(json.dumps(words, ensure_ascii=False, indent=2), encoding="utf-8")

    # Caption chunks: break on speaker change, sentence punctuation or chunk size.
    caps, cur = [], []
    def flush():
        if cur:
            caps.append({
                "text": " ".join(w["word"] for w in cur).upper().strip(" ,.;:"),
                "startFrame": cur[0]["startFrame"],
                "endFrame": cur[-1]["endFrame"],
                "speaker": cur[0]["speaker"],
            })
            cur.clear()
    for w in words:
        if cur and (w["speaker"] != cur[0]["speaker"] or len(cur) >= a.chunk):
            flush()
        cur.append(w)
        if w["word"].endswith((".", "?", "!", ",")):
            flush()
    flush()
    cap_path = Path(a.dst).with_suffix(".captions.json")
    cap_path.write_text(json.dumps(caps, ensure_ascii=False, indent=2), encoding="utf-8")
    last = words[-1]["endFrame"]
    print(f"{len(words)} words, {len(caps)} caption chunks, last word ends at frame {last} "
          f"({last / a.fps:.2f}s). Wrote {a.dst} and {cap_path}")


if __name__ == "__main__":
    main()
