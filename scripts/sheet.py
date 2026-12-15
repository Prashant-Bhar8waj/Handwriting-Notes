"""Contact sheets of note diagrams, to check them for overlapping or cut-off labels.
usage: sheet.py <diagram dir> <out prefix> [first number] [last number]   -> <out prefix>_1.jpg, _2.jpg ... (8 diagrams each)"""
import glob, os, sys
from PIL import Image
d, out = sys.argv[1], sys.argv[2]; lo = int(sys.argv[3]) if len(sys.argv) > 3 else 0; hi = int(sys.argv[4]) if len(sys.argv) > 4 else 10 ** 9
fs = [f for f in sorted(glob.glob(os.path.join(d, "c_*.jpg"))) if lo <= int(os.path.basename(f)[2:6]) <= hi]
for n in range(0, len(fs), 8):
    part = fs[n:n + 8]; sh = Image.new("RGB", (1800, 510 * ((len(part) + 1) // 2)), (90, 0, 90))
    for k, f in enumerate(part):
        sh.paste(Image.open(f).resize((896, 504)), ((k % 2) * 902, (k // 2) * 510))
    p = "%s_%d.jpg" % (out, n // 8 + 1); sh.save(p, quality=88); print(p, [os.path.basename(f) for f in part])
