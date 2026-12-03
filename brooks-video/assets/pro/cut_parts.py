# Cut the turnaround figures of the character sheet into rig parts (one PNG per part per view)
import json, numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage as ndi

im = np.array(Image.open('assets/pro/sheet.webp').convert('RGB')).astype(int)
H, W, _ = im.shape
OUT = 'public/pro'
SS = 3  # supersample factor for smooth edges

# joints in sheet pixel coords.  sA = screen-left limb, sB = screen-right limb
J = {
 'front':  dict(box=(305,45,432,398), th=140, neck=(368,117), chest=(368,121), pel=(368,208),
                shA=(337,138), elA=(326,190), wrA=(322,226), shB=(399,138), elB=(411,190), wrB=(412,224),
                hiA=(353,213), knA=(350,290), anA=(349,360), hiB=(384,213), knB=(387,290), anB=(389,360), tw=31),
 'q_front':dict(box=(450,45,562,398), th=140, neck=(512,118), chest=(510,121), pel=(507,208),
                shA=(475,138), elA=(467,191), wrA=(478,226), shB=(532,138), elB=(540,192), wrB=(541,224),
                hiA=(493,213), knA=(487,292), anA=(482,362), hiB=(520,213), knB=(515,292), anB=(520,362), tw=28),
 'side':   dict(box=(580,45,672,398), th=170, neck=(627,116), chest=(624,121), pel=(622,208),
                shA=(621,137), elA=(618,190), wrA=(630,224), shB=None, elB=None, wrB=None,
                hiA=(622,214), knA=(622,292), anA=(618,362), hiB=None, knB=None, anB=None, tw=22),
 'q_back': dict(box=(686,45,798,398), th=140, neck=(744,118), chest=(742,121), pel=(733,208),
                shA=(712,140), elA=(706,191), wrA=(714,226), shB=(764,140), elB=(770,192), wrB=(770,224),
                hiA=(718,213), knA=(715,292), anA=(711,362), hiB=(748,213), knB=(745,292), anB=(752,362), tw=28),
 'back':   dict(box=(806,45,932,398), th=140, neck=(870,117), chest=(870,121), pel=(870,208),
                shA=(836,138), elA=(823,190), wrA=(828,225), shB=(903,138), elB=(916,190), wrB=(912,226),
                hiA=(853,213), knA=(852,290), anA=(850,360), hiB=(887,213), knB=(888,290), anB=(890,360), tw=31),
}

def fg_mask(box, th):
    x0, y0, x1, y1 = box
    reg = im[y0:y1, x0:x1]
    line = reg.mean(2) < th
    lab, n = ndi.label(~line)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ~np.isin(lab, list(border))
    lab2, n2 = ndi.label(fg)
    sizes = ndi.sum(fg, lab2, range(1, n2 + 1))
    return np.isin(lab2, [int(np.argmax(sizes)) + 1])

def seg_dist(px, py, a, b):
    ax, ay = a; bx, by = b
    dx, dy = bx - ax, by - ay
    L2 = dx * dx + dy * dy + 1e-9
    t = np.clip(((px - ax) * dx + (py - ay) * dy) / L2, 0, 1)
    return np.hypot(px - (ax + t * dx), py - (ay + t * dy))

ARM_POLY = {'side': [(607, 130), (613, 123), (626, 122), (634, 130), (637, 150), (637, 182), (635, 198), (630, 203), (631, 216), (640, 223), (646, 236), (645, 250), (635, 257), (625, 256), (619, 245), (615, 226), (612, 206), (607, 199), (606, 183), (606, 150)]}

rig = {}

def save(view, name, m, part_src, x0, y0, store=None):
    ys, xs = np.where(m)
    bx0, bx1, by0, by1 = xs.min() - 2, xs.max() + 3, ys.min() - 2, ys.max() + 3
    sub = m[by0:by1, bx0:bx1]
    rgb = part_src[y0 + by0:y0 + by1, x0 + bx0:x0 + bx1].astype(np.uint8)
    A = Image.fromarray((sub * 255).astype(np.uint8))
    big = (A.width * SS, A.height * SS)
    A = A.resize(big, Image.BILINEAR).filter(ImageFilter.GaussianBlur(0.9))
    C = Image.fromarray(rgb).resize(big, Image.LANCZOS)
    C.putalpha(A)
    fn = f'{view}_{name}.png'
    C.save(f'{OUT}/{fn}')
    (store if store is not None else rig[view]['parts'])[name] = {'file': fn, 'x': int(x0 + bx0), 'y': int(y0 + by0), 'w': int(bx1 - bx0), 'h': int(by1 - by0)}
for view, j in J.items():
    x0, y0, x1, y1 = j['box']
    fg = fg_mask(j['box'], j['th'])
    hh, ww = fg.shape
    yy, xx = np.mgrid[0:hh, 0:ww]
    px, py = xx + x0, yy + y0
    ext = lambda e, w, k: (w[0] + (w[0] - e[0]) * k, w[1] + (w[1] - e[1]) * k)
    bones = {'torso': (j['pel'], j['chest'], j['tw'])}
    for s in 'AB':
        if j['sh' + s] is None: continue
        bones['uarm' + s] = (j['sh' + s], j['el' + s], 11)
        bones['farm' + s] = (j['el' + s], ext(j['el' + s], j['wr' + s], 0.85), 10)
        bones['thigh' + s] = (j['hi' + s], j['kn' + s], 15)
        bones['shin' + s] = (j['kn' + s], (j['an' + s][0], j['an' + s][1] + 24), 14)
    names = list(bones)
    D = np.stack([seg_dist(px, py, a, b) / r for (a, b, r) in bones.values()])
    asg = np.argmin(D, 0)
    labels = np.array(names, dtype=object)[asg]
    # hands overlap the trousers: give non-navy pixels near the hand to the forearm, navy ones to the thigh
    reg0_ = im[y0:y1, x0:x1]
    navy_ = (reg0_[..., 2] - reg0_[..., 0] > 9) & (reg0_.mean(2) < 115)
    for s_ in 'AB':
        if 'farm' + s_ not in bones: continue
        a_, b_, _ = bones['farm' + s_]
        near_hand = seg_dist(px, py, j['wr' + s_], b_) < 11
        labels[fg & near_hand & ~navy_ & np.char.startswith(labels.astype(str), 'thigh')] = 'farm' + s_
        labels[fg & navy_ & (labels == 'farm' + s_) & (py > j['wr' + s_][1] - 14)] = 'thigh' + s_
    low = (labels == 'torso') & (py > j['pel'][1] + 8)
    thn = [n for n in names if n.startswith('thigh')]
    if low.any():
        dd = np.stack([seg_dist(px, py, *bones[n][:2]) for n in thn])
        labels[low] = np.array(thn, dtype=object)[np.argmin(dd, 0)][low]
    head = py < j['neck'][1] + 1
    src = im  # pixels used for non-arm parts (inpainted where the arm covered the body)
    armpix = np.zeros_like(fg)
    if view in ARM_POLY:
        # the near arm lies inside the body silhouette: cut it with a hand-drawn polygon
        pm = Image.new('L', (W, H), 0); ImageDraw.Draw(pm).polygon(ARM_POLY[view], fill=1); pm = pm.filter(ImageFilter.MaxFilter(5))
        reg0 = im[y0:y1, x0:x1]
        navy = (reg0[..., 2] - reg0[..., 0] > 16) & (reg0.mean(2) < 120)
        armpix = np.array(pm)[y0:y1, x0:x1].astype(bool) & fg & ~navy
        armpix = ndi.binary_opening(armpix, iterations=1)
        armpix = np.isin(ndi.label(armpix)[0], [int(np.argmax(np.bincount(ndi.label(armpix)[0].ravel())[1:])) + 1])
        du = seg_dist(px, py, *bones['uarmA'][:2]); df = seg_dist(px, py, *bones['farmA'][:2])
        labels = labels.copy()
        labels[armpix] = np.where(du[armpix] < df[armpix], 'uarmA', 'farmA')
        rest = fg & ~armpix & np.isin(labels, ['uarmA', 'farmA'])
        dt = seg_dist(px, py, *bones['torso'][:2]) / bones['torso'][2]
        dth = seg_dist(px, py, *bones['thighA'][:2]) / bones['thighA'][2]
        labels[rest] = np.where(dt[rest] < dth[rest], 'torso', 'thighA')
        # inpaint: per-row median of body interior colours outside the arm
        inner = ndi.binary_erosion(fg, iterations=3) & ~ndi.binary_dilation(armpix, iterations=2)
        reg = im[y0:y1, x0:x1].copy(); prev = None
        sp = reg[fg & ~armpix & (reg.mean(2) > 215) & (reg.max(2) - reg.min(2) < 10)]
        shirt = np.median(sp, 0) * 0.97
        for r in range(hh):
            cols = reg[r][inner[r]]
            if y0 + r < j['pel'][1] - 4:  # shirt rows: one neutral shirt tone
                c = shirt
            else:
                c = np.median(cols, 0) if len(cols) > 2 else prev
            if c is None: continue
            prev = c; reg[r][armpix[r]] = c
        src = im.copy(); src[y0:y1, x0:x1] = reg
    # parent/child overlap disks so joints stay closed when parts rotate
    overlap = {'uarm': ('torso', 'sh', 9), 'farm': ('uarm', 'el', 8), 'thigh': ('torso', 'hi', 12), 'shin': ('thigh', 'kn', 11)}
    rig[view] = {'joints': {k: v for k, v in j.items() if k not in ('box', 'th', 'tw')}, 'parts': {}}
    for name in ['head'] + names:
        if name == 'head':
            m = fg & head
        else:
            m = fg & ~head & (labels == name)
            if armpix.any() and name in ('torso', 'thighA'):
                under = armpix & ~head & ((py <= j['pel'][1] + 8) if name == 'torso' else (py > j['pel'][1] + 8))
                m = m | under
            base_ = name[:-1] if name[-1] in 'AB' else name
            if base_ in overlap:
                par, jn, r = overlap[base_]
                jx, jy = j[jn + name[-1]]
                pname = par if par == 'torso' else par + name[-1]
                m = m | (fg & ~head & (labels == pname) & (np.hypot(px - jx, py - jy) < r))
        if name == 'torso':
            m = m | (fg & ~head & (np.hypot(px - j['neck'][0], py - j['neck'][1]) < 6))
        if m.sum() < 20: continue
        # drop stray islands (bits of a neighbouring part)
        labm, nm = ndi.label(m)
        if nm > 1:
            sz = ndi.sum(m, labm, range(1, nm + 1))
            m = np.isin(labm, [i + 1 for i, z in enumerate(sz) if z >= 0.15 * sz.max()])
        part_src = (im if name[:4] in ('uarm', 'farm') else src).copy()
        if name.startswith('thigh') and view != 'side':
            # the hanging hand hid part of the trouser edge: rebuild both edges from a line fit
            rows = np.where(m.any(1))[0]
            rows = rows[(rows + y0 > j['pel'][1] + 14)]
            for side_ in (0, 1):
                e = np.array([(np.where(m[r])[0].min() if side_ == 0 else np.where(m[r])[0].max()) for r in rows], float)
                keep = np.ones(len(rows), bool)
                for _ in range(3):
                    cf = np.polyfit(rows[keep], e[keep], 1)
                    res = (np.polyval(cf, rows) - e) * (1 if side_ == 0 else -1)  # >0 means the edge is cut inwards
                    keep = np.abs(res) < 2.5
                fit = np.polyval(cf, rows)
                for r, ev, fv, ok in zip(rows, e, fit, keep):
                    if ok or abs(fv - ev) > 24: continue
                    if side_ == 0 and fv < ev: xs_ = np.arange(int(round(fv)), int(ev))
                    elif side_ == 1 and fv > ev: xs_ = np.arange(int(ev) + 1, int(round(fv)) + 1)
                    else: continue
                    xs_ = xs_[(xs_ >= 0) & (xs_ < ww)]
                    if not len(xs_): continue
                    inward = int(ev) + (4 if side_ == 0 else -4)
                    col = part_src[y0 + r, x0 + inward]
                    part_src[y0 + r, x0 + xs_] = col
                    edge_x = xs_[0] if side_ == 0 else xs_[-1]
                    part_src[y0 + r, x0 + edge_x] = (34, 36, 46)
                    m[r, xs_] = True
        save(view, name, m, part_src, x0, y0)
        if name.startswith('farm'):
            # forearm without the hand, so other hand sprites can be attached at the wrist
            E, Wr = np.array(j['el' + name[-1]], float), np.array(j['wr' + name[-1]], float)
            d = Wr - E; L2 = (d ** 2).sum()
            tt = ((px - E[0]) * d[0] + (py - E[1]) * d[1]) / L2
            save(view, name + '_nh', m & (tt <= 1.04), part_src, x0, y0)
            rig[view].setdefault('handLen', {})[name[-1]] = float((tt[m].max() - 1) * np.sqrt(L2))
    print(view, sorted(rig[view]['parts']))

# ---- hand sprites from the "Body Parts" panel: box, wrist point, direction wrist->fingers (deg) ----
HANDS = {
 'open':  dict(box=(1110, 850, 1152, 906), wrist=(1131, 899), dir=-90),
 'fist':  dict(box=(1156, 853, 1196, 906), wrist=(1175, 899), dir=-90),
 'up':    dict(box=(1201, 845, 1243, 906), wrist=(1220, 899), dir=-90),
 'relax': dict(box=(1106, 912, 1146, 984), wrist=(1126, 921), dir=90),
 'point': dict(box=(1156, 922, 1222, 965), wrist=(1164, 942), dir=0),
}
rig['hands'] = {}
for hn, h in HANDS.items():
    x0, y0, x1, y1 = h['box']
    m = fg_mask(h['box'], 150)
    m = ndi.binary_fill_holes(m)
    store = {}
    save('hand', hn, m, im, x0, y0, store)
    store[hn].update(wrist=list(h['wrist']), dir=h['dir'], len=float(np.hypot(*(np.array(np.where(m))[::-1].T + [x0, y0] - np.array(h['wrist'])).T).max()))
    rig['hands'][hn] = store[hn]
print('hands', {k: round(v['len'], 1) for k, v in rig['hands'].items()}, 'turnaround hand len', {v: rig[v].get('handLen') for v in J})
json.dump(rig, open('src/proRig.json', 'w'), indent=1)
