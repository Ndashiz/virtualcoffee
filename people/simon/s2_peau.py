"""2/5 — the skin that shows (head, neck, hands), its place in the atlas and its
paint. The photograph (CC0) gives the grain, the redness, the lips and the nails;
its tone is taken out and Simon's put in. Brows, moustache, goatee and the shadow
of a shave are drawn hair by hair round the head, then laid on the skin.
Writes out/peau.npz, out/peau_alb.npy, out/peau_h.npy. python3 s2_peau.py"""
import json, os, sys, time
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "out"); sys.path.insert(0, HERE)
from carte import *
AW, AH = 2048, 2048
D = np.load(os.path.join(OUT, "corps.npz")); P, uv, T, W, src = D["pos"], D["uv"], D["tri"], D["W"], D["src"]
rig = json.load(open(os.path.join(OUT, "rig.json"))); BI = {n: i for i, n in enumerate(rig["bones"])}
alb = np.load(os.path.join(OUT, "src_alb.npy")).astype(np.float32) / 255
nsrc = np.load(os.path.join(OUT, "src_nrm.npy")).astype(np.float32) / 127.5 - 1
S = np.c_[uv[:, 0] * 2048, 2048 - uv[:, 1] * 2048]            # texels of the source picture
c, s = P[T].mean(1), S[T].mean(1)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
par = np.arange(len(P))                                       # islands by their seams, not by boxes
def top(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
for a0, b0, c0 in T:
    for u, v in ((a0, b0), (b0, c0)):
        u, v = top(u), top(v)
        if u != v: par[u] = v
root = np.array([top(i) for i in T[:, 0]]); isl = np.full(len(T), -1)
for r in np.unique(root):
    m = root == r; lo, hi = P[T[m]].reshape(-1, 3).min(0), P[T[m]].reshape(-1, 3).max(0)
    isl[m] = 0 if hi[1] > 1.7 else 1 if hi[1] < .95 and lo[1] > .6 and hi[0] < 0 else 2 if hi[1] < .95 and lo[1] > .6 else \
        3 if lo[1] > 1.5 and hi[1] < 1.628 else 4 if lo[1] > 1.6 else -1 if hi[1] < 1 else -2
neck = (isl == -2) & (np.abs(c[:, 0]) < .13) & (c[:, 1] > np.where(c[:, 2] > .02, 1.30, 1.40)) & (W[T][:, :, [BI["shoulderL"], BI["shoulderR"]]].sum(2).max(1) < .5)
isl[neck] = 5
rect = {0: (1305, 365, 1.42, 6, 34), 1: (736, 1641, 1.25, 1046, 8), 2: (1164, 1641, 1.25, 1546, 8), 3: (1548, 1764, .75, 1056, 880), 4: (18, 748, .75, 1330, 880)}
pos, duv, suv, tri, w, sr, col = [], [], [], [], [], [], []
n0 = 0
def add(t, uvd):
    global n0
    pos.append(P[t.ravel()]); suv.append(S[t.ravel()]); w.append(W[t.ravel()]); sr.append(src[t.ravel()]); duv.append(uvd.reshape(-1, 2))
    tri.append(np.arange(len(t) * 3).reshape(-1, 3) + n0); n0 += len(t) * 3
for k, (x0, y0, q, X, Y) in rect.items():
    t = T[isl == k]; add(t, (S[t] - [x0, y0]) * q + [X, Y])
# the neck, unrolled round its own axis: the seam runs down the nape
t = T[isl == 5]; zc = lambda y: np.interp(y, [1.30, 1.42, 1.50, 1.58], [-.02, -.01, .0, .005])
th = np.arctan2(P[t][:, :, 0], P[t][:, :, 2] - zc(P[t][:, :, 1])); r = th.max(1) - th.min(1) > np.pi
th[r] = np.where(th[r] < 0, th[r] + 2 * np.pi, th[r])
NX, NW, NY0, NH = 1050, 985, 1.29, 340
add(t, np.stack([NX + NW * (.5 + th / 6.9), 510 + NH * (1 - (P[t][:, :, 1] - NY0) / .30)], 2))
pos, duv, suv, w, sr = (np.concatenate(a) for a in (pos, duv, suv, w, sr)); tri = np.vstack(tri)
lab = np.repeat(np.concatenate([np.full((isl == k).sum(), k) for k in (0, 1, 2, 3, 4, 5)]), 3)
key = np.c_[sr, np.round(duv * 8).astype(int)]; _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
pos, duv, suv, w, sr, lab = (a[first] for a in (pos, duv, suv, w, sr, lab)); tri = inv.ravel()[tri]
print("skin: verts", len(pos), "tris", len(tri), {k: int((isl == k).sum()) for k in range(6)})
N = np.zeros_like(pos); fn = np.cross(pos[tri[:, 1]] - pos[tri[:, 0]], pos[tri[:, 2]] - pos[tri[:, 0]])
for k in range(3): np.add.at(N, tri[:, k], fn)
N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12
t0 = time.time()
cov, known, (pt, st, lt, nt) = raster(duv, tri, [pos.astype(np.float32), suv.astype(np.float32), (lab[:, None] == [0, 1, 2, 3, 4, 5]).astype(np.float32), N.astype(np.float32)], AW, AH, pad=8)
print("raster %.1fs" % (time.time() - t0))
Y, X = np.nonzero(known); p, sq, L, nn = pt[Y, X], st[Y, X], lt[Y, X], nt[Y, X]
# ---- the photograph, its tone taken out ----
A = lin(sample(alb, sq[:, 0], sq[:, 1]))
face = (L[:, 0] > .9) & (np.abs(p[:, 0]) < .055) & (p[:, 1] > 1.59) & (p[:, 1] < 1.70) & (p[:, 2] > .07)
ref = np.median(A[face], 0); hd = (L[:, 1] + L[:, 2]) > .5; refh = np.median(A[hd], 0)
skin = lin(np.array([0xcb, 0xa3, 0x84]) / 255.)
R = np.where(hd[:, None], A / (refh * .8 + ref * .2), A / ref)
g = R.mean(1, keepdims=True); R = g * (1 + (R / g - 1) * .85)                       # its redness, a little quieter
lips = (L[:, 0] > .5) * sm(.033, .027, np.abs(p[:, 0])) * sm(.0155, .010, np.abs(p[:, 1] - 1.5745)) * (p[:, 2] > .09); R = R * (1 - lips[:, None] * [.20, -.03, -.02])
eyes = (L[:, 0] > .5) * sm(.034, .020, np.hypot(np.abs(p[:, 0]) - .0305, (p[:, 1] - 1.645) * 1.2)) * (p[:, 2] > .05); m_ = R.mean(1, keepdims=True); R = R + (m_ * [1.0, 1.0, 1.0] - R) * (eyes * .62)[:, None]      # his lids are not sore
c_ = R / R.mean(1, keepdims=True); low_ = (L[:, 0] > .5) & (p[:, 1] < 1.605); c_ = np.where((c_[:, :1] < 1.0) & low_[:, None], 1 + (c_ - 1) * .25, c_); R = c_ * R.mean(1, keepdims=True)          # his shaven cheek, not the model's green one
R = np.clip(R, .12, 1.45); R = np.where(g < 1, g ** .1 * R, R)
C = skin * R
inside = (L[:, 3] > .5); C[inside] = np.array([.16, .035, .03]) * (.6 + .5 * np.clip(g[inside], 0, 1.4))      # the mouth
rim = L[:, 4] > .5; C[rim] = skin * [.50, .36, .33]                                                          # inside the lids
# ---- drawn round the head: x = angle, y = height, .12 mm a dot ----
TH, Y0, YH, CW, CH = 1.9, 1.49, .30, 2880, 2500
rng = np.random.default_rng(7)
def canvas(): im = Image.new("L", (CW, CH), 0); return im, ImageDraw.Draw(im)
def at(th, y): return ((th / TH + 1) * CW / 2, (1 - (y - Y0) / YH) * CH)
rad = lambda th: .095
def strokes(d, th, y, ang, ln, a, wd=1, bend=.0):
    for i in range(len(th)):
        q = []
        for k in range(4):
            u = k / 3; an = ang[i] + bend * u * np.sign(th[i] or 1)
            q.append(at(th[i] + np.cos(an) * ln[i] * u / rad(0), y[i] + np.sin(an) * ln[i] * u))
        d.line(q, fill=int(a[i]), width=wd)
hair, d = canvas(); soft, ds = canvas()
F = lambda x, z=.098: np.arctan2(x, z)
# brows (photo.jpg): thick, almost straight, the outer third falling
for sgn in (-1, 1):
    n = 760; u = rng.random(n) ** .9; u = np.where((u < .12) & (rng.random(n) > .25 + u * 5), rng.random(n), u); x = .0105 + .046 * u
    mid = 1.6655 + .0042 * np.exp(-((u - .58) / .34) ** 2) - .0050 * np.clip(u - .62, 0, 1) / .38 * u
    hw = .0046 * (1 - .15 * np.clip(.18 - u, 0, 1) / .18) * (1 - .72 * np.clip(u - .5, 0, 1) / .5)
    y = mid + (rng.random(n) * 2 - 1) * hw
    zb = .112 - .42 * np.clip(x - .012, 0, 1)
    ang = 1.15 - 1.05 * sm(0, .30, u) - .35 * u + (rng.random(n) - .5) * .35 - (y - mid) / hw * .28
    ang = ang if sgn > 0 else np.pi - ang
    ln = .0045 + .0035 * rng.random(n)
    strokes(d, np.arctan2(sgn * x, zb), y, ang, ln, (95 + 110 * rng.random(n)) * (.55 + .45 * sm(0, .15, u)), 2)
    for uu in np.linspace(.03, .97, 40):
        xx = .0105 + .046 * uu; m = 1.6655 + .0042 * np.exp(-((uu - .58) / .34) ** 2) - .0050 * max(uu - .62, 0) / .38 * uu
        h = .0046 * (1 - .72 * max(uu - .5, 0) / .5); a, b = at(np.arctan2(sgn * xx, .112 - .42 * max(xx - .012, 0)), m)
        ds.ellipse([a - 26, b - h / YH * CH * .8, a + 26, b + h / YH * CH * .8], fill=95)
# moustache, thin and parted; the tuft under the lip and the goatee
def beard(n, dens, ln, al, ang):
    th = (rng.random(n) * 2 - 1) * 1.45; y = 1.512 + rng.random(n) * .15
    k = dens(np.abs(th), y); ok = rng.random(n) < k; th, y, k = th[ok], y[ok], k[ok]
    a = ang(np.abs(th), y) + (rng.random(len(th)) - .5) * .55; a = np.where(th >= 0, a, np.pi - a)
    strokes(d, th, y, a, ln[0] + ln[1] * rng.random(len(th)), al[0] + al[1] * rng.random(len(th)), 1, -.2)
xx = lambda th: .118 * np.sin(np.clip(th, 0, 1.4))
# Moustache and goatee as the cast's painter gave them to him (index.html, paintFace): full, dark, the
# whole upper lip from corner to corner; the tuft from under the lip to the chin. Heights read on this
# mesh: vermilion edge 1.579 in the middle, mouth line 1.5735, lower lip ends 1.561, nose base 1.5925.
def mous(x, y):
    X = [0, .004, .013, .020, .026, .031]; lo = np.interp(x, X, [1.5792, 1.5788, 1.5774, 1.5757, 1.5732, 1.5700]); hi = np.interp(x, X, [1.5872, 1.5890, 1.5886, 1.5858, 1.5806, 1.5735])
    return sm(-.0008, .0020, y - lo) * sm(-.0022, .0030, hi - y) * sm(.0335, .0265, x)
def goat(x, y):
    w = np.interp(y, [1.5215, 1.526, 1.532, 1.539, 1.546, 1.551, 1.5555], [.003, .0085, .0112, .0118, .0112, .0100, .0082]); chin = sm(-.0045, .0048, w - x) * sm(1.5600, 1.5530, y) * sm(1.5185, 1.5285, y)
    return chin
def ragged(m, x, y):
    """an edge made of hairs: the shape bitten by streaks that run with them"""
    gr = np.random.default_rng(21).random((512, 512)).astype(np.float32); gr = blur(gr, 1, 2); gr = (gr - gr.min()) / np.ptp(gr); st = sample(gr, (np.abs(x) * 5200 + np.sign(x) * 90 + (y - 1.55) * 1500) % 508 + 1, ((y - 1.50) * 1700) % 508 + 1)[:, 0]
    return sm(.22, .80, m + (st - .5) * .95 * (1 - .55 * m)), st
def d_mous(th, y): return mous(xx(th), y)
def d_goat(th, y): return goat(xx(th), y)
def d_jaw(th, y):
    top = np.where(th < .45, 1.590, 1.590 + (th - .45) * .055); bot = 1.522 + th * .022
    side = sm(1.42, 1.30, th); lips = 1 - sm(.034, .026, xx(th)) * sm(.0165, .012, np.abs(y - 1.5745))
    return sm(0, .012, top - y) * sm(0, .010, y - bot) * side * lips
beard(52000, d_mous, (.0030, .0032), (120, 135), lambda t, y: -1.12 + .50 * sm(.08, .30, t))
beard(60000, d_goat, (.0028, .0030), (110, 140), lambda t, y: -1.45 + 0 * t)
beard(60000, lambda t, y: d_jaw(t, y) * .34, (.0008, .0010), (40, 60), lambda t, y: -1.3 + 0 * t)
# short hair in front of the ear, melting into the cheek
beard(30000, lambda t, y: sm(1.10, 1.22, t) * sm(1.44, 1.36, t) * sm(1.598, 1.625, y) * .9, (.0030, .0030), (80, 100), lambda t, y: -1.4 + 0 * t)
H = blur(np.asarray(hair, np.float32) / 255, 1, 2); So = blur(np.asarray(soft, np.float32) / 255, 9, 3)
def shade(f):
    ty, tx = np.mgrid[0:CH // 8, 0:CW // 8]; tt = np.abs(((tx + .5) * 8 / CW * 2 - 1) * TH); yy = Y0 + YH * (1 - (ty + .5) * 8 / CH)
    return blur(f(tt, yy).astype(np.float32), 2, 2)
under = shade(d_jaw) * .10
hx = L[:, 0] + L[:, 5] > .5; th = np.arctan2(p[:, 0], p[:, 2]); ok = hx & (np.abs(th) < TH * .98) & (p[:, 2] > -.06) & (p[:, 1] > Y0)
a, b = at(th, p[:, 1]); hh = np.where(ok, sample(H, a, b)[:, 0], 0); so = np.where(ok, np.maximum(sample(So, a, b)[:, 0], sample(under, a / 8, b / 8)[:, 0]), 0)
under_chin = np.where(p[:, 1] < 1.56, sm(-.80, -.45, nn[:, 1]), 1); hh = hh * under_chin; so = so * (.35 + .65 * under_chin)
hc = lin(np.array([0x27, 0x1b, 0x14]) / 255.) * .9
bm, streak = ragged(np.maximum(mous(np.abs(p[:, 0]), p[:, 1]), goat(np.abs(p[:, 0]), p[:, 1]) * .97), p[:, 0], p[:, 1]); full = np.where(ok & (p[:, 2] > .05), bm * .80, 0)
C = C * (1 - so[:, None] * .75 * (1 - np.array([.75, .8, .9]) * 0.15)) + hc * so[:, None] * .5
C = C * (1 - full[:, None]) + hc * (.55 + 1.5 * streak[:, None] ** 1.5) * full[:, None]
C = C * (1 - .92 * np.clip(hh * 1.5, 0, 1)[:, None]) + hc * .92 * np.clip(hh * 1.5, 0, 1)[:, None]
# the scalp takes the hair's colour from the hairline up (same table as index.html, hairlineEl)
q = p - [0, 1.665, .012]; el = np.degrees(np.arcsin(q[:, 1] / np.linalg.norm(q, axis=1))); az = np.abs(np.degrees(np.arctan2(q[:, 0], q[:, 2])))
hl = np.interp(az, [0, 30, 50, 68, 74, 84, 92, 100, 118, 145, 180], [32, 27, 20, 14, -14, -14, 6, 4, -10, -34, -52])
earish = (np.abs(p[:, 0]) > .0745) & (p[:, 1] > 1.594) & (p[:, 1] < 1.692) & (p[:, 2] > -.034) & (p[:, 2] < .034)
sc = sm(-5, 4, el - hl) * hx * ~earish * .82; sc = np.minimum(1, sc * 1.17); C = C * (1 - sc[:, None]) + hc * .7 * sc[:, None]
out = np.zeros((AH, AW, 3), np.float32); out[Y, X] = np.clip(C, 0, 1)
# ---- relief: the photograph's fine grain, and the sculpted hands ----
lum = np.zeros((AH, AW), np.float32); lum[Y, X] = np.where(inside | rim, 1, np.clip(g[:, 0], .3, 1.4)); lum[~known] = 1
hgt = np.clip(lum - blur(lum, 5, 3), -.12, .12) * (1 - np.clip(0, 0, 1))
nx = np.zeros((AH, AW, 2), np.float32); hs = sample(nsrc, sq[:, 0], sq[:, 1]); nx[Y, X] = hs[:, :2] * hd[:, None]
np.save(os.path.join(OUT, "peau_alb.npy"), out); np.save(os.path.join(OUT, "peau_h.npy"), hgt.astype(np.float32)); np.save(os.path.join(OUT, "peau_n.npy"), nx)
np.savez(os.path.join(OUT, "peau.npz"), pos=pos, uv=np.c_[duv[:, 0] / AW, 1 - duv[:, 1] / AH], tri=tri, W=w, src=sr, lab=lab)
print({k: (duv[lab == k].min(0).round(), duv[lab == k].max(0).round()) for k in range(6)})
Image.fromarray((srgb(out) * 255).astype(np.uint8)).save(os.path.join(OUT, "peau_apercu.png"))
print("done %.1fs" % (time.time() - t0))
