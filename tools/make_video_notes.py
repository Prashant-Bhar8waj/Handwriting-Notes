"""Build handwriting notes (one .rtfd per topic) from a notes file, for import into Apple Notes.

usage: make_video_notes.py <notes module, e.g. notes_python_objects> <image dir with c_<second>.jpg> <out dir> [family]
Uses the one main font (it changes letter shapes by itself). Colour replaces bold.
"""
import importlib, os, re, shutil, subprocess, sys
from PIL import Image
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
mod, imgdir, outdir = sys.argv[1:4]
FAMILY = sys.argv[4] if len(sys.argv) > 4 else "PrashantHandwriting"
N = importlib.import_module(mod)
os.makedirs(outdir, exist_ok=True)
# Notes shrinks sizes on import (21 -> 18, 23 -> 20, 32 -> 27), so these are set larger on purpose
SIZE, SUB_SIZE, TITLE_SIZE, SRC_SIZE = 21, 23, 32, 15
TITLE, SUB, LEAD, SOURCE = "#2F80ED", "#E8590C", "#12936B", "#8A8A8A"
GAP = "<div><br></div>\n"
HEAD = ('<html><head><meta charset="utf-8"><style>body{font-family:Helvetica;font-size:%dpx} '
        'h1{color:%s;font-size:%dpx;font-weight:normal} .sub{color:%s;font-size:%dpx} '
        '.lead{color:%s} .src{color:%s;font-size:%dpx}</style></head><body>'
        % (SIZE, TITLE, TITLE_SIZE, SUB, SUB_SIZE, LEAD, SOURCE, SRC_SIZE))
cmap = TTFont(os.path.join(HERE, FAMILY + ".ttf")).getBestCmap()
missing = set()


def esc(s):
    s = re.sub(r"<b>(.*?)</b>", lambda m: "\x01" + m.group(1) + "\x02", s)
    missing.update(c for c in s if ord(c) > 32 and c not in "\x01\x02" and ord(c) not in cmap)
    s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return s.replace("\x01", '<span class="lead">').replace("\x02", "</span>")


total = 0
for title, part, items in N.NOTES:
    out, names = [], []
    for kind, val in items:
        if kind == "sub":
            out.append(GAP * 2 + '<div class="sub">%s</div>\n' % esc(val) + GAP)
        elif kind == "p":
            out.append("<div>%s</div>\n" % esc(val) + GAP)
        elif kind == "ul":
            out.append("<ul>\n%s</ul>\n" % "".join("<li>%s</li>\n" % esc(v) for v in val) + GAP)
        elif kind in ("img", "vid"):      # "vid": a short video c_NNNN.mp4 (plays on click in Notes); c_NNNN.jpg gives its size
            n = "c_%04d.%s" % (val, "jpg" if kind == "img" else "mp4")
            names.append(n)
            out.append('<p><img src="%s"></p>\n' % n + GAP)
    inner = ('<h1>%s</h1>\n<div class="src">%s: %s</div>\n<div class="src">%s</div>\n%s%s'
             % (esc(title), getattr(N, "SOURCE_LABEL", "From the video"), esc(part), N.VIDEO, GAP, "".join(out)))
    hpath = os.path.join(outdir, title + ".html")
    open(hpath, "w", encoding="utf-8").write(HEAD + inner + "</body></html>")
    rtfd = os.path.join(outdir, title + ".rtfd")
    if os.path.exists(rtfd):
        shutil.rmtree(rtfd)
    subprocess.run(["textutil", "-convert", "rtfd", "-output", rtfd, hpath], check=True)
    os.remove(hpath)
    tp = os.path.join(rtfd, "TXT.rtf")
    rtf = open(tp, encoding="latin-1").read()
    rtf = re.sub(r"(\\f\d+)\\f[a-z]+\\fcharset\d+ ([^;]+);", lambda m: "%s\\fnil\\fcharset0 %s-Regular;" % (m.group(1), FAMILY), rtf)
    it = iter(names)

    def rep(_):
        n = next(it)
        src = os.path.join(imgdir, n)
        still = src[:-3] + "jpg"
        w, h = Image.open(still).size if os.path.exists(still) else (640, 360)
        dw = min(w, 640)
        shutil.copy(src, os.path.join(rtfd, n))
        return "\\NeXTGraphic %s \\width%d \\height%d" % (n, dw * 20, round(h * dw / w) * 20)

    rtf, cnt = re.subn(r"\\NeXTGraphic Attachment\.png \\width\d+ \\height\d+", rep, rtf)
    assert cnt == len(names), (title, cnt, len(names))
    open(tp, "w", encoding="latin-1").write(rtf)
    ph = os.path.join(rtfd, "Attachment.png")
    if os.path.exists(ph):
        os.remove(ph)
    total += cnt
    print("%-50s images %2d" % (title, cnt))
print("total images:", total, "| characters not in the font:", "".join(sorted(missing)) or "none")
