# Vectorize the cut parts (head, torso, hands, shoes) of every view into src/proVec.json
import sys, json, numpy as np
sys.path.insert(0, 'assets/pro/vec')
from PIL import Image
from scipy import ndimage as ndi
from ptrace import vectorize

rig = json.load(open('src/proRig.json'))
SS = 3
out = {}

def load(fn):
    a = np.array(Image.open('public/pro/' + fn).convert('RGBA')).astype(int)
    return a[..., :3], a[..., 3] > 110

def vec(rgb, m, names, box, mode=5, merge=None, edge=0.9):
    return [[c, d] for _, c, d in vectorize(rgb, m, names, up=3, ox=box['x'], oy=box['y'], mode=mode, merge=merge, edge=edge, scale=1 / SS)]

for v in ['front', 'q_front', 'side', 'q_back', 'back']:
    P, J = rig[v]['parts'], rig[v]['joints']
    o = out[v] = {}
    rgb, m = load(P['head']['file'])
    o['head'] = vec(rgb, m, ['line', 'hair', 'hairhi', 'skin', 'skinsh', 'white'], P['head'], mode=5, merge={'skinsh': 'skin'}, edge=0)
    # torso + shoulder caps (top of the upper-arm parts near the shoulder joint) so sleeves tuck under the shoulder
    tb = P['torso']
    boxes = [tb] + [P['uarm' + s] for s in 'AB' if 'uarm' + s in P]
    X0 = min(b['x'] for b in boxes); Y0 = min(b['y'] for b in boxes)
    X1 = max(b['x'] + b['w'] for b in boxes); Y1 = max(b['y'] + b['h'] for b in boxes)
    cv = np.zeros(((Y1 - Y0) * SS, (X1 - X0) * SS, 3), int); cm = np.zeros(cv.shape[:2], bool)
    def paste(b, keep=None):
        r, mm = load(b['file'])
        if keep is not None: mm = mm & keep(b, mm)
        oy, ox = (b['y'] - Y0) * SS, (b['x'] - X0) * SS
        sl = (slice(oy, oy + mm.shape[0]), slice(ox, ox + mm.shape[1]))
        cv[sl][mm] = r[mm]; cm[sl] |= mm
    for s in 'AB':
        if 'uarm' + s not in P or v == 'side': continue
        sh, el = np.array(J['sh' + s], float), np.array(J['el' + s], float)
        def cap(b, mm, sh=sh, el=el):
            yy, xx = np.mgrid[0:mm.shape[0], 0:mm.shape[1]]
            px, py = xx / SS + b['x'], yy / SS + b['y']
            d = el - sh; t = ((px - sh[0]) * d[0] + (py - sh[1]) * d[1]) / (d ** 2).sum()
            return t < 0.32
        paste(P['uarm' + s], cap)
    paste(tb)
    o['torso'] = vec(cv, cm, ['line', 'white', 'whsh', 'skin', 'skinsh', 'belt', 'pants'], {'x': X0, 'y': Y0}, mode=7, merge={'skinsh': 'skin', 'whsh': 'white'}, edge=0)
    for s in 'AB':
        if 'shin' + s not in P: continue
        b = P['shin' + s]
        rgb, m = load(b['file'])
        yy = np.arange(m.shape[0])[:, None] / SS + b['y']
        # shoe = white-ish pixels near the bottom (below the trouser cuff)
        light = rgb.mean(2) > 150
        shoe = m & (yy > J['an' + s][1] - 8)
        lab, n = ndi.label(shoe)
        o['shoe' + s] = vec(rgb, shoe, ['line', 'white', 'whsh'], b, mode=5, edge=0.5)
        # hand of the turnaround pose (forearm minus forearm-without-hand)
        f, fn = P['farm' + s], P['farm' + s + '_nh']
        rgbf, mf = load(f['file'])
        _, mn = load(fn['file'])
        full = np.zeros_like(mf)
        dx, dy = (fn['x'] - f['x']) * SS, (fn['y'] - f['y']) * SS
        full[dy:dy + mn.shape[0], dx:dx + mn.shape[1]] = mn[:full.shape[0] - dy, :full.shape[1] - dx]
        hand = mf & ~ndi.binary_erosion(full, iterations=6)
        lab, n = ndi.label(hand)
        if n > 1:
            sz = np.bincount(lab.ravel()); sz[0] = 0; hand = lab == sz.argmax()
        o['hand' + s] = vec(rgbf, hand, ['line', 'skin', 'skinsh', 'white'], f, mode=4, merge={'skinsh': 'skin', 'white': 'skin'}, edge=0.7)
    print(v, {k: len(x) for k, x in o.items()})

out['hands'] = {}
for hn, h in rig['hands'].items():
    rgb, m = load(h['file'])
    out['hands'][hn] = {'layers': vec(rgb, m, ['line', 'skin', 'skinsh'], h, mode=4, merge={'skinsh': 'skin'}, edge=0.7), 'wrist': h['wrist'], 'dir': h['dir'], 'len': h['len']}
json.dump(out, open('src/proVec.json', 'w'))
print('ok')
