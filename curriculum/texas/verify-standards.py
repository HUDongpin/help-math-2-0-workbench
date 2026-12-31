"""Verify TEKS references offline using Python 3 and pypdf.

Supply a directory containing ch111a.pdf and ch111b.pdf from
https://tea.texas.gov/laws-and-rules/texas-administrative-code/19-tac-chapter-111
"""

import argparse
import csv
import hashlib
import io
import json
import re
from collections import Counter
from pathlib import Path

from pypdf import PdfReader


HERE = Path(__file__).resolve().parent
SCREEN = HERE.parents[1] / "reports/g678-grade-review-20261219/texas-teks-screen.json"


def extract(part, data):
    # Start at (b) in regular-grade sections only. A numbered paragraph with
    # no subitems is itself the expectation. Keep its number without an A.
    grade = active = None
    groups = {}
    for page, sheet in enumerate(PdfReader(io.BytesIO(data)).pages, 1):
        for line in sheet.extract_text().splitlines():
            line = " ".join(line.split())
            heading = re.fullmatch(r"(§111\.\d+)\. Grade ([3-8]), Adopted 2012\.", line)
            if heading:
                section, grade = heading.groups()
                active = False
            elif line.startswith("Source:"):
                grade = active = None
            elif grade and line == "(b) Knowledge and skills.":
                active = True
            elif active and (number := re.match(r"^\((\d+)\) ", line)):
                key = f"{grade}.{number[1]}"
                if key in groups:
                    raise ValueError(f"Duplicated TEKS paragraph {key}")
                groups[key] = (section, page, [])
            elif active and (letter := re.match(r"^\(([A-Z])\)", line)):
                groups[key][2].append((letter[1], page))

    for key, (section, start, items) in groups.items():
        for letter, page in items or [("", start)]:
            kind = "process" if key.endswith(".1") else "content"
            yield (key + letter, f"G{key[0]}", section, part, page, kind)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("pdf_dir", type=Path)
    args = parser.parse_args()
    screen = json.loads(SCREEN.read_text(encoding="utf-8"))
    official = []
    for part in "ab":
        path = args.pdf_dir / f"ch111{part}.pdf"
        data = path.read_bytes()
        digest = hashlib.sha256(data).hexdigest()
        if digest != screen["sources"][part]["sha256"]:
            raise SystemExit(f"{path.name} differs from the screened edition. Review its changes.")
        official.extend(extract(part, data))

    codes = [row[0] for row in official]
    if len(codes) != 313 or len(set(codes)) != 313:
        raise SystemExit(f"Expected 313 unique regular-grade codes. Extracted {len(codes)}.")
    if len(screen["rows"]) != len(official):
        raise SystemExit("Screen size differs from the TEA sources.")
    for expected, entry in zip(official, screen["rows"]):
        kind = "process" if entry["kind"] == "过程" else "content"
        actual = (entry["code"], entry["grade"], entry["section"], entry["part"], entry["page"], kind)
        if actual != expected:
            raise SystemExit(f"Expected {expected}, found {actual}")

    with (HERE / "standards.tsv").open(encoding="utf-8", newline="") as file:
        labels = csv.reader(file, delimiter="\t")
        if next(labels, None) != ["code", "en", "es"]:
            raise SystemExit("Expected a code, en, es header.")
        for code in codes:
            row = next(labels, [])
            if len(row) != 3 or row[0] != code or not all(text.strip() for text in row[1:]):
                raise SystemExit(f"Expected bilingual labels for {code}, found {row}")
        if next(labels, None) is not None:
            raise SystemExit("Unexpected rows after the final TEKS entry.")
    print("Verified both PDF hashes, ordered section and page references, and label keys.")
    print(dict(Counter(row[1] for row in official)), dict(Counter(row[-1] for row in official)))


if __name__ == "__main__":
    main()
