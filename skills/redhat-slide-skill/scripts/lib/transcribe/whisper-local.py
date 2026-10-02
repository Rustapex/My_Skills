#!/usr/bin/env python3
"""
Local Whisper transcription using openai-whisper.

Usage:
    python whisper-local.py <audio_file> <output_json> [--language ko] [--model medium]

Requires:
    pip install openai-whisper torch

Output JSON format:
    {
        "text": "full transcription text",
        "segments": [
            {"start": 0.0, "end": 3.2, "text": "..."},
            ...
        ],
        "duration": 123.45
    }

Models (quality vs speed):
    tiny   - fastest, lowest quality
    base   - fast, acceptable quality
    small  - balanced
    medium - good quality (recommended for Korean)
    large  - best quality, slowest
"""

import sys
import os
import json
import argparse


def transcribe(audio_path, language="ko", model_name="medium"):
    """Transcribe audio file using local Whisper model."""
    try:
        import whisper
    except ImportError:
        print("ERROR: openai-whisper is not installed.", file=sys.stderr)
        print("Install with: pip install openai-whisper", file=sys.stderr)
        sys.exit(1)

    import torch

    # CUDA > CPU (MPS has sparse tensor issues with Whisper)
    if torch.cuda.is_available():
        device = "cuda"
    else:
        device = "cpu"

    print(f"Loading Whisper model '{model_name}' on {device}...", file=sys.stderr)
    model = whisper.load_model(model_name, device=device)

    print(f"Transcribing: {os.path.basename(audio_path)}...", file=sys.stderr)

    # FP16 only on CUDA; CPU/MPS use FP32
    use_fp16 = device == "cuda"

    result = model.transcribe(
        audio_path,
        language=language,
        fp16=use_fp16,
        verbose=False,
    )

    segments = []
    for seg in result.get("segments", []):
        segments.append(
            {
                "start": round(seg["start"], 2),
                "end": round(seg["end"], 2),
                "text": seg["text"].strip(),
            }
        )

    duration = segments[-1]["end"] if segments else 0.0

    print(
        f"Done: {len(segments)} segments, {duration:.1f}s",
        file=sys.stderr,
    )

    return {
        "text": result.get("text", "").strip(),
        "segments": segments,
        "duration": round(duration, 2),
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Local Whisper transcription")
    parser.add_argument("audio_file", help="Path to audio file")
    parser.add_argument("output_json", help="Path for output JSON")
    parser.add_argument("--language", default="ko", help="Language code (default: ko)")
    parser.add_argument(
        "--model",
        default="medium",
        choices=["tiny", "base", "small", "medium", "large"],
        help="Whisper model size (default: medium)",
    )
    args = parser.parse_args()

    if not os.path.exists(args.audio_file):
        print(f"ERROR: Audio file not found: {args.audio_file}", file=sys.stderr)
        sys.exit(1)

    result = transcribe(args.audio_file, args.language, args.model)

    with open(args.output_json, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    # Also print to stdout for Node.js consumption
    print(json.dumps(result, ensure_ascii=False))
