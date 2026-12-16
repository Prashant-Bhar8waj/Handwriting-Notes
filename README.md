# handwriting-notes

A skill for an AI coding assistant that makes study notes in the user's own handwriting font and runs a small notes app inside
Obsidian: formulas you can touch, 3D drawings you can turn, moving pictures, questions with folded answers, exercises,
links between notes and spaced review.

This repository is the system, not the notes. Note content, drawn diagrams and the handwriting font stay on the
user's Mac and are not part of it.

## What is here

| Folder | What |
|---|---|
| `SKILL.md` | The manual the assistant reads: how to make a set of notes, the rules, how to work on the app |
| `NOTES_APP.md` | What the app can do, the change log, known weak spots, ideas not built |
| `tools/` | The builders (`make_video_notes.py` for Apple Notes, `make_obsidian_notes.py` for Obsidian) and the drawing kits |
| `app/` | The Obsidian plug-in (`main.js`), the look (`style.css`), trial notes |
| `scripts/` | Install the app, test the plug-in without Obsidian, restart Obsidian, import into Apple Notes |

## Working on it

```bash
scripts/test_plugin.sh        # runs every drawing, slider, drag and review block against a stand-in page
scripts/install_app.sh        # copies the app into the Obsidian folder and builds the style with the local font
scripts/restart_obsidian.sh "Test/Drag in 3D"
```

The paths in `SKILL.md` and the scripts are those of one Mac. `install_app.sh` reads `NOTES_VAULT`, `NOTES_FONT` and
`NOTES_PYTHON` from the environment if they are set.

## Versions

See the change log in `NOTES_APP.md`. Versions before 0.6.0 were not kept in git.
