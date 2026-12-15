"""Shared helpers for note diagrams drawn in the handwriting font.

In a diagram script:

    from diagram_kit import *          # run as:  python <topic>_diagrams.py <out dir>
    f, ax = fig()                      # drawing area 16 wide, 9 high
    line(ax, (1, 1), (5, 4)); arrow(ax, (5, 4), (9, 4), c=BLUE); dot(ax, (9, 4), RED)
    txt(ax, 8, 8.3, "a title line", size=13.5)
    save(f, 1001)                      # writes c_1001.jpg into the out dir

The notes then show it with ("img", 1001).
"""
import os, sys
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager
from matplotlib.patches import Rectangle, Circle, Ellipse, Polygon, FancyArrowPatch, Arc, Wedge

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else "."
os.makedirs(OUT, exist_ok=True)
font_manager.fontManager.addfont(os.path.join(HERE, "PrashantHandwriting.ttf"))
plt.rcParams["font.family"] = font_manager.FontProperties(fname=os.path.join(HERE, "PrashantHandwriting.ttf")).get_name()
INK, BLUE, ORANGE, GREEN, RED, GREY, WATER, GLASS = "#222222", "#2F80ED", "#E8590C", "#12936B", "#D62828", "#9A9A9A", "#DCEEFB", "#BFD7EA"
LIGHT, WALL = "#F2C94C", "#DDDDDD"


def fig(w=8.0, h=4.5, xlim=(0, 16), ylim=(0, 9)):
    f, ax = plt.subplots(figsize=(w, h), dpi=160)
    ax.set_xlim(*xlim); ax.set_ylim(*ylim); ax.set_aspect("equal"); ax.axis("off")
    f.subplots_adjust(0.01, 0.01, 0.99, 0.99)
    return f, ax


def save(f, n):
    from PIL import Image
    p = os.path.join(OUT, "c_%04d.png" % n)
    f.savefig(p, facecolor="white"); plt.close(f)
    Image.open(p).convert("RGB").save(p[:-3] + "jpg", quality=93); os.remove(p)


def line(ax, a, b, c=INK, lw=1.8, ls="-", z=2):
    ax.plot([a[0], b[0]], [a[1], b[1]], color=c, lw=lw, ls=ls, zorder=z, solid_capstyle="round")


def arrow(ax, a, b, c=INK, lw=1.8, style="-|>", ms=14):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle=style, mutation_scale=ms, color=c, lw=lw, zorder=3, shrinkA=0, shrinkB=0))


def txt(ax, x, y, s, c=INK, size=14, ha="center", va="center", rot=0):
    ax.text(x, y, s, color=c, fontsize=size, ha=ha, va=va, rotation=rot, zorder=6)


def dot(ax, p, c=INK, r=0.12):
    ax.add_patch(Circle(p, r, fc=c, ec=c, zorder=5))


def cam(ax, x, y):
    ax.add_patch(Rectangle((x, y), 1.2, 0.8, fc=INK, ec=INK))


def box(ax, x, y, w, h, s, c=INK, size=12, fc="white"):
    ax.add_patch(Rectangle((x, y), w, h, fc=fc, ec=c, lw=2)); txt(ax, x + w / 2, y + h / 2, s, c, size)


def axes(ax, ox, oy, sx, sy):
    line(ax, (ox, oy), (ox + sx + 0.3, oy)); line(ax, (ox, oy), (ox, oy + sy + 0.3))


def unit(a):
    a = np.asarray(a, float); return a / np.linalg.norm(a)


def lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


def grab(f, dpi=80):
    """Turn a figure into one video frame (a PIL image) and close it. 8 x 4.5 inches at dpi 80 gives 640 x 360."""
    import io
    from PIL import Image
    buf = io.BytesIO(); f.savefig(buf, format="png", facecolor="white", dpi=dpi); plt.close(f); buf.seek(0)
    return Image.open(buf).convert("RGB")


def save_video(frames, n, fps=10, loops=2):
    """Write frames (from grab) as c_NNNN.mp4, plus c_NNNN.jpg (the last frame) as its still picture.

    Needs cv2: run the diagram script with ~/ERA/videos/.venv/bin/python. The notes show it with ("vid", NNNN).
    GIFs do not move in Apple Notes; short mp4 videos play on click.
    """
    import cv2
    w, h = frames[0].size; w -= w % 2; h -= h % 2
    vw = cv2.VideoWriter(os.path.join(OUT, "c_%04d.mp4" % n), cv2.VideoWriter_fourcc(*"avc1"), fps, (w, h))
    for _ in range(loops):
        for im in frames: vw.write(np.ascontiguousarray(np.array(im)[:h, :w, ::-1]))
    vw.release(); frames[-1].save(os.path.join(OUT, "c_%04d.jpg" % n), quality=92)


def save_gif(frames, n, ms=100, colours=64):
    """Write frames (from grab, or any PIL images) as a looping c_NNNN.gif, plus c_NNNN.jpg (first frame) as its still.

    GIFs move in Obsidian only; Apple Notes shows them still. In the notes: ("gif", NNNN).
    """
    from PIL import Image
    pal = [im.convert("RGB").quantize(colors=colours, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE) for im in frames]
    p = os.path.join(OUT, "c_%04d.gif" % n)
    pal[0].save(p, save_all=True, append_images=pal[1:], duration=ms, loop=0, optimize=False)
    frames[0].convert("RGB").save(os.path.join(OUT, "c_%04d.jpg" % n), quality=92)
    print("c_%04d.gif  %d frames  %.2f MB" % (n, len(frames), os.path.getsize(p) / 1e6))
