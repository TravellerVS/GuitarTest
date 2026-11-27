#!/usr/bin/env python3
"""Prepare the GuitarTest recordings without putting private data in Git."""

import argparse
import csv
from dataclasses import dataclass
import fcntl
from pathlib import Path, PurePosixPath
import re
import secrets
import struct
import sys
import tempfile
from xml.etree import ElementTree
from zipfile import BadZipFile, ZipFile


RIFFS = {
    "Clean Rastavljeno - Blink": "Blink arpeggios",
    "Clean Akordi": "Clean chords",
    "Dist Palm Muting - Mastodon": "Mastodon palm muting",
    "Dist Melodija - ArcticMonkeys": "Arctic Monkeys melody",
    "Dist PowerChords - GreenDay": "Green Day power chords",
}
TUNINGS = ("D 4ths", "D Standard", "E Standard")
LETTERS = "ABC"
FIELDS = (
    "round", "riff", "recording_type", "letter", "tuning",
    "original_filename", "anonymous_filename",
)
SOURCE_NAME = re.compile(
    r"TestTuningV\d+-output-(?P<riff>.+)-"
    r"(?P<track>Guitar Clean|Guitar Dist|Gitara) "
    r"(?P<tuning>D 4ths|D Standard|E Standard)(?: \(drop D mastodon\))?\.mp3",
    re.IGNORECASE,
)
MPEG_1_BITRATES = (0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0)
MPEG_2_BITRATES = (0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0)


@dataclass(frozen=True)
class Recording:
    round: int
    riff: str
    recording_type: str
    tuning: str
    original_filename: str
    archive_path: str

    def row(self, letter):
        tuning = self.tuning
        if self.riff == "Mastodon palm muting" and tuning == "E Standard":
            tuning = "E Standard (Drop D for Mastodon)"
        return {
            "round": str(self.round),
            "riff": self.riff,
            "recording_type": self.recording_type,
            "letter": letter,
            "tuning": tuning,
            "original_filename": self.original_filename,
            "anonymous_filename": f"round-{self.round:02d}-{letter}.mp3",
        }


def read_recordings(archive):
    by_source = {}
    riffs = list(RIFFS)
    for entry in archive.infolist():
        path = PurePosixPath(entry.filename)
        if entry.is_dir() or path.suffix.lower() != ".mp3":
            continue
        if "__MACOSX" in path.parts or path.name.startswith("._"):
            continue
        match = SOURCE_NAME.fullmatch(path.name)
        if not match or match["riff"] not in RIFFS:
            raise ValueError(f"Unrecognized recording filename: {path.name}")
        riff = match["riff"]
        track = match["track"].casefold()
        if track == "gitara":
            recording_type = "direct"
        elif track == ("guitar clean" if riff.startswith("Clean") else "guitar dist"):
            recording_type = "processed"
        else:
            raise ValueError(f"Track type does not match the riff: {path.name}")
        round_number = riffs.index(riff) + 1 + (5 if recording_type == "direct" else 0)
        tuning = next(item for item in TUNINGS if item.casefold() == match["tuning"].casefold())
        if (round_number, tuning) in by_source:
            raise ValueError(f"Duplicate source in round {round_number} for {tuning}")
        by_source[round_number, tuning] = Recording(
            round_number, RIFFS[riff], recording_type, tuning, path.name, entry.filename
        )
    missing = [(number, tuning) for number in range(1, 11) for tuning in TUNINGS
               if (number, tuning) not in by_source]
    if missing:
        raise ValueError(f"Missing round and tuning pairs: {missing}")
    return by_source


def frame_size(data, offset):
    if offset + 4 > len(data):
        return 0
    first, second, third = data[offset:offset + 3]
    if first != 0xFF or second & 0xE6 != 0xE2:
        return 0
    version = (second >> 3) & 3
    sample_rate_index = (third >> 2) & 3
    if version == 1 or sample_rate_index == 3:
        return 0
    bitrate_index = third >> 4
    rates = MPEG_1_BITRATES if version == 3 else MPEG_2_BITRATES
    bitrate = rates[bitrate_index]
    if bitrate == 0:
        return 0
    sample_rate_divisor = {3: 1, 2: 2, 0: 4}[version]
    sample_rate = (44100, 48000, 32000)[sample_rate_index] // sample_rate_divisor
    multiplier = 144000 if version == 3 else 72000
    padding = (third >> 1) & 1
    return multiplier * bitrate // sample_rate + padding


def without_tags(data):
    """Keep the original MPEG frames, including their seek/gapless information."""
    start = 0
    while data[start:start + 3] == b"ID3":
        header = data[start:start + 10]
        if len(header) != 10 or header[3] not in (2, 3, 4) or any(b & 0x80 for b in header[6:]):
            raise ValueError("Invalid ID3v2 header")
        size = 0
        for byte in header[6:]:
            size = (size << 7) | byte
        start += 10 + size
        if header[3] == 4 and header[5] & 0x10:
            if data[start:start + 3] != b"3DI":
                raise ValueError("Invalid ID3v2 footer")
            start += 10

    end = start
    while size := frame_size(data, end):
        end += size
    if not start < end <= len(data):
        raise ValueError("Missing or truncated MP3 frames")

    tail = data[end:]
    if len(tail) >= 128 and tail[-128:-125] == b"TAG":
        tail = tail[:-128]
        if len(tail) >= 227 and tail[-227:-223] == b"TAG+":
            tail = tail[:-227]
    if len(tail) >= 32 and tail[-32:-24] == b"APETAGEX":
        version, size, _, flags = struct.unpack_from("<IIII", tail, len(tail) - 24)
        header_size = 32 if flags & (1 << 31) else 0
        if version not in (1000, 2000) or size < 32 or size + header_size != len(tail):
            raise ValueError("Invalid APE tag")
        tail = b""
    if tail:
        raise ValueError("Unrecognized data outside MP3 frames")
    return data[start:end]


def new_assignments(recordings):
    rng = secrets.SystemRandom()
    return {
        (number, letter): recordings[number, tuning]
        for number in range(1, 11)
        for letter, tuning in zip(LETTERS, rng.sample(TUNINGS, len(TUNINGS)))
    }


def read_csv_key(path, recordings):
    by_name = {source.original_filename: source for source in recordings.values()}
    assignments = {}
    with path.open(newline="", encoding="utf-8-sig") as file:
        reader = csv.DictReader(file)
        if not set(FIELDS) <= set(reader.fieldnames or ()):
            raise ValueError("The CSV key must contain all answer-key.csv columns")
        for row in reader:
            source = by_name.get(row["original_filename"])
            letter = row["letter"]
            if not source or letter not in tuple(LETTERS):
                raise ValueError("The CSV key has an unknown source filename or letter")
            if any(row[field] != value for field, value in source.row(letter).items()):
                raise ValueError("The CSV key does not match the source recording")
            slot = (source.round, letter)
            if slot in assignments:
                raise ValueError("The CSV key assigns a slot more than once")
            assignments[slot] = source
    return assignments


def worksheet_rows(workbook, sheet, shared_strings):
    for row in ElementTree.fromstring(workbook.read(sheet)).findall(".//{*}row"):
        values = {}
        for cell in row.findall("{*}c"):
            column = cell.attrib["r"].rstrip("0123456789")
            value = cell.findtext("{*}v", default="")
            if cell.get("t") == "s":
                value = shared_strings[int(value)]
            elif cell.get("t") == "inlineStr":
                value = "".join(node.text or "" for node in cell.findall(".//{*}t"))
            values[column] = value
        yield values


def read_excel_key(path, recordings):
    by_name = {source.original_filename: source for source in recordings.values()}
    assignments = {}
    with ZipFile(path) as workbook:
        entries = workbook.namelist()
        shared_strings = []
        if "xl/sharedStrings.xml" in entries:
            table = ElementTree.fromstring(workbook.read("xl/sharedStrings.xml"))
            shared_strings = [
                "".join(node.text or "" for node in item.findall(".//{*}t"))
                for item in table.findall("{*}si")
            ]
        worksheets = [name for name in entries if re.fullmatch(r"xl/worksheets/sheet\d+\.xml", name)]
        for sheet in worksheets:
            columns = {}
            for row in worksheet_rows(workbook, sheet, shared_strings):
                if {"Round", "Vote", "Original MP3 filename"} <= set(row.values()):
                    columns = {value: column for column, value in row.items()}
                    continue
                if not columns or not any(row.values()):
                    continue
                source = by_name.get(row.get(columns["Original MP3 filename"]))
                letter = row.get(columns["Vote"])
                number = row.get(columns["Round"])
                if not source or letter not in tuple(LETTERS) or number != str(source.round):
                    raise ValueError("The workbook has a round, vote, or original filename that does not match the ZIP")
                slot = (source.round, letter)
                if slot in assignments:
                    raise ValueError("The workbook assigns a slot more than once")
                assignments[slot] = source
    return assignments


def read_key(path, recordings):
    if path.suffix.casefold() == ".xlsx":
        assignments = read_excel_key(path, recordings)
    else:
        assignments = read_csv_key(path, recordings)
    if len(assignments) != 30 or set(assignments.values()) != set(recordings.values()):
        raise ValueError("The key must assign A, B and C to the three sources in each round")
    return assignments


def write_key(path, assignments):
    with tempfile.NamedTemporaryFile(mode="w", newline="", encoding="utf-8-sig",
                                     dir=path.parent, delete=False) as file:
        temporary = Path(file.name)
        try:
            writer = csv.DictWriter(file, fieldnames=FIELDS)
            writer.writeheader()
            writer.writerows(source.row(letter) for (_, letter), source in sorted(assignments.items()))
            file.flush()
            temporary.replace(path)
        finally:
            temporary.unlink(missing_ok=True)


def write_audio(path, content):
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as file:
        temporary = Path(file.name)
        try:
            file.write(content)
            file.flush()
            temporary.replace(path)
        finally:
            temporary.unlink(missing_ok=True)


def import_audio(archive_path, output, supplied_key):
    if any((parent / ".git").exists() for parent in (output, *output.parents)):
        raise ValueError("The private output directory must be outside any Git checkout")
    output.mkdir(mode=0o700, parents=True, exist_ok=True)
    lock_path = output / ".import.lock"
    key_path = output / "answer-key.csv"
    audio_dir = output / "audio"
    if any(path.is_symlink() for path in (lock_path, key_path, audio_dir)):
        raise ValueError("Private output files and directories cannot be symlinks")
    with lock_path.open("a") as lock, ZipFile(archive_path) as archive:
        fcntl.flock(lock, fcntl.LOCK_EX)
        recordings = read_recordings(archive)
        provided = read_key(supplied_key, recordings) if supplied_key else None
        if key_path.exists():
            assignments = read_key(key_path, recordings)
            if provided is not None and assignments != provided:
                raise ValueError("The supplied key conflicts with the existing assignments")
        else:
            assignments = provided or new_assignments(recordings)

        audio = {}
        for (_, letter), source in sorted(assignments.items()):
            filename = source.row(letter)["anonymous_filename"]
            path = audio_dir / filename
            try:
                content = without_tags(archive.read(source.archive_path))
            except ValueError as error:
                raise ValueError(f"{filename}: {error}") from error
            if path.is_symlink() or (path.exists() and path.read_bytes() != content):
                raise ValueError(f"Existing {filename} does not match the assigned recording")
            audio[path] = content

        audio_dir.mkdir(mode=0o700, exist_ok=True)
        # Save the key first so an interrupted write can be resumed without reallocating letters.
        if not key_path.exists():
            write_key(key_path, assignments)
        for path, content in audio.items():
            if not path.exists():
                write_audio(path, content)
        if read_key(key_path, recordings) != assignments or any(
            path.read_bytes() != content for path, content in audio.items()
        ):
            raise ValueError("The saved key or audio did not pass read-back verification")
    print(f"Verified {len(audio)} anonymous MP3s against {key_path}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("zip", type=Path, help="source recordings ZIP")
    parser.add_argument("output", type=Path, help="private output directory outside the Git checkout")
    parser.add_argument("--key", type=Path, help="existing answer-key CSV or reference XLSX")
    args = parser.parse_args()
    try:
        import_audio(args.zip, args.output.resolve(), args.key)
    except (ValueError, BadZipFile, OSError, ElementTree.ParseError) as error:
        sys.exit(f"Import failed: {error}")


if __name__ == "__main__":
    main()
