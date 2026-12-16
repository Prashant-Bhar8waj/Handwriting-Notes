#!/bin/bash
# Installs the app from this skill folder into the Obsidian vault:
#   app/main.js + manifest.json  ->  the plug-in folder          (review dates in data.json are left alone)
#   app/style.css + the user's handwriting font  ->  the style snippet, then the folder colours are written back in
#   app/test_notes/*.md  ->  Test/      app/Review today.md  ->  the vault (only if missing)
# The font is not part of this repository: it is read from the notes folder on this Mac.
set -e
SK="$(cd "$(dirname "$0")/.." && pwd)"
V="${NOTES_VAULT:-/Users/prashantbhardwaj/ERA/Study Notes}"
FONT="${NOTES_FONT:-/Users/prashantbhardwaj/ERA/handwriting_font/PrashantHandwriting.ttf}"
PY="${NOTES_PYTHON:-/Users/prashantbhardwaj/ERA/.venv/bin/python3}"
P="$V/.obsidian/plugins/geometry-playground"
mkdir -p "$P" "$V/.obsidian/snippets" "$V/Test"
cp "$SK/app/main.js" "$SK/app/manifest.json" "$P/"
"$PY" - "$SK" "$V" "$FONT" <<'PY'
import base64, sys
sk, vault, font = sys.argv[1:4]
sys.path.insert(0, sk + "/tools")
face = '@font-face { font-family: "PrashantHandwriting"; src: url(data:font/ttf;base64,%s) format("truetype"); }\n' % base64.b64encode(open(font, "rb").read()).decode()
open(vault + "/.obsidian/snippets/handwriting.css", "w").write(face + open(sk + "/app/style.css").read())
import obsidian_folders; obsidian_folders.colour(vault)
PY
cp "$SK/app/test_notes/"*.md "$V/Test/"
[ -f "$V/Review today.md" ] || cp "$SK/app/Review today.md" "$V/"
echo "installed app $(grep -o '"version": "[^"]*"' "$SK/app/manifest.json") into $V"
