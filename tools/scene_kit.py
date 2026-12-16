"""3D renders for note diagrams, on the graphics chip, with labels in the handwriting font.

Run with ~/ERA/videos/.venv/bin/python (needs moderngl). Uses the renderer of the explainer videos.

    from diagram_kit import *
    from scene_kit import *
    def build(sc):                                   # sc is a Scene3D: sphere, ray, dashed, quad, cyl, grid, camera ...
        sc.grid(4, 1.0, color=(215, 215, 215), z=0.0, w=0.01); sc.sphere((0, 0, 1), 0.1, K_)
        return [((0, 0, 1), "camera centre", K_, -10, 24)]        # labels: (3D point, text, colour, dx, dy in pixels)
    save_gif(swing(build, "title", target=(0, 2, 1)), 1023, 100)   # the view swings left and right, labels stay readable

z is up. Colours are (r, g, b) or (r, g, b, alpha) with values 0..255.
"""
import os, sys
from math import sin, pi
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, "/Users/prashantbhardwaj/ERA/videos/explainer")
from engine3d import Scene3D, orbit, render

FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "PrashantHandwriting.ttf")
B_, O_, R_, G_, K_, GR_ = (47, 128, 237), (232, 89, 12), (214, 40, 40), (18, 147, 107), (40, 40, 40), (165, 165, 165)


def shot(build, azim, elev, dist, target, title, w=640, h=360):
    sc = Scene3D(eye=orbit(target, dist, azim, elev), target=target, fov=32); labels = build(sc)
    img = render(sc, w, h, ss=2).convert("RGBA"); bg = Image.new("RGBA", img.size, (255, 255, 255, 255)); bg.alpha_composite(img)
    bg = bg.resize((w, h), Image.LANCZOS).convert("RGB"); d = ImageDraw.Draw(bg); big, small = ImageFont.truetype(FONT, 22), ImageFont.truetype(FONT, 18)
    d.text((w / 2, 20), title, fill=K_, font=big, anchor="mm")
    for p, s, c, dx, dy in labels:
        x, y = sc.project(p, w, h); d.text((x + dx, y + dy), s, fill=c, font=small, anchor="mm")
    return bg


def swing(build, title, target, dist=9.0, elev=18, mid=25, amp=38, n=36):
    return [shot(build, mid + amp * sin(2 * pi * i / n), elev, dist, target, title) for i in range(n)]
