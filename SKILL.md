---
name: handwriting-notes
description: Prashant's study notes system. Makes notes in his own handwriting font, with hand-drawn style diagrams, short videos, real 3D scans, formulas you can touch and drawings you can turn, for Apple Notes and for Obsidian; and it is also the manual for the notes app itself. Use this from ANY folder whenever the user asks to "make notes", "detailed notes", "easy notes", "one page notes", "notes on <topic>", "notes from this video / link / article / repo", "notes the same way", "interactive notes", "put it in Obsidian", wants an existing set made simpler, deeper or better illustrated, OR wants to improve, fix or extend the notes app: the Obsidian plug-in, a live drawing, a formula widget, the review table, folder colours, the look of the notes, the builders. Use it even if they do not mention the font, Apple Notes or Obsidian.
---

# Handwriting notes

## Start here (this works from any folder)

Everything has a fixed home, so it does not matter where the session was opened. `<skill>` below means the folder
this file is in (the base directory of this skill). Other
folders' sessions do not load the ERA project memory, so the rules that matter are repeated in this file.

| What | Where |
|---|---|
| This skill = the notes system: manual, tools, the app. A git repository; the only part that goes to GitHub | `<skill>/` |
| Tools: the two builders and the drawing kits (linked into the notes folder by name) | `<skill>/tools/` |
| Sources of every set, the font, drawn diagrams. Local only, never pushed | `/Users/prashantbhardwaj/ERA/handwriting_font/` |
| What the app can do, its change log, open ideas | `<skill>/NOTES_APP.md` (read it first, update it after every change) |
| The Obsidian notes (the vault) | `/Users/prashantbhardwaj/ERA/Study Notes/` |
| The app: Obsidian plug-in, SOURCE (edit here) | `<skill>/app/main.js` and `manifest.json` |
| The app as installed (never edit, it is overwritten) | `/Users/prashantbhardwaj/ERA/Study Notes/.obsidian/plugins/geometry-playground/` |
| The look, SOURCE (edit here): colours, sizes, callouts | `<skill>/app/style.css` (the font and folder colours are added at install) |
| Review dates | `data.json` in the installed plug-in folder (never overwrite it) |
| Helpers of this skill | `<skill>/scripts/` |
| Python for notes | `/Users/prashantbhardwaj/ERA/.venv/bin/python3` |
| Python for videos, real scans, GPU renders | `/Users/prashantbhardwaj/ERA/videos/.venv/bin/python` |

Run the builders from inside `/Users/prashantbhardwaj/ERA/handwriting_font/` (they import each other by name). The tool files
there are links into this skill's `tools/` folder: edit a tool and both places change. A new tool file goes into `tools/`
and gets a link: `ln -s <skill>/tools/<file> /Users/prashantbhardwaj/ERA/handwriting_font/<file>`.

### The user's standing rules

- Short sentences, plain words, every term defined the first time. The user teaches, and learns best that way.
- Do not remake, convert or re-import an existing set unless the user says so. New sets and new features are fine when asked.
- Nothing cursive or slanted. Obsidian notes use the Apple Notes colours (title blue, headings orange, lead-ins green, source line grey).
- Trials go into `Test/` in the vault (Apple Notes: titles starting with "T"), never next to real notes.
- For anything with depth, the default picture is a 3D scene the user can turn by dragging (`view3d`). The user said on
  16 Dec 2026: "lets follow the drag scene kind of pictures from now on". This is for new notes and new sets; existing
  sets still change only when the user says so. Keep a still picture beside it, so the note also works in Apple Notes.
- No sound in notes for now. The iPhone is not needed for now.
- Never invent a number: compute it, or mark it as made up. Mark things from memory as such.
- Apple Notes: never move notes with pictures by script, never mix two sets in "Imported Notes" (see the import section).
- Company-internal material stays in the user's own notes and is marked internal.
- `pip install` is blocked for the assistant here: give the user the command to run.
- Git: commit only when the user asks. No AI attribution anywhere: no co-author line in commit messages, no AI or
  assistant names in the repository's files or on GitHub. The user asked for this on 16 Dec 2026. Two repositories. This skill folder: remote on the user's personal GitHub
  (never a company account), commit identity as in `~/ERA/blog`. The notes folder `handwriting_font`: local history
  only. The user said: "dont push the notes but only github skills". Never add a remote to the notes folder, and
  never copy note content, the handwriting font or company-internal material into this skill folder.
- End with the fixed report at the bottom of this file: what is ready, what the user must do, where to be careful, what was not checked.

### Working on the notes app itself (features and fixes)

The "app" is the Obsidian plug-in plus the style snippet plus the two builders. The user wants to keep improving it.

1. Read `NOTES_APP.md`: what exists, what changed last, what is known to be weak.
2. Make the change in `app/main.js` (or `app/style.css`, or a builder in `tools/`). Keep the plug-in self-contained: no network, no file
   access except its own `data.json`. Keep changing text in boxes of fixed height. Raise `version` in `app/manifest.json`.
3. Test without Obsidian: `<skill>/scripts/test_plugin.sh`. It runs every drawing, slider,
   button, drag and review block against a stand-in page. A new widget, scene or block must be added to
   `scripts/test_plugin.js` so it is covered too. The test cannot see the picture: it only proves nothing throws.
4. Install and show it: `scripts/install_app.sh`, then `scripts/restart_obsidian.sh "Test/<note>"` (a plug-in change
   only loads when Obsidian starts). Trial notes live in `app/test_notes/` and are copied to `Test/` by the install. A new kind of drawing goes into a note in `Test/` first; it moves into the sets only
   when the user says so.
5. Write one line into the change log in `NOTES_APP.md`, and update this file if a new word, item kind or rule was added.
   When the user asks to commit: commit in this skill folder, tag the version (`v0.7.0`), and push if they ask.
6. Say plainly that you did not see it in Obsidian, and ask the user what looks wrong. Their eyes are the real test:
   every layout problem so far (overlapping labels, text that pushed the drawing down) was found that way.

The user studies from notes written in their own handwriting font. A set of notes is a small Python file with the
text, a second small Python file that draws the diagrams, and two builders that read the same notes file: one makes
`.rtfd` files for Apple Notes, the other writes Markdown straight into an Obsidian vault. Everything lives in
`/Users/prashantbhardwaj/ERA/handwriting_font/`.

Two Pythons:
- Notes builders and plain diagrams: `/Users/prashantbhardwaj/ERA/.venv/bin/python3` (matplotlib, Pillow, fontTools).
- Diagram scripts that make videos, use real scans or the GPU renderer: `/Users/prashantbhardwaj/ERA/videos/.venv/bin/python`
  (adds cv2, Open3D, moderngl, kokoro-onnx). It lives in a permanent folder on purpose: an earlier copy in /tmp was
  cleaned away by macOS. `pip install` has been blocked for the assistant in this setup, so if a library is missing, give the
  user the exact command to run themselves.

## Where the notes go

- **Apple Notes** is where the existing sets live (about 250 notes). Still pictures and short videos work there.
- **Obsidian** (vault `/Users/prashantbhardwaj/ERA/Study Notes`, tried on the Mac on 16 Dec 2026, "everything works")
  shows the same notes in the handwriting font and adds live drawings with sliders and moving GIFs. No import step.
  The user does not need the iPhone for now and has not moved their notes over.
- Default: build for Apple Notes as before. Also write the set into Obsidian when it has live drawings, or when the
  user asks for Obsidian or "interactive" notes. Building both from one notes file costs nothing, so when in doubt do both
  and say so.

## The steps

1. **Settle the scope.** Topic, source, and level. Levels the user has asked for: *detailed* (worked numbers, "what
   people mix up", 15 to 20 notes) and *easy* (plain pictures, almost no formulas, about 10 notes). If the request
   leaves it open, default to detailed. If a detailed set of the same topic already exists, an easy set should reuse
   its diagrams. If part of the topic is already covered by an existing set, say so and make only the rest.
2. **Get the facts.** From the source the user gave. For a video: captions with `youtube_transcript_api`, frames only
   if screenshots are wanted, and delete the downloaded video afterwards (standing instruction). For code or a long
   document: read it, or have one agent read it and report. For general knowledge: write from what you know and say so.
3. **Draw the diagrams** (`<topic>_diagrams.py`), look at them, fix overlaps. Choose the kind of picture per idea
   (see "Better pictures").
4. **Write the notes** (`notes_<topic>.py`).
5. **Build**, and fix any character the font lacks.
6. **Import** into Apple Notes with the helper script, and/or write the set into Obsidian.
7. **Report** in the fixed shape at the end of this file.

## The notes file

`/Users/prashantbhardwaj/ERA/handwriting_font/notes_<topic>.py`:

```python
FOLDER = "Point clouds"                       # shown under the title of every note
VIDEO = "Point clouds, step by step, with worked numbers"   # one source line
SOURCE_LABEL = "Topic"                        # "From the video" is the default; use "Topic" for non-video sets

NOTES = [
    ("01 What a point cloud is", "The basics", [          # (title, topic line, items)
        ("p", "<b>In one sentence.</b> A point cloud is a list of points in space."),
        ("img", 901),                                      # diagram c_0901.jpg
        ("sub", "What a point can carry"),                 # orange sub-heading
        ("ul", ["<b>Position.</b> X, Y, Z.", "<b>Colour.</b> Red, green, blue."]),
    ]),
]
```

Rules that come from how the builder and Notes behave:
- Items are `("sub", text)`, `("p", text)`, `("ul", [text, ...])`, `("img", number)`, `("vid", number)`, and for
  Obsidian only `("gif", number)` and `("live", word)`. The Apple Notes builder skips the last two silently, so a note
  must still make sense without them: keep a still picture of the same idea next to every `gif` and `live`.
- `<b>...</b>` marks a short lead-in; it is shown in green, not bold. Start most paragraphs and bullets with one.
- Titles start with a two-digit number and contain no colon (Notes uses the title as a file name). Use " - " instead.
- Write `<` and `>` as plain characters. The font has no Greek letters, no ellipsis, no arrows, no superscripts:
  write "pi", "squared", "degrees". The build prints any missing character; fix it and build again.
- Good models to read before writing: `notes_point_clouds.py` (detailed), `notes_point_clouds_easy.py` (easy),
  `notes_camera_calibration_deep.py` (detailed, with fill-in blanks).

## How to write them

The user teaches, and learns best from short sentences and plain words with every term defined. Write for that reader.

- **Detailed sets.** One idea per note. Start from a question or a one-sentence answer. Give a worked example with real
  numbers for every idea, and compute the numbers (in the diagram script or a quick check), do not estimate them.
  Keep one running example across the set; for camera topics it is the 640 x 480 camera with f = 800 and centre
  (320, 240). End most notes with "What people mix up". Close the set with a mix-up list, a cheat sheet, and
  one-sentence answers.
- **Easy sets.** One everyday picture per idea (paint dots on a chair, a pencil standing on a flat hand). Almost no
  formulas. A note on what the thing is used for. A last note with the whole topic in ten lines and a plain word list.
- First note is a map of the set.
- Say only what the source or solid knowledge supports. Mark things given from memory (paper names, years) as such,
  and mark your own readings as "my observation". Never invent a number; label made-up example numbers as made up.
- Company-internal material (for example an employer's code): keep it to the user's own notes, mark the set as internal,
  and give each note a "safe to say" line. Do not put it into videos or anything meant for others.

## The diagrams

`/Users/prashantbhardwaj/ERA/handwriting_font/<topic>_diagrams.py`, using the shared kit:

```python
from diagram_kit import *            # fig, save, line, arrow, txt, dot, cam, box, axes, unit, lerp, colours, numpy as np
f, ax = fig()                        # area 16 wide, 9 high
box(ax, 2, 3, 4, 2, "a box", BLUE); arrow(ax, (6, 4), (10, 4)); txt(ax, 8, 8.3, "title line", size=13.5)
save(f, 1001)                        # -> c_1001.jpg
```

- Numbers: each set takes its own hundred. Used so far: 0001-0017, 0101-0115, 0201-0217, 0301-0313, 0401-0411,
  0501-0518, 0601-0615, 0701-0717, 0801-0809, 0901-0914, 1001-1024, 1101-1126, 1201-1215, 1301-1302, 1401-1405, 1601-1624. Take the next free hundred (check the newest
  `*_diagrams.py` first).
- Aim for one diagram per note where a picture helps; 10 to 18 for a detailed set.
- Text does not wrap and is not clipped: keep every label inside 0..16, break long captions with `\n`, text size 12 to 14.
- Colours carry meaning consistently: BLUE and ORANGE for two things compared, GREEN good/result, RED wrong/warning.
- Always look before using them:

```bash
cd /Users/prashantbhardwaj/ERA/handwriting_font
PY=/Users/prashantbhardwaj/ERA/.venv/bin/python3
$PY <topic>_diagrams.py video_notes/<name>/diagrams
$PY <skill>/scripts/sheet.py video_notes/<name>/diagrams <scratch>/sheet
```

  Read the sheets, fix overlapping and cut-off labels, redraw, and look again. Expect one or two rounds.

## Better pictures

The user could not follow an early set that had only flat sketches, and asked how to make notes better. These five
kinds were tried with them on 16 Dec 2026. Pick per idea; a set normally mixes several.

| Kind | Use it for | Apple Notes | Obsidian |
|---|---|---|---|
| Sketch | a single relation, a formula with its picture | yes | yes |
| Step strip | a method that runs in steps: the same drawing as 3 or 4 frames side by side, with the number that changes under each | yes | yes |
| 3D view | anything that has depth: near dots bigger and darker, drawn back to front | yes | yes |
| Real scan | point clouds and 3D topics: show the method on real data, not a made-up shape | yes | yes |
| Short video | motion that carries the idea: something turning in 3D, a method running in rounds, a camera moving | yes, plays on click | yes |
| Moving GIF | the same, looping by itself | no, stays still | yes |
| Live drawing | "what happens if I change this": a slider or button the user works themselves | no | yes |
| Drawing to turn | anything in 3D that is hard to read from one side: press and drag turns the view | no | yes |

No sound in notes for now (the user's choice).

**Step strip and 3D view of made-up shapes:** see `notes_trial_assets.py` (`draw_icp`, `scatter3d`).

**Real scans (Open3D):** `cloud_kit.py`, run with the videos Python.

```python
from diagram_kit import *
from cloud_kit import *                    # sample_scan, arrays, view, cloud, turning
pc = sample_scan(0).voxel_down_sample(0.03)        # a real room corner with a chair; scans 0, 1, 2 overlap (for ICP)
plane, on = pc.segment_plane(0.02, 3, 1000)        # any Open3D step works here: remove_statistical_outlier,
P, C = arrays(pc)                                  # cluster_dbscan, registration_icp, estimate_normals
f, ax = fig(); cloud(ax, P, C, cx=8, cy=4.3, scale=3.3, azim=215, elev=25); save(f, 1501)
save_video(turning(P, C, "a real scan, turning"), 1502, fps=11)
```

  The sample data sits in `scan_data/` (27 MB, already downloaded). In it Y points down. Print the real counts
  (dots before and after each step) and use those numbers in the notes; say in the notes that it is Open3D sample data.
  Open3D's own windows and off-screen renderer are not used: `cloud()` draws the dots with matplotlib so the picture
  matches the other diagrams. Keep a drawn cloud under about 15 000 dots (thin it first), or the picture gets slow and heavy.

**Short videos:** build frames with `grab(f)` and write them with `save_video(frames, NNNN, fps)` (both in
`diagram_kit.py`). This makes `c_NNNN.mp4` and a still `c_NNNN.jpg`. In the notes: `("vid", NNNN)`. Keep each video
small: 640 x 360, 5 to 15 seconds, about 1 MB, because Apple Notes syncs to iCloud. A video shows nothing until it is
clicked and does not print, so put a still or a step strip of the same idea beside it.

**Moving GIFs:** `write_gif` in `notes_trial_assets.py`. Obsidian only: `("gif", NNNN)`.

**Live drawings:** see the next section.

## Obsidian

```bash
$PY make_obsidian_notes.py notes_<topic> video_notes/<name>/diagrams          # vault is the default argument
```

- Notes land in `<vault>/<FOLDER>/<title>.md`, media in `<vault>/media/`. Obsidian shows them at once, and running the
  command again updates the notes in place. No dialog, nothing for the user to click.
- The handwriting look comes from `app/style.css` in this skill folder; `scripts/install_app.sh` adds the font and
  writes it to `<vault>/.obsidian/snippets/handwriting.css`. It uses the same
  colours as the Apple Notes sets (title blue, headings orange, lead-ins green, source line grey) and shows nothing
  slanted: the user asked for no cursive. Change looks there, not in the note files. If the font file changes, rebuild it.
- Do not remake, convert or re-import an existing set unless the user says so. Offer once at most.
- Live drawings come from a small plug-in written for this vault:
  `app/main.js` in this skill folder (installed into the vault by `scripts/install_app.sh`). In a notes file: `("live", "icp")`. Words so far:
  `distortion` (bend a grid with k1), `triangulation` (depth from two photos, step and depth sliders), `icp` (line up
  two scans round by round).
- **Formulas you can touch** (the user asked for interactive maths on 16 Dec 2026: "formula each terms visualize ...
  how they work intuitively"): `("live", "formula pinhole")`, `"formula depth"`, `"formula radial"`. Each term of the
  formula is coloured, has a slider, and thickens its own part of the drawing; one line says what the term means. A new
  formula is one entry in `FORMULAS` in `main.js`: `left`, `parts`, `terms` (key, range, start value, meaning),
  `result(v)` and `draw(...)`. Give every term a visible thing in the drawing, and put "Guess first" questions under it.
- **Words the plug-in knows** (16 Dec 2026): `distortion`, `triangulation`, `icp`, `undistort`,
  `pivot`, and
  `formula pinhole | depth | radial | kmatrix | extrinsic | back | tangential | fisheye | ucm | weak | rolling | port |
  box | depthdist | plane | pp | size | fpix | fxfy | sensor | aspect |
  aperture | light | blur | focus | dof | diffraction | snr | range | vignette`. Reuse a word in a new set before writing a new one.
  Test a changed `main.js` outside Obsidian before telling the user: run every formula and control against a stand-in
  page with `osascript -l JavaScript` (stub `document.createElement`, a Proxy for the canvas context). After a plug-in
  change Obsidian must be restarted (quit and reopen; `osascript -e 'quit app "Obsidian"'` then `open "obsidian://open?vault=Study%20Notes&file=..."`).
- **Drawings you can turn** (asked for on 16 Dec 2026: "diagrams which are like drag in 3d"): `("live", "view3d <scene>")`
  with scenes `parts | pinhole | frames | sphere | lens | cloud`. Press and drag turns the view; some scenes have
  sliders. A new scene is one entry in `SCENES` in `main.js`: `title`, `target`, `dist`, `sliders`, and `build(v, C, cache)`
  that returns `{items, text, ok}`; items are lines, points, see-through polygons and labels in 3D (z up).
  The user called these "perfect" and made them the default for 3D ideas (see the standing rules). Use one wherever a set has a 3D idea; keep a still picture or GIF beside it for
  Apple Notes. Try a new scene in a note in `<vault>/Test/` first.
- **Formula inside a 3D scene:** `("live", "formula3d pinhole")` or `"formula3d depth"`. An entry in `FORMULAS3D` is like
  a formula entry, but with `target`, `dist` and `scene(v, C, cc)` that returns 3D items; give every item that belongs
  to a term `key: '<term>'` so it glows when the term is chosen. Prefer this over a flat formula drawing for new notes
  whenever the idea has depth.
- **How a formula looks** (redone in v0.7 after the user said the formulas were "not appealing"): each term is a coloured
  chip with its current number below it; a division is written as a stacked fraction with `{frac: [[top parts], [bottom
  parts]]}`; the result sits in its own box; the slider of a term has the term's colour. Write the result text as
  "<number and unit>   <sentence>" with three spaces between: the first part goes into the box.
- **Nothing may jump when a value changes** (the user's complaint: text wrapped to a new line and pushed the drawing
  down). Every text that changes with a slider sits in a box of fixed height. Keep that when adding widgets.
- **Revision table:** the vault note "Review today" holds a `review-table` block: what to revise now, a count per set,
  and every note with its state, last read and round.
- **Learning items** (the user asked for "best possible changes that can be done for learning"):
  `("quiz", [(question, answer), ...])` gives questions with the answer folded shut; `("exercise", [(task, solution), ...])`
  gives a task with numbers and a folded worked solution (compute every answer); `QUIZ_NOTES = ["18"]` turns a whole
  interview note into folded questions. Under every live drawing put two or three "Guess first" / "Find out" bullets:
  predicting before dragging is what makes it stick. Per note aim for: the explanation, one thing to touch or watch,
  2 or 3 check questions, 1 or 2 exercises.
- **An Obsidian version of an existing set** is a small extra file that imports the Apple Notes source and adds items
  per note, so the Apple source is not touched. Model: `notes_camera_model_maths_obsidian.py` (ADD dict: "live" and
  "end" per note) with `camera_model_live_assets.py` (GIFs and GPU 3D renders through `~/ERA/videos/explainer/engine3d.py`;
  the shared helper is `scene_kit.py`: `shot`, `swing`, colours; white background, labels in the handwriting font).
  Second model: `notes_camera_itself_obsidian.py` with `camera_itself_live_assets.py`. A NEW set needs no second file:
  put `gif`, `live`, `quiz` and `exercise` items straight into the one notes file (model: `notes_camera_light.py` with
  `camera_light_diagrams.py`); the Apple Notes builder skips them. Look at one frame of every
  GIF before using it; 3D labels overlap easily.
- **Links between notes** are made by the Obsidian builder: "note 08" or "notes 06 to 08" in the text become links;
  `NEEDS = {"11": ["07", "08"]}` in the notes file gives a "Read first" line; every note ends with Before / Next / Map.
- **Spaced review:** the builder ends every note with a `review` block (two buttons: "I remembered it" moves the next
  review out through 1, 3, 7, 21, 60 days; "I had to look" brings it back to tomorrow). The vault note "Review today"
  lists what is due. Dates are stored in the plug-in's own `data.json`, so rebuilding a set does not lose them.
- To add a live drawing: write one more function in `main.js` in the style of the others (canvas + `slider()` /
  `button()` + one read-out line, colours from `palette()`, redraw through `watch()`), add its word in `onload`, check
  the file still loads (there is no node on this Mac; use `osascript -l JavaScript -e` to read the file and run it
  through `new Function('require', 'module', src)` with a stub `require` that returns `{Plugin: function(){}}`), then ask the user to switch the plug-in
  off and on in Settings, Community plugins, or restart Obsidian. The plug-in must stay self-contained: no network, and no
  file access except its own `data.json` (review dates), because the user trusted it on that basis. Tell the user
  whenever that changes.
- The same drawings also exist as a web page (`interactive/geometry_playground.html`, published as the artifact
  "Geometry Playground"). A drawing built for a page can be moved into the plug-in and the other way round; the
  drawing code is the same.
- Apple Notes itself cannot run code or be modified to do so. Do not try.

## Keeping things tidy

The user asked on 16 Dec 2026: "if you test something always import it in test folder", and wants the notes organised.

- **Tests and trials never go next to real notes.**
  - Obsidian: `TEST = True` in the notes file (or `--test` on the builder) puts the set into `<vault>/Test/<FOLDER>/`.
    A single hand-written trial note goes straight into `<vault>/Test/`.
  - Apple Notes: an import cannot choose its folder (everything lands in "Imported Notes"). So give a test set
    `FOLDER = "Test"` and titles that start with "T", and tell the user to drag them into their own Test folder or
    delete them after looking.
- **Vault layout:** one folder per set at the top level, `Test/` for trials, `media/` for pictures and videos,
  and the note "Review today" at the top. Do not move or rename an existing set folder on your own: links and review
  dates use the path.
- **Folder colours:** yes, Obsidian folders can be coloured, through the style snippet. Each set folder gets a colour
  in the file list automatically when it is built (`COLOUR = "#2F80ED"` in the notes file picks one). To change one
  later: `$PY obsidian_folders.py "<folder>" "#E8590C"`; with no arguments it lists the folders and colours. Test is
  grey. Apple Notes has no folder colours.

## Build

```bash
cd /Users/prashantbhardwaj/ERA/handwriting_font
$PY make_video_notes.py notes_<topic> video_notes/<name>/diagrams video_notes/<name>
```

The last line must say `characters not in the font: none`. The set's durable home is `video_notes/<name>/`.

## Import into Apple Notes

```bash
<skill>/scripts/import_to_notes.sh /Users/prashantbhardwaj/ERA/handwriting_font/video_notes/<name>
```

- The script opens all notes in one call, so Notes shows one Import dialog. The user clicks Import and drags the notes
  into a folder themselves. Do not move notes with a script: notes with pictures end up in Recently Deleted.
- It refuses (prints HOLD) while "Imported Notes" still holds notes. The user once got two sets mixed and asked for
  this. Then tell them to move the waiting notes and say "import"; if they say import anyway, run it with `--force`
  and tell them how to tell the two sets apart (titles, or sort by date created).
- Internal material: remind the user that Notes may sync to iCloud.

## The report

End with a short report in this shape (plain words, no jargon):

1. One line: what is ready, how many notes and diagrams, whether the import dialog is open, and whether the set is
   also in Obsidian.
2. **What you need to do** (click Import, move the notes, fill in blanks if any).
3. A table of the notes with the worked example or picture in each.
4. **Where to be careful**: things from memory, made-up example numbers, rules of thumb, your own judgement calls,
   where the notes differ from the source.
5. **Not checked**: what you did not verify (for example: not opened in Notes, source not re-read, could not listen).
6. Links to the two files and the folder.
