"""Build the same notes for Obsidian: one Markdown file per note, written straight into the vault.

usage:  python make_obsidian_notes.py <notes module> <diagram dir> [vault dir]

The notes file is the same one make_video_notes.py reads. Differences in Obsidian:
  ("img", N)   -> the picture c_NNNN.jpg
  ("vid", N)   -> the video c_NNNN.mp4 (plays in the note)
  ("gif", N)   -> the moving picture c_NNNN.gif (GIFs move in Obsidian; Apple Notes ignores this item)
  ("live", w)  -> a live drawing from the Geometry Playground plug-in (w = distortion | triangulation | icp);
                  Apple Notes ignores this item
Learning items (Obsidian only; Apple Notes ignores them):
  ("quiz", [(question, answer), ...])        -> questions whose answers are folded shut until clicked
  ("exercise", [(task, solution), ...])      -> a task in the open, with its worked solution folded shut
  QUIZ_NOTES = ["18"] in the notes file      -> in those notes every bullet "<b>Question</b> answer" becomes a folded question

Links between notes (Obsidian only, made automatically):
  - "note 08", "notes 06 to 08" in the text become links to those notes of the same set;
  - NEEDS = {"11": ["07", "08"]} in the notes file gives a "Read first" line at the top of note 11;
  - every note ends with links to the note before, the note after and the map (first note).
Spaced review: every note ends with a "review" block (dates are kept by the plug-in), and the vault has a
"Review today" note that lists what is due.

Folders: a set goes into <vault>/<FOLDER>. Trials and tests go into <vault>/Test/<FOLDER>: set TEST = True in the
notes file, or pass --test. Each set folder gets its own colour in Obsidian's file list (COLOUR = "#2F80ED" in the
notes file picks one; otherwise the next free colour is taken). The colours are kept in .obsidian/folder-colours.json
and written into the handwriting.css snippet.

Notes land in <vault>/<FOLDER>/<title>.md, media in <vault>/media/. Nothing has to be imported: Obsidian shows
the files as soon as they are written, and running this again updates the notes in place.
"""
import importlib, os, re, shutil, sys

args = [a for a in sys.argv[1:] if a != "--test"]
mod, imgdir = args[:2]
vault = args[2] if len(args) > 2 else "/Users/prashantbhardwaj/ERA/Study Notes"
N = importlib.import_module(mod)
is_test = "--test" in sys.argv or getattr(N, "TEST", False)
set_name = re.sub(r'[\\/:*?"<>|#^\[\]]', " ", N.FOLDER).strip()
folder = os.path.join(vault, "Test", set_name) if is_test else os.path.join(vault, set_name)
media = os.path.join(vault, "media")
os.makedirs(folder, exist_ok=True); os.makedirs(media, exist_ok=True)


fname = os.path.relpath(folder, vault)
by_num = {t[:2]: t for t, _, _ in N.NOTES if t[:2].isdigit()}
titles = [t for t, _, _ in N.NOTES]
current = [None]


def link(num, shown=None):
    return "[[%s/%s|%s]]" % (fname, by_num[num], shown or num)


def note_refs(m):
    return m.group(1) + " " + re.sub(r"\d\d", lambda d: link(d.group(0)) if d.group(0) in by_num and by_num[d.group(0)] != current[0] else d.group(0), m.group(2))


def md(s):
    s = re.sub(r"<b>\s*(.*?)\s*</b>", r"**\1**", s)
    s = re.sub(r"<(?=[A-Za-z/!])", r"\\<", s)             # a stray "<word" must not be read as an HTML tag
    return re.sub(r"\b([Nn]otes?) (\d\d(?:(?:, | to | and )\d\d)*)", note_refs, s)


def embed(n, ext):
    name = "c_%04d.%s" % (n, ext); src = os.path.join(imgdir, name)
    assert os.path.exists(src), "missing " + src
    shutil.copy(src, os.path.join(media, name)); return "![[%s]]" % name


count = dict(img=0, vid=0, gif=0, live=0, quiz=0, exercise=0)
for title, part, items in N.NOTES:
    current[0] = title
    out = ["*%s: %s*  ·  *%s*" % (getattr(N, "SOURCE_LABEL", "From the video"), part, N.VIDEO), ""]
    needs = [n for n in getattr(N, "NEEDS", {}).get(title[:2], []) if n in by_num]
    if needs: out += ["**Read first.** " + ",  ".join(link(n, by_num[n]) for n in needs), ""]
    for kind, val in items:
        if kind == "sub": out += ["## " + md(val), ""]
        elif kind == "p": out += [md(val), ""]
        elif kind == "ul" and title[:2] in getattr(N, "QUIZ_NOTES", []):
            for v in val:
                m = re.match(r"<b>(.*?)</b>\s*(.*)", v)
                ans = re.sub(r"\(((?:\d\d)(?:, \d\d)*)\)\s*$", lambda r: "(note " + r.group(1) + ")", m.group(2)) if m else ""
                out += ["> [!question]- " + md(m.group(1)), "> " + md(ans), ""] if m else ["- " + md(v), ""]
            count["quiz"] += len(val)
        elif kind == "ul": out += ["- " + md(v) for v in val] + [""]
        elif kind == "quiz":
            for q, a in val: out += ["> [!question]- " + md(q), "> " + md(a), ""]
            count["quiz"] += len(val)
        elif kind == "exercise":
            for q, a in val: out += ["**Exercise.** " + md(q), "", "> [!success]- Solution", "> " + md(a).replace("\n", "\n> "), ""]
            count["exercise"] += len(val)
        elif kind in ("img", "vid", "gif"):
            out += [embed(val, {"img": "jpg", "vid": "mp4", "gif": "gif"}[kind]), ""]; count[kind] += 1
        elif kind == "live": out += ["```playground", val, "```", ""]; count["live"] += 1
        else: raise SystemExit("unknown item kind %r in %s" % (kind, title))
    i = titles.index(title); nav = []
    if i > 0: nav.append("Before: [[%s/%s|%s]]" % (fname, titles[i - 1], titles[i - 1]))
    if i + 1 < len(titles): nav.append("Next: [[%s/%s|%s]]" % (fname, titles[i + 1], titles[i + 1]))
    if i > 0: nav.append("Map: [[%s/%s|%s]]" % (fname, titles[0], titles[0]))
    if len(titles) > 1: out += ["## Where to go from here", ""] + ["- " + n for n in nav] + [""]
    out += ["```review", "```", ""]
    open(os.path.join(folder, title + ".md"), "w", encoding="utf-8").write("\n".join(out))
    print(title)
import obsidian_folders
obsidian_folders.colour(vault, fname, getattr(N, "COLOUR", None))
rt = os.path.join(vault, "Review today.md")
if not os.path.exists(rt):
    open(rt, "w", encoding="utf-8").write("**How it works.** Every note has two buttons at the bottom. \"I remembered it\" pushes the next review "
        "further away: 1 day, then 3, 7, 21, 60. \"I had to look\" brings it back to tomorrow. This page shows what to revise.\n\n```review-table\n```\n")
print("%d notes in %s | pictures %d, videos %d, moving pictures %d, live drawings %d, questions %d, exercises %d"
      % (len(N.NOTES), folder, count["img"], count["vid"], count["gif"], count["live"], count["quiz"], count["exercise"]))
