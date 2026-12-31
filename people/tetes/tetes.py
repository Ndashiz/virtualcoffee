"""Everybody's head but Simon's (characters audit, lot 6, 2026-12-24).

The cast wore one head: 70 points for a nose, an ear like a washer, eyes cut out
of a closed lid. Here is one with anatomy (MakeHuman's CC0 base, the files Simon's
body was made from), and one FACE per person: tetes.json holds the sliders.

One topology for all, so that everything drawn or weighed once serves everybody:
  N      the head nobody has, half man half woman, set on the cast's landmarks
         (eyes 1.646, lips 1.5745). It is `base`: the paint is laid out on it.
  who    N + what makes it this person. Under the hair and at the collar the
         difference is nil: one skull for the locks, one neck for the clothes.

  blender -b -P tetes.py            writes ../../tetes.bin
  blender -b -P tetes.py -- voir    and pictures of them in out/
Reads ../../people.bin (the body the heads are set on) and ../simon/mh.py."""
import bpy, os, sys, json, struct, time, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, os.path.join(HERE, "..", "simon")); import mh
t0 = time.time(); log = lambda *a: print("[tete %.1fs]" % (time.time() - t0), *a, flush=True)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def vnormals(V, T):
    f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, T[:, k], f)
    return unit(N)
# ---------------- the body the heads go on ----------------
raw = open(os.path.join(ROOT, "people.bin"), "rb").read(); hl = struct.unpack("<I", raw[4:8])[0]; H = json.loads(raw[8:8 + hl]); TY = {"i2": "<i2", "u2": "<u2", "u1": "u1"}
def chunk(k): c = H["chunks"][k]; return np.frombuffer(raw, TY[c["t"]], c["n"], 8 + hl + c["off"]), c
def mesh(k): q, c = chunk(k + ".pos"); return np.array(c["lo"]) + (q.reshape(-1, 3).astype(float) + 32768) / 65535 * np.array(c["span"]), chunk(k + ".index")[0].reshape(-1, 3).astype(int)
B, BT = mesh("body"); BI, BW = (chunk("body." + k)[0].reshape(-1, 4) for k in ("skinIndex", "skinWeight")); HEAD = H["bones"].index("head"); NECK = H["bones"].index("neck")
ZC = -.006; around = lambda P: np.degrees(np.arctan2(np.abs(P[:, 0]), P[:, 2] - ZC))                      # 0 the throat, 180 the nape
AZ = np.arange(0, 181, 10.)
def collar(g):
    P, _ = mesh(g); m = (np.hypot(P[:, 0], P[:, 2] - ZC) < .125) & (P[:, 1] > 1.40); P = P[m]; a = around(P)
    return np.array([P[np.abs(a - z) < 9][:, 1].max() if (np.abs(a - z) < 9).any() else np.nan for z in AZ])
COL = np.array([collar(g) for g in ("tee", "shirt", "sweater")]); LOW, TOP = np.nanmin(COL, 0), np.nanmax(COL, 0)
SEAM = LOW - .014                                                                                          # the old body stops here, under every collar
bvh = BVHTree.FromPolygons([Vector(p) for p in B], BT[(B[BT][:, :, 1].min(1) > 1.36) & (np.abs(B[BT][:, :, 0]).max(1) < .24)].tolist())
def on_neck(P):
    """the point of the old neck in the same direction from its axis"""
    Q = P.copy()
    for i, p in enumerate(P):
        d = np.array([p[0], 0, p[2] - ZC]); d /= np.linalg.norm(d) + 1e-9; h = bvh.ray_cast(Vector((d[0] * .25, p[1], ZC + d[2] * .25)), Vector(-d), .25)[0]
        if h is not None: Q[i] = h
    return Q
# ---------------- MakeHuman ----------------
b = mh.Base(); V0 = b.V.copy(); SL = {}
def slider(n):
    if n not in SL:
        r = [l.split() for l in open(os.path.join(mh.SRC, "targets", n + ".target")) if l.strip() and l[0] != "#"]; SL[n] = (np.array([int(q[0]) for q in r], int), np.array([[float(x) for x in q[1:4]] for q in r], float).reshape(-1, 3))
    return SL[n]
MAN = ("macrodetails/caucasian-male-young", "macrodetails/universal-male-young-averagemuscle-averageweight")
eL, eR = (np.unique(b.F[b.G["helper-%s-eye" % c]]) for c in "lr")
def shape(m, t):
    V = V0.copy(); L = [(n, m) for n in MAN] + [(q, k) for n, k in t.items() for q in ([n.replace("*", c) for c in "lr"] if "*" in n else [n])]
    for n, k in L:
        if k: i, d = slider(n); V[i] += k * d
    return V * .1
EY, EZ, EC, CROWN = 1.646, .0885, .119, 1.762
bodyv = np.unique(b.F[b.G["body"]])
def fit(V, k):
    """eyes on the cast's, k x 11.9 cm from there to under the chin, the crown at one height"""
    e = V[eL].mean(0); m = bodyv[(np.abs(V[bodyv, 0]) < .006) & (V[bodyv, 2] > e[2] - .035) & (V[bodyv, 1] > e[1] - .16) & (V[bodyv, 1] < e[1] - .08)]
    chin = V[m][np.argmax(.8 * V[m, 2] - V[m, 1])]; P = (V - [0, e[1], e[2]]) * (EC * k / (e[1] - chin[1])) + [0, EY, EZ]
    top = P[bodyv, 1].max(); h = np.clip(P[:, 1] - 1.664, 0, None); u = h / (top - 1.664); P[:, 1] -= (top - CROWN) * u
    return P
# ---- the faces of the head, the inside of the mouth and what is behind the eyes cut short ----
F, FT = b.F[b.G["body"]], b.FT[b.G["body"]]; N = fit(shape(.5, {"head/head-oval": .25, "head/head-scale-horiz-decr": .2}), .965)
par = np.arange(FT.max() + 1)
def root(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
k = (N[F][:, :, 1].max(1) > 1.40) & (np.abs(N[F][:, :, 0]).max(1) < .16); F, FT = F[k], FT[k]
for q in FT:
    for a, c in zip(q, np.roll(q, -1)):
        a, c = root(a), root(c)
        if a != c: par[a] = c
isl = np.array([root(q[0]) for q in FT]); LAB = np.zeros(len(F), int)                                       # 0 skin, 1 mouth, 2 behind the eyes
for r in np.unique(isl):
    m = isl == r; P = N[F[m]].reshape(-1, 3); lo, hi = P.min(0), P.max(0)
    if hi[1] < 1.628 and lo[1] > 1.5: LAB[m] = 1
    elif lo[1] > 1.6 and hi[1] < 1.70: LAB[m] = 2
    log("island", int(m.sum()), "quads y %.3f %.3f z %.3f %.3f ->" % (lo[1], hi[1], lo[2], hi[2]), LAB[m][0])
seam = {n: np.intersect1d(F[LAB == 0], F[LAB == n]) for n in (1, 2)}
near = lambda P, Q: np.array([np.sqrt(((Q - p) ** 2).sum(1).min()) for p in P])
mid = N[F].mean(1); keep = LAB == 0
for n, d in ((1, .007), (2, .004)):
    if len(seam[n]): m = np.nonzero(LAB == n)[0]; keep[m] = near(mid[m], N[seam[n]]) < d
c = N[F].mean(1); keep &= (N[F][:, :, 1].max(1) > np.interp(around(c), AZ, SEAM) - .016) & ((np.hypot(c[:, 0], c[:, 2] - ZC) < .125) | (c[:, 1] > 1.54) | ((c[:, 1] > 1.505) & (c[:, 2] > .05)))
F = F[keep]; LAB = LAB[keep]; use = np.unique(F); T = np.searchsorted(use, np.vstack([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])); lips = np.isin(use, seam[1]); lids_in = np.isin(use, seam[2])
inner = np.isin(use, np.setdiff1d(F[LAB == 1], F[LAB == 0])); behind = np.isin(use, np.setdiff1d(F[LAB == 2], F[LAB == 0]))
mw = lambda n: b.W[use, b.wn.index(n)]
# the line between the lips onto the paint's
y1 = N[seam[1], 1].mean() if len(seam[1]) else 1.5745; dy = 1.5745 - y1; N[:, 1] += dy * np.exp(-((N[:, 1] - y1) / .035) ** 2) * sm(.0, .05, N[:, 2]); log("lips at %.4f, moved %.1f mm; verts %d tris %d" % (y1, dy * 1e3, len(use), len(T)))
# ---- one skull, one collar ----
HL = {}; exec("\n".join(l for l in open(os.path.join(HERE, "..", "coiffures", "coiffures.py")) if l.startswith(("HL_AZ", "HL_EL"))), {}, HL)
q = N[use] - [0, 1.665, .012]; az = np.degrees(np.arctan2(q[:, 0], q[:, 2])); el = np.degrees(np.arcsin(q[:, 1] / np.linalg.norm(q, axis=1))); ins = el - np.interp(np.abs(az), HL["HL_AZ"], HL["HL_EL"])
EARV = sum(mw(n) for n in b.wn if "ear" in n.lower() and "fore" not in n.lower()) if any("ear" in n.lower() for n in b.wn) else np.zeros(len(use))
x, y, z = N[use].T; ax = np.abs(x); ear = sm(.066, .074, ax) * sm(1.578, 1.590, y) * sm(1.700, 1.690, y) * sm(-.045, -.035, z) * sm(.030, .020, z)
scalp = np.where(np.abs(az) < 52, sm(-20, -1, ins), sm(-20 + 6 * sm(52, 80, np.abs(az)), 0, ins)) * (1 - ear)
EDG = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0)
def spread(D, free, n):
    """between what is held and what is free, a difference dies out evenly, not in a crease"""
    D = D.copy(); free = free[:, None]
    for _ in range(n):
        A, c = np.zeros_like(D), np.zeros(len(D))
        for i, j in ((0, 1), (1, 0)): np.add.at(A, EDG[:, i], D[EDG[:, j]]); np.add.at(c, EDG[:, i], 1)
        D += (A / np.maximum(c, 1)[:, None] - D) * free
    return D
a = around(N[use]); lo, hi = np.interp(a, AZ, TOP) + .006, np.interp(a, AZ, TOP) + np.interp(a, [0, 40, 80, 180], [.034, .038, .042, .046])
neck = 1 - sm(0, 1, (y - lo) / (hi - lo)); collared = neck.copy(); neck *= sm(.13, .11, np.hypot(x, z - ZC))
def settle(P, first=False):
    Q = P[use].copy()
    if not first:
        m = sm(1.60, 1.63, y) * sm(1.72, 1.69, y) * sm(.055, .062, ax) * sm(.045, .03, z); r = (ax * m).sum() / (np.abs(Q[:, 0]) * m).sum(); Q[:, 0] *= 1 + (r - 1) * sm(1.555, 1.60, y)      # as wide at the temples
        for s in (1, -1):                                                                                  # and the ear where the hair expects it
            m = ear * (x * s > 0); d = ((N[use] - Q) * m[:, None]).sum(0) / m.sum(); e = (N[use] * m[:, None]).sum(0) / m.sum(); Q += sm(.075, .022, np.linalg.norm(N[use] - e, axis=1))[:, None] * d
        D = (Q - N[use]) * (1 - scalp)[:, None]; Q = N[use] + spread(D, .9 * sm(.02, .25, scalp) * sm(1., .9, scalp), 60)
    m = np.nonzero(neck > 0)[0]; D = np.zeros_like(Q); D[m] = (on_neck(Q[m]) - Q[m]) * neck[m, None]; Q += spread(spread(D, .9 * sm(0, .1, neck) * sm(1., .95, neck) + .9 * (neck <= 0) * sm(1.56, 1.53, y), 40), .5 * (neck > .5), 5)
    m = np.nonzero(y < np.interp(a, AZ, TOP) + .02)[0]; o = on_neck(Q[m]); r0, r1 = (np.hypot(v[:, 0], v[:, 2] - ZC) for v in (o, Q[m])); allow = .0002 + .5 * np.maximum(0, y[m] - np.interp(a[m], AZ, TOP))      # inside a collar, never outside the old neck: the clothes were cut on it
    Q[m] = np.where((r1 > r0 + allow)[:, None], o + (Q[m] - o) * (allow / np.maximum(r1 - r0, 1e-9))[:, None], Q[m])
    if not first: Q = N[use] + (Q - N[use]) * (1 - collared)[:, None]                                       # from the collar down they are all N
    return Q
Nn = settle(N, True); N[use] = Nn
# ---- a face is not a mirror ----
def crooked(P, who, mm):
    g = np.random.default_rng(sum(map(ord, who)) * 7919); D = np.zeros_like(P); w = sm(1.53, 1.56, P[:, 1]) * sm(.02, .06, P[:, 2]) * (1 - scalp)
    bump = lambda c, r: np.exp(-(((P - c) / r) ** 2).sum(1))
    s = np.sign(g.uniform(-1, 1, 5)); u = g.uniform(.6, 1, 5) * mm * 1e-3
    D[:, 0] += s[0] * u[0] * .9 * bump([0, 1.602, .13], [.03, .03, .05])                                    # the tip of the nose
    D[:, 1] += s[1] * u[1] * .7 * (bump([.027, 1.5745, .11], [.014, .02, .05]) - .5 * bump([-.027, 1.5745, .11], [.014, .02, .05]))
    D[:, 1] += s[2] * u[2] * .8 * bump([.035, 1.668, .10], [.022, .010, .05])                               # one brow
    D[:, 0] += s[3] * u[3] * 1.1 * bump([0, 1.54, .10], [.04, .025, .06])                                   # the chin
    D[:, 1] += s[4] * u[4] * .5 * sm(-.05, .05, P[:, 0] * s[4])                                             # one side a little lower
    return P + D * w[:, None]
WHO = {k: v for k, v in json.load(open(os.path.join(HERE, "tetes.json"))).items() if k[0] != "_"}; HD, EYES = {}, {}
for k in filter(None, os.environ.get("SKIP", "").split(",")): WHO.pop(k)                                # somebody whose sources are not here: only for a file of one more person
if os.environ.get("PLUS"): WHO.update(json.load(open(os.environ["PLUS"])))                                # somebody who is not in everybody's file (../reveillon)
def ball(P):
    E = P[eL]; r = (E[:, 0].max() - E[:, 0].min()) / 2; return [float((E[:, 0].max() + E[:, 0].min()) / 2), float((E[:, 1].max() + E[:, 1].min()) / 2), float(E[:, 2].max() - r), float(r)]
EYES["N"] = ball(N); HD["N"] = Nn
def lids_out(Q, e, most=.0011):
    """no lid deeper in the eyeball than that (MakeHuman's asian face leaves the lower one 3.5 mm inside): it comes out to there and
    the skin round it follows. Only for who asks for it in tetes.json ("lids"): the others are as they were, to the bit."""
    for s in (1, -1):
        c = np.array([s * e[0], e[1], e[2]]); r = np.linalg.norm(Q - c, axis=1); d = e[3] - r - most; m = (d > 0) & (Q[:, 2] > c[2]) & ~behind & ~inner & (np.abs(Q[:, 0] - c[0]) < .014)
        if m.any(): D = np.zeros_like(Q); D[m] = (unit(Q - c) * d[:, None])[m]; Q = Q + spread(D, .9 * ~m * sm(.030, .018, r), 60)
    return Q
for w, d in WHO.items():
    P = fit(shape(d["m"], d["t"]), d["k"]); EYES[w] = ball(P); HD[w] = crooked(settle(P), w, d["a"])
    if d.get("lids"): HD[w] = lids_out(HD[w], EYES[w])
log("eyes", {k: [round(1000 * c, 1) for c in v] for k, v in EYES.items()})

# ---------------- what moves: jaw, lips, brows, cheeks (index.html, FACE_VERT) ----------------
x, y, z = Nn.T; ax = np.abs(x); sd = np.where(x < 0, -1., 1.); YL = 1.5745; n = len(use)
jaw = np.clip(mw("jaw") + mw("special04") + sum(mw(k) for k in b.wn if k.startswith("tongue")) + .62 * mw("oris01") + .40 * (mw("oris07.L") + mw("oris07.R")), 0, 1)
bump = lambda q: np.where(q >= 1, 0, (1 - q * q) ** 2)
front = sm(.02, .06, z); lx = np.sqrt(np.clip(1 - (ax / .034) ** 2, 0, 1)) * front; up = jaw < .30
wC = bump(np.sqrt((ax - .029) ** 2 + ((y - YL) * 1.2) ** 2 + ((z - .108) * .8) ** 2) / .018)
YB = 1.6655; bw = np.maximum(np.exp(-((y - YB) / .009) ** 2), np.where(y > YB, np.exp(-((y - YB) / .022) ** 2) * .55, 0)) * sm(.03, .07, z)
FW = np.c_[jaw, up * sm(YL + .021, YL + .013, y) * lx * (y > YL - .006), ~up * sm(YL - .019, YL - .012, y) * lx, np.zeros(n)]
FX = np.c_[wC, bw * sm(.04, .024, ax), bw * sm(.022, .038, ax) * sm(.075, .058, ax), bump(np.sqrt((ax - .046) ** 2 + ((y - 1.605) * .9) ** 2 + ((z - .088) * .7) ** 2) / .028)] * sd[:, None]
off = ~((FW.sum(1) + np.abs(FX).sum(1) > .01) & (y > 1.47)) | behind; FW[off] = [0, 0, 0, 1]; FX[off] = [0, 0, 0, 1]
# ---------------- the lids: by how much each point turns about the ball to shut the eye ----------------
UPL, LOL = ({c: mw("orbicularis0%d.%s" % (k, c)) for c in "LR"} for k in (3, 4))
def lids(P, E):
    x, y, z = P.T; ang = np.arctan2(y - E[1], z - E[2]); r = np.hypot(y - E[1], z - E[2]); out = np.zeros((len(P), 2)); rows = []; R0 = E[3] / .0162
    for s, c in ((1, "L"), (-1, "R")):
        U, D = UPL[c], LOL[c]; xx = x * s; r3 = np.sqrt(r ** 2 + (xx - E[0]) ** 2); edge = (r3 < .0206 * R0) & (z > E[2] + .003) & ~inner & ~behind
        g = np.linspace(E[0] - .0135 * R0, E[0] + .0155 * R0, 30); hi, lo = np.full(30, np.nan), np.full(30, np.nan)
        for i, q in enumerate(g):
            m = edge & (np.abs(xx - q) < .0018); u, d = m & (U > .25) & (U > D), m & (D > .25) & (D > U)
            if u.any(): hi[i] = ang[u].min()
            if d.any(): lo[i] = ang[d].max()
        ok = np.isfinite(hi) & np.isfinite(lo); need = np.interp(xx, g[ok], np.clip(hi - lo, 0, None)[ok], left=0, right=0); mid = np.interp(xx, g[ok], ((hi + lo) / 2)[ok])
        near = (r3 < .0262 * R0) & (z > E[2] - .002) & (np.abs(xx - E[0]) < .021 * R0); u = ang > mid
        out[:, 0] += near * u * sm(E[1] + .013, E[1] + .004, y) * sm(E[2] - .003, E[2] + .007, z) * (need + .04 * (need > .1)) * s
        out[:, 1] += near * ~u * sm(E[1] - .019, E[1] - .009, y) * sm(E[2] - .003, E[2] + .007, z) * need * .2 * s
        rr = np.array([np.median(r[edge & (np.abs(xx - q) < .0022) & (U > .4)]) if (edge & (np.abs(xx - q) < .0022) & (U > .4)).any() else np.nan for q in g[ok]]); rr[~np.isfinite(rr)] = np.nanmedian(rr)
        rows.append((s, g[ok], hi[ok], (hi - lo)[ok], rr))
    return out, rows
# ---- lashes: a strip off the edge of each upper lid, which goes down with it ----
M = 14; TV = (0., .5, 1.)
def lashes(rows, E, long):
    P, L, S = [], [], []
    for s, g, hi, need, rr in rows:
        q = np.linspace(g[0] + .0004, g[-1] - .0002, M); sm5 = lambda v: np.convolve(np.pad(np.interp(q, g, v), 1, mode="edge"), np.ones(3) / 3, "valid"); a, nd, r9 = sm5(hi), sm5(need), sm5(rr) + .0003; u = np.linspace(0, 1, M)
        ln = (.0040 + .0036 * sm(.05, .7, u)) * (1 - .25 * sm(.93, 1, u)) * long
        for t in TV:
            d = ln * t; P.append(np.c_[s * (q + (u - .42) * .55 * d), E[1] + r9 * np.sin(a) + d * (-.10 + .62 * t), E[2] + r9 * np.cos(a) + d * (.93 - .30 * t) - .0004]); L.append(np.c_[(nd + .04) * s, np.zeros(M)]); S.append(np.c_[u, np.full(M, t)])
    return np.vstack(P), np.vstack(L), np.vstack(S)
i = np.arange(3 * M).reshape(3, M); q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], 2).reshape(-1, 4); q = np.vstack([q, q + 3 * M]); LT = np.vstack([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); LT = np.vstack([LT, LT[:, ::-1]]) + n
# ---------------- the shade of every hollow ----------------
g = np.random.default_rng(3); u, v = (np.arange(56) + .5) / 56, (np.arange(56) * .6180339) % 1; HEMI = np.c_[np.sqrt(u) * np.cos(2 * np.pi * v), np.sqrt(u) * np.sin(2 * np.pi * v), np.sqrt(1 - u)]
su, sv = np.meshgrid(np.linspace(0, 2 * np.pi, 25), np.linspace(0, np.pi, 17)); SP = np.stack([np.sin(sv) * np.cos(su), np.cos(sv), np.sin(sv) * np.sin(su)], 2).reshape(-1, 3); a0 = np.arange(16 * 25).reshape(16, 25)[:, :-1].ravel(); ST = np.vstack([np.c_[a0, a0 + 1, a0 + 26], np.c_[a0, a0 + 26, a0 + 25]])
def shade(P, E):
    V = [P]; F3 = [T]; k = len(P)
    for s in (1, -1): V.append(SP * E[3] * .95 + [s * E[0], E[1], E[2]]); F3.append(ST + k); k += len(SP)
    t = BVHTree.FromPolygons([Vector(p) for p in np.vstack(V)], np.vstack(F3).tolist()); Nm = vnormals(P, T); out = np.ones(len(P)); FAR = .05
    for i in range(len(P)):
        w = Nm[i]; a = unit(np.cross(w, [0, 1, 0] if abs(w[1]) < .9 else [1, 0, 0])); c = np.cross(w, a); o = Vector(P[i] + w * .0005); s = 0.
        for h in HEMI:
            d = t.ray_cast(o, Vector(a * h[0] + c * h[1] + w * h[2]), FAR)[3]
            if d is not None: s += 1 - (d / FAR) ** .7
        out[i] = 1 - s / len(HEMI)
    return out
# ---------------- everything into one file ----------------
LID = 1.6; ALL = {}
def on_ball(P, E):
    """the rims of the lids lie on the eye: neither gaping off it nor sunk in it"""
    P = P.copy(); R = np.nonzero(lids_in)[0]; r = E[3] * .955
    for s in (1, -1):
        c = E[:3] * [s, 1, 1]; i = R[P[R, 0] * s > 0]; v = P[i] - c; d = np.linalg.norm(v, axis=1); D = v / d[:, None] * np.clip(np.clip(d, r + .0002, r + .0008) - d, -.0032, .0032)[:, None]
        j = np.nonzero(np.linalg.norm(P - c, axis=1) < .032)[0]; e = ((P[j][:, None] - P[i][None]) ** 2).sum(2); w = np.exp(-e / .0022 ** 2) + 1e-12; near = np.exp(-e.min(1) / .0055 ** 2)
        P[j] += (w[..., None] * D[None]).sum(1) / w.sum(1)[:, None] * near[:, None]
    return P
for w in HD:
    HD[w] = on_ball(HD[w], np.array(EYES[w])); l, rows = lids(HD[w], EYES[w]); fem = w == "N" or WHO[w]["m"] < .5; pl, ll, sl = lashes(rows, EYES[w], 1.12 if fem else .86)
    ALL[w] = dict(P=np.vstack([HD[w], pl]), lid=np.vstack([l, ll]), ao=np.r_[1 - (1 - shade(HD[w], EYES[w])) * sm(.005, .045, y - np.interp(a, AZ, SEAM)), np.ones(len(pl))], open=np.degrees(max(r[3].max() for r in rows)))
log("lids open, deg", {w: round(float(a["open"]), 1) for w, a in ALL.items()})
# round the collar the triangles are cut in four, as small as the old neck's: its shade is a matter of 3 cm
band = (np.abs(y - np.interp(a, AZ, SEAM) - .012) < .036); cut = {}; T2 = []
def half(i, j):
    if not (band[i] and band[j]): return None
    k = (min(i, j), max(i, j)); return cut.setdefault(k, len(ALL["N"]["P"]) + len(cut))
for p, q, r in T.tolist():
    e = [half(p, q), half(q, r), half(r, p)]; k = sum(c is not None for c in e)
    while k in (1, 2) and not ((e[0] is not None) and (k == 1 or e[1] is not None)): p, q, r = q, r, p; e = e[1:] + e[:1]
    T2 += [[p, q, r]] if k == 0 else [[p, e[0], r], [e[0], q, r]] if k == 1 else [[p, e[0], r], [e[0], q, e[1]], [e[0], e[1], r]] if k == 2 else [[p, e[0], e[2]], [e[0], q, e[1]], [e[2], e[1], r], [e[0], e[1], e[2]]]
MID = np.array(list(cut), int)
# the inside of the lips ends on an open edge: a dark bottom closes it, so that a mouth that opens is not a hole through the head
e = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]); once = {}
for i, j in e.tolist(): once[(min(i, j), max(i, j))] = once.get((min(i, j), max(i, j)), 0) + 1
RIM = [(i, j) for i, j in e.tolist() if once[(min(i, j), max(i, j))] == 1 and inner[i] and inner[j]]; RV = sorted({i for r in RIM for i in r}); r0 = len(ALL["N"]["P"]) + len(MID); at = {v: r0 + k for k, v in enumerate(RV)}; mid = r0 + len(RV)
for i, j in RIM: T2 += [[j, i, at[i]], [j, at[i], at[j]], [at[j], at[i], mid]]
def ext(A): c = A[RV].mean(0, keepdims=True); return np.concatenate([A, (A[MID[:, 0]] + A[MID[:, 1]]) / 2, A[RV] * .85 + c * .15, c])
BACK = np.zeros((r0 + len(RV) + 1, 3)); BACK[r0:, 2] = -.014; BACK[-1, 2] = -.020; log("mouth closed behind", len(RIM), "edges"); log("cut round the collar", len(MID), "points", len(T2) - len(T), "triangles")
TT = np.vstack([T, LT]); m = len(ALL["N"]["P"]); Z = np.zeros((m - n, 3))
D2 = ((Nn[:, None] - B[None, (B[:, 1] > 1.36) & (np.abs(B[:, 0]) < .2)]) ** 2).sum(2); idx = np.nonzero((B[:, 1] > 1.36) & (np.abs(B[:, 0]) < .2))[0]; nn = np.argsort(D2, 1)[:, :4]; W = np.zeros((m, len(H["bones"])))
for c in range(4):
    v = idx[nn[:, c]]; k = 1 / (np.take_along_axis(D2, nn[:, c:c + 1], 1)[:, 0] + 1e-7)
    for e in range(4): np.add.at(W, (np.arange(n), BI[v, e]), BW[v, e] * k)
W[n:, HEAD] = 1; W /= W.sum(1, keepdims=True); W = ext(W); TT = np.vstack([np.array(T2), LT]); bN = ALL["N"]["P"]; c = (ext(bN) + BACK)[m:]
_d = {w: ext(v["P"] - bN) for w, v in ALL.items()}; b2 = np.vstack([bN, c])
for w, v in ALL.items(): v.update(P=b2 + _d[w], lid=ext(v["lid"]), ao=ext(v["ao"]))
# teeth and tongue (lot 9): MakeHuman's own, where this head has them. 4 the upper teeth, 5 the lower, 6 the tongue; the last two go with the jaw
TI, TK = [], []
for k, g in ((4, "helper-upper-teeth"), (5, "helper-lower-teeth"), (6, "helper-tongue")):
    f = b.F[b.G[g]]; u, q = np.unique(f, return_inverse=True); q = q.reshape(f.shape) + len(W) + sum(len(v) for v in TI); TT = np.vstack([TT, q[:, [0, 1, 2]], q[:, [0, 2, 3]]]); TI.append(u); TK += [k] * len(u)
TI, TK = np.concatenate(TI), np.array(TK); NT = len(TI); TN = N[TI] - [0, 0, .0028] + np.c_[np.zeros(NT), np.select([TK == 4, TK == 5], [-.0024, .0022], 0.), np.zeros(NT)]; HB = np.zeros((NT, W.shape[1])); HB[:, HEAD] = 1; W = np.vstack([W, HB]); log("teeth and tongue", NT, "points")
# (the upper teeth show under a lip that parts, the lower ones over the other)
# the sliders move the lips, not what is behind them: each tooth goes where the lips in front of it went
lp = np.nonzero(lips)[0]; k = np.exp(-(((TN[:, None] - Nn[lp][None]) * [1, .5, .3]) ** 2).sum(2) / .010 ** 2) + 1e-9; k /= k.sum(1, keepdims=True)
for w, v in ALL.items(): v.update(P=np.vstack([v["P"], TN + k @ (HD[w][lp] - Nn[lp])]), lid=np.vstack([v["lid"], np.zeros((NT, 2))]), ao=np.r_[v["ao"], np.ones(NT)])
ix = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, ix, 1); w4 /= w4.sum(1, keepdims=True); q = np.round(w4 * 255); q[:, 0] += 255 - q.sum(1)
base = ALL["N"]["P"]; lo = base.min(0); sp = base.max(0) - lo; u1 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8); i1 = lambda a: np.clip(np.round(a * 127), -127, 127).astype(np.int8)
kind = np.r_[np.where(inner, 1, np.where(behind, 2, 0)), np.full(m - n, 3), np.zeros(len(MID), int), np.ones(len(RV) + 1, int), TK].astype(np.uint8)                # 0 skin, 1 inside the mouth, 2 behind the lids, 3 lash, 4 to 6 teeth and tongue
SPAN = .05; mov = np.nonzero(max((np.abs(a["P"] - base).max(1) for a in ALL.values()), key=len) >= 0)[0]
mov = np.nonzero(np.max([np.abs(a["P"] - base).max(1) for a in ALL.values()], 0) > 4e-5)[0]; lidv = np.nonzero(np.max([np.abs(a["lid"]).max(1) for a in ALL.values()], 0) > .004)[0]
ch = dict(pos=np.round((base - lo) / sp * 65535 - 32768).astype(np.int16), index=TT.astype(np.uint16), si=ix.astype(np.uint8), sw=q.astype(np.uint8), kind=kind, uv=u1(np.vstack([ext(np.vstack([np.zeros((n, 2)), sl])), np.zeros((NT, 2))])),
          fw=u1(np.vstack([ext(np.vstack([FW, np.c_[Z, np.ones(m - n)]])), np.c_[TK > 4, np.zeros((NT, 3))]])), fx=i1(np.vstack([ext(np.vstack([FX, np.c_[Z, np.ones(m - n)]])), np.zeros((NT, 4))])), mov=mov.astype(np.uint16), lidv=lidv.astype(np.uint16))
for w, a in ALL.items():
    d = a["P"][mov] - base[mov]; assert np.abs(d).max() < SPAN, (w, np.abs(d).max())
    if w != "N": ch["d." + w] = np.round(d / SPAN * 32767).astype(np.int16)
    ch["ao." + w] = u1(a["ao"]); ch["lid." + w] = np.round(np.clip(a["lid"][lidv] / LID, -1, 1) * 32767).astype(np.int16)
ty = {"int16": "i2", "uint16": "u2", "uint8": "u1", "int8": "i1"}; blob = b""; C = {}
for k, a in ch.items(): r = a.ravel(); blob += b"\0" * (-len(blob) % 4); C[k] = dict(t=ty[str(r.dtype)], n=int(r.size), off=len(blob)); blob += r.tobytes()
r5 = lambda v: [round(float(c), 5) for c in v]
hdr = dict(v=1, n=len(base), lo=r5(lo), span=[float(c) for c in sp], dspan=SPAN, lid=LID, seam=r5(SEAM), zc=ZC, who={w: dict(eye=r5(EYES[w]), m=0 if w == "N" else WHO[w]["m"]) for w in ALL}, chunks=C)
j = json.dumps(hdr, separators=(",", ":")).encode(); j += b" " * (-(8 + len(j)) % 4); open(os.environ.get("OUT_BIN", os.path.join(ROOT, "tetes.bin")), "wb").write(b"VCT1" + struct.pack("<I", len(j)) + j + blob)
np.savez(os.path.join(OUT, "tetes.npz"), P=base, T=TT, use=use, F=F, n=n, **{"P_" + w: a["P"] for w, a in ALL.items()})
log("done", m, "points", len(TT), "triangles", len(mov), "move,", 8 + len(j) + len(blob), "bytes")
if "voir" in sys.argv: exec(open(os.path.join(HERE, "voir.py")).read())
