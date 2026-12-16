"""Folder colours in the Obsidian file list.

    python obsidian_folders.py                      show the folders and their colours
    python obsidian_folders.py "Point clouds - step by step" "#2F80ED"      set one

The colours are kept in <vault>/.obsidian/folder-colours.json and written as a block at the end of the
handwriting.css snippet (which is already switched on, so Obsidian shows a change at once).
"""
import json, os, re, sys

VAULT = "/Users/prashantbhardwaj/ERA/Study Notes"
CYCLE = ["#2F80ED", "#E8590C", "#12936B", "#8A4FD3", "#D62828", "#0E8FA8", "#B7791F", "#C2418F"]
FIXED = {"Test": "#8A8A8A", "media": "#B0B0B0"}
START, END = "/* folder colours: start (written by obsidian_folders.py) */", "/* folder colours: end */"


def colour(vault, folder=None, col=None):
    """Give 'folder' (path inside the vault) a colour, keep earlier choices, and rewrite the css block."""
    jp = os.path.join(vault, ".obsidian", "folder-colours.json")
    cols = json.load(open(jp)) if os.path.exists(jp) else {}
    cols.update({k: v for k, v in FIXED.items() if k not in cols})
    if folder and not folder.startswith("Test"):
        if col: cols[folder] = col
        elif folder not in cols:
            used = set(cols.values()); cols[folder] = next((c for c in CYCLE if c not in used), CYCLE[len(cols) % len(CYCLE)])
    json.dump(cols, open(jp, "w"), indent=1)
    rules = []
    for f, c in sorted(cols.items()):
        q = f.replace('"', '\\"')
        rules.append('.nav-folder-title[data-path="%s"] { color: %s; border-left: 4px solid %s; padding-left: 6px; }' % (q, c, c))
        rules.append('.nav-folder-title[data-path^="%s/"], .nav-file-title[data-path^="%s/"] { color: %s; }' % (q, q, c))
    cp = os.path.join(vault, ".obsidian", "snippets", "handwriting.css"); s = open(cp).read()
    s = re.sub(re.escape(START) + ".*?" + re.escape(END) + "\n?", "", s, flags=re.S).rstrip("\n") + "\n" + START + "\n" + "\n".join(rules) + "\n" + END + "\n"
    open(cp, "w").write(s); return cols


if __name__ == "__main__":
    a = sys.argv[1:]
    for f, c in sorted(colour(VAULT, a[0] if a else None, a[1] if len(a) > 1 else None).items()): print("%-40s %s" % (f, c))
