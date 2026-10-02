#!/usr/bin/env python3
"""
Speaker Diarization using pyannote-audio.

Usage:
    python diarize.py <audio_file> <output_json>

Requires:
    pip install pyannote.audio torch
    HF_TOKEN environment variable (HuggingFace token for pyannote model access)

Output JSON format:
    [
        {"start": 0.0, "end": 3.2, "speaker": "SPEAKER_00"},
        {"start": 3.5, "end": 7.1, "speaker": "SPEAKER_01"},
        ...
    ]
"""

import sys
import os
import json
import torch
import lightning_fabric.utilities.cloud_io as _lio

# PyTorch 2.6+ defaults weights_only=True which breaks pyannote model loading
_orig_lio_load = _lio._load


def _patched_load(path_or_url, map_location=None, weights_only=None):
    return _orig_lio_load(path_or_url, map_location=map_location, weights_only=False)


_lio._load = _patched_load


def diarize(audio_path, output_path):
    """Run speaker diarization on audio file and save results as JSON."""
    hf_token = os.environ.get("HF_TOKEN")
    if not hf_token:
        print("ERROR: HF_TOKEN environment variable is required.", file=sys.stderr)
        print(
            "Get your token at: https://huggingface.co/settings/tokens", file=sys.stderr
        )
        print(
            "Accept pyannote terms at: https://huggingface.co/pyannote/speaker-diarization-3.1",
            file=sys.stderr,
        )
        sys.exit(1)

    # Lazy import to show clear error if not installed
    try:
        from pyannote.audio import Pipeline
    except ImportError:
        print("ERROR: pyannote.audio is not installed.", file=sys.stderr)
        print("Install with: pip install pyannote.audio torch", file=sys.stderr)
        sys.exit(1)

    print(f"Loading pyannote diarization pipeline...", file=sys.stderr)
    pipeline = Pipeline.from_pretrained(
        "pyannote/speaker-diarization-3.1", use_auth_token=hf_token
    )

    print(f"Running diarization on: {audio_path}", file=sys.stderr)
    diarization = pipeline(audio_path)

    # Convert to JSON-serializable format
    segments = []
    for turn, _, speaker in diarization.itertracks(yield_label=True):
        segments.append(
            {
                "start": round(turn.start, 2),
                "end": round(turn.end, 2),
                "speaker": speaker,
            }
        )

    # Sort by start time
    segments.sort(key=lambda x: x["start"])

    print(
        f"Found {len(set(s['speaker'] for s in segments))} speakers, {len(segments)} segments",
        file=sys.stderr,
    )

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(segments, f, ensure_ascii=False, indent=2)

    print(f"Diarization saved to: {output_path}", file=sys.stderr)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(
            f"Usage: python {sys.argv[0]} <audio_file> <output_json>", file=sys.stderr
        )
        sys.exit(1)

    audio_file = sys.argv[1]
    output_file = sys.argv[2]

    if not os.path.exists(audio_file):
        print(f"ERROR: Audio file not found: {audio_file}", file=sys.stderr)
        sys.exit(1)

    diarize(audio_file, output_file)
