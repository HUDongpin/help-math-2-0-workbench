#!/bin/sh
# Renders each SVG to a 1024 px PNG with a transparent outside corner.
cd "$(dirname "$0")" && python3 build.py && node --input-type=module -e '
import sharp from "sharp";
for (const k of ["a","b"]) await sharp(`help-math-logo-${k}.svg`,{density:144}).resize(1024).png().toFile(`help-math-logo-${k}.png`)'
