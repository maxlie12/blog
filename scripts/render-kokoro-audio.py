"""Render the fixed original Read & Explore lesson. No web API or learner data."""
import argparse
import json
import os
import re
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from kokoro import KPipeline

ROOT = Path(__file__).resolve().parent.parent
SR = 24000
MODELS = {
    "en-US": ("a", "hexgrad/Kokoro-82M"),
    "en-GB": ("b", "hexgrad/Kokoro-82M"),
    "zh-CN": ("z", "hexgrad/Kokoro-82M-v1.1-zh"),
}
def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--plan", required=True, type=Path)
    parser.add_argument("--locale", choices=MODELS)
    args = parser.parse_args()
    plans = json.loads(args.plan.read_text(encoding="utf-8"))
    assert len(plans) == 24, "Unexpected pilot plan"
    torch.set_num_threads(min(4, os.cpu_count() or 1))
    manifest_file = ROOT / "src/lib/readExploreAudioManifest.json"
    manifest = json.loads(manifest_file.read_text(encoding="utf-8"))
    for locale, (lang, repo) in MODELS.items():
        if args.locale and locale != args.locale:
            continue
        pipe = KPipeline(lang_code=lang, repo_id=repo, device="cpu")
        cache = {}
        for plan in (p for p in plans if p["locale"] == locale):
            assert plan["provider"] == "kokoro"
            assert re.fullmatch(r"/learning-audio/tea-welcome-v1/(?:en-US|en-GB|zh-CN)-(?:reading|story|dialogue)(?:-[0-9]+)?-[0-9a-f]{16}\.mp3", plan["file"])
            path = ROOT / ("public" + plan["file"])
            path.parent.mkdir(parents=True, exist_ok=True)
            pieces = []
            for seg in plan["segments"]:
                key = (seg["text"], seg["voice"], seg["rate"])
                if key not in cache:
                    chunks = [audio.detach().cpu().numpy() for _, _, audio in pipe(seg["text"], voice=seg["voice"], speed=seg["rate"]) if audio is not None]
                    if not chunks:
                        raise RuntimeError("No audio for " + plan["key"])
                    arr = np.concatenate(chunks).astype(np.float32).reshape(-1)
                    if not np.isfinite(arr).all() or np.max(np.abs(arr)) < 1e-4:
                        raise RuntimeError("Silent/invalid audio")
                    cache[key] = arr
                pieces.append(cache[key])
                if seg["pauseMs"]:
                    pieces.append(np.zeros(round(SR * seg["pauseMs"] / 1000), dtype=np.float32))
            samples = np.concatenate(pieces)
            tmp = path.with_suffix(".wav")
            sf.write(tmp, samples, SR, subtype="PCM_16")
            try:
                subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(tmp), "-codec:a", "libmp3lame", "-b:a", "64k", str(path)], check=True)
            finally:
                tmp.unlink(missing_ok=True)
            duration = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)], text=True).strip())
            if duration < 0.25 or path.stat().st_size < 1000:
                raise RuntimeError("Invalid MP3: " + plan["key"])
            manifest[plan["key"]] = {"signature": plan["signature"], "file": plan["file"], "provider": "kokoro"}
            print(plan["key"], round(duration, 2), "seconds", path.stat().st_size, "bytes", flush=True)
        del pipe, cache
    manifest_file.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

if __name__ == "__main__":
    main()
