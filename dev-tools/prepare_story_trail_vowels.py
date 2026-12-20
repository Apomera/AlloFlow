"""Offline restoration of the oi/oy glide in selected Story Trail clips.

Optional asset preparation only. From the project root run
    python dev-tools/prepare_story_trail_vowels.py
with NumPy and ffmpeg (libopus). Review the output by ear, then build with
node dev-tools/build_story_trail_kokoro_bank.cjs as usual. That build reads
the reviewed JSON and needs neither Python nor ffmpeg. Do not apply these
timings to replacement recordings. They refer to individual source clips.

The stock takes for this set begin their glide near the vowel in "by".
Adjust only the spectral envelope of the selected vowel, using the existing
isolated "oy" as the reference. Keep the original timing, pitch and surrounding
speech. No generated speech, downloads or model files are needed here.
"""

import base64
import hashlib
import json
from pathlib import Path
import subprocess

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "dev-tools" / "story_trail_oy_en.json"
RATE = 24000
SIZE = 1056  # 44 ms. Analyse at half rate, apply the gain at full rate.
FFT = 2048
STEP = 72  # 3 ms
WINDOW = np.sqrt(np.hanning(SIZE))
HZ = np.fft.rfftfreq(FFT, 1 / RATE)
BAND = np.interp(HZ, [0, 150, 275, 2700, 3250, 3600], [0, .2, 1, 1, .35, 0])

# Milliseconds: entry, full adjustment, turn toward /i/, exit, optional strength.
BOUNDARIES = {
    "annoy": (203, 248, 351, 421),
    "annoyed": (173, 222, 322, 395),
    "annoying": (168, 208, 283, 341),
    "avoid": (201, 239, 326, 400),
    "boil": (128, 177, 260, 326),
    "boiled": (138, 178, 248, 306),
    "boiling": (126, 165, 235, 284),
    "boils": (130, 170, 227, 284),
    "boy": (130, 175, 295, 371),
    "boys": (132, 180, 285, 350),
    "choice": (133, 178, 249, 309, 0.92),
    "choices": (102, 147, 201, 252, 0.88),
    "coil": (80, 131, 207, 266, 0.84),
    "coils": (80, 130, 198, 253, 0.84),
    "coin": (87, 139, 237, 295, 0.82),
    "coins": (86, 128, 225, 278, 0.85),
    "cowboy": (321, 360, 423, 478),
    "disappoint": (351, 395, 477, 531, 0.8),
    "disappointed": (368, 407, 462, 504, 0.79),
    "disappointing": (368, 402, 460, 506, 0.79),
    "enjoy": (311, 356, 447, 512),
    "enjoyed": (284, 339, 439, 511),
    "enjoying": (275, 321, 402, 452),
    "enjoyment": (279, 319, 381, 430, 0.87),
    "foil": (180, 221, 302, 371),
    "join": (191, 232, 329, 393),
    "joined": (186, 232, 305, 360),
    "joining": (181, 223, 274, 320),
    "joy": (209, 263, 378, 462),
    "joyful": (175, 213, 273, 327, 0.9),
    "loyal": (158, 196, 265, 325),
    "moist": (153, 190, 256, 307),
    "noise": (128, 173, 263, 319),
    "noises": (138, 177, 260, 315),
    "noisy": (132, 178, 263, 318),
    "oil": (40, 82, 188, 253),
    "point": (81, 113, 196, 259, 0.84),
    "pointed": (83, 124, 181, 225, 0.84),
    "pointing": (84, 125, 182, 223, 0.84),
    "points": (82, 120, 208, 265, 0.84),
    "pointy": (83, 121, 181, 223, 0.84),
    "royal": (157, 195, 261, 324),
    "soil": (192, 233, 312, 379),
    "toil": (100, 140, 230, 298),
    "toy": (99, 150, 264, 337),
    "toys": (95, 148, 257, 322),
}


def read_json(path):
    return json.loads((ROOT / path).read_text(encoding="utf-8-sig"))


def raw(uri):
    return base64.b64decode(uri.split(",", 1)[1], validate=True)


def sha(uri):
    return hashlib.sha256(raw(uri)).hexdigest()


def ffmpeg(data, *args):
    return subprocess.run(
        ["ffmpeg", "-nostdin", "-loglevel", "error", *args, "pipe:1"],
        input=data, stdout=subprocess.PIPE, check=True,
        creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0),
    ).stdout


def samples(uri, rate):
    pcm = ffmpeg(raw(uri), "-i", "pipe:0", "-ac", "1", "-ar", str(rate), "-f", "f32le")
    return np.frombuffer(pcm, "<f4").astype(float)


def encode(signal):
    audio = ffmpeg(
        signal.astype("<f4").tobytes(), "-f", "f32le", "-ar", str(RATE), "-ac", "1",
        "-i", "pipe:0", "-c:a", "libopus", "-b:a", "64k", "-map_metadata", "-1",
        "-bitexact", "-f", "webm",
    )
    return "data:audio/webm;base64," + base64.b64encode(audio).decode("ascii")


def frame(signal, ms, rate=RATE):
    mid = round(ms * rate / 1000)
    half = round(.022 * rate)
    return signal[mid - half:mid + half]


def envelope(x):
    # Estimate the resonance curve with linear prediction. Damping keeps
    # narrow peaks from amplifying individual harmonics too much.
    windowed = x * np.hamming(len(x))
    y = windowed[1:] - .968 * windowed[:-1]
    order = 14
    corr = np.correlate(y, y, "full")[len(y) - 1:len(y) + order]
    corr[0] = corr[0] * 1.0001 + 1e-10
    idx = np.arange(order)
    matrix = corr[np.abs(idx[:, None] - idx)]
    coeffs = np.r_[1, -np.linalg.solve(matrix, corr[1:])]
    response = np.fft.rfft(coeffs * .989 ** np.arange(len(coeffs)), FFT // 2)
    return -np.log(np.maximum(1e-5, abs(response)))


def smooth(signal, ms):
    return np.mean([envelope(frame(signal, ms + d, RATE // 2)) for d in (-8, -4, 0, 4, 8)], axis=0)


def restore(uri, reference, start, full, turn, end, strength=1.0):
    source = samples(uri, RATE)
    analysis = samples(uri, RATE // 2)
    if not 32 <= start < full < turn < end < 1000 * len(source) / RATE - 32:
        raise ValueError("Review the vowel times")
    result = source.copy()
    for tick in range(round(start / 3), round(end / 3) + 1):
        ms = tick * 3
        times = (start, full, turn, end)
        point = (np.interp(ms, times, (35, 130, 292, 375)) - 32) / 4
        mix = np.interp(ms, times, (0, 1, 1, 0))
        index, frac = int(point), point % 1
        target = reference[index] * (1 - frac) + reference[index + 1] * frac
        delta = target - smooth(analysis, ms)
        delta -= np.mean(delta[(HZ[:len(delta)] >= 200) & (HZ[:len(delta)] < 1900)])
        gain = np.ones_like(HZ)
        gain[:len(delta)] = np.exp(np.clip(BAND[:len(delta)] * delta * strength, -3, 3.6))

        # Overlap-add only the correction. Match the local energy so a
        # change in vowel quality doesn't turn into a sudden volume cue.
        bins = np.fft.rfft(frame(source, ms) * WINDOW, FFT)
        level = np.linalg.norm(bins) / max(1e-8, np.linalg.norm(bins * gain))
        diff = bins * (gain * np.clip(level, .32, 3.8) - 1)
        correction = np.fft.irfft(diff, FFT)[:SIZE] * WINDOW
        frame(result, ms)[:] += correction * mix * STEP / (WINDOW @ WINDOW)
    if not np.isfinite(result).all():
        raise ValueError("Invalid vowel samples")
    return encode(result / max(1., np.max(abs(result)) / .94))


def main():
    core = read_json("word_audio_kokoro_bank.json")["words"]
    index = read_json("word_audio_shards/index.json")["words"]
    model = read_json("audio_bank/phonemes.json")["oy"]
    vowel = samples(model, RATE // 2)
    reference = [smooth(vowel, ms) for ms in range(32, 412, 4)]
    entries = {}
    last_id, shard = None, None
    for word, times in BOUNDARIES.items():
        uri = core.get(word)
        if not uri:
            if last_id != index[word]:
                last_id = index[word]
                shard = read_json(f"word_audio_shards/{last_id}.json")
            uri = shard.get("words", shard)[word]
        clip = restore(uri, reference, *times)
        entries[word] = {"original": sha(uri), "audio": clip}
    body = {"reference": sha(model), "words": entries}
    OUTPUT.write_text(json.dumps(body, indent=2) + "\n", encoding="utf-8", newline="\n")
    print("Prepared", len(entries), "oi/oy clips for listening review.")


if __name__ == "__main__":
    main()
