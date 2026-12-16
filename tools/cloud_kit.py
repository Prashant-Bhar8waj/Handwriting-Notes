"""Real point clouds for note diagrams: load a real scan with Open3D and draw it as a 3D view in the notes' style.

Needs Open3D, so run the diagram script with  ~/ERA/videos/.venv/bin/python  (not the notes venv).

    from diagram_kit import *
    from cloud_kit import *
    pc = sample_scan(0)                        # a real indoor scan, about 200 000 coloured points (Open3D demo data)
    pc = pc.voxel_down_sample(0.03)            # any Open3D step: clean, thin out, segment_plane, cluster_dbscan, ICP
    P, C = arrays(pc)                          # points (n, 3) and colours (n, 3), numpy
    f, ax = fig()
    cloud(ax, P, C, cx=8, cy=4.3, scale=3.0, azim=30)      # 3D view, near dots bigger, drawn back to front
    save(f, 1501)
    frames = turning(P, C, "a real scan, turning")         # list of frames for save_video(frames, 1502)

The sample scans are stored in scan_data/ next to this file (downloaded once by Open3D, about 27 MB).
In these scans Y points down (camera convention), so the default 'up' is (0, -1, 0).
"""
import os
import numpy as np
import matplotlib
import matplotlib.colors
import open3d as o3d

SCAN_DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "scan_data")
o3d.utility.set_verbosity_level(o3d.utility.VerbosityLevel.Error)


def sample_scan(k=0):
    """One of three overlapping real scans of a room corner (k = 0, 1, 2). Returns an Open3D point cloud."""
    return o3d.io.read_point_cloud(o3d.data.DemoICPPointClouds(data_root=SCAN_DATA).paths[k])


def arrays(pc):
    """Points and colours of an Open3D cloud as numpy arrays. Colours are None if the cloud has none."""
    return np.asarray(pc.points).copy(), (np.asarray(pc.colors).copy() if pc.has_colors() else None)


def view(P, azim=30, elev=20, dist=None, target=None, up=(0, -1, 0), focal=2.2):
    """Pinhole view of P from a camera circling 'target'. Returns page x, page y and depth for every point."""
    P = np.asarray(P, float); up = np.asarray(up, float) / np.linalg.norm(up)
    target = P.mean(0) if target is None else np.asarray(target, float)
    dist = 2.6 * np.linalg.norm(P - target, axis=1).max() if dist is None else dist
    ref = np.array((1.0, 0, 0)) if abs(up[0]) < 0.9 else np.array((0, 0, 1.0))
    e1 = np.cross(up, ref); e1 /= np.linalg.norm(e1); e2 = np.cross(up, e1)
    a, e = np.radians(azim), np.radians(elev)
    eye = target + dist * (np.cos(e) * (np.cos(a) * e1 + np.sin(a) * e2) + np.sin(e) * up)
    fw = (target - eye) / dist; rt = np.cross(fw, up); rt /= np.linalg.norm(rt); u2 = np.cross(rt, fw)
    Q = P - eye; z = Q @ fw
    return focal * (Q @ rt) / z, focal * (Q @ u2) / z, z


def cloud(ax, P, C=None, cx=8.0, cy=4.5, scale=3.0, azim=30, elev=20, size=4.0, colour="#2F80ED", fade=0.45, **kw):
    """Draw a cloud as a 3D view centred at (cx, cy). C: per-point colours, or None to use one 'colour'.

    Near dots are bigger; far dots are paler (fade = how much). Extra arguments go to view()."""
    x, y, z = view(P, azim, elev, **kw); o = np.argsort(-z); t = (z[o] - z.min()) / max(z.max() - z.min(), 1e-9)
    base = np.asarray(C)[o] if C is not None else np.tile(matplotlib.colors.to_rgb(colour), (len(o), 1))
    cols = np.clip(base * (1 - fade * t[:, None]) + fade * t[:, None], 0, 1)
    ax.scatter(cx + scale * x[o], cy + scale * y[o], s=size * (1.3 - 0.7 * t), c=cols, linewidths=0, zorder=3)


def turning(P, C=None, title="", step=8, caption="", **kw):
    """Frames of the cloud turning once around. Use with save_video(frames, NNNN, fps=11)."""
    from diagram_kit import fig, txt, grab, GREY
    frames = []
    for az in range(0, 360, step):
        f, ax = fig()
        if title: txt(ax, 8, 8.4, title, size=13.5)
        kw.setdefault("scale", 6.0)
        cloud(ax, P, C, cx=8, cy=4.4, azim=az, **kw)
        if caption: txt(ax, 8, 0.6, caption, GREY, 12)
        frames.append(grab(f))
    return frames
