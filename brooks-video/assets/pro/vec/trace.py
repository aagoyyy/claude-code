# Posterize-stack vector tracing: dark base silhouette + lighter colour layers on top (outlines come for free)
import sys, numpy as np, potrace
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

def kmeans(px, k, it=20, seed=0):
    rng = np.random.default_rng(seed)
    c = px[rng.choice(len(px), k, replace=False)].astype(float)
    for _ in range(it):
        d = ((px[:, None, :] - c[None]) ** 2).sum(2); a = d.argmin(1)
        for i in range(k):
            if (a == i).any(): c[i] = px[a == i].mean(0)
    return c, a

def path_d(bm, scale, ox, oy, alphamax=1.0, turd=6):
    p = potrace.Bitmap(~bm).trace(turdsize=turd, alphamax=alphamax, opticurve=True, opttolerance=0.3)
    out = []
    for curve in p:
        f = lambda q: f'{q.x * scale + ox:.2f},{q.y * scale + oy:.2f}'
        s = [f'M{f(curve.start_point)}']
        for seg in curve.segments:
            if seg.is_corner: s.append(f'L{f(seg.c)}L{f(seg.end_point)}')
            else: s.append(f'C{f(seg.c1)} {f(seg.c2)} {f(seg.end_point)}')
        out.append(''.join(s) + 'Z')
    return ''.join(out)

def trace(rgb, mask, k=6, up=8, x0=0, y0=0, palette=None):
    """rgb: HxWx3 crop, mask: HxW foreground. returns list of (hex, d) bottom-to-top, coords in source pixels + offset"""
    H, W = mask.shape
    big = np.array(Image.fromarray(rgb.astype(np.uint8)).resize((W * up, H * up), Image.LANCZOS)).astype(float)
    bigm = np.array(Image.fromarray((mask * 255).astype(np.uint8)).resize((W * up, H * up), Image.BILINEAR).filter(ImageFilter.GaussianBlur(up * 0.4))) > 127
    big = ndi.median_filter(big, size=(3, 3, 1))
    px = big[bigm]
    sub = px[::max(1, len(px) // 20000)]
    if palette is None:
        c, _ = kmeans(sub, k)
    else:
        c = np.array(palette, float)
    lum = c @ [0.3, 0.59, 0.11]
    order = np.argsort(lum)
    c = c[order]
    d = ((big[:, :, None, :] - c[None, None]) ** 2).sum(3)
    lab = d.argmin(2)
    layers = []
    for i in range(len(c)):
        m = bigm & (lab >= i) if i > 0 else bigm
        m = ndi.binary_opening(m, iterations=1)
        col = '#%02x%02x%02x' % tuple(int(v) for v in np.clip(c[i], 0, 255))
        layers.append((col, path_d(m, 1 / up, x0, y0)))
    return layers
