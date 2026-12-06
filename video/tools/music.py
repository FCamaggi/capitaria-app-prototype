"""Music bed for the Brújula videos: 120 BPM, A minor (Am-F-C-G, 4 s per chord), any length.

Usage: python3 music.py <out.wav> <duration_s> <outro_start_s>
Sections: soft pad intro until 4 s, groove with arrangement changes every 16 s (a lighter
"breath" section every fourth block), and from <outro_start_s> a resolving Am chord with a
bell that rings out and fades to silence exactly at <duration_s>."""
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

OUT, DUR, OUTRO = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
SR = 44100
BEAT = 0.5
N = int(SR * DUR)
L = np.zeros(N)
R = np.zeros(N)
rng = np.random.default_rng(11)


def hz(note):
    names = {'C': -9, 'D': -7, 'E': -5, 'F': -4, 'G': -2, 'A': 0, 'B': 2}
    return 440.0 * 2 ** ((names[note[:-1]] + 12 * (int(note[-1]) - 4)) / 12)


def add(sig, start, gain=1.0, pan=0.0):
    i = int(start * SR)
    if i >= N or i < 0:
        return
    sig = sig[: N - i]
    L[i:i + len(sig)] += sig * gain * np.sqrt(0.5 * (1 - pan))
    R[i:i + len(sig)] += sig * gain * np.sqrt(0.5 * (1 + pan))


def lp(x, f):
    return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)


def hp(x, f):
    return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)


def env(length, a, r, sustain=0.85):
    n = int(length * SR)
    e = np.full(n, sustain)
    ai, ri = int(a * SR), int(r * SR)
    e[:ai] = np.linspace(0, sustain, ai, endpoint=False)
    if ri:
        e[-ri:] *= np.linspace(1, 0, ri)
    return e


def saw_pad(tones, length, cutoff):
    tt = np.arange(int(length * SR)) / SR
    sig = np.zeros_like(tt)
    for n in tones:
        for det in (-0.1, 0.1):
            ph = hz(n) * (1 + det / 100) * tt
            sig += 2 * (ph % 1) - 1
    return lp(sig, cutoff) / (len(tones) * 2)


PROG = [('A1', ['A3', 'C4', 'E4']), ('F1', ['F3', 'A3', 'C4']), ('C2', ['G3', 'C4', 'E4']), ('G1', ['G3', 'B3', 'D4'])]
# Snap the outro to the beat pair grid so the final chord lands on a beat near the visual outro.
OUTRO = max(4.0, round(OUTRO))


def chord_at(t):
    return PROG[int(t // 4) % 4]


def kick():
    tt = np.arange(int(0.4 * SR)) / SR
    f = 50 + 80 * np.exp(-tt * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 10)


def rim():
    tt = np.arange(int(0.12 * SR)) / SR
    return bp(rng.standard_normal(len(tt)), 1500, 4000) * np.exp(-tt * 45)


def hat():
    tt = np.arange(int(0.05 * SR)) / SR
    return hp(rng.standard_normal(len(tt)), 7500) * np.exp(-tt * 80)


# Pad through the whole body.
t = 0.0
while t < OUTRO - 1e-9:
    _, tones = chord_at(t)
    add(saw_pad(tones, 4.0, 1100) * env(4.0, 0.4 if t == 0 else 0.25, 0.3), t, 0.15)
    t += 4.0

# Groove from 4 s to the outro. Block = 16 s; every fourth block is a lighter "breath".
t = 4.0
while t < OUTRO - 1e-9:
    block = int((t - 4.0) // 16)
    breath = block % 4 == 3
    beat = round((t - 4.0) / BEAT)
    bass, tones = chord_at(t)
    if not breath:
        if beat % 2 == 0:
            add(kick(), t, 0.42)
        else:
            add(rim(), t, 0.06, pan=0.15)
        add(hat(), t + BEAT / 2, 0.028, pan=0.35)
        # Bass: 8ths of the root.
        for k in range(2):
            tt = np.arange(int(0.22 * SR)) / SR
            ph = hz(bass) * 2 * tt
            tone = lp(2 * (ph % 1) - 1, 360) + 0.6 * np.sin(2 * np.pi * ph)
            add(tone * np.exp(-tt * 8), t + k * BEAT / 2, 0.17)
    # Pluck arpeggio from the second block on (and softer during breaths).
    if block >= 1 or breath:
        for k in range(2):
            n = tones[[0, 1, 2, 1][(beat * 2 + k) % 4]]
            f = hz(n) * 2
            tt = np.arange(int(0.32 * SR)) / SR
            tone = np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(4 * np.pi * f * tt)
            add(tone * np.exp(-tt * 11), t + k * BEAT / 2, 0.035 if breath else 0.045, pan=0.3 if k else -0.3)
    t += BEAT

# Soft swell into the outro.
rl = 2.0
nz = rng.standard_normal(int(rl * SR))
add(bp(nz, 500, 4000) * np.linspace(0, 1, len(nz)) ** 2, OUTRO - rl, 0.03)

# Outro: resolving Am pad + low root + bell, ringing out to the end.
ring = DUR - OUTRO
add(saw_pad(['A3', 'C4', 'E4', 'A4'], ring, 900) * env(ring, 0.05, ring * 0.7, 0.9), OUTRO, 0.17)
tt = np.arange(int(ring * SR)) / SR
add(np.sin(2 * np.pi * hz('A1') * 2 * tt) * np.exp(-tt * 0.9), OUTRO, 0.22)
for k, n in enumerate(['A4', 'E5', 'A5']):
    f = hz(n)
    add((np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(2 * np.pi * 2.01 * f * tt)) * np.exp(-tt * 1.6), OUTRO + k * BEAT, 0.045)

# Master: fade over the last 2.5 s to true silence, soft clip, normalize to -3 dBFS.
fade = np.ones(N)
fi = int(2.5 * SR)
fade[-fi:] = np.linspace(1, 0, fi) ** 1.5
mix = np.stack([L, R], 1) * fade[:, None]
mix = np.tanh(mix * 1.3) / np.tanh(1.3)
mix *= 10 ** (-3 / 20) / np.max(np.abs(mix))
pcm = (mix * 32767).astype(np.int16)
with wave.open(OUT, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('ok', OUT, round(pcm.shape[0] / SR, 2), 'outro at', OUTRO)
