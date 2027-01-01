#!/bin/sh
# Builds every file, then the overview image (needs Google Chrome).
cd "$(dirname "$0")" && node build.mjs && "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --user-data-dir="$(mktemp -d)" --hide-scrollbars --force-device-scale-factor=1.5 --window-size=1400,860 --screenshot="$PWD/overview.png" "file://$(pwd | sed 's/ /%20/g')/sheet.html" 2>/dev/null
