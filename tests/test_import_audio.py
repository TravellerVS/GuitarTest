import csv
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

from tools import import_audio


def synthetic_audio(marker):
    frame = b"\xff\xfb\x90\x64" + b"\x00" * 412 + bytes([marker])
    return frame + frame


class ImportAudioTest(unittest.TestCase):
    def test_preserves_frames_and_removes_tags(self):
        audio = synthetic_audio(1)
        title = b"private tuning name"
        id3v2 = b"ID3\x03\x00\x00\x00\x00\x00" + bytes([len(title)]) + title
        id3v1 = (b"TAG" + title).ljust(128, b"\x00")
        self.assertEqual(import_audio.without_tags(id3v2 + audio + id3v1), audio)
        with self.assertRaises(ValueError):
            import_audio.without_tags(audio + b"unknown private metadata")

    def test_reimport_preserves_slots_and_repairs_missing_clip(self):
        with TemporaryDirectory() as temporary:
            root = Path(temporary)
            archive = root / "fixture.zip"
            output = root / "prepared"
            sources = {}
            with ZipFile(archive, "w") as package:
                for riff in import_audio.RIFFS:
                    processed = "Guitar Clean" if riff.startswith("Clean") else "Guitar Dist"
                    for track in (processed, "Gitara"):
                        for tuning in import_audio.TUNINGS:
                            source = f"TestTuningV99-output-{riff}-{track} {tuning}.mp3"
                            sources[source] = synthetic_audio(len(sources))
                            package.writestr(source, sources[source])
                package.writestr("__MACOSX/._junk.mp3", b"ignored")

            command = [
                sys.executable, str(Path(import_audio.__file__)), str(archive), str(output)
            ]
            subprocess.run(command, check=True, capture_output=True)
            key = output / "answer-key.csv"
            first_key = key.read_bytes()
            with key.open(newline="", encoding="utf-8-sig") as handle:
                rows = list(csv.DictReader(handle))
            self.assertEqual(len(rows), 30)
            for row in rows:
                path = output / "audio" / row["anonymous_filename"]
                self.assertEqual(path.read_bytes(), sources[row["original_filename"]])

            path.unlink()
            subprocess.run(command, check=True, capture_output=True)
            self.assertEqual(key.read_bytes(), first_key)
            self.assertEqual(path.read_bytes(), sources[rows[-1]["original_filename"]])


if __name__ == "__main__":
    unittest.main()
