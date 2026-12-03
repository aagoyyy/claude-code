# Palette-based cartoon vectorizer: classify to a curated palette, clean the label map, trace each colour as smooth shapes.
import numpy as np, potrace
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

PAL = {
 'line':   (24, 22, 28),
 'hair':   (44, 46, 56),
 'hairhi': (88, 90, 104),
 'skin':   (255, 217, 194),
 'skinsh': (232, 178, 150),
 'white':  (250, 250, 252),
 'whsh':   (214, 217, 228),
 'pants':  (36, 46, 74),
 'pantsh': (24, 31, 52),
 'belt':   (62, 46, 40),
 'red':    (200, 20, 40),
 'grey':   (125, 124, 134),
}

def path_d(bm, scale, ox, oy, alphamax=1.1, turd=10):
    p = potrace.Bitmap(~bm).trace(turdsize=turd, alphamax=alphamax, opticurve=True, opttolerance=0.4)
    out = []
    for curve in p:
        f = lambda q: f'{q.x * scale + ox:.2f},{q.y * scale + oy:.2f}'
        s = [f'M{f(curve.start_point)}']
        for seg in curve.segments:
            s.append(f'L{f(seg.c)}L{f(seg.end_point)}' if seg.is_corner else f'C{f(seg.c1)} {f(seg.c2)} {f(seg.end_point)}')
        out.append(''.join(s) + 'Z')
    return ''.join(out)

def mode_filter(lab, n, r):
    best = np.zeros(lab.shape); arg = np.zeros(lab.shape, int)
    for i in range(n):
        c = ndi.uniform_filter((lab == i).astype(float), size=r)
        upd = c > best; best[upd] = c[upd]; arg[upd] = i
    return arg

def vectorize(rgb, mask, names, up=8, ox=0, oy=0, mode=5, edge=0.9, merge=None, scale=1.0):
    H, W = mask.shape
    big = np.array(Image.fromarray(rgb.astype(np.uint8)).resize((W * up, H * up), Image.LANCZOS)).astype(float)
    bigm = np.array(Image.fromarray((mask * 255).astype(np.uint8)).resize((W * up, H * up), Image.BILINEAR).filter(ImageFilter.GaussianBlur(up * 0.5))) > 127
    pal = np.array([PAL[n] for n in names], float)
    lab = ((big[:, :, None, :] - pal[None, None]) ** 2).sum(3).argmin(2)
    if 'grey' not in names:  # anti-aliased outline pixels: count them as outline
        names = names + ['grey']
        merge = dict(merge or {}, grey='line')
        pal = np.array([PAL[n] for n in names], float)
        lab = ((big[:, :, None, :] - pal[None, None]) ** 2).sum(3).argmin(2)
    if merge:  # e.g. {'skinsh': 'skin'}
        for a, b in merge.items(): lab[lab == names.index(a)] = names.index(b)
    lab = mode_filter(lab, len(names), mode * up // 4 * 2 + 1)
    # fills may reach the silhouette wherever the source has no outline there (cut edges stay open)
    inner = ndi.binary_erosion(bigm, iterations=max(1, int(edge * up))) if edge > 0 else bigm
    layers = []
    li = names.index('line')
    # outline colour = whole silhouette underneath; fills on top (grown a bit so they overlap each other)
    layers.append(('line', '#%02x%02x%02x' % PAL['line'], path_d(bigm, scale / up, ox, oy)))
    for i, n in enumerate(names):
        if i == li: continue
        m = inner & (lab == i)
        if m.sum() < (up * up * 2): continue
        m = ndi.binary_opening(m, iterations=max(1, up // 4))
        cl, k = ndi.label(m)  # drop specks (edge anti-alias halo) smaller than ~6 source px
        if k:
            sz = np.bincount(cl.ravel()); keep = sz >= up * up * 6; keep[0] = False
            m = keep[cl]
        m = ndi.binary_dilation(m, iterations=3) & bigm  # close hairline gaps along open (cut) edges
        layers.append((n, '#%02x%02x%02x' % PAL[n], path_d(m, scale / up, ox, oy)))
    return layers

def svg(layers, w, h, vb, bg='#3a0a14'):
    x, y, W, H = vb
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{x} {y} {W} {H}"><rect x="{x}" y="{y}" width="{W}" height="{H}" fill="{bg}"/>'
            + ''.join(f'<path d="{d}" fill="{c}" fill-rule="evenodd"/>' for _, c, d in layers) + '</svg>')

def fg_mask(reg, th=140):
    line = reg.mean(2) < th
    lab, n = ndi.label(~line)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    f = ~np.isin(lab, list(border))
    l2, _ = ndi.label(f); s = np.bincount(l2.ravel()); s[0] = 0
    return l2 == s.argmax()
