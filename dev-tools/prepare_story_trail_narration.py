"""Optional, offline authoring step for the Story Trail narration.

Use an existing en_US-amy-medium voice and piper-tts 1.4.1 with FFmpeg
and google.protobuf. The pinned graph provides the word timings.
Run this into a separate review directory, audition all changed lines, then
copy the reviewed JSON into dev-tools. Normal builds read only those files.
This script neither fetches a voice nor starts a service.
"""
import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
import subprocess

import numpy as np
import onnxruntime as rt
from piper import PiperVoice, SynthesisConfig
from piper.config import PiperConfig

ROOT = Path(__file__).resolve().parents[1]
VOICE = "en_US-amy-medium"
MODEL_SHA = "b3a6e47b57b8c7fbe6a0ce2518161a50f59a9cdd8a50835c02cb02bdd6206c18"


def read_word_timing(model):
    """Expose the existing frame counts to Piper's alignment reader.

    The reviewed 2023 voice computes a duration for each input id but its
    default output is only the waveform. Request the duration tensor too.
    Restrict to the pinned graph. Keep the model file and weights untouched.
    """
    # Use a minimal ONNX protobuf view. Unknown fields are preserved.
    from google.protobuf import descriptor_pb2, descriptor_pool, message_factory

    descriptor = descriptor_pb2.FileDescriptorProto(name="story_trail_durations.proto")

    def field(parent, name, number, datatype, *, target="", repeated=False):
        message = descriptor.message_type.add(name=parent)
        item = message.field.add(name=name, number=number, type=datatype, label=3 if repeated else 1)
        if target:
            item.type_name = target
        return message

    field("Tensor", "elem_type", 1, 5)
    field("Type", "tensor_type", 1, 11, target="Tensor")
    value = field("ValueInfo", "type", 2, 11, target="Type")
    value.field.add(name="name", number=1, type=9, label=1)
    field("Graph", "output", 12, 11, target="ValueInfo", repeated=True)
    field("Model", "graph", 7, 11, target="Graph")
    pool = descriptor_pool.DescriptorPool()
    pool.Add(descriptor)
    view = message_factory.GetMessageClass(pool.FindMessageTypeByName("Model"))
    proto = view.FromString(model.read_bytes())
    if len(proto.graph.output) != 1 or proto.graph.output[0].name != "output":
        raise ValueError("Unexpected voice outputs")
    duration = proto.graph.output.add(name="/Ceil_output_0")
    duration.type.tensor_type.elem_type = 1
    return proto.SerializeToString()


def voice_from(model):
    if hashlib.sha256(model.read_bytes()).hexdigest() != MODEL_SHA:
        raise ValueError("Use the reviewed Amy voice (v1.0.0) or review a new model first")
    options = rt.SessionOptions()
    options.intra_op_num_threads = 1
    options.inter_op_num_threads = 1
    options.log_severity_level = 3
    rt.set_seed(172)
    session = rt.InferenceSession(read_word_timing(model), sess_options=options, providers=["CPUExecutionProvider"])
    config = json.loads(Path(str(model) + ".json").read_text(encoding="utf8"))
    return PiperVoice(session=session, config=PiperConfig.from_dict(config))


def segment(samples, rate):
    # Preserve soft starts, final consonants and the short pauses within
    # the utterance. Only limit silence before and after the voice.
    audible = np.flatnonzero(np.abs(samples) > 0.004)
    if not len(audible):
        raise ValueError("Empty line")
    start = max(0, audible[0] - int(rate * .055))
    end = min(len(samples), audible[-1] + int(rate * .12))
    return samples[start:end], start


# These connected words have no intervening space in the voice's
# pronunciation. Place the cue at the actual first phone of word two.
LINKS = {
    "ɪnðɪʲ": "ɪn", "ʌvðə": "ʌv", "ɪnðə": "ɪn", "ɔnðə": "ɔn", "fɚðə": "fɚ",
    "wɪððə": "wɪð", "fɹʌmðə": "fɹʌm", "dɪdnˌɑːt": "dɪd",
    "ðætðə": "ðæt", "ðˈɪswˌʌn": "ðˈɪs", "fɚɹən": "fɚ",
    "duːnˌɑːt": "duː", "wʌzɐ": "wʌz", "fɚɹə": "fɚɹ", "əvə": "əv",
    "ɐtwˈʌns": "ɐt", "æɾə": "æɾ", "hædtə": "hæd", "ðɛɹwˌɜː": "ðɛɹ", "fɔːɹwˈʌn": "fɔːɹ",
    "aɪɐm": "aɪ", "təbi": "tə", "təbiʲ": "tə", "hædtʊ": "hæd",
    "wʌzðə": "wʌz", "dʌznˌɑːt": "dʌz", "ðætðɪʲ": "ðæt", "fɚðɪʲ": "fɚ",
    "fɹʌmðɪʲ": "fɹʌm", "əvən": "əv",
    "ˌaʊɾəv": "ˌaʊɾ", "ðˌæɾə": "ðˌæɾ", "fɚɹɚ": "fɚɹ", "ðɛɹˌɑːɹ": "ðɛɹ",
    "ˌɪnɐ": "ˌɪn", "ɔnðɪʲ": "ɔn", "həznɑːt": "həz", "ʌvðɪʲ": "ʌv",
    "əvɚ": "əv", "hˈæzbiːn": "hˈæz", "mˌaɪthɐv": "mˌaɪt", "ðˌænən": "ðˌæn",
}


def word_cues(chunk):
    token, times = "", []
    cursor = 0
    result = []
    for segment in chunk.phoneme_alignments:
        phone = segment.phoneme
        if phone in (" ", "$"):
            if token:
                result.append(times[0])
                prefix = LINKS.get(token)
                if prefix:
                    result.append(times[len(prefix)])
            token, times = "", []
        elif phone not in "^!?,.":
            token += phone
            times.extend([cursor] * len(phone))
        cursor += int(segment.num_samples)
    if cursor != len(chunk.audio_float_array):
        raise ValueError("Voice duration mismatch")
    return result


def _spoken_num_words(n):
    if n < 20 or (n < 100 and n % 10 == 0):
        return 1
    if n < 100:
        return 2
    rem = n % 100
    return 1 + (0 if rem == 0 else _spoken_num_words(rem))


def encode(voice, text, rate, length, split=False):
    spoken = text[0].upper() + text[1:]
    # Keep the US two-syllable pronunciation so the bell buoy cannot be
    # mistaken for a person in the fog. Each spelling still maps to one cue.
    spoken = re.sub(r"\bbuoy\b", "booey", spoken)
    spoken = re.sub(r"\blogbook\b", "log-book", spoken)
    spoken = spoken.replace("Honeycomb", "Honey-comb").replace("honeycomb","honey-comb")
    # The isolated answer needs the second consonant. With this voice a
    # falling statement clipped it, while a small stress keeps it audible.
    if text == "Cave.":
        spoken = "Cave!"
    if "woodpecker" in text:
        spoken = spoken.replace("woodpecker", "wood-pecker")
    if text == "signal.":
        spoken = "Signal!"
    if text == "clue.":
        spoken = "Clue!"
    if text == "Is it 18?":
        spoken = "Is it eigh-teen?"
    if text == "Close the gate after the last sailor.":
        spoken = "Cloze the gate after the last sailor."
    # The sentence-initial verb should end in a voiced consonant.
    if re.fullmatch(r"Use (6|8|10|12) equal parts\.", text) or text.startswith((
            "Use the jam crate.", "Use the shape of a jam jar", "Use both hands to knead",
            "Use this to fasten", "Use green for the bank", "Use the name on each box",
            "Use a heavy book to", "Use it once more.")):
        spoken = "Yews" + text[3:]
    if text == "What clue did you use?":
        spoken = "What clue did you yews?"
    if text == "Which sense could the friend use?":
        # The local phonemizer reads the noun /juːs/ here. The homophone
        # below supplies the verb /juːz/ without changing the printed word.
        spoken = "Which sense could the friend yews?"
    if split:
        # In the retakes these junctures preserve the release in /kp/
        # and /gn/. Map the extra part to the same printed compound.
        spoken = spoken.replace("backpack", "back pack").replace("flowerpot", "flower pot")
        spoken = spoken.replace("magnet", "mag net")
    if spoken.rstrip('”"\'')[-1] not in ".!?":
        spoken += "."
    cfg = SynthesisConfig(length_scale=length, noise_scale=.54, noise_w_scale=.48)
    pieces, cues = [], []
    for chunk in voice.synthesize(spoken, syn_config=cfg, include_alignments=True):
        if pieces:
            pieces.append(np.zeros(int(rate * .25), dtype=np.float32))
        trimmed, lead = segment(chunk.audio_float_array, rate)
        base = sum(len(piece) for piece in pieces) - lead
        cues.extend(base + start for start in word_cues(chunk))
        pieces.append(trimmed)
    # Raw MP3 frames have 576 encoder plus 529 decoder samples of delay.
    if split:
        for index, word in reversed(list(enumerate(text.split()))):
            if any(key in word for key in ("backpack", "flowerpot", "magnet")):
                del cues[index + 1]
    if any(ch.isdigit() for ch in text):
        # Multi-word spoken numbers (e.g. "78" -> "seventy eight",
        # "125" -> "one hundred twenty five") correspond to a single
        # printed token. Keep the starting cue of each numeric token.
        collapsed = []
        pos = 0
        for word in text.split():
            if pos >= len(cues):
                break
            collapsed.append(cues[pos])
            match = re.fullmatch(r"[^A-Za-z0-9]*([0-9]+)[^A-Za-z0-9]*", word)
            step = _spoken_num_words(int(match.group(1))) if match and int(match.group(1)) < 1000 else 1
            pos += step
        if pos == len(cues):
            cues = collapsed
    if len(cues) != len(text.split()):
        raise ValueError("Check connected words in " + text + " " + repr(cues))
    marks = [round(1000 * (sample + 1105) / rate) for sample in cues]
    marks[0] = 0
    if any(a >= b for a, b in zip(marks, marks[1:])):
        raise ValueError("Check timing in " + text)
    audio = np.concatenate(pieces)
    if not np.isfinite(audio).all() or not .45 < len(audio) / rate < 12:
        raise ValueError(text)
    # Leave headroom for MP3 peaks and avoid pumping between short words.
    rms = np.sqrt(np.mean(audio ** 2))
    audio *= min(.885 / np.max(np.abs(audio)), .116 / rms)
    pcm = (audio * 32767).astype("<i2").tobytes()
    data = subprocess.run([
        "ffmpeg", "-nostdin", "-v", "error", "-f", "s16le", "-ar", str(rate),
        "-ac", "1", "-i", "pipe:0", "-map_metadata", "-1", "-c:a", "libmp3lame",
        "-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", "-threads", "1",
        "-f", "mp3", "pipe:1"
    ], check=True, capture_output=True, input=pcm).stdout
    return "data:audio/mpeg;base64," + base64.b64encode(data).decode("ascii"), marks


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    parser.add_argument("review_directory", type=Path)
    parser.add_argument("--questions-only", action="store_true", help="Rebuild the separate book and lesson prompts")
    parser.add_argument("--extend", action="store_true", help="Carry over matching, reviewed takes and record just the new lines")
    parser.add_argument("--harbor-only", action="store_true", help="Record the three ferry adventures")
    parser.add_argument("--worlds-only", action="store_true", help="Record the Story Trail adventures, setting choices and activities")
    village = ("oren", "bram", "tessa", "linden", "cora")
    parser.add_argument("--neighbor", choices=(*village, "all"), help="Record one neighbor or all five village adventures")
    args = parser.parse_args()
    args.review_directory.mkdir(parents=True, exist_ok=True)
    scripts = json.loads(subprocess.check_output([
        "node", "-e", "process.stdout.write(JSON.stringify(require('./packets_story_trail.js').narrationScripts()))"
    ], cwd=ROOT))
    # Preserve the sequence of the reviewed takes with this version of
    # the local voice. Rebuild in a review directory and audition changes.
    if args.neighbor:
        scripts = {k: scripts[k] for k in village if args.neighbor in ("all", k)}
    elif args.harbor_only:
        scripts = {"harbor": scripts["harbor"]}
    elif args.worlds_only:
        scripts = {"worlds": scripts["worlds"]}
    elif args.questions_only:
        scripts = {k: scripts[k] for k in ("questions", "listeningQuestions", "moments") if k in scripts}
    retakes = {}
    for length, lines in [
        (1.08, ["I put my books in my backpack.", "Put the seeds in a flowerpot.", "The kit is in the bag."]),
        (1.11, ["We tested paper clips using a small bar magnet.", "The magnet picked up a pin.",
                "A magnetic toy can pick up a nail."])
    ]:
        if args.questions_only or args.harbor_only or args.worlds_only or args.neighbor or args.extend:
            break
        voice = voice_from(args.model)
        for text in lines:
            retakes[text] = encode(voice, text, voice.config.sample_rate, length, True)
        del voice
    voice = None
    for key, lines in scripts.items():
        if voice is None or key in ("questions", "worlds") or key in village:
            voice = None
            voice = voice_from(args.model)
        rate = voice.config.sample_rate
        target = args.review_directory / ("story_trail_" + key + "_en.json")
        if target.exists():
            raise FileExistsError(target)
        recordings, marks = {}, {}
        previous = {"clips": {}}
        if args.extend:
            original = ROOT / "dev-tools" / target.name
            if original.exists():
                previous = json.loads(original.read_text(encoding="utf8"))
                if previous["voice"] != VOICE or previous["modelSHA256"] != MODEL_SHA:
                    raise ValueError("Previous takes use a different voice")
        for index, line in enumerate(lines):
            if line in previous["clips"]:
                recordings[line] = previous["clips"][line]
                marks[line] = previous["marks"][line]
                continue
            audio, starts = encode(voice, line, rate, 1.06 if key == "readback" else 1.09)
            recordings[line], marks[line] = retakes.get(line, (audio, starts))
            if index % 20 == 0:
                print(key, index + 1, "/", len(lines), flush=True)
        artifact = dict(voice=VOICE, modelSHA256=MODEL_SHA, clips=recordings, marks=marks)
        with target.open("x", encoding="utf8", newline="\n") as stream:
            json.dump(artifact, stream, indent=2, ensure_ascii=False)
            stream.write("\n")
        print(target.name, target.stat().st_size, flush=True)


if __name__ == "__main__":
    main()
