"""Optional rebuild for Guided Reading mini-book, picture and Story Check recordings.

Use the same installed voice, timing reader and encoder as Story Trail.
Run python -B dev-tools/build_pathway_book_audio.py from this checkout.
Add --pictures to rebuild the separate picture audio instead of the books.
Use --checks for Story Checks, optionally --checks 1 2 for just those steps.
Use --refresh-words to reuse checked page takes and refresh individual word
buttons from the local word bank without running the speech model.
Only the generated scripts ship. No model is downloaded.
"""
import argparse
import base64
import importlib.util
import json
from pathlib import Path
import re
import subprocess


ROOT = Path(__file__).resolve().parent.parent
VOICE = "en_US-amy-medium"
# Local voice pronunciation edits. Keep one starting cue per printed word
# even when the synthesizer needs a word divided into its component parts.
READ_AS = {"bow": "bough", "alewives": "ale wives", "dendrochronology": "dendro chronology"}
HEADER = "// Generated from packets_pathway_minibooks.js by dev-tools/build_pathway_book_audio.py\n"


def books():
    data = subprocess.run([
        "node", "-e",
        "const b=require('./packets_pathway_minibooks.js');"
        "process.stdout.write(JSON.stringify(Array.from({length:16},"
        "(_,i)=>b.getMiniBook(i+1).pages.map(p=>p.text))))",
    ], cwd=ROOT, capture_output=True, check=True)
    return json.loads(data.stdout)


def record(helper, voice, text, speed):
    # Each printed token needs exactly one starting point. Treat compounds as
    # two spoken words and keep the cue at the start of the printed compound.
    words = text.split()
    starts, spoken = [], []
    for word in words:
        starts.append(len(spoken))
        token = re.sub("[^a-z'-]", "", word.lower())
        if token in READ_AS:
            word = re.sub("[A-Za-z'-]+", READ_AS[token], word, count=1)
        if word == "A" and spoken and spoken[-1] == "Source":
            word = "A,"
        spoken.extend(word.replace("-", " ").split())
    line = " ".join(spoken)
    uri, marks = helper.encode(voice, line, voice.config.sample_rate, speed)
    if len(marks) != len(spoken):
        raise ValueError("Cue count differs for " + text)
    return {"text": text, "marks": [marks[i] for i in starts], "src": uri}


PICTURE_HEADER = "// Generated from packets_pathway_expanded_modes.js by dev-tools/build_pathway_book_audio.py --pictures\n"


def as_mp3(uri):
    """Use the existing word and isolated sound recordings, including on file URLs."""
    prefix, data = uri.split(",", 1)
    if not prefix.startswith("data:audio/") or not prefix.endswith(";base64"):
        raise ValueError("Expected a local audio recording")
    if prefix == "data:audio/mpeg;base64":
        return uri
    audio = subprocess.run([
        "ffmpeg", "-loglevel", "error", "-i", "pipe:0", "-f", "mp3", "-b:a", "64k", "pipe:1",
    ], input=base64.b64decode(data, validate=True), capture_output=True, check=True)
    return "data:audio/mpeg;base64," + base64.b64encode(audio.stdout).decode("ascii")


def picture_bank(helper, voice, check, word_bank):
    """Record prompts, clues, transfer questions and labels for the picture rounds."""
    data = subprocess.run([
        "node", "-e",
        "const b=require('./packets_pathway_expanded_modes.js');"
        "process.stdout.write(JSON.stringify(b.PICTURE_SOUND_ITEMS))",
    ], cwd=ROOT, capture_output=True, check=True)
    questions = json.loads(data.stdout)
    sounds = json.loads((ROOT / "audio_bank/phonemes.json").read_text(encoding="utf8"))
    words = set()
    spoken = set()
    bank = {"voice": VOICE, "lines": {}, "words": {}, "sounds": {}}
    for q in questions:
        lesson = q["microLesson"]
        spoken.update([q["prompt"], q["guidedHint"], lesson["checkPrompt"]])
        words.update(q["pictureChoices"] + lesson["checkChoices"])
        key = q["phonemeKey"]
        if key:
            if key not in bank["sounds"]:
                bank["sounds"][key] = as_mp3(sounds[key])
    for text in sorted(spoken):
        bank["lines"][text] = record(helper, voice, text, 1.14)["src"]
    index = json.loads((word_bank / "index.json").read_text(encoding="utf8"))["words"]
    for word in sorted(words):
        shard = json.loads((word_bank / (index[word] + ".json")).read_text(encoding="utf8"))
        bank["words"][word] = as_mp3(shard[word])
    print(f"{len(questions)} picture rounds, {len(spoken)} directions, {len(words)} labels, {len(bank['sounds'])} sounds")
    if check:
        return
    output = ROOT / "packets_pathway_picture_audio.js"
    if output.exists() and not output.read_text(encoding="utf8").startswith(PICTURE_HEADER):
        raise SystemExit("Unexpected existing file " + str(output))
    text = PICTURE_HEADER + "window.AlloPathwayPictureAudio = " + json.dumps(bank, ensure_ascii=True, separators=(",", ":")) + ";\n"
    output.write_text(text, encoding="utf8", newline="\n")
    print(output.name, len(text), "bytes")


CHECK_HEADER = "// Generated by dev-tools/build_pathway_book_audio.py --checks from the Guided Reading Story Checks.\n"
CHECK_READ_AS = {
    "Which word in the story has 3 sounds: /b/ /u/ /g/?": "Which word in the story has these three sounds?",
    "Which word from the story has short /u/?": "Which word from the story has the short vowel sound in sun?",
    "Which word from the story starts with digraph /sh/?": "Which word from the story starts with the same sound as shell?",
    "Which word uses silent e to make long /i/?": "Which word uses silent e to make the long vowel sound in kite?",
    "Which word has an r-controlled /ar/ sound?": "Which word has the same vowel sound as car?",
    "Using word parts (port = carry, -able = able to), what does PORTABLE tell us about the lanterns?":
        "Port means carry, and able means able to. What does portable tell us about the lanterns?",
}


def sentence_audio(helper, voice, text, speed):
    """Story Checks highlight whole lines. Connected words need no internal alignment."""
    import numpy as np
    cfg = helper.SynthesisConfig(length_scale=speed, noise_scale=.54, noise_w_scale=.48)
    line = text[:1].upper() + text[1:] + ("" if text[-1] in ".!?" else ".")
    rate = voice.config.sample_rate
    pieces = []
    for chunk in voice.synthesize(line, syn_config=cfg):
        if pieces:
            pieces.append(np.zeros(int(rate * .25), dtype=np.float32))
        samples, _ = helper.segment(chunk.audio_float_array, rate)
        pieces.append(samples)
    samples = np.concatenate(pieces)
    if not np.isfinite(samples).all() or not .35 < len(samples) / rate < 15:
        raise ValueError("Invalid audio duration or samples")
    rms = np.sqrt(np.mean(samples ** 2))
    if rms < 1e-5:
        raise ValueError("Inaudible recording")
    samples *= min(.885 / np.max(np.abs(samples)), .116 / rms)
    pcm = (samples * 32767).astype("<i2").tobytes()
    encoded = subprocess.run([
        "ffmpeg", "-nostdin", "-v", "error", "-f", "s16le", "-ar", str(rate),
        "-ac", "1", "-i", "pipe:0", "-map_metadata", "-1", "-c:a", "libmp3lame",
        "-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", "-threads", "1",
        "-f", "mp3", "pipe:1"
    ], check=True, capture_output=True, input=pcm).stdout
    return "data:audio/mpeg;base64," + base64.b64encode(encoded).decode("ascii")


def check_bank(helper, voice, check, steps):
    """Speak a sentence at a time. Use the exact printed text as the lookup key."""
    data = subprocess.run([
        "node", "-e",
        "const g=require('./packets_pathway_generators.js');"
        "process.stdout.write(JSON.stringify(Array.from({length:16},"
        "(_,i)=>g.getCapstonesForStep(i+1))))",
    ], cwd=ROOT, capture_output=True, check=True)
    all_stories = json.loads(data.stdout)
    phonemes = json.loads((ROOT / "audio_bank/phonemes.json").read_text(encoding="utf8"))
    folder = ROOT / "packets_pathway_book_audio"
    if not check:
        folder.mkdir(exist_ok=True)
    issues = []
    for step in steps:
        issue_count = len(issues)
        lines = {}
        for story in all_stories[step - 1]:
            texts = list(story["sentences"])
            for question in story["questions"]:
                texts.append(question["prompt"])
                texts.extend(question.get("choices", []))
            for text in texts:
                if text in lines:
                    continue
                reading = CHECK_READ_AS.get(text, text)
                reading = re.sub(r"\b[A-Z]{2,}\b", lambda match: match.group().lower(), reading)
                reading = reading.replace("’", "'").replace("“", "").replace("”", "").replace("-", " ")
                reading = re.sub(r"\s+", " ", reading).strip()
                speed = 1.12 if step <= 3 else 1.05
                try:
                    uri = sentence_audio(helper, voice, reading, speed)
                except ValueError as exc:
                    issues.append(f"Step {step}: {text!r} ({exc})")
                    continue
                parts = [uri]
                if "/b/ /u/ /g/" in text:
                    parts.extend(as_mp3(phonemes[sound]) for sound in ("b", "u", "g"))
                lines[text] = parts
        if len(issues) != issue_count:
            continue
        payload = json.dumps(lines, ensure_ascii=True, separators=(",", ":"))
        output = folder / f"checks_{step:02}.js"
        script = (CHECK_HEADER + "(function (root) {\n  'use strict';\n"
                  "  var bank = root.AlloPathwayCheckAudio || (root.AlloPathwayCheckAudio = {});\n"
                  f"  bank[{step}] = {payload};\n"
                  "})(window);\n")
        if not check:
            if output.exists() and not output.read_text(encoding="utf8").startswith(CHECK_HEADER):
                raise SystemExit("Unexpected existing file " + str(output))
            output.write_text(script, encoding="utf8", newline="\n")
        print(output.name, len(lines), "spoken lines", len(script), "bytes", flush=True)
    if issues:
        raise SystemExit("\n".join(issues))


def add_book_words(groups, index, word_bank):
    """Collect standalone word replays, including on a device without a voice."""
    converted = {}
    for _, group in groups:
        for pages in group["books"].values():
            for page in pages:
                for token in page["text"].split():
                    word = re.sub("[^a-z'-]", "", token.lower())
                    if not word or word in READ_AS or word not in index:
                        if word and word not in group["words"]:
                            raise ValueError("Missing supplemental recording for " + word)
                        continue
                    if word not in converted:
                        path = word_bank / (index[word] + ".json")
                        converted[word] = as_mp3(json.loads(path.read_text(encoding="utf8"))[word])
                    group["words"][word] = converted[word]
    print(f"{len(converted)} word bank clips reused for offline reading")


def existing_books(book_pages):
    groups = []
    for start in range(1, 17, 4):
        path = ROOT / "packets_pathway_book_audio" / f"steps_{start:02}_{start + 3:02}.js"
        script = path.read_text(encoding="utf8")
        if not script.startswith(HEADER):
            raise ValueError("Unexpected file " + str(path))
        raw = script.split(f"  bank[{start}] = ", 1)[1].split(";\n", 1)[0]
        group = json.loads(raw)
        for step in range(start, start + 4):
            pages = group["books"][str(step)]
            if ([p["text"] for p in pages] != book_pages[step - 1] or
                    any(len(p["text"].split()) != len(p["marks"]) for p in pages)):
                raise ValueError(f"Rebuild narration for Step {step} before refreshing individual words")
        groups.append((start, group))
    return groups


def write_books(groups, folder):
    folder.mkdir(exist_ok=True)
    for start, group in groups:
        payload = json.dumps(group, ensure_ascii=True, separators=(",", ":"))
        text = (HEADER + "(function (root) {\n  'use strict';\n"
                "  var bank = root.AlloPathwayBookAudio || (root.AlloPathwayBookAudio = {});\n"
                f"  bank[{start}] = {payload};\n"
                "})(window);\n")
        output = folder / f"steps_{start:02}_{start + 3:02}.js"
        if output.exists() and not output.read_text(encoding="utf8").startswith(HEADER):
            raise SystemExit("Unexpected existing file " + str(output))
        output.write_text(text, encoding="utf8", newline="\n")
        print(output.name, len(text), "bytes")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--helper", type=Path, default=ROOT / "dev-tools/prepare_story_trail_narration.py")
    parser.add_argument("--voice", type=Path, default=ROOT / "tts-server/piper-voices" / (VOICE + ".onnx"))
    parser.add_argument("--check", action="store_true", help="Check the selected recordings without writing scripts")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--pictures", action="store_true", help="Rebuild the spoken picture activities only")
    mode.add_argument("--checks", type=int, choices=range(1, 17), nargs="*", help="Rebuild Story Check audio")
    mode.add_argument("--refresh-words", action="store_true", help="Keep existing page narration and refresh word recordings")
    parser.add_argument("--word-bank", type=Path, default=ROOT / "word_audio_shards")
    options = parser.parse_args()
    if options.refresh_words:
        groups = existing_books(books())
        index = json.loads((options.word_bank / "index.json").read_text(encoding="utf8"))["words"]
        add_book_words(groups, index, options.word_bank)
        if not options.check:
            write_books(groups, ROOT / "packets_pathway_book_audio")
        return
    if not options.helper.is_file() or not options.voice.is_file():
        parser.error("Specify --helper for the local Story Trail narration script and --voice for the existing Amy voice")
    spec = importlib.util.spec_from_file_location("pathway_narration", options.helper.resolve())
    narration = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(narration)
    voice = narration.voice_from(options.voice.resolve())
    if options.pictures:
        return picture_bank(narration, voice, options.check, options.word_bank)
    if options.checks is not None:
        return check_bank(narration, voice, options.check, options.checks or range(1, 17))
    book_pages = books()
    index = json.loads((options.word_bank / "index.json").read_text(encoding="utf8"))["words"]
    missing = set()
    groups = []
    issues = []
    count = 0
    for start in range(1, 17, 4):
        group = {"voice": VOICE, "books": {}, "words": {}}
        for step in range(start, start + 4):
            pages = []
            for text in book_pages[step - 1]:
                try:
                    pages.append(record(narration, voice, text, 1.14 if step <= 5 else 1.08))
                    count += len(text.split())
                except ValueError as error:
                    issues.append(f"Step {step} {error}")
                for token in text.split():
                    word = re.sub("[^a-z'-]", "", token.lower())
                    if word and (word not in index or word in READ_AS) and word not in group["words"]:
                        try:
                            group["words"][word] = record(narration, voice, word + ".", 1.13)["src"]
                            if word not in index:
                                missing.add(word)
                        except ValueError as error:
                            issues.append(f"Word {word} {error}")
            group["books"][step] = pages
        groups.append((start, group))
    if issues:
        raise SystemExit("\n".join(sorted(set(issues))))
    add_book_words(groups, index, options.word_bank)
    print(f"{len(book_pages)} mini-books, {count} timed words, {len(missing)} supplemental word recordings")
    if not options.check:
        write_books(groups, ROOT / "packets_pathway_book_audio")


if __name__ == "__main__":
    main()
