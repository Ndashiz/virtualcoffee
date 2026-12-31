"""Everybody's hair but Simon's, as locks (characters audit, lot 5, 2026-12-23).

The styles of pp_hair.py are closed shells: eight caps with one hairline, so
the whole room wore one bowl cut. Here a style is a few hundred LOCKS. Each
starts on the scalp, follows a flow (from the whorl, away from a parting,
toward an elastic), is pushed out of the skull, the ears, the neck and the
jumper as it goes, and is then cut to length.

A lock is stored as its axis: per row a centre, half a width (a vector) and two
bytes. index.html (parseHair) makes the two edges, the normals and the light
version from that, so eight styles weigh about what one used to.

  blender -b -P coiffures.py            writes ../../coiffures.bin
Reads ../../people.bin (the body and the jumper the hair lies on) and
../../tetes.bin (the skull, the ears, the brows and the jaw): run tetes.py first.
Simon is not in here and must not be: his hair is the old curly shell, his choice."""
import bpy, os, sys, json, struct, time
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); t0 = time.time()
log = lambda *a: print("[hair %.1fs]" % (time.time() - t0), *a, flush=True)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
dot = lambda a, b: (a * b).sum(-1, keepdims=True)

# ---------------- the body ----------------
raw = open(os.path.join(ROOT, "people.bin"), "rb").read(); hl = struct.unpack("<I", raw[4:8])[0]; H = json.loads(raw[8:8 + hl]); TY = {"i2": "<i2", "u2": "<u2", "u1": "u1", "f4": "<f4"}
def chunk(k): c = H["chunks"][k]; return np.frombuffer(raw, TY[c["t"]], c["n"], 8 + hl + c["off"]), c
def mesh(k): q, c = chunk(k + ".pos"); return np.array(c["lo"]) + (q.reshape(-1, 3).astype(float) + 32768) / 65535 * np.array(c["span"]), chunk(k + ".index")[0].reshape(-1, 3).astype(int)
def vnormals(V, T):
    f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, T[:, k], f)
    return unit(N)
B, BT = mesh("body"); BSI, BSW = (chunk("body." + k)[0].reshape(-1, 4) for k in ("skinIndex", "skinWeight"))
# since lot 6 the cast wears the heads of tetes.bin: one skull for all, so one head to grow this on (index.html, parseHeads, joins them the same way)
raw2 = open(os.path.join(ROOT, "tetes.bin"), "rb").read(); h2 = struct.unpack("<I", raw2[4:8])[0]; H2 = json.loads(raw2[8:8 + h2])
c2 = lambda k: (lambda c: np.frombuffer(raw2, {"i2": "<i2", "u2": "<u2", "u1": "u1", "i1": "i1"}[c["t"]], c["n"], 8 + h2 + c["off"]))(H2["chunks"][k])
hv = np.array(H2["lo"]) + (c2("pos").reshape(-1, 3).astype(float) + 32768) / 65535 * np.array(H2["span"]); ht = c2("index").reshape(-1, 3).astype(int); ht = ht[(c2("kind")[ht] == 0).all(1)]
r = np.hypot(B[:, 0], B[:, 2] - H2["zc"]); gone = (B[:, 1] > np.interp(np.degrees(np.arctan2(np.abs(B[:, 0]), B[:, 2] - H2["zc"])), np.arange(0, 181, 10), H2["seam"])) & ((B[:, 1] > 1.54) | (r < .125)) & (B[:, 1] > 1.40)
B0, BT0 = B.copy(), BT.copy()                                                           # the head people.bin came with: still worn on the television, in the game, and by all without tetes.bin
BT = np.vstack([BT[~gone[BT].all(1)], ht + len(B)]); B = np.vstack([B, hv]); BSI, BSW = np.vstack([BSI, c2("si").reshape(-1, 4)]), np.vstack([BSW, c2("sw").reshape(-1, 4)])
B[:len(gone)][gone & ~np.isin(np.arange(len(gone)), BT)] = [0, 0, -9]                        # points no face uses any more: out of every search
k = (B[BT][:, :, 1].min(1) > 1.26) & (np.abs(B[BT][:, :, 0]).max(1) < .20); BT = BT[k]
EAR = lambda P: (np.abs(P[:, 0]) > .0725) & (P[:, 1] > 1.590) & (P[:, 1] < 1.669) & (P[:, 2] > -.022) & (P[:, 2] < .032)
def no_ears(V, T):
    """the skull with its ears ironed flat: what hair that covers them is laid on"""
    V = V.copy(); e = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); m = (np.abs(V[:, 0]) > .055) & (V[:, 1] > 1.585) & (V[:, 1] < 1.674) & (V[:, 2] > -.030) & (V[:, 2] < .036)      # all of it, the fold behind it and the hollow too
    for _ in range(1500):
        a, c = np.zeros_like(V), np.zeros(len(V))
        for i, j in ((0, 1), (1, 0)): np.add.at(a, e[:, i], V[e[:, j]]); np.add.at(c, e[:, i], 1)
        V[m] = (a / np.maximum(c, 1)[:, None])[m]
    return V
class Near:
    def __init__(s, V, T): s.V, s.T, s.N = V, T, vnormals(V, T); s.t = BVHTree.FromPolygons([Vector(p) for p in V], T.tolist())
    def __call__(s, P):
        L, M = np.zeros_like(P), np.zeros_like(P)
        for i, p in enumerate(P):
            q, fn, f, d = s.t.find_nearest(Vector(p)); q = np.array(q); a, b, c = s.T[f]; A = s.V[a]; u, v, w = s.V[b] - A, s.V[c] - A, q - A
            uu, uv, vv, wu, wv = u @ u, u @ v, v @ v, w @ u, w @ v; e = uu * vv - uv * uv or 1e-15; x, y = (vv * wu - uv * wv) / e, (uu * wv - uv * wu) / e
            k = np.clip([1 - x - y, x, y], 0, 1); m = k @ s.N[[a, b, c]]; L[i], M[i] = q, m / (np.linalg.norm(m) or 1)
        return L, M, ((P - L) * M).sum(1)
SV, ST = mesh("sweater"); k = (SV[ST][:, :, 1].min(1) > 1.26) & (np.abs(SV[ST][:, :, 0]).max(1) < .24); ST = ST[k]
V0 = no_ears(B, BT); SK = Near(V0, BT); m = (np.abs(B[:, 0]) > .055) & (B[:, 1] > 1.585) & (B[:, 1] < 1.674) & (B[:, 2] > -.030) & (B[:, 2] < .036); SK.N[m] = unit(np.c_[np.sign(B[m, 0]), (B[m, 1] - 1.64) * 4, B[m, 2] * 5])     # ironed flat, an ear is still creased: its normals are the temple's
SW = Near(np.vstack([V0, SV]), np.vstack([BT, ST + len(B)]))                             # and what she wears, for hair that reaches it
BODY = Near(B, BT); C = np.array([0, 1.665, .012])
WI = np.vstack([BSI, chunk("sweater.skinIndex")[0].reshape(-1, 4)]); WW = np.vstack([BSW, chunk("sweater.skinWeight")[0].reshape(-1, 4)]).astype(float); HEAD = H["bones"].index("head")
def moved_by(q, hd):
    """a lock that hangs goes with the cloth it lies on: what is not the head's share is shared as the jumper is there"""
    d = ((SW.V[None] - q[:, None]) ** 2).sum(2); near4 = np.argsort(d, 1)[:, :6]; W = np.zeros((len(q), len(H["bones"])))
    for i, js in enumerate(near4):
        for j in js: np.add.at(W[i], WI[j], WW[j] / (d[i, j] + 1e-5))
    W[:, HEAD] = 0; W /= W.sum(1, keepdims=True) + 1e-12; o = np.argsort(-W, 1)[:, :3]; w = np.take_along_axis(W, o, 1); w = w / (w.sum(1, keepdims=True) + 1e-12) * (1 - hd)[:, None]
    w = np.c_[hd, w]; k = np.floor(w * 255).astype(int); k[np.arange(len(k)), np.argmax(w, 1)] += 255 - k.sum(1); return np.c_[np.full(len(q), HEAD), o].astype(np.uint8), k.astype(np.uint8)
rng = np.random.default_rng(7)

# ---------------- where it grows ----------------
# elevation of the hairline by azimuth from the nose, degrees about the skull's
# middle. index.html has the same table (HL2_AZ, HL2_EL): change both.
HL_AZ = [0, 22, 40, 54, 64, 69, 80, 86, 92, 115, 121, 130, 150, 180]
HL_EL = [33, 34, 33, 25, 12, -12, -18, -6, -3, -3, -16, -36, -50, -57]
def polar(P): d = P - C; return np.degrees(np.arctan2(d[:, 0], d[:, 2])), np.degrees(np.arcsin(np.clip(d[:, 1] / np.linalg.norm(d, axis=1), -1, 1)))
def inside(P): az, el = polar(P); return el - np.interp(np.abs(az), HL_AZ, HL_EL)
tri = V0[BT]; area = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1); hd = tri[:, :, 1].mean(1) > 1.52
def roots(gap, mask, n=26000):
    """points on the scalp no closer than gap (a number, or a function of the points)"""
    p = area * hd; f = rng.choice(len(BT), n, p=p / p.sum()); a, b = rng.random(n), rng.random(n); s = a + b > 1; a[s], b[s] = 1 - a[s], 1 - b[s]
    P = tri[f, 0] + (tri[f, 1] - tri[f, 0]) * a[:, None] + (tri[f, 2] - tri[f, 0]) * b[:, None]; P = P[mask(P)]; g = np.broadcast_to(gap(P) if callable(gap) else gap, len(P)); out, og = np.zeros((0, 3)), np.zeros(0); keep = []
    for i, q in enumerate(P):
        if not len(keep) or (((out - q) ** 2).sum(1) > (np.minimum(og, g[i])) ** 2).all(): keep.append(i); out = np.vstack([out, q]); og = np.r_[og, g[i]]
    return out
tang = lambda v, n: v - dot(v, n) * n
def turn(d, n, a): return d * np.cos(a)[:, None] + np.cross(n, d) * np.sin(a)[:, None]

# ---------------- a lock grows ----------------
def grow(R, flow, h, length=None, end=None, ds=.010, steps=26, lift=0., weight=0., stiff=.5, near=SK, cling=0., jitter=0., face=False, ears=0., stop=None, fall=None, hug=1.605, comb_=0):
    """R roots. flow(P, N) the way it is combed. h(P, s) how far off the skin it rides,
    s metres from the root. length each lock's own, or end(P) True where it is cut.
    lift: radians off the scalp at the root. weight: how much it falls. cling: how
    much it is held down. face: kept off the face (or a table of how far, height and azimuth). ears: how far it stands off them.
    fall: a push of its own, once it hangs."""
    n = len(R); L, N, _ = near(R); P = L + N * .0008; J = rng.normal(0, 1, n) * jitter; f = turn(unit(tang(flow(P, N), N)), N, J); lf = np.broadcast_to(lift, n)[:, None]
    d = unit(f * np.cos(lf) + N * np.sin(lf)); path = [P.copy()]; nor = [N.copy()]; s = np.zeros(n); alive = np.ones(n, bool); cnt = np.ones(n, int); dl = np.full(n, ds) if length is None else length / (steps - 1)
    for k in range(1, steps):
        L, N, D = near(P); f = turn(unit(tang(flow(P, N), N)), N, J * np.exp(-s / .05)); g = np.array([[0, -1., 0]])
        w = np.broadcast_to(weight(P, s) if callable(weight) else weight, n)[:, None]; want = unit(f * np.maximum(0, 1 - w) + g * w)
        if face:                                                                    # beside the face, not over it
            az, el = polar(P); sd = np.where(az < 0, -1., 1.); lim = np.interp(P[:, 1], *(face if isinstance(face, tuple) else ([1.50, 1.56, 1.62, 1.68, 1.72, 1.735], [70, 66, 63, 58, 40, 0]))); q = sm(6, -4, np.abs(az) - lim) * (P[:, 2] > 0)
            want = unit(want + np.c_[sd * 1.6 * q, 0 * q, -.5 * q])
        if fall is not None: want = unit(want + fall(P))                             # over a shoulder or behind it
        d = unit(d * stiff + want * (1 - stiff)); Q = P + d * dl[:, None]; L, N, D = near(Q); hh = h(Q, s + dl)
        if ears: e = np.exp(-(((Q[:, 1] - 1.630) / .036) ** 2 + ((Q[:, 2] - .006) / .034) ** 2)) * (np.abs(Q[:, 0]) > .05); hh = hh + ears * e
        low = D < hh; Q[low] += (N * (hh - D)[:, None])[low]
        if cling: hi = ~low; Q[hi] -= (N * ((D - hh) * cling * sm(hug - .02, hug + .02, Q[:, 1]))[:, None])[hi]          # below the jaw it hangs, it does not hug the neck
        d = unit(Q - P); m = alive.copy()
        if stop is not None: m &= ~stop(Q)
        if end is not None: m &= ~end(Q)
        P = np.where(m[:, None], Q, P); s = s + np.where(m, dl, 0); alive = m; cnt[m] = k + 1; path.append(P.copy()); nor.append(N.copy())
        if not alive.any(): break
    P, N = np.array(path).transpose(1, 0, 2), np.array(nor).transpose(1, 0, 2)
    if fall is not None:                                                            # a collar's rim makes a lock stumble: evened, then laid back on top
        for i in range(n):
            q = P[i, :cnt[i]]
            for _ in range(14): q[1:-1] = q[1:-1] * .5 + (q[:-2] + q[2:]) * .25
        L, M, D = near(P.reshape(-1, 3)); q = P.reshape(-1, 3); hh = h(q, np.full(len(q), .2)) * .8; low = D < hh; q[low] += (M * (hh - D)[:, None])[low]; P = q.reshape(P.shape)
        for _ in range(comb_):                                                      # a high collar has a hollow under it: evened again and laid again, until it hangs
            for i in range(n):
                q = P[i, :cnt[i]]
                for _ in range(8): q[1:-1] = q[1:-1] * .5 + (q[:-2] + q[2:]) * .25
            L, M, D = near(P.reshape(-1, 3)); q = P.reshape(-1, 3); low = D < hh * .8; q[low] += (M * (hh * .8 - D)[:, None])[low]; P = q.reshape(P.shape); N = M.reshape(P.shape).copy()
        if comb_:
            for i in range(n):
                q, m = P[i, :cnt[i]], N[i, :cnt[i]]
                for _ in range(3): q[1:-1] = q[1:-1] * .5 + (q[:-2] + q[2:]) * .25
                for _ in range(10): m[1:-1] = m[1:-1] * .5 + (m[:-2] + m[2:]) * .25                 # between a neck and a shoulder the nearest skin jumps: a lock does not turn over there
            N = unit(N)
            over = (P[..., 1] < 1.530) & (np.abs(P[..., 0]) < .046) & (P[..., 2] > .02)
            for i in np.where(over.any(1))[0]: cnt[i] = min(cnt[i], np.argmax(over[i]))
        # a lock that found its way into the collar is cut where it goes in
        neck = (P[..., 1] < 1.535) & ((P[..., 0] / .060) ** 2 + ((P[..., 2] - .004) / .066) ** 2 < 1)
        for i in np.where(neck.any(1))[0]: cnt[i] = min(cnt[i], np.argmax(neck[i]))
    return P, N, cnt
def cards(name, res, width, rows, ao, tip=.45, root=.7, roll=.25, sparse=False, both=False, wave=0., mn=.012, rigid=None, wfun=None, shade=.62):
    """paths to rows: evened, given a width that swells and thins, and a little roll"""
    P, N, cnt = res; out = []
    for i in range(len(P)):
        p, nn = P[i, :cnt[i]], N[i, :cnt[i]]
        if len(p) < 3: continue
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
        if s[-1] < mn: continue
        m = max(3, min(rows, int(np.ceil(s[-1] / .008)) + 1)); t = np.linspace(0, 1, m); u = t * s[-1]; q = np.stack([np.interp(u, s, p[:, j]) for j in range(3)], 1); nn = unit(np.stack([np.interp(u, s, nn[:, j]) for j in range(3)], 1))
        T = unit(np.gradient(q, axis=0)); nn = unit(tang(nn, T)); lat = np.cross(T, nn); a = rng.normal(0, roll); lat = lat * np.cos(a) + nn * np.sin(a)
        if wave: ph = rng.random() * 6.28; q = q + lat * (wave * sm(.02, .10, u) * np.sin(u * rng.uniform(38, 62) + ph))[:, None]
        w = width * rng.uniform(.8, 1.2); prof = (root + (1 - root) * sm(0, .3, t)) * (1 - (1 - tip) * sm(.45, 1, t)); w = w * prof
        if wfun is not None: w = w * wfun(q)
        out.append(dict(q=q, lat=lat * w[:, None] / 2, ao=np.broadcast_to(ao(q, t) if callable(ao) else ao, m) * (shade + (1 - shade) * sm(0, .30, t)), rigid=rigid, sparse=sparse, both=both, kind=name))
    return out

def comb(cs):
    """what goes against its neighbours, above the jaw, is taken out: combed hair has no such lock"""
    M, D, O = [], [], []
    for i, c in enumerate(cs): d = np.diff(c["q"], axis=0); M.append((c["q"][1:] + c["q"][:-1]) / 2); D.append(unit(d)); O.append(np.full(len(d), i))
    M, D, O = np.vstack(M), np.vstack(D), np.concatenate(O); out = set()
    for i in np.where((M[:, 1] > 1.60) & (M[:, 1] < 1.735) & (np.abs(M[:, 0]) > .045))[0]:
        m = (((M - M[i]) ** 2).sum(1) < .012 ** 2) & (O != O[i])
        if m.sum() > 5 and D[m].mean(0) @ D[i] < .60: out.add(O[i])
    return [c for i, c in enumerate(cs) if i not in out]
# ---------------- the flows ----------------
WH = np.array([.006, 1.752, -.050])                                                     # the whorl
def from_whorl(swirl=.35, side=.0, back=0.):
    def f(P, N):
        d = unit(tang(P - WH, N)); d = unit(d + np.cross(N, d) * swirl); az, el = polar(P); q = (sm(60, 25, np.abs(az)) * sm(20, 40, el))[:, None]
        return d + q * np.array([[side, 0, -back]])
    return f
def from_part(px, back=.25):
    """combed away from a line on the top of the head, then down"""
    def f(P, N):
        z = P[:, 2]; k = sm(-.055, -.02, z)[:, None]; sd = np.where(P[:, 0] - px * sm(-.06, .0, z) < 0, -1., 1.)[:, None]
        a = sd * np.array([[1., 0, 0]]) + np.array([[0, 0, -back]]); b = unit(tang(P - WH, N)); return tang(unit(a) * k + b * (1 - k), N)
    return f
def toward(T):
    def f(P, N): return T - P
    return f
above = lambda e: (lambda P: inside(P) > e)
noear = lambda P: ~EAR(P + np.sign(P[:, :1]) * [[.004, 0, 0]])
STY = {}

def fuzz(n_gap=.0050, lo=-2.5, hi=4., L=(.008, .015), flow=None, amin=0, amax=180):
    """the fine short hairs of the hairline, thin and lying flat"""
    m = lambda P: (inside(P) > lo) & (inside(P) < hi) & (np.abs(polar(P)[0]) >= amin) & (np.abs(polar(P)[0]) <= amax) & noear(P); R = roots(n_gap, m); fl = flow or from_whorl(.3, .5)
    return cards("fuzz", grow(R, fl, lambda P, s: .0012 + s * .06, length=rng.uniform(*L, len(R)), steps=5, lift=.10, jitter=.45, stiff=.8), .0020, 3, .9, tip=.4, root=.8, sparse=True, mn=.004, shade=.9)

def parting(px, flow, z0=-.035, gap=.0042, half=.013):
    """both banks of a parting: fine locks, close together, so that the line is a line and not a clearing"""
    m = lambda P: (np.abs(P[:, 0] - px * sm(-.06, 0, P[:, 2])) < half) & (P[:, 2] > z0) & above(1)(P); R = roots(gap, m, 60000)
    return cards("part", grow(R, flow, lambda P, s: .0020 + .07 * s, length=rng.uniform(.045, .075, len(R)), steps=9, lift=.18, jitter=.06, stiff=.5), .0065, 6, .85, tip=.4, root=.7, shade=.75)
def edge(flow, H, amax=76, **kw):
    """the first two centimetres of combed hair: many fine locks, so that no root shows as a tooth"""
    m = lambda P: (inside(P) > .2) & (inside(P) < 11) & (np.abs(polar(P)[0]) < amax) & noear(P); R = roots(.0052, m)
    return cards("edge", grow(R, flow, H, length=rng.uniform(.030, .055, len(R)), steps=9, jitter=.07, stiff=.55, cling=.6, **kw), .0085, 6, .8, tip=.3, root=.6, sparse=True)
# ---- short: a textured crop, longer on top, its edge soft on temples and nape
def short():
    fl = from_whorl(.35, .55); top = lambda P: sm(22, 46, polar(P)[1]); edge = lambda P: sm(-1, 14, inside(P)); out = []
    R = roots(.0074, lambda P: above(1)(P) & noear(P)); t = top(R); L = (.011 + .012 * t) * (.55 + .45 * edge(R))
    out += cards("under", grow(R, fl, lambda P, s: .0014 + s * .10, length=L, steps=6, lift=.12 + .1 * t, jitter=.15, stiff=.75), .0085, 3, .68, tip=.5, mn=.004, shade=.85)
    R = roots(.0047, lambda P: above(1.2)(P) & noear(P), 60000); t = top(R); L = (.014 + .021 * t) * (.45 + .55 * edge(R)) * rng.uniform(.7, 1.25, len(R)); cl = np.sin(R @ [[310.], [190.], [270.]])[:, 0] * .16
    out += cards("top", grow(R, lambda P, N: turn(unit(tang(fl(P, N), N)), N, cl), lambda P, s: .0016 + s * (.07 + .15 * top(P)), length=L, steps=8, lift=.10 + .42 * t, weight=.10, jitter=.13, stiff=.72), .0033, 4, .9, tip=.25, root=.7, mn=.004, shade=.85)
    R = roots(.0105, lambda P: polar(P)[1] > 42); out += cards("tuft", grow(R, fl, lambda P, s: .003 + s * .25, length=rng.uniform(.024, .036, len(R)), steps=8, lift=.65, weight=.14, jitter=.32, stiff=.72), .0026, 4, 1., tip=.25, shade=.85)
    return out + fuzz()
# ---- fade: nothing but a shadow on the sides (painted), a block of texture on top
def fade():
    fl = from_whorl(.3, .7); e0 = lambda P: polar(P)[1] - np.interp(np.abs(polar(P)[0]), [0, 45, 70, 180], [33, 33, 34, 38]); out = []; m = lambda P: (e0(P) > 0) & above(1.5)(P)
    R = roots(.0066, m); k = sm(0, 18, e0(R)); out += cards("under", grow(R, fl, lambda P, s: .0014 + s * .2, length=.006 + .011 * k, steps=6, lift=.35 + .3 * k, jitter=.5, stiff=.8), .0080, 3, .65, tip=.6, mn=.003, shade=.85)
    R = roots(.0043, m, 60000); k = sm(0, 18, e0(R)); out += cards("top", grow(R, fl, lambda P, s: .0026 + s * .3, length=(.007 + .017 * k) * rng.uniform(.75, 1.25, len(R)), steps=8, lift=.5 + .5 * k, jitter=.7, stiff=.78, weight=.05), .0029, 4, .9, tip=.3, root=.7, wave=.0014, mn=.003, shade=.85)
    return out + fuzz(amax=36)
# ---- bob: parted on her left, to the jaw, tucked in at the ends
def bob():
    fl = from_part(.026, .22); W = lambda P, s: .10 + .72 * sm(.03, .11, s); out = []; cut = lambda y: (lambda P: P[:, 1] < y + .005 * np.sin(np.arange(len(P)) * 2.4) + .010 * sm(.03, .07, P[:, 2]) * -1)
    H = lambda b, r: (lambda P, s: b * sm(0, .025, s) + r * sm(1.70, 1.62, P[:, 1]) * sm(1.575, 1.60, P[:, 1]) + .0012)
    gr = dict(ds=.0085, steps=34, weight=W, stiff=.62, face=True, ears=.0085, hug=1.56)
    R = roots(.0115, lambda P: above(1)(P)); out += cards("under", grow(R, fl, H(.0035, .002), end=cut(1.594), cling=.5, jitter=.04, **gr), .019, 7, .42, tip=.75, both=True)
    R = roots(.0098, lambda P: above(2)(P)); out += cards("mid", grow(R, fl, H(.0070, .004), end=cut(1.583), cling=.45, jitter=.05, lift=.25, **gr), .0145, 9, .72, tip=.6, both=True, wave=.0012)
    R = roots(.0092, lambda P: above(12)(P) & (polar(P)[1] > 20)); out += cards("top", grow(R, fl, H(.0105, .005), end=cut(1.578), cling=.4, jitter=.06, lift=.4, **gr), .0085, 10, 1., tip=.45, both=True, wave=.0022)
    R = roots(.022, lambda P: (polar(P)[1] > 40) & above(14)(P)); out += cards("loose", grow(R, fl, H(.0135, .006), end=cut(1.584), cling=.40, jitter=.05, lift=.5, **gr), .0040, 9, 1., tip=.3, both=True, wave=.004, sparse=True)
    return comb(out + parting(.026, fl) + edge(fl, lambda P, s: .0022 + .05 * s, ears=.0125) + fuzz(amax=70, flow=fl))
def over_shoulders(P0, share=.62, back=62, y0=1.635, spread=None):
    """long hair does not run down a shoulder: it goes behind it, or in front of it, and which is settled at the root"""
    az = np.abs(polar(P0)[0]); front = rng.random(len(P0)) < share * sm(back + 26, back, az); sd = np.where(P0[:, 0] < 0, -1., 1.); own = None if spread is None else rng.uniform(*spread, len(P0))
    def f(P):
        k = sm(y0, y0 - .080, P[:, 1]); x = np.abs(P[:, 0]); tx = np.where(front, np.clip(x, .064, .098) if own is None else np.clip(x, .070, .098) * sm(1.45, 1.53, P[:, 1]) + own * (1 - sm(1.45, 1.53, P[:, 1])), np.minimum(x, .092)); tz = np.where(front, np.maximum(P[:, 2], .060), np.minimum(P[:, 2], -.078 - .026 * sm(1.53, 1.46, P[:, 1])))
        return np.clip(np.c_[sd * (tx - x), 0 * x, tz - P[:, 2]] / .035, -1.1, 1.1) * k[:, None]
    return f
# ---- long: parted near the middle, behind the shoulders at the back, over them in front
def long():
    fl = from_part(-.012, .30); W = lambda P, s: .08 + .80 * sm(.03, .12, s); out = []; Hh = lambda b, r: (lambda P, s: b * sm(0, .03, s) + r * sm(1.68, 1.58, P[:, 1]) + .0055 * sm(1.54, 1.49, P[:, 1]) + .0014)
    cut = lambda y, j: (lambda P: (P[:, 1] < y + .022 * sm(-.03, .05, P[:, 2]) + 1.7 * j * np.sin(np.arange(len(P)) * 2.4)) | (np.abs(P[:, 0]) > .128)); gr = dict(ds=.0115, steps=44, weight=W, stiff=.62, face=True, ears=.0125, near=SW)
    R = roots(.0118, lambda P: above(1)(P)); out += cards("under", grow(R, fl, Hh(.0035, .003), end=cut(1.415, .010), cling=.35, fall=over_shoulders(R), jitter=.04, **gr), .021, 10, .40, tip=.7, both=True, wave=.002)
    R = roots(.0104, lambda P: above(2)(P)); out += cards("mid", grow(R, fl, Hh(.0070, .006), end=cut(1.398, .014), cling=.30, fall=over_shoulders(R), jitter=.05, lift=.25, **gr), .0165, 12, .70, tip=.5, both=True, wave=.0035)
    R = roots(.0098, lambda P: above(12)(P) & (polar(P)[1] > 18)); out += cards("top", grow(R, fl, Hh(.0110, .008), end=cut(1.388, .018), cling=.25, fall=over_shoulders(R), jitter=.07, lift=.4, **gr), .0100, 13, 1., tip=.35, both=True, wave=.005)
    R = roots(.022, lambda P: (polar(P)[1] > 25) & above(16)(P)); out += cards("loose", grow(R, fl, Hh(.0140, .010), end=cut(1.40, .03), cling=.12, fall=over_shoulders(R), jitter=.16, lift=.5, **gr), .0042, 11, 1., tip=.3, both=True, wave=.008, sparse=True)
    return comb(out + parting(-.012, fl) + edge(fl, lambda P, s: .0022 + .05 * s, ears=.0125) + fuzz(amax=70, flow=fl))
# ---- florence: the barista's own (2026-12-27). Parted high on her left, lifted off the forehead and swept across,
# long to the chest, most of it in front of the shoulders; it goes round a rolled collar, not into it
def florence():
    px = .021; base = from_part(px, .24); out = []; W = lambda P, s: .06 + .82 * sm(.045, .14, s)
    def fl(P, N):
        k = (sm(.045, .08, P[:, 2]) * sm(1.700, 1.725, P[:, 1]))[:, None]; t = (sm(1.735, 1.700, P[:, 1]) * sm(.0, .035, P[:, 2]))[:, None]; return tang(base(P, N) + k * np.array([[0, .15, -.50]]) + t * np.array([[0, -.5, .42]]), N)
    up = lambda P: sm(1.705, 1.750, P[:, 1]) * sm(-.055, .015, P[:, 2]) * sm(.004, .026, np.abs(P[:, 0] - px))           # the lift beside the parting
    Hh = lambda b, r: (lambda P, s: b * sm(0, .03, s) + .0065 * up(P) * sm(.006, .035, s) + r * sm(1.68, 1.58, P[:, 1]) + .0085 * sm(1.555, 1.515, P[:, 1]) * sm(1.40, 1.44, P[:, 1]) + .0060 * sm(1.54, 1.49, P[:, 1]) + .0014)
    cut = lambda y, j: (lambda P: (P[:, 1] < y - .030 * sm(-.02, .06, P[:, 2]) + 1.7 * j * np.sin(np.arange(len(P)) * 2.4)) | (np.abs(P[:, 0]) > .150)); gr = dict(ds=.0115, steps=52, weight=W, stiff=.64, face=True, ears=.0125, near=SW, comb_=3); sh = lambda R: over_shoulders(R, .92, 92, 1.675, (.052, .128))
    R = roots(.0114, lambda P: above(1)(P)); out += cards("under", grow(R, fl, Hh(.0035, .003), end=cut(1.330, .010), cling=.35, fall=sh(R), jitter=.04, **gr), .021, 11, .42, tip=.7, both=True, wave=.002)
    R = roots(.0098, lambda P: above(2)(P)); out += cards("mid", grow(R, fl, Hh(.0070, .006), end=cut(1.312, .014), cling=.30, fall=sh(R), jitter=.05, lift=.30, **gr), .0165, 13, .72, tip=.5, both=True, wave=.0040)
    R = roots(.0092, lambda P: above(10)(P) & (polar(P)[1] > 18)); out += cards("top", grow(R, fl, Hh(.0110, .008), end=cut(1.300, .018), cling=.25, fall=sh(R), jitter=.07, lift=.5, **gr), .0100, 14, 1., tip=.35, both=True, wave=.0060)
    R = roots(.021, lambda P: (polar(P)[1] > 25) & above(14)(P)); out += cards("loose", grow(R, fl, Hh(.0145, .011), end=cut(1.31, .03), cling=.10, fall=sh(R), jitter=.18, lift=.6, **gr), .0040, 12, 1., tip=.3, both=True, wave=.009, sparse=True)
    # the near bank thrown over the line: one sees where it parts, not the skin
    R = roots(.0050, lambda P: (P[:, 0] > px * sm(-.06, 0, P[:, 2]) - .003) & (P[:, 0] < px * sm(-.06, 0, P[:, 2]) + .015) & (P[:, 2] > -.060) & above(2)(P), 60000); fo = from_part(px + .030, .24)
    out += cards("over", grow(R, fo, lambda P, s: .0022 + .0072 * sm(0, .022, s), length=rng.uniform(.045, .085, len(R)), steps=12, lift=.10, jitter=.10, stiff=.45, cling=.85), .0060, 8, .9, tip=.2, root=.6, both=True)
    return comb(out + parting(px, fl, gap=.0034, half=.019) + edge(fl, lambda P, s: .0024 + .07 * s, ears=.0125) + fuzz(amax=70, flow=fl))
# ---- charles: New Year's Eve only (../reveillon), from a photo. Brown curls, three fingers high on top, down on the
# forehead in front, shorter over the ears. A curl is a ribbon wound round the path a lock would take
def coil(name, res, r, pitch, width, rows, ao, tip=.5, sparse=False, shade=.5, open_=.25):
    P, N, cnt = res; out = []
    for i in range(len(P)):
        p, nn = P[i, :cnt[i]], N[i, :cnt[i]]
        if len(p) < 4: continue
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
        if s[-1] < .012: continue
        t = np.linspace(0, 1, rows); u = t * s[-1]; q = np.stack([np.interp(u, s, p[:, j]) for j in range(3)], 1); nn = unit(np.stack([np.interp(u, s, nn[:, j]) for j in range(3)], 1))
        T = unit(np.gradient(q, axis=0)); nn = unit(tang(nn, T)); lat = np.cross(T, nn)
        c = np.round(p[0] / .017) @ [12.9, 78.2, 37.7]; hand = 1. if np.sin(c) > 0 else -1.; ph = c + rng.normal(0, .5)             # neighbours turn together: that is a curl, the rest is frizz
        a = ph + hand * 2 * np.pi * u / (pitch * rng.uniform(.85, 1.2)); R = (r * rng.uniform(.75, 1.2) * sm(0, .35, t) * (1 + open_ * t))[:, None]; o = nn * np.cos(a)[:, None] + lat * np.sin(a)[:, None]
        q = q + o * R + nn * R * .9; TT = unit(np.gradient(q, axis=0)); m = unit(tang(o * .55 + nn * .75, TT)); L = np.cross(TT, m)
        w = width * rng.uniform(.8, 1.2) * (.65 + .35 * sm(0, .25, t)) * (1 - (1 - tip) * sm(.6, 1, t)); k = .72 + .28 * np.cos(a)                       # darker on the turn that goes under
        out.append(dict(q=q, lat=L * w[:, None] / 2, ao=np.clip(ao * k * (shade + (1 - shade) * sm(0, .4, t)), .12, 1), rigid=None, sparse=sparse, both=True, kind=name))
    return out
def charles():
    fl0 = from_whorl(.30, .25); top = lambda P: sm(14, 44, polar(P)[1]); front = lambda P: sm(62, 34, np.abs(polar(P)[0])) * sm(.02, .06, P[:, 2]); out = []
    fl = lambda P, N: turn(unit(tang(fl0(P, N), N)), N, np.sin(P @ [[120.], [90.], [140.]])[:, 0] * .55)
    ok = lambda e: (lambda P: above(e)(P) & noear(P)); H = lambda b, k: (lambda P, s: .0015 + sm(0, .022, s) * (.0035 + b * top(P)) + k * s)
    R = roots(.0082, ok(1)); t = top(R); out += cards("under", grow(R, fl, H(.010, .04), length=.014 + .026 * t, steps=9, lift=.16 + .5 * t, jitter=.3, stiff=.6, weight=.08), .0150, 5, .42, tip=.7, wave=.002, mn=.006, shade=.8)
    R = roots(.0088, ok(1.5)); t = top(R); out += coil("mid", grow(R, fl, H(.011, .04), length=(.018 + .030 * t) * rng.uniform(.8, 1.2, len(R)), steps=12, lift=.14 + .66 * t, jitter=.35, stiff=.62, weight=.12), .0062, .032, .0092, 9, .78)
    R = roots(.0098, lambda P: ok(6)(P) & (polar(P)[1] > 16)); t = top(R); out += coil("top", grow(R, fl, H(.012, .04), length=(.026 + .038 * t) * rng.uniform(.8, 1.2, len(R)), steps=15, lift=.22 + .55 * t, jitter=.35, stiff=.6, weight=.2), .0088, .038, .0098, 14, 1.)
    R = roots(.0060, lambda P: ok(.5)(P) & (inside(P) < 15) & (np.abs(polar(P)[0]) < 50)); out += coil("fringe", grow(R, lambda P, N: turn(unit(tang(from_whorl(.18, .1)(P, N), N)), N, np.sin(P[:, 0] * 130) * .45), lambda P, s: .003 + .008 * sm(0, .02, s) * sm(.070, .035, s), length=rng.uniform(.044, .072, len(R)), steps=15, lift=.6, jitter=.3, stiff=.45, weight=.26, cling=.5), .0060, .027, .0078, 15, 1., tip=.3)
    R = roots(.0165, lambda P: ok(4)(P)); t = top(R); out += coil("loose", grow(R, fl, H(.020, .06), length=(.018 + .042 * t) * rng.uniform(.8, 1.3, len(R)), steps=13, lift=.3 + .8 * t, jitter=.8, stiff=.7, weight=.12), .0080, .034, .0024, 13, 1., tip=.3, sparse=True)
    far = [SK(o["q"])[2].max() for o in out]; print("[hair] charles stands off, mm: 50/90/99/max", (np.percentile(far, [50, 90, 99, 100]) * 1e3).round(1))
    return [o for o, f in zip(out, far) if f < (.050 if o["sparse"] else .041)] + fuzz(L=(.010, .020))      # one that stands straight up at the crown is not a curl
# ---- weiyi: the man at the laptop's own (2026-12-30). Parted near the middle, lifted at the root and let fall
# to each side as a curtain: to the brow at the temple, over the top of the ear, short on the nape
def weiyi():
    px = .007; base = from_part(px, .12); out = []; W = lambda P, s: .10 + .62 * sm(.030, .085, s)
    def fl(P, N):
        k = (sm(.030, .070, P[:, 2]) * sm(1.690, 1.725, P[:, 1]))[:, None]; return tang(base(P, N) + k * np.array([[0, -.10, .42]]), N)      # in front it goes forward and out, over the corner of the forehead
    up = lambda P: sm(1.700, 1.745, P[:, 1]) * sm(-.050, .025, P[:, 2]) * sm(.003, .022, np.abs(P[:, 0] - px))
    H = lambda b, r: (lambda P, s: b * sm(0, .022, s) + .0055 * up(P) * sm(.006, .03, s) + r * sm(1.72, 1.67, P[:, 1]) + .0012)
    def cut(d, j):
        def f(P): az = np.abs(polar(P)[0]); return P[:, 1] < np.interp(az, [0, 40, 55, 70, 88, 105, 135, 180], [1.690, 1.672, 1.654, 1.646, 1.640, 1.632, 1.620, 1.612]) + d + j * np.sin(np.arange(len(P)) * 2.4)
        return f
    gr = dict(ds=.0070, steps=32, weight=W, stiff=.62, face=([1.60, 1.645, 1.665, 1.685, 1.705, 1.722, 1.738], [68, 58, 50, 40, 26, 10, 0]), ears=.0075, hug=1.56)
    R = roots(.0095, lambda P: above(1)(P)); out += cards("under", grow(R, fl, H(.0030, .001), end=cut(.004, .004), cling=.55, jitter=.04, **gr), .0140, 7, .45, tip=.55, both=True)
    R = roots(.0078, lambda P: above(1.5)(P)); out += cards("mid", grow(R, fl, H(.0062, .002), end=cut(0, .006), cling=.45, jitter=.07, lift=.30, **gr), .0088, 8, .75, tip=.35, both=True, wave=.0010)
    R = roots(.0070, lambda P: above(6)(P) & (polar(P)[1] > 20)); out += cards("top", grow(R, fl, H(.0092, .003), end=cut(-.004, .009), cling=.40, jitter=.09, lift=.45, **gr), .0056, 9, 1., tip=.25, both=True, wave=.0020)
    R = roots(.020, lambda P: (polar(P)[1] > 36) & above(8)(P)); out += cards("loose", grow(R, fl, H(.0120, .005), end=cut(-.002, .012), cling=.32, jitter=.16, lift=.6, **gr), .0030, 8, 1., tip=.25, both=True, wave=.003, sparse=True)
    # one bank thrown over the line, as on Florence: one sees where it parts, not the skin
    pz = lambda P: P[:, 0] - px * sm(-.06, 0, P[:, 2]); R = roots(.0044, lambda P: (pz(P) > -.004) & (pz(P) < .013) & (P[:, 1] > 1.715) & (P[:, 2] > -.075) & above(2)(P), 60000); fo = from_part(px + .028, .10)
    out += cards("over", grow(R, fo, lambda P, s: .0020 + .0060 * sm(0, .022, s), length=rng.uniform(.035, .065, len(R)), steps=11, lift=.12, jitter=.12, stiff=.45, cling=.85), .0052, 7, .9, tip=.2, root=.6, both=True)
    # the nape and in front of the ear, where nothing long reaches: cropped
    low = lambda P: (inside(P) > .8 + 9 * sm(110, 150, np.abs(polar(P)[0]))) & noear(P) & (((np.abs(polar(P)[0]) > 96) & (P[:, 1] < 1.650)) | ((np.abs(polar(P)[0]) < 92) & (np.abs(polar(P)[0]) > 60) & (P[:, 1] < 1.660))); R = roots(.0046, low); fs = from_whorl(.25, .2)
    out += cards("crop", grow(R, fs, lambda P, s: .0013 + s * .07, length=rng.uniform(.005, .009, len(R)), steps=5, lift=.06, jitter=.12, stiff=.75), .0038, 3, .75, tip=.3, mn=.004, shade=.85)
    return comb(out + parting(px, fl, gap=.0034, half=.013) + edge(fl, lambda P, s: .0020 + .08 * s, amax=62, lift=.20)) + fuzz(flow=fs, amin=60, amax=135)
# ---- pulled back: to an elastic, every lock running from the hairline to it
def pulled(T, h0=.0030):
    d = lambda P: np.linalg.norm(P - T, axis=1); fl = toward(T); near_t = lambda P: sm(.075, .015, d(P)); H = lambda b: (lambda P, s: (b * sm(0, .02, s)) + .0055 * near_t(P) + .0010); wf = lambda q: .42 + .58 * sm(.012, .075, d(q)); out = []
    gr = dict(ds=.0075, steps=34, stiff=.35, cling=.85, stop=lambda P: d(P) < .0085)
    ok = lambda P: noear(P) & (d(P) > .02)
    R = roots(.0090, lambda P: above(.5)(P) & ok(P)); out += cards("under", grow(R, fl, H(h0 * .6), jitter=.03, **gr), .0165, 7, .55, tip=.8, wfun=wf, root=.85)
    R = roots(.0088, lambda P: above(1.5)(P) & ok(P)); out += cards("top", grow(R, fl, H(h0), jitter=.05, lift=.1, **gr), .0090, 8, 1., tip=.7, wfun=wf, wave=.0006)
    R = roots(.020, lambda P: above(2)(P) & ok(P)); out += cards("loose", grow(R, fl, H(h0 * 1.9), jitter=.12, lift=.2, **gr), .0036, 8, 1., tip=.5, wfun=wf, wave=.0015, sparse=True)
    # wisps the elastic missed: at the temples and on the nape
    R = roots(.013, lambda P: (np.abs(inside(P) - 5) < 3) & noear(P) & ((np.abs(polar(P)[0]) > 146) | (np.abs(np.abs(polar(P)[0]) - 66) < 7))); out += cards("wisp", grow(R, lambda P, N: np.array([[0, -1., -.2]]) + 0 * P, lambda P, s: .0015 + .02 * s, length=rng.uniform(.018, .040, len(R)), steps=8, lift=.35, jitter=.5, stiff=.75), .0026, 5, 1., tip=.25, sparse=True, wave=.003, both=True)
    return out + edge(fl, H(h0 * .9), amax=84) + fuzz(flow=fl, amax=180)
def ring(c, ax, r, w, n=13):
    """the elastic itself: one lock that goes round (kind 'band': never frays)"""
    ax = unit(ax); x = unit(np.cross(ax, [1., 0, 0])); y = np.cross(ax, x); a = np.linspace(0, 2 * np.pi, n); q = c + (x * np.cos(a)[:, None] + y * np.sin(a)[:, None]) * r; return [dict(q=q, lat=np.broadcast_to(-ax * w / 2, q.shape).copy(), ao=np.ones(n), rigid=1., sparse=False, both=True, kind="band")]
def tail(T, L=.185, n=54):
    out = []; path = [T.copy()]; d = unit(np.array([0, .10, -1.])); ds = L / 15
    for k in range(15): d = unit(d * .74 + np.array([0, -1., .02]) * .26 * (1 + k * .06)); path.append(path[-1] + d * ds)
    A = np.array(path); t = np.linspace(0, 1, 16); D = unit(np.gradient(A, axis=0)); X = np.broadcast_to([1., 0, 0], A.shape); Y = unit(np.cross(D, X)); rad = .0062 + .0125 * sm(0, .30, t) - .0085 * sm(.5, 1, t)
    for i in range(n):
        lay = i % 3; a = rng.random() * 6.28; r = rad * (.45, .78, 1.)[lay] * rng.uniform(.92, 1.10); tw = a + (t - .2) * rng.normal(0, .5); o = X * np.cos(tw)[:, None] + Y * np.sin(tw)[:, None]; e = rng.uniform(.80, 1.02); m = 11; u = np.linspace(0, e, m)
        q = A + o * r[:, None]; q = np.stack([np.interp(u, t, q[:, j]) for j in range(3)], 1); nn = unit(np.stack([np.interp(u, t, o[:, j]) for j in range(3)], 1)); TT = unit(np.gradient(q, axis=0)); nn = unit(tang(nn, TT)); lat = np.cross(TT, nn); v = u / e
        w = (.013, .0105, .008)[lay] * (.55 + .45 * sm(0, .25, v)) * (1 - .6 * sm(.55, 1, v)); q = q + lat * (.0022 * sm(.2, .6, v) * np.sin(v * 9 + a))[:, None]
        out.append(dict(q=q, lat=lat * w[:, None] / 2, ao=np.full(m, (.45, .75, 1.)[lay]), rigid=1., sparse=False, both=True, kind="tail"))
    return out
def pony():
    T = np.array([0, 1.712, -.0905]); L, N, _ = SK(T[None]); T = L[0] + N[0] * .010; return pulled(T) + ring(T + N[0] * .004, N[0], .0088, .0085) + tail(T + N[0] * .004)
def bun():
    T = np.array([0, 1.742, -.070]); L, N, _ = SK(T[None]); T = L[0] + N[0] * .009; ax = N[0]; R0 = .0265; c = T + ax * .0185; out = pulled(T) + ring(T + ax * .001, ax, .0125, .0070)
    x = unit(np.cross(ax, [1., 0, 0])); y = np.cross(ax, x)
    for i in range(64):                                                                 # wound round: each lock circles the knot and dives under the next
        lay = 0 if i < 22 else 1; r = R0 * (.86 if lay == 0 else rng.uniform(.96, 1.07)); a0 = rng.random() * 6.28; span = rng.uniform(1.5, 2.6); m = 10; v = np.linspace(0, 1, m); a = a0 + span * v; la = rng.uniform(-.95, 1.15); lt = la + rng.uniform(-.5, .5) * (v - .5)
        o = (x * np.cos(a)[:, None] + y * np.sin(a)[:, None]) * np.cos(lt)[:, None] + ax * np.sin(lt)[:, None]; rr = r * (1 - .12 * sm(.7, 1, v) - .12 * sm(.3, 0, v)); q = c + o * (rr * (1 - .16 * np.sin(np.abs(lt)) ** 2))[:, None]
        TT = unit(np.gradient(q, axis=0)); nn = unit(tang(o, TT)); lat = np.cross(TT, nn); w = (.018 if lay == 0 else .0105) * (.7 + .3 * np.sin(np.pi * v)); out.append(dict(q=q, lat=lat * w[:, None] / 2, ao=np.full(m, .5 if lay == 0 else 1.), rigid=1., sparse=False, both=False, kind="knot"))
    for i in range(9):
        a = rng.random() * 6.28; m = 5; v = np.linspace(0, 1, m); o = x * np.cos(a) + y * np.sin(a); q = c + (o * .8 + ax * .4) * R0 + (o * .7 + ax * .5) * (v * rng.uniform(.010, .020))[:, None] + np.array([0, -1, 0]) * (v ** 2 * .008)[:, None]; TT = unit(np.gradient(q, axis=0)); lat = unit(np.cross(TT, ax)); out.append(dict(q=q, lat=lat * .0020, ao=np.ones(m), rigid=1., sparse=True, both=True, kind="wisp"))
    return out
# ---- brows and a full beard: a relief over what paintFace draws (same shapes there: browY, beardAt)
def brow(fem):
    P, D, W = [], [], []
    for sd in (-1, 1):
        for i in range(50 if fem else 74):
            t = rng.random() ** .85; u = rng.uniform(-1, 1); hw = (.0036 if fem else .0055) * (1 - .62 * t) * .5; x = .012 + .043 * t; y = 1.6615 + (.0072 if fem else .0052) * np.exp(-((t - .62) / .36) ** 2) - .0035 * t + u * hw
            if t < .16 and rng.random() < .55: continue
            a = np.interp(t, [0, .14, .4, .75, 1], [1.35, .95, .42, .02, -.38]) - .28 * u + rng.normal(0, .13); P.append([sd * x, y, .1152 - .42 * max(0, x - .01)]); D.append([sd * np.cos(a), np.sin(a), 0]); W.append(rng.uniform(.0042, .0070) * (1 - .3 * t))
    P, D, W = np.array(P), np.array(D), np.array(W); L, N, _ = BODY(P); D = unit(tang(D, N)); out = []
    for p, n, d, w in zip(L, N, D, W):
        t = np.linspace(0, 1, 3)[:, None]; q = p + d * w * t + n * (.0003 + .0011 * np.sin(t * 2.2)); out.append(dict(q=q, lat=np.cross(d, n) * np.array([[.8], [1.], [.45]]) * .00052, ao=np.array([.8, 1., 1.]), rigid=None, sparse=True, both=False, kind="brow"))
    return out
def beard():
    a = lambda P: np.abs(np.arctan2(P[:, 0], P[:, 2])); top = lambda P: np.interp(a(P), [0, .3, .55, 1.0, 1.2], [1.560, 1.562, 1.580, 1.598, 1.625]); m = lambda P: (P[:, 1] < top(P) - .004) & (P[:, 1] > 1.532 + .03 * a(P)) & (a(P) < 1.28) & (P[:, 2] > .005)
    R = roots(.0033, m, 60000); fl = lambda P, N: np.array([[0, -1., .25]]) + P * [[2.5, 0, 0]]
    return cards("beard", grow(R, fl, lambda P, s: .0004 + .35 * s, length=rng.uniform(.0045, .0095, len(R)), steps=4, lift=.45, jitter=.45, stiff=.8, near=BODY), .0014, 3, .9, tip=.35, root=.7, sparse=True, mn=.002, roll=.5)
# ---- longlea: New Year's Eve only (../reveillon), from a photo. Swept back off the forehead from a line a little to her
# right, behind both ears (one sees what hangs from them), then down the back, past the shoulder blades
def longlea():
    global SW, ST
    ST = mesh("sweater")[1]; k = (SV[ST][:, :, 1].min(1) > 1.04) & (np.abs(SV[ST][:, :, 0]).max(1) < .24); ST = ST[k]; SW = Near(np.vstack([V0, SV]), np.vstack([BT, ST + len(B)]))      # her hair goes lower than anybody's
    global HL_EL; HL_EL = [27.5, 28, 27.5, 21.5, 11] + HL_EL[5:]; px = -.016; base = from_part(px, .55); out = []                 # her forehead is not as high as the others'
    def fl(P, N):
        sd = np.where(P[:, 0] - px * sm(-.06, 0, P[:, 2]) < 0, -1., 1.)[:, None]; T = np.c_[sd * .070, np.full(len(P), 1.650), np.full(len(P), -.046)]; k = (sm(-.030, .020, P[:, 2]) * sm(1.765, 1.725, P[:, 1]))[:, None]
        return tang(base(P, N) * (1 - k) + unit(tang(T - P, N)) * k, N)
    W = lambda P, s: .05 + .85 * sm(.02, .10, s) * sm(-.018, -.046, P[:, 2])                                        # it does not fall before it is behind the ear
    Hh = lambda b, r: (lambda P, s: b * sm(0, .03, s) + .0015 * sm(1.70, 1.745, P[:, 1]) * sm(.01, .04, s) + r * sm(1.66, 1.56, P[:, 1]) + .0060 * sm(1.54, 1.49, P[:, 1]) + .0014)
    cut = lambda y, j: (lambda P: (P[:, 1] < y + 1.7 * j * np.sin(np.arange(len(P)) * 2.4) ) | (np.abs(P[:, 0]) > .118)); gr = dict(ds=.0125, steps=56, weight=W, stiff=.60, near=SW, comb_=1); bk = lambda R: over_shoulders(R, 0., 62, 1.62); ok = lambda e: (lambda P: above(e)(P) & noear(P))
    R = roots(.0112, ok(1)); out += cards("under", grow(R, fl, Hh(.0018, .003), end=cut(1.235, .012), cling=.45, fall=bk(R), jitter=.03, **gr), .021, 13, .42, tip=.7, both=True, wave=.002)
    R = roots(.0098, ok(1.5)); out += cards("mid", grow(R, fl, Hh(.0034, .006), end=cut(1.215, .016), cling=.40, fall=bk(R), jitter=.04, lift=.05, **gr), .0165, 15, .72, tip=.5, both=True, wave=.0045)
    R = roots(.0092, lambda P: ok(4)(P) & (polar(P)[1] > 4)); out += cards("top", grow(R, fl, Hh(.0050, .009), end=cut(1.200, .020), cling=.36, fall=bk(R), jitter=.05, lift=.08, **gr), .0100, 16, 1., tip=.35, both=True, wave=.0070)
    R = roots(.022, lambda P: ok(8)(P) & (polar(P)[1] > 15)); out += cards("loose", grow(R, fl, Hh(.0070, .013), end=cut(1.21, .03), cling=.25, fall=bk(R), jitter=.12, lift=.15, **gr), .0040, 14, 1., tip=.3, both=True, wave=.010, sparse=True)
    # the temple, down to the ear: short hair drawn back over it, or the scalp shows grey there
    R = roots(.0042, lambda P: above(.8)(P) & (np.abs(polar(P)[0]) > 56) & (np.abs(polar(P)[0]) < 100) & ~EAR(P) & (P[:, 1] > 1.640) & (P[:, 1] < 1.712), 90000); out += cards("temple", grow(R, fl, lambda P, s: .0014 + .05 * s, length=rng.uniform(.022, .040, len(R)), steps=8, lift=.05, jitter=.08, stiff=.5, cling=.6), .0080, 5, .85, tip=.35, root=.75, shade=.85)
    return comb(out + parting(px, fl, gap=.0036, half=.016) + edge(fl, lambda P, s: .0012 + .022 * s, amax=84) + fuzz(flow=fl, amax=180))
# ---- longflo: Floriane, New Year's Eve only (../reveillon), from a photo. Dark brown, parted high on her left, no fringe, down
# to just under the shoulders, most of it in front, in slow waves that open at the ends
def longflo():
    px = .024; base = from_part(px, .26); out = []; W = lambda P, s: .06 + .84 * sm(.040, .13, s)
    def fl(P, N):
        k = (sm(.045, .08, P[:, 2]) * sm(1.700, 1.725, P[:, 1]))[:, None]; t = (sm(1.735, 1.700, P[:, 1]) * sm(.0, .035, P[:, 2]))[:, None]; return tang(base(P, N) + k * np.array([[0, .10, -.62]]) + t * np.array([[0, -.5, .20]]), N)
    up = lambda P: sm(1.705, 1.750, P[:, 1]) * sm(-.055, .015, P[:, 2]) * sm(.004, .026, np.abs(P[:, 0] - px))
    Hh = lambda b, r: (lambda P, s: b * sm(0, .03, s) + .0085 * up(P) * sm(.006, .035, s) + r * sm(1.70, 1.60, P[:, 1]) + .0105 * sm(1.53, 1.45, P[:, 1]) + .0014)
    cut = lambda y, j: (lambda P: (P[:, 1] < y + .020 * sm(-.02, .06, -P[:, 2]) + 1.7 * j * np.sin(np.arange(len(P)) * 2.4)) | (np.abs(P[:, 0]) > .150)); gr = dict(ds=.0112, steps=46, weight=W, stiff=.62, face=True, ears=.0125, near=SW, comb_=2); sh = lambda R: over_shoulders(R, .86, 90, 1.665, (.060, .122))
    R = roots(.0114, lambda P: above(1)(P)); out += cards("under", grow(R, fl, Hh(.0045, .006), end=cut(1.392, .010), cling=.35, fall=sh(R), jitter=.04, **gr), .021, 11, .42, tip=.7, both=True, wave=.004)
    R = roots(.0098, lambda P: above(2)(P)); out += cards("mid", grow(R, fl, Hh(.0095, .012), end=cut(1.374, .016), cling=.30, fall=sh(R), jitter=.06, lift=.25, **gr), .0165, 13, .72, tip=.5, both=True, wave=.0062)
    R = roots(.0092, lambda P: above(10)(P) & (polar(P)[1] > 18)); out += cards("top", grow(R, fl, Hh(.0125, .015), end=cut(1.362, .020), cling=.25, fall=sh(R), jitter=.08, lift=.4, **gr), .0100, 14, 1., tip=.35, both=True, wave=.0085)
    R = roots(.021, lambda P: (polar(P)[1] > 25) & above(14)(P)); out += cards("loose", grow(R, fl, Hh(.0150, .018), end=cut(1.375, .03), cling=.10, fall=sh(R), jitter=.19, lift=.5, **gr), .0040, 12, 1., tip=.3, both=True, wave=.011, sparse=True)
    R = roots(.0050, lambda P: (P[:, 0] > px * sm(-.06, 0, P[:, 2]) - .003) & (P[:, 0] < px * sm(-.06, 0, P[:, 2]) + .015) & (P[:, 2] > -.060) & above(2)(P), 60000); fo = from_part(px + .030, .24)
    out += cards("over", grow(R, fo, lambda P, s: .0022 + .0060 * sm(0, .022, s), length=rng.uniform(.045, .085, len(R)), steps=12, lift=.10, jitter=.10, stiff=.45, cling=.85), .0060, 8, .9, tip=.2, root=.6, both=True)
    return comb(out + parting(px, fl, gap=.0034, half=.019) + edge(fl, lambda P, s: .0024 + .06 * s, ears=.0125) + fuzz(amax=70, flow=fl))
# ---- buzz: no lock at all, the cut is on the scalp (index.html paints and grains it)
STY = dict(buzz=lambda: [], short=short, fade=fade, bob=bob, long=long, pony=pony, bun=bun, brow_f=lambda: brow(True), brow_m=lambda: brow(False), beard=beard, florence=florence)

# ---------------- written ----------------
def skullT(y, z): y1 = 1.5645 - .425 * z; t = np.clip((y - (y1 - .065)) / .065, 0, 1); return t * t * (3 - 2 * t)
hdr = dict(v=1, hw=.012, styles={}, chunks={}); blob = b""
def scalp():
    """how far the old skull stands from this one, by azimuth and elevation, tenths of a mm: index.html (oldScalp) lays the locks on it by that"""
    k = (B0[BT0][:, :, 1].min(1) > 1.40) & (np.abs(B0[BT0][:, :, 0]).max(1) < .20); old = Near(no_ears(B0, BT0[k]), BT0[k]); az, el = np.radians(np.arange(0, 181, 5)), np.radians(np.arange(-60, 91, 5)); D = np.zeros((len(el), len(az)))
    for i, e in enumerate(el):
        for j, a in enumerate(az):
            d = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); r = []
            for S in (old, SK): h = S.t.ray_cast(Vector(C + d * .4), Vector(-d)); r.append(.4 - h[3] if h[0] is not None else np.nan)
            D[i, j] = r[0] - r[1]
    D = np.nan_to_num(D); D = np.clip(D, -.02, .02); G = np.pad(D, 1, mode="edge"); D = (4 * G[1:-1, 1:-1] + G[:-2, 1:-1] + G[2:, 1:-1] + G[1:-1, :-2] + G[1:-1, 2:]) / 8
    log("old skull against this one, mm: mean %.1f, from %.1f to %.1f" % (D[12:].mean() * 1e3, D[12:].min() * 1e3, D[12:].max() * 1e3)); return np.round(D * 1e4).astype(int).tolist()
hdr["scalp"] = scalp()
def put(name, a):
    global blob; a = np.asarray(a); blob += b"\0" * (-len(blob) % 4); hdr["chunks"][name] = dict(t={"int16": "i2", "int8": "i1", "uint8": "u1"}[a.dtype.name], off=len(blob), n=int(a.size)); blob += a.tobytes()
# ---- nico: Nicolas, New Year's Eve only (../reveillon), from a photo. Short on the sides, four to five centimetres on top, lifted off the
# forehead and brushed over to his right
def nico():
    f0 = from_whorl(.25, -.8, .3); fl = lambda P, N: (lambda q: unit(f0(P, N) * (1 - q) + unit(tang(np.array([[-.62, .55, -.55]]) + 0 * P, N)) * q))((sm(66, 34, np.abs(polar(P)[0])) * sm(12, 28, polar(P)[1]) * sm(74, 52, polar(P)[1]))[:, None])      # the front goes up and back
    top = lambda P: sm(24, 44, polar(P)[1]); edge_ = lambda P: sm(-1, 12, inside(P)); fr = lambda P: sm(70, 25, np.abs(polar(P)[0])); out = []
    R = roots(.0072, lambda P: above(1)(P) & noear(P)); t = top(R); L = (.012 + .018 * t) * (.6 + .4 * edge_(R)); out += cards("under", grow(R, fl, lambda P, s: .0014 + s * .12, length=L, steps=7, lift=.12 + .25 * t, jitter=.14, stiff=.75), .0088, 4, .68, tip=.5, mn=.004, shade=.85)
    R = roots(.0050, lambda P: above(1.0)(P) & noear(P), 60000); t = top(R); q = fr(R) * t; L = (.014 + .028 * t + .012 * q) * (.70 + .30 * edge_(R)) * rng.uniform(.8, 1.15, len(R)); cl = np.sin(R @ [[210.], [130.], [180.]])[:, 0] * .20
    out += cards("top", grow(R, lambda P, N: turn(unit(tang(fl(P, N), N)), N, cl), lambda P, s: .0016 + s * (.07 + .20 * top(P)), length=L, steps=10, lift=.12 + .50 * t + .55 * q, weight=.06, jitter=.10, stiff=.76), .0042, 6, .9, tip=.25, root=.7, mn=.004, shade=.85)
    R = roots(.0100, lambda P: polar(P)[1] > 38); out += cards("tuft", grow(R, fl, lambda P, s: .004 + s * .26, length=rng.uniform(.036, .050, len(R)), steps=9, lift=.75, weight=.16, jitter=.24, stiff=.76), .0032, 6, 1., tip=.25, shade=.85)
    return out + fuzz()
only = os.environ.get("ONLY"); STY.update(dict(charles=charles, longlea=longlea, longflo=longflo, nico=nico) if only else {}); STY["weiyi"] = weiyi      # last: a place in this list is the seed of a head of hair
names = [s for s in STY if not only or s in only.split(",")]
for nm in names:
    rng = np.random.default_rng(11 + list(STY).index(nm)); cs = STY[nm]()
    if not cs: hdr["styles"][nm] = dict(cards=0, rows=0, tris=0); log(nm, "no lock"); continue
    # the headset's band goes over the crown and its cups over the ears: nothing may stand higher there
    tris = 0; NR, SD, Q, LT, A, HD = [], [], [], [], [], []; order = rng.permutation(len(cs)); under = [i for i in order if cs[i]["kind"] == "under"]; order = under + [i for i in order if cs[i]["kind"] != "under"]
    for i in order:
        c = cs[i]; m = len(c["q"]); q = c["q"].copy()
        bz = np.exp(-((q[:, 2] - .006) / .020) ** 2); q[:, 1] = np.where(c["kind"] not in ("knot", "tail"), q[:, 1] - np.maximum(0, q[:, 1] - 1.7725) * bz, q[:, 1])
        cu = np.exp(-(((q[:, 1] - 1.655) / .040) ** 2 + ((q[:, 2] - .006) / .040) ** 2)); ax_ = np.abs(q[:, 0]); q[:, 0] = np.sign(q[:, 0]) * (ax_ - np.maximum(0, ax_ - .0985) * cu)
        L, N, D = BODY(q); f = 1 - np.clip((np.linalg.norm(q - L, axis=1) - .02) / .015, 0, 1); own = skullT(q[:, 1], np.full(m, -.02)); hdv = skullT(L[:, 1], L[:, 2]) * f + own * (1 - f)
        if c["rigid"] is not None: hdv = np.full(m, c["rigid"])
        NR.append(m | (128 if c["both"] else 0)); SD.append(0 if c["kind"] == "band" else int(rng.integers(201, 255)) if c["sparse"] else int(rng.integers(1, 200))); Q.append(q); LT.append(c["lat"]); A.append(c["ao"]); HD.append(hdv); tris += 2 * (m - 1) * (2 if c["both"] else 1)
    Q = np.vstack(Q); assert np.isfinite(Q).all(), nm; lo = Q.min(0) - 1e-4; sp = Q.max(0) + 1e-4 - lo; LT = np.vstack(LT)
    put(nm + ".n", np.array(NR, np.uint8)); put(nm + ".seed", np.array(SD, np.uint8)); put(nm + ".axis", np.round((Q - lo) / sp * 65535 - 32768).astype(np.int16)); put(nm + ".half", np.clip(np.round(LT / hdr["hw"] * 127), -127, 127).astype(np.int8))
    share = np.round(np.clip(np.concatenate(HD), 0, 1) * 255) / 255; low = share < 1
    if low.any(): a, b = moved_by(Q[low], share[low]); put(nm + ".bones", a); put(nm + ".share", b)
    put(nm + ".ao", np.round(np.concatenate(A) * 255).astype(np.uint8)); put(nm + ".head", (share * 255).round().astype(np.uint8))
    hdr["styles"][nm] = dict(cards=len(NR), rows=len(Q), tris=int(tris), lo=[round(float(v), 6) for v in lo], span=[round(float(v), 6) for v in sp])
    from collections import Counter
    log(nm, dict(Counter(cs[i]["kind"] for i in order)), "rows", len(Q), "tris", tris, "y %.3f-%.3f" % (Q[:, 1].min(), Q[:, 1].max()), "x %.3f" % np.abs(Q[:, 0]).max(), "z %.3f-%.3f" % (Q[:, 2].min(), Q[:, 2].max()))
j = json.dumps(hdr, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4); out = os.environ.get("OUT_BIN", os.path.join(ROOT, "coiffures.bin")); open(out, "wb").write(b"VCH1" + struct.pack("<I", len(j)) + j + blob); log("done", len(blob) + len(j) + 8, "bytes")
