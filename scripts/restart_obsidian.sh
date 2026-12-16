#!/bin/bash
# Quits Obsidian and opens it again, so a changed plug-in is loaded. Optional argument: a note to open, as a path
# inside the vault without ".md", for example  "Test/Drag in 3D".
osascript -e 'quit app "Obsidian"'
for i in 1 2 3 4 5 6 7 8 9 10; do pgrep -f "Obsidian.app/Contents/MacOS/Obsidian" >/dev/null || break; /bin/sleep 1; done
if [ -n "$1" ]; then
  enc=$(/usr/bin/python3 -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$1")
  open "obsidian://open?vault=Study%20Notes&file=$enc"
else
  open -a Obsidian
fi
echo "Obsidian restarted"
