"""Synthesises SFX + a quiet music bed for the Pak Budi v3 video (no samples, pure numpy).
Timings mirror SCENES in src/biz3/StoryBiz3.tsx."""
import wave
import numpy as np

SR = 44100
DURS = [4.8, 5.0, 5.2, 6.0, 4.8, 7.0, 5.0, 4.6]
A = np.cumsum([0] + DURS[:-1])  # scene arrival starts
TOTAL = float(sum(DURS) + 0.9)
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
mix = np.zeros(N)


def put(sig, t, amp=1.0):
    i = int(t * SR)
    if i >= N or i < 0:
        return
    j = min(N, i + len(sig))
    mix[i:j] += sig[: j - i] * amp


def env(n, a=0.004, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def onepole(x, cutoff):
    """time-varying one-pole lowpass; cutoff array in Hz"""
    a = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s)
        y[i] = s
    return y


def click(f=2400, dur=0.035, amp=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    hp = noise - onepole(noise, np.full(n, 1500.0))
    return (hp * 0.6 + np.sin(2 * np.pi * f * t) * 0.4) * env(n, 0.0005, dur / 3) * amp


def thump(f0=140, f1=48, dur=0.45, amp=0.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 18)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, 0.002, dur / 3.2) * amp


def pluck(f, dur=1.0, amp=0.5):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.12 * np.sin(2 * np.pi * 3 * f * t)
    return s * env(n, 0.003, dur / 4) * amp


def whoosh(dur=0.9, amp=0.35, up=True):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    sweep = np.sin(np.pi * t) ** 1.5
    cutoff = 250 + (4200 if up else 2600) * sweep
    y = onepole(noise, cutoff)
    return y * sweep * amp * 2.2


def swish(dur=0.28, amp=0.3):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    noise = rng.standard_normal(n)
    y = noise - onepole(noise, 1200 + 5000 * t)
    return y * np.sin(np.pi * t) ** 2 * amp


def boom(amp=0.9):
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    f = 42 + 70 * np.exp(-t * 9)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.5)
    noise = rng.standard_normal(n)
    nz = onepole(noise, np.full(n, 600.0)) * np.exp(-t / 0.08) * 1.2
    return (body + nz) * amp


def ding(f=880, dur=1.6, amp=0.35):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t) + 0.25 * np.sin(2 * np.pi * f * 3.02 * t)
    return s * env(n, 0.002, dur / 3.5) * amp


def beep(f, dur=0.14, amp=0.25):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * np.minimum(1, np.minimum(t / 0.005, (dur - t) / 0.02)) * amp


def roll(dur=1.0, amp=0.5):
    """rolling shutter: ratcheting noise bursts, slowing down"""
    out = np.zeros(int(dur * SR) + 4000)
    t = 0.0
    while t < dur:
        rate = 38 - 22 * (t / dur)
        c = click(1800 + rng.uniform(-300, 300), 0.03, 0.55)
        i = int(t * SR)
        out[i : i + len(c)] += c
        t += 1 / rate
    rumble = onepole(rng.standard_normal(len(out)), np.full(len(out), 500.0)) * 0.7
    out += rumble * np.sin(np.pi * np.linspace(0, 1, len(out))) ** 0.5
    return out * amp


def step(amp=0.28):
    n = int(0.09 * SR)
    noise = rng.standard_normal(n)
    return onepole(noise, np.full(n, 700.0)) * env(n, 0.002, 0.03) * amp * 3


def note(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------- music bed: tense (minor) -> resolved (major) at the turn ----------
def pad(chord, t0, t1, amp=0.07):
    n = int((t1 - t0) * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k, m in enumerate(chord):
        f = note(m)
        for det in (-0.4, 0.0, 0.5):
            s += np.sin(2 * np.pi * (f + det) * t + k) / 3
    trem = 0.8 + 0.2 * np.sin(2 * np.pi * 0.17 * t)
    fade = np.minimum(1, np.minimum(t / 1.5, (t1 - t0 - t) / 1.5))
    put(s * trem * fade * amp, t0)


turn = A[4] + 0.2
pad([45, 52, 60], 0, turn + 1.4)  # A minor-ish (A2, E3, C4)
pad([57, 60, 64], 0, turn + 1.4, amp=0.035)
pad([45, 52, 61, 64], turn - 0.6, TOTAL, amp=0.08)  # A major (C#)
pad([69, 73, 76], turn + 2.5, TOTAL, amp=0.03)

# soft heartbeat during the tension half
t = 1.0
while t < turn - 0.5:
    put(thump(90, 45, 0.28, 0.18), t)
    put(thump(90, 45, 0.28, 0.12), t + 0.22)
    t += 1.2

# ---------- transitions ----------
trans = [None, "up", "iris", "left", "rise", "up", "iris", "left"]
for i in range(1, 8):
    put(whoosh(0.9, 0.34, up=True), A[i] - 0.02)
    put(thump(110, 50, 0.3, 0.5), A[i] + 0.55)
put(whoosh(0.9, 0.2), A[4] + 0.0)  # rise: extra layer


def L(i, lt):
    return A[i] + lt


# ---------- 0 Hook ----------
vals = np.linspace(0, 5, 51)
for k in range(1, 51):
    p = k / 50
    # ease-out: time at which progress reaches p
    tt = 0.5 + 2.0 * (1 - (1 - p) ** (1 / 3)) if p < 1 else 2.5
    put(click(1700 + 900 * p, 0.03, 0.22 + 0.2 * p), L(0, tt))
put(ding(880, 1.8, 0.3), L(0, 2.5))
put(ding(1320, 1.4, 0.12), L(0, 2.5))
put(thump(130, 55, 0.4, 0.5), L(0, 1.05))
put(pluck(note(64), 0.9, 0.4), L(0, 1.4))
put(click(2600, 0.04, 0.3), L(0, 0.35))

# ---------- 1 Flat ----------
for lt in (0.2, 0.32):
    put(click(2200, 0.04, 0.4), L(1, lt))
for k, lt in enumerate((0.55, 0.75, 0.95)):
    put(thump(100 + 15 * k, 50, 0.4, 0.55), L(1, lt))
for k in range(12):
    put(click(1500, 0.02, 0.18), L(1, 1.4 + k * 0.1))
put(pluck(note(71), 0.8, 0.35), L(1, 2.7))

# ---------- 2 Hub ----------
for lt in (0.2, 0.32):
    put(click(2200, 0.04, 0.4), L(2, lt))
put(thump(110, 50, 0.45, 0.6), L(2, 0.65))
for k in range(8):
    put(pluck(note(72 + [0, 2, 4, 7, 9, 7, 4, 2][k]), 0.35, 0.2), L(2, 1.05 + 0.08 * k))
tt = 2.2
while tt < 5.2:
    put(pluck(note(76 + int(rng.integers(0, 5)) * 2), 0.22, 0.12), L(2, tt))
    tt += 0.17 + rng.uniform(0, 0.1)

# ---------- 3 Branch ----------
put(click(2200, 0.04, 0.35), L(3, 0.2))
put(whoosh(0.9, 0.22, up=True), L(3, 0.5))
put(thump(100, 45, 0.5, 0.7), L(3, 1.4))
put(beep(880, 0.14, 0.22), L(3, 2.0))
put(beep(660, 0.2, 0.22), L(3, 2.2))
put(roll(1.0, 0.55), L(3, 2.5))
put(thump(70, 38, 0.6, 1.0), L(3, 3.5))
put(click(1200, 0.06, 0.6), L(3, 3.55))
for k in range(20):
    put(click(1400 + 25 * k, 0.025, 0.18), L(3, 3.55 + k * 0.055))
put(boom(0.4), L(3, 3.5))

# ---------- 4 Turn ----------
put(click(2200, 0.04, 0.4), L(4, 0.2))
put(swish(0.3, 0.45), L(4, 1.0))
put(boom(0.95), L(4, 1.9))
put(ding(note(81), 1.8, 0.18), L(4, 2.0))
for k, m in enumerate((69, 73, 76)):
    put(pluck(note(m), 1.0, 0.4), L(4, 2.6 + 0.25 * k))
put(ding(note(88), 2.0, 0.22), L(4, 3.2))

# ---------- 5 Fix ----------
for k, lt in enumerate((0.4, 2.3, 4.2)):
    put(click(2200, 0.04, 0.4), L(5, lt + 0.1))
    put(pluck(note([64, 68, 71][k]), 1.1, 0.45), L(5, lt))
    put(swish(0.5, 0.15), L(5, lt + 0.2))
put(ding(note(76), 2.0, 0.2), L(5, 6.0))

# ---------- 6 Result ----------
for k in range(1, 33):
    p = k / 32
    tt = 0.5 + 1.7 * (1 - (1 - p) ** (1 / 3))
    put(click(1700 + 900 * p, 0.03, 0.2 + 0.18 * p), L(6, tt))
put(ding(880, 2.0, 0.3), L(6, 2.2))
put(ding(1320, 1.6, 0.12), L(6, 2.2))
for k, lt in enumerate((0.7, 1.3, 1.6)):
    put(thump(120, 52, 0.4, 0.55), L(6, lt))
    put(pluck(note(69 + 4 * k), 0.7, 0.3), L(6, lt + 0.05))

# ---------- 7 Outro ----------
for lt in (0.3, 0.42, 0.54):
    put(click(2200, 0.04, 0.4), L(7, lt))
put(thump(110, 50, 0.45, 0.6), L(7, 0.45))
t = 0.8
while t < 4.6:
    put(step(), L(7, t))
    t += 0.345
put(ding(note(69), 3.2, 0.25), L(7, 1.5))
put(ding(note(76), 3.2, 0.14), L(7, 1.5))
put(ding(note(73), 3.2, 0.1), L(7, 1.5))

# ---------- master ----------
fade = np.ones(N)
fi = int(0.4 * SR)
fo = int(2.0 * SR)
fade[:fi] = np.linspace(0, 1, fi)
fade[-fo:] = np.linspace(1, 0, fo)
mix *= fade
mix = np.tanh(mix * 1.25) / 1.25
mix /= np.max(np.abs(mix)) / 0.9
pcm = (mix * 32767).astype(np.int16)
with wave.open("/home/user/claude-code/chatgpt-explainer/audio/sfx.wav", "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("ok", TOTAL, len(pcm) / SR)
