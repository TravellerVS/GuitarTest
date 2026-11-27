#!/usr/bin/env python3
"""Prepare a private ten-round repeat test from five processed comparisons."""

import argparse
import csv
import fcntl
from io import StringIO
from pathlib import Path
import secrets
import sys

from import_audio import FIELDS, LETTERS, RIFFS, SOURCE_NAME, without_tags
from import_audio import write_audio as write_bytes


BASE_ROUNDS = range(1, 6)
REPEAT_ROUNDS = range(6, 11)
OUTPUT_FIELDS = (*FIELDS, "paired_round", "source_anonymous_filename")


def read_rows(path, fields):
    with path.open(encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle)
        if not set(fields) <= set(reader.fieldnames or ()):
            raise ValueError(f"Missing required columns in {path.name}")
        return list(reader)


def filename(number, letter):
    return f"round-{number:02d}-{letter}.mp3"


def read_sources(prepared):
    sources = {}
    payloads = {}
    riffs = list(RIFFS.values())
    for row in read_rows(prepared / "answer-key.csv", FIELDS):
        if row["recording_type"] != "processed":
            continue
        number, letter = int(row["round"]), row["letter"]
        original = SOURCE_NAME.fullmatch(row["original_filename"])
        if (
            number not in BASE_ROUNDS or letter not in tuple(LETTERS)
            or (number, letter) in sources
            or row["riff"] != riffs[number - 1]
            or row["anonymous_filename"] != filename(number, letter)
            or not original or original["track"].casefold() == "gitara"
            or RIFFS.get(original["riff"]) != row["riff"]
        ):
            raise ValueError("The source key does not identify five processed comparisons")
        clip = prepared / "audio" / row["anonymous_filename"]
        content = clip.read_bytes()
        if without_tags(content) != content:
            raise ValueError(f"{clip.name} contains metadata outside its MPEG frames")
        sources[number, letter] = {field: row[field] for field in FIELDS}
        payloads[clip.name] = content
    if len(sources) != 15 or len({row["original_filename"] for row in sources.values()}) != 15:
        raise ValueError("The source key must contain fifteen distinct processed clips")
    return sources, payloads


def make_row(source, number, letter, paired_round):
    return dict(
        source,
        round=str(number),
        letter=letter,
        anonymous_filename=filename(number, letter),
        paired_round=str(paired_round),
        source_anonymous_filename=source["anonymous_filename"],
    )


def new_key(sources):
    rng = secrets.SystemRandom()
    order = list(BASE_ROUNDS)
    rng.shuffle(order)
    while order[0] == BASE_ROUNDS[-1]:
        rng.shuffle(order)
    assignments = []
    for first, repeat in zip(order, REPEAT_ROUNDS):
        rotation = rng.choice((1, 2))
        for index, letter in enumerate(LETTERS):
            assignments.append(make_row(sources[first, letter], first, letter, repeat))
            other = LETTERS[(index + rotation) % len(LETTERS)]
            assignments.append(make_row(sources[first, other], repeat, letter, first))
    return sorted(assignments, key=lambda row: (int(row["round"]), row["letter"]))


def validate_key(rows, sources):
    slots = {(int(row["round"]), row["letter"]): row for row in rows}
    expected = {(number, letter) for number in range(1, 11) for letter in LETTERS}
    if len(rows) != 30 or set(slots) != expected:
        raise ValueError("The processed key must assign A, B and C in every round")
    pairs = {first: int(slots[first, "A"]["paired_round"]) for first in BASE_ROUNDS}
    if set(pairs.values()) != set(REPEAT_ROUNDS) or pairs[BASE_ROUNDS[-1]] == REPEAT_ROUNDS[0]:
        raise ValueError("The processed key must have one nonadjacent repeat per riff")
    for first, repeat in pairs.items():
        repeated_sources = set()
        for letter in LETTERS:
            base = sources[first, letter]
            if slots[first, letter] != make_row(base, first, letter, repeat):
                raise ValueError("The processed key changes an original slot assignment")
            row = slots[repeat, letter]
            for other in LETTERS:
                if other != letter and row == make_row(sources[first, other], repeat, letter, first):
                    repeated_sources.add(other)
        if repeated_sources != set(LETTERS):
            raise ValueError("Every repeated clip must appear once under a different letter")
    return slots


def prepare(prepared, output):
    if any((parent / ".git").exists() for parent in (output, *output.parents)):
        raise ValueError("The private output directory must be outside any Git checkout")
    if prepared == output or prepared in output.parents:
        raise ValueError("Use a separate private output directory beside the prepared sources")
    sources, payloads = read_sources(prepared)
    output.mkdir(mode=0o700, parents=True, exist_ok=True)
    key = output / "processed-answer-key.csv"
    audio = output / "audio"
    lock_path = output / ".processed.lock"
    if any(path.is_symlink() for path in (key, audio, lock_path)):
        raise ValueError("Private output files and directories cannot be symlinks")
    with lock_path.open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        rows = read_rows(key, OUTPUT_FIELDS) if key.exists() else new_key(sources)
        slots = validate_key(rows, sources)
        audio.mkdir(mode=0o700, exist_ok=True)
        expected = {audio / row["anonymous_filename"]: payloads[row["source_anonymous_filename"]]
                    for row in rows}
        if set(audio.glob("*.mp3")) - set(expected):
            raise ValueError("The private audio folder contains unexpected clips")
        for path, payload in expected.items():
            if path.is_symlink() or (path.exists() and path.read_bytes() != payload):
                raise ValueError(f"Existing {path.name} does not match its source")
        if not key.exists():
            data = StringIO(newline="")
            writer = csv.DictWriter(data, fieldnames=OUTPUT_FIELDS)
            writer.writeheader()
            writer.writerows(rows)
            # Persist the assignments before audio so a partial run can be resumed.
            write_bytes(key, data.getvalue().encode("utf-8-sig"))
        for path, payload in expected.items():
            if not path.exists():
                write_bytes(path, payload)
        if read_rows(key, OUTPUT_FIELDS) != rows or any(
            path.read_bytes() != payload for path, payload in expected.items()
        ):
            raise ValueError("The processed key or audio failed read-back verification")
    return [slots[number, "A"]["riff"] for number in range(1, 11)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("prepared", type=Path, help="private directory from import_audio.py")
    parser.add_argument("output", type=Path, help="new private directory for the processed test")
    args = parser.parse_args()
    try:
        order = prepare(args.prepared.resolve(), args.output.resolve())
    except (OSError, ValueError) as error:
        sys.exit(f"Processed test preparation failed: {error}")
    print("Verified 30 anonymous clips against the processed source recordings.")
    for number, riff in enumerate(order, 1):
        print(f"{number:02d} {riff}")


if __name__ == "__main__":
    main()
