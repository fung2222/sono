#!/usr/bin/env python3
"""Download verified CC0/public-domain ambient sources and build compact looped Opus assets."""
import json
import pathlib
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from datetime import date

ROOT = pathlib.Path(__file__).resolve().parents[1]
SOURCES_FILE = ROOT / "scripts" / "audio-sources.json"
OUTPUT_DIR = ROOT / "assets" / "audio"
AUDIO_JSON = ROOT / "data" / "audio.json"
CREDITS_MD = ROOT / "docs" / "AUDIO-CREDITS.md"
ADDED_AT = "2026-12-29"
BITRATE = "64k"
MAX_BYTES = 1_000_000


def run(command):
    subprocess.run(command, check=True, cwd=ROOT)


def probe_duration(path):
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        check=True, capture_output=True, text=True
    )
    return float(result.stdout.strip())


def probe_codec(path):
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "a:0",
         "-show_entries", "stream=codec_name", "-of",
         "default=noprint_wrappers=1:nokey=1", str(path)],
        check=True, capture_output=True, text=True
    )
    return result.stdout.strip()


def download_source(url, destination):
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "SONO-WORLD/2.1 (https://github.com/fung2222/sono; audio asset preparation)"}
    )
    for attempt in range(6):
        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                destination.write_bytes(response.read())
            time.sleep(4)
            return
        except urllib.error.HTTPError as error:
            if error.code not in (429, 500, 502, 503, 504) or attempt == 5:
                raise
            retry_after = error.headers.get("Retry-After")
            delay = max(int(retry_after) if retry_after and retry_after.isdigit() else 0, 5 * (attempt + 1))
            print(f"HTTP {error.code} downloading source; retrying in {delay}s")
            time.sleep(delay)


def make_loop(source_path, output_path, trim_seconds, crossfade_seconds):
    if trim_seconds <= crossfade_seconds * 2:
        raise ValueError("Crossfade is too long for " + str(source_path))

    d = str(trim_seconds)
    x = str(crossfade_seconds)
    graph = (
        f"[0:a]atrim=start=0:duration={d},asetpts=PTS-STARTPTS,"
        "asplit=3[srcmid][srctail][srchead];"
        f"[srcmid]atrim=start={x}:end={trim_seconds-crossfade_seconds},"
        "asetpts=PTS-STARTPTS[mid];"
        f"[srctail]atrim=start={trim_seconds-crossfade_seconds}:end={d},"
        "asetpts=PTS-STARTPTS[tail];"
        f"[srchead]atrim=start=0:end={x},asetpts=PTS-STARTPTS[head];"
        f"[tail][head]acrossfade=d={x}:c1=tri:c2=tri[wrap];"
        "[mid][wrap]concat=n=2:v=0:a=1,"
        "loudnorm=I=-22:TP=-2:LRA=11[out]"
    )
    run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-i", str(source_path),
        "-filter_complex", graph,
        "-map", "[out]", "-vn",
        "-ac", "2", "-ar", "48000",
        "-c:a", "libopus", "-b:a", BITRATE,
        "-vbr", "on", "-compression_level", "10",
        "-application", "audio", "-frame_duration", "20",
        "-f", "opus", str(output_path)
    ])


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    sources = json.loads(SOURCES_FILE.read_text(encoding="utf-8"))
    records = []
    credit_rows = []

    with tempfile.TemporaryDirectory(prefix="sono-audio-") as temp_dir:
        temp = pathlib.Path(temp_dir)
        for item in sources:
            source_path = temp / (item["id"] + pathlib.Path(item["downloadUrl"]).suffix)
            download_source(item["downloadUrl"], source_path)

            output_path = OUTPUT_DIR / (item["id"] + ".opus")
            make_loop(source_path, output_path, item["trimSeconds"], item["crossfadeSeconds"])
            size = output_path.stat().st_size
            if size > MAX_BYTES:
                raise RuntimeError(f"{output_path.name} exceeds 1 MB: {size} bytes")
            codec = probe_codec(output_path)
            if codec != "opus":
                raise RuntimeError(f"Expected Opus, got {codec}: {output_path}")
            duration = round(probe_duration(output_path), 2)

            record = {
                "id": item["id"],
                "title": item["title"],
                "cn": item["cn"],
                "file": "assets/audio/" + output_path.name,
                "mimeType": "audio/ogg; codecs=opus",
                "codec": "opus",
                "loop": True,
                "durationSec": duration,
                "license": item["license"],
                "licenseUrl": item["licenseUrl"],
                "source": item["sourcePage"],
                "author": item["author"],
                "sourceDate": item["sourceDate"],
                "addedAt": ADDED_AT,
                "premium": False
            }
            records.append(record)
            credit_rows.append(
                f"| {item['title']} / {item['cn']} | [{item['sourcePage']}]({item['sourcePage']}) "
                f"| {item['author']} | {item['license']} "
                f"| [{item['licenseUrl']}]({item['licenseUrl']}) | {item['sourceDate']} "
                f"| {output_path.name} ({size:,} bytes, {duration}s) |"
            )
            print(f"OK {output_path.name}: {size} bytes, {duration}s, {codec}")

    AUDIO_JSON.write_text(
        json.dumps(records, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8"
    )
    credits = [
        "# SONO WORLD — Audio Credits",
        "",
        f"Prepared: {ADDED_AT}",
        "",
        "All six tracks are local, loop-ready Ogg Opus assets. Each was trimmed, given a short wraparound crossfade, loudness-normalized for ambience, and encoded at 64 kbps stereo / 48 kHz. Every output is checked to remain below 1 MB and verified as Opus by ffprobe.",
        "",
        "Two field recordings are dedicated to the public domain by their authors through PDSounds; four sources are CC0 1.0. The source and license pages are linked per track.",
        "",
        "| Scene | Source | Author | License | License URL | Source date | Local asset |",
        "|---|---|---|---|---|---|---|",
        *credit_rows,
        "",
        "The project-added date is 2026-12-29. Source dates refer to the recording or source-page date as described by the source. No attribution is legally required for these public-domain/CC0 works; credits are retained for provenance.",
        ""
    ]
    CREDITS_MD.write_text("\n".join(credits), encoding="utf-8")


if __name__ == "__main__":
    main()
