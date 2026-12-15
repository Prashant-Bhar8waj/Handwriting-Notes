#!/bin/zsh
# Opens every .rtfd note of one folder in Apple Notes, in ONE call, so Notes shows a single Import dialog.
# usage: import_to_notes.sh <folder with .rtfd notes> [--force]
# Without --force it refuses when "Imported Notes" still holds notes, so that two sets do not get mixed.
dir="$1"; force="$2"
[ -d "$dir" ] || { echo "no such folder: $dir"; exit 2; }
n=$(osascript -e 'tell application "Notes" to if exists folder "Imported Notes" then
return (count of notes of folder "Imported Notes")
else
return 0
end if')
if [ "$n" != "0" ] && [ "$force" != "--force" ]; then
  echo "HOLD: 'Imported Notes' still holds $n notes. Ask the user to move them first, or run again with --force if they want the sets together."
  exit 1
fi
args=(); for f in "$dir"/*.rtfd; do args+=("$f"); done
[ ${#args[@]} -gt 0 ] || { echo "no .rtfd notes in $dir"; exit 2; }
open -a Notes "${args[@]}"
echo "opened ${#args[@]} notes in Notes (waiting in Imported Notes before: $n). The user must click Import."
