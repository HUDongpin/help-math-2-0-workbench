#!/bin/sh
cd "$(dirname "$0")" && python3 build.py
for k in a b; do "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --user-data-dir="$(mktemp -d)" --hide-scrollbars --window-size=1600,1000 --screenshot="$PWD/nova-logo-$k.png" "file://$(pwd | sed 's/ /%20/g')/board-$k.html" 2>/dev/null; done
