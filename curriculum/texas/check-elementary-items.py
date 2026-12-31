"""Check static G3–G5 bank references against a complete local source project.

Run with Python 3, swfmill and --source-project pointing at the checkout with
all 1,751 placements. Reads only. Does not play Flash or validate mastery.
"""

import argparse
import csv
import hashlib
import json
from pathlib import Path
import re
import subprocess
import xml.etree.ElementTree as ET


HERE = Path(__file__).resolve().parent


def check(condition, message):
    if not condition:
        raise ValueError(message)


def check_sprite(data, bank):
    # Use the authored one-based Q labels, never the randomized display index.
    xml = subprocess.run(["swfmill", "-n", "swf2xml", "stdin"], input=data,
                         capture_output=True, check=True).stdout
    root = ET.fromstring(xml).find("Header/tags")
    sprite = str(bank["sprite"])
    page = bank["page"]
    check(any(t.tag.startswith("PlaceObject") and t.get("objectID") == sprite
              for t in root), f"{page} sprite missing from root")
    tags = root.find(f"./DefineSprite[@objectID='{sprite}']/tags")
    check(tags is not None, f"{page} missing sprite definition")
    number, frame = 0, 1
    for tag in tags:
        if tag.tag == "ShowFrame":
            frame += 1
        if tag.tag == "FrameLabel" and re.fullmatch(r"Q\d+", tag.get("label", "")):
            number += 1
            check(tag.get("label") == f"Q{number}" and frame == number + 1,
                  f"{page} unexpected label or frame at Q{number}")
    check(number == bank["questionCount"], f"{page} question count differs")


def check_banks(project):
    inventory = json.loads((HERE.parent / "shared/elementary-banks.json").read_bytes())
    check((inventory["firstQuestion"], inventory["frameOffset"], inventory["questionLabel"])
          == (1, 1, "Q{number}"), "Unexpected item identity convention")
    catalog = json.loads((project / "catalog/animations.json").read_bytes())
    animations = {a["animationId"]: a for a in catalog["animations"]}
    counts = {}
    for bank in inventory["banks"]:
        page = bank["page"]
        row = animations.get(bank["animationId"])
        check(row is not None, f"{page} missing in source catalog")
        ref = row["source"]["path"]
        lesson = row["classification"]
        [position] = row["references"]["courseXml"]
        expected = f"G{lesson['grade']} L{lesson['lesson']} P{position['occurrence']:03}"
        check(page == expected and page not in counts, f"{page} unexpected placement")
        check(ref == bank["ref"] == position["expectedPath"] and
              re.fullmatch(r"HELP_COURSES/ELMGR[345]/L\d+/FQ/L\d+FQ02\.swf", ref),
              f"{page} not the active quiz bank")
        data = (project / "source-assets/flash/HELP MATH_ORIGINAL FILES" / ref).read_bytes()
        check(bank["sha256"] == row["source"]["sha256"] == hashlib.sha256(data).hexdigest(),
              f"{page} SWF hash differs")
        check_sprite(data, bank)
        counts[page] = bank["questionCount"]
    check(len(counts) == 29 and sum(counts.values()) == 759, "Incomplete inventory")
    return counts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source-project", required=True, type=Path)
    counts = check_banks(parser.parse_args().source_project)
    with (HERE / "progression.tsv").open(encoding="utf-8", newline="") as handle:
        codes = {code for row in csv.DictReader(handle, delimiter="\t")
                 for code in row["codes"].split()}
    links = set()
    with (HERE / "elementary-items.tsv").open(encoding="utf-8", newline="") as handle:
        rows = csv.reader(handle, delimiter="\t")
        check(next(rows) == ["code", "page", "question", "fit", "evidence", "en", "es"], "Invalid columns")
        for code, page, q, fit, evidence, en, es in rows:
            key = code, page, q
            check(code in codes, f"{key} unknown TEKS objective")
            check(key not in links and all(v.strip() for v in (evidence, en, es)) and fit in ("target", "support"),
                  f"{key} duplicate or incomplete link")
            check(re.fullmatch(r"[1-9]\d*", q) and int(q) <= counts.get(page, 0),
                  f"{key} unknown bank slot")
            links.add(key)
    check(links, "No item links")
    print(f"{len(counts)} banks, {sum(counts.values())} slots, {len(links)} links checked")


if __name__ == "__main__":
    main()
