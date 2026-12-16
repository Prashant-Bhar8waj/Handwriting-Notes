# The notes app

What it can do, what changed, and what could be better. Any session that works on the app reads this first and adds a line after
every change. The how-to is in the skill: `SKILL.md` in this folder.

## What it is

- **This skill folder** (a git repository, on GitHub): the manual `SKILL.md`, the tools in `tools/`, the app in `app/`.
- **Sources of the notes** (`/Users/prashantbhardwaj/ERA/handwriting_font/`, local only): one `notes_<topic>.py` per set, plus scripts that draw its pictures.
- **Two builders:** `make_video_notes.py` makes files for Apple Notes. `make_obsidian_notes.py` writes into Obsidian.
- **The Obsidian folder:** `/Users/prashantbhardwaj/ERA/Study Notes/`.
- **The plug-in** (the live part): `app/main.js`, installed into the Obsidian folder by `scripts/install_app.sh`.
- **The look:** `app/style.css`. The handwriting font is added at install and is not in this repository.

## What a note can hold

| Item in the notes file | What you get | Apple Notes | Obsidian |
|---|---|---|---|
| `("sub" / "p" / "ul", ...)` | heading, paragraph, bullets | yes | yes |
| `("img", N)` | picture | yes | yes |
| `("vid", N)` | short video, plays on click | yes | yes |
| `("gif", N)` | moving picture | no | yes |
| `("live", "<word>")` | drawing with sliders or buttons | no | yes |
| `("live", "formula <name>")` | formula whose terms you can touch | no | yes |
| `("live", "view3d <scene>")` | 3D drawing you turn by dragging | no | yes |
| `("quiz", [(q, a)])` | question, answer folded shut | no | yes |
| `("exercise", [(task, solution)])` | task, solution folded shut | no | yes |
| automatic | links between notes, review buttons, Before / Next / Map | no | yes |

## What the plug-in knows (version 0.7.0)

- **Drawings:** distortion, triangulation, icp, undistort, pivot.
- **Formulas (30):** pinhole, depth, radial, kmatrix, extrinsic, back, tangential, fisheye, ucm, weak, rolling, port,
  box, depthdist, plane, pp, size, fpix, fxfy, sensor, aspect, aperture, light, blur, focus, dof, diffraction, snr,
  range, vignette.
- **3D scenes to turn (6):** parts, pinhole, frames, sphere, lens, cloud.
- **Formulas inside a 3D scene (2):** pinhole, depth.
- **Review:** `review` (two buttons per note), `review-list`, `review-table` (the note "Review today").

## The sets in Obsidian

| Folder | Notes | Colour | Source file |
|---|---|---|---|
| The camera itself | 14 | green | `notes_camera_itself_obsidian.py` |
| The camera - light and sharpness | 15 | purple | `notes_camera_light.py` |
| Camera models - the maths | 19 | orange | `notes_camera_model_maths_obsidian.py` |
| Point clouds - step by step | 13 | blue | `notes_point_clouds_steps.py` |
| Test | trials | grey | written by hand |

About 250 more notes exist only in Apple Notes (Python lessons, calibration, path tracer, tier 2, an internal set, structure
from motion and others). Their sources are in this folder and can be built into Obsidian when asked.

## Change log

- 2026-12-16 v0.1: first plug-in: distortion, triangulation, icp. Handwriting look in Obsidian.
- 2026-12-16 v0.2: formulas you can touch (pinhole, depth, radial). Spaced review with two buttons. Links between notes.
- 2026-12-16 v0.3: ten drawings for the camera model set. Folded questions and exercises in the builder.
- 2026-12-16 v0.4: ten drawings for "The camera itself".
- 2026-12-16 v0.5: nine drawings for light and sharpness.
- 2026-12-16 v0.6: fix: text that changes sits in boxes of fixed height, so drawings no longer jump. New: 3D drawings
  you turn by dragging. New: revision table. Folder colours. Test folder. Vault renamed to "Study Notes".
- 2026-12-16 v0.7: new look for all formulas (the user found them "not appealing"): terms as coloured chips with their
  number below, fractions stacked as in a book, coloured sliders, the result in its own box, a tinted line for the
  meaning. New: formulas inside a 3D scene (`formula3d pinhole`, `formula3d depth`); the chosen term glows in the scene.
- 2026-12-16: the tools and the app moved into the skill folder, which is now a git repository. The notes folder got
  its own local history. New: `scripts/install_app.sh`, `scripts/test_plugin.sh`, `scripts/restart_obsidian.sh`.

## Known weak spots

- Nobody but the user has seen the drawings in Obsidian. The test only proves that nothing throws an error.
- The fixed-height boxes may cut a very long text, or leave empty space under a short one.
- The 3D drawings exist only in `Test/Drag in 3D`, not in the sets.
- No zoom in the 3D drawings.
- Not tried on the iPhone.
- The plug-in is one file of about 750 lines. If it keeps growing, split it by set.
- Structure from motion and the older sets are not in Obsidian yet.

## Ideas not built

On top of the 3D scenes (offered to the user on 16 Dec 2026, none chosen yet):

- Two linked views: the 3D scene and, beside it, the picture the camera in the scene would take.
- Touchable formula inside a 3D scene: click a term, its part lights up in 3D.
- Real scan data in a scene (an Open3D scan exported to a small file), with the clean, thin out, floor and group steps as sliders.
- A play button: a method running step by step in 3D (a ray travelling, ICP rounds, a camera walking around a statue).
- Guess first, then reveal: click where you think the point lands, then see the answer.
- Zoom and pan; click a part to read what it is; a measure tool.
- WebGL drawing for clouds of 100 000 dots (the canvas drawing is fine up to a few thousand).

- Summary table of the content of each set (terms and formulas to know).
- Real scan data (Open3D) in the point cloud notes, in place of the made-up chair.
- Flashcards from the interview notes (files exist in `flashcards/`, no app chosen).
- A "what did I get wrong" list: notes where "I had to look" was pressed more than once.
