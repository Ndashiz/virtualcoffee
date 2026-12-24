"""5/5 — everything into simon.bin (geometry) and two pictures, at the repo's root.
One mesh: skin, teeth, and the garments and hair the other steps left in out/v_*.npz.
Coordinates: rest pose, metres, the cafe's axes. python3 s5_paquet.py"""
import json, os, sys, struct
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "out"); ROOT = os.path.join(HERE, "../.."); sys.path.insert(0, HERE)
import mh
from carte import *
rig = json.load(open(os.path.join(OUT, "rig.json"))); BN = rig["bones"]; BI = {n: i for i, n in enumerate(BN)}; E = rig["eye"]
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def normals(P, T, weld=True):
    k = np.unique(np.round(P * 5e4).astype(np.int64), axis=0, return_inverse=True)[1].ravel() if weld else np.arange(len(P))
    N = np.zeros((k.max() + 1, 3)); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    for c in range(3): np.add.at(N, k[T[:, c]], f)
    N = N[k]; return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
parts = []
def part(name, P, uv, T, W, kind, col=(1, 1, 1), N=None, fw=None, fx=None, lid=None, sk=None):
    n = len(P); z = lambda c, d=0.: np.full((n, c), d)
    parts.append(dict(name=name, P=P, uv=uv, T=T, W=W, N=normals(P, T) if N is None else N, kind=np.full(n, kind) if np.isscalar(kind) else kind,
                      col=np.broadcast_to(np.asarray(col, float), (n, 3)), fw=np.c_[z(3), z(1, 1.)] if fw is None else fw, fx=np.c_[z(3), z(1, 1.)] if fx is None else fx,
                      lid=z(2) if lid is None else lid, sk=z(3) if sk is None else sk))
# ---------------- the skin ----------------
S = np.load(os.path.join(OUT, "peau.npz")); P, uv, T, W, sr, lab = (S[k] for k in ("pos", "uv", "tri", "W", "src", "lab"))
b = mh.Base(); mw = lambda n: b.W[sr, b.wn.index(n)]
x, y, z = P.T; ax = np.abs(x); sd = np.where(x < 0, -1., 1.); YL = 1.5745
def face(P, jaw, mouth):
    x, y, z = P.T; ax = np.abs(x); sd = np.where(x < 0, -1., 1.); n = len(P)
    front = sm(.02, .06, z); lx = np.sqrt(np.clip(1 - (ax / .034) ** 2, 0, 1)) * front
    up = (y > YL + 2e-5) & ~mouth; lo = ~up
    wLU = up * sm(YL + .021, YL + .013, y) * lx; wLL = lo * sm(YL - .019, YL - .012, y) * lx
    bump = lambda q: np.where(q >= 1, 0, (1 - q * q) ** 2)
    wC = bump(np.sqrt((ax - .030) ** 2 + ((y - YL) * 1.2) ** 2 + ((z - .108) * .8) ** 2) / .018)
    by = np.exp(-((y - 1.6655) / .009) ** 2); bt = np.where(y > 1.6655, np.exp(-((y - 1.6655) / .022) ** 2) * .55, 0)
    bw = np.maximum(by, bt) * sm(.03, .07, z); bi = bw * sm(.04, .024, ax); bo = bw * sm(.022, .038, ax) * sm(.075, .058, ax)
    ch = bump(np.sqrt((ax - .046) ** 2 + ((y - 1.605) * .9) ** 2 + ((z - .088) * .7) ** 2) / .028)
    fw = np.c_[jaw, wLU, wLL, np.zeros(n)]; fx = np.c_[wC * sd, bi * sd, bo * sd, ch * sd]
    off = ~((fw[:, :3].sum(1) + np.abs(fx).sum(1) > .01) & (y > 1.47)); fw[off] = [0, 0, 0, 1]; fx[off] = [0, 0, 0, 1]
    return fw, fx
tongue = sum(mw(n) for n in b.wn if n.startswith("tongue"))
jaw = mw("jaw") + mw("special04") + tongue + .62 * mw("oris01") + .40 * (mw("oris07.L") + mw("oris07.R"))
head = (lab == 0) | (lab == 3) | (lab == 4); jaw = np.clip(jaw, 0, 1) * head
fw, fx = face(P, jaw, lab == 3); fw[lab == 4], fx[lab == 4] = [0, 0, 0, 1], [0, 0, 0, 1]
# blink: each point's own angle about the ball's centre. The margin of the upper
# lid comes down to the lower one, less at the corners than in the middle.
def lids():
    ang = np.arctan2(y - E["y"], z - E["z"]); out = np.zeros((len(P), 2)); r = np.sqrt((y - E["y"]) ** 2 + (z - E["z"]) ** 2)
    for s, nm in ((1, "L"), (-1, "R")):
        U, D = mw("orbicularis03." + nm), mw("orbicularis04." + nm); xx = x * s
        r3 = np.sqrt(r ** 2 + (xx - E["x"]) ** 2); edge = (r3 < .0206) & (z > E["z"] + .004) & (lab == 0)
        gx = np.linspace(E["x"] - .0135, E["x"] + .0155, 30); hi, lo = np.full(30, np.nan), np.full(30, np.nan)
        for i, g in enumerate(gx):
            m = edge & (np.abs(xx - g) < .0018); u, d = m & (U > .25) & (U > D), m & (D > .25) & (D > U)
            if u.any(): hi[i] = ang[u].min()
            if d.any(): lo[i] = ang[d].max()
        ok = np.isfinite(hi) & np.isfinite(lo); need = np.interp(xx, gx[ok], np.clip(hi - lo, 0, None)[ok], left=0, right=0)
        mid = np.interp(xx, gx[ok], ((hi + lo) / 2)[ok])
        print("lid", nm, "opening, deg", np.degrees(np.nanmax(hi - lo)).round(1), "found", int(ok.sum()), "of 30")
        near = (r3 < .0262) & (z > E["z"] - .002) & (np.abs(xx - E["x"]) < .021); up = ang > mid
        fall = sm(1.6590, 1.6500, y) * sm(.086, .096, z)
        out[:, 0] += near * up * fall * (need + .04 * (need > .1)) * s
        LINE.append((s, gx[ok], hi[ok], np.interp(gx[ok], gx[ok], (hi - lo)[ok]), [np.median(r[edge & (np.abs(xx - g) < .0022) & (U > .4)]) for g in gx[ok]]))
        out[:, 1] += near * ~up * sm(1.6270, 1.6370, y) * sm(.086, .096, z) * need * .2 * s
    return out
LINE = []; lid = lids()
def curvature(P, N, T):
    k = np.unique(np.round(P * 5e4).astype(np.int64), axis=0, return_inverse=True)[1].ravel(); m = k.max() + 1; e = np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]])
    l = np.linalg.norm(P[e[:, 0]] - P[e[:, 1]], axis=1); q = np.minimum(400, np.linalg.norm(N[e[:, 0]] - N[e[:, 1]], axis=1) / np.maximum(l, 1e-5)); e = k[e]
    c = np.zeros(m); n = np.zeros(m); [np.add.at(c, e[:, i], q) for i in (0, 1)]; [np.add.at(n, e[:, i], 1) for i in (0, 1)]; c /= np.maximum(n, 1)
    for _ in range(3):
        s = c.copy(); np.add.at(s, e[:, 0], c[e[:, 1]]); np.add.at(s, e[:, 1], c[e[:, 0]]); c = s / (1 + n)
    return c[k]
N = normals(P, T); cu = sm(12, 95, curvature(P, N, T))
ear = sm(.072, .084, ax) * sm(-.045, -.02, z) * sm(.035, .02, z) * sm(1.59, 1.605, y) * sm(1.70, 1.685, y)
wing = .6 * sm(.010, .004, np.sqrt((ax - .0155) ** 2 + (y - 1.602) ** 2 + ((z - .113) * .8) ** 2))
hq = P - [0, 1.665, .012]; el = np.degrees(np.arcsin(hq[:, 1] / np.linalg.norm(hq, axis=1))); az = np.abs(np.degrees(np.arctan2(hq[:, 0], hq[:, 2])))
hl = np.interp(az, [0, 30, 50, 68, 74, 84, 92, 100, 118, 145, 180], [32, 27, 20, 14, -14, -14, 6, 4, -10, -34, -52])
hang = sm(-9, 1, el - hl) * (y > 1.5) * (ear < .1) * (lab == 0)
q = P[lab == 3]; q = q[q[:, 2] > .09]; m = np.nonzero((lab == 0) & (z > .085) & (np.abs(y - 1.5745) < .02) & (ax < .034))[0]
hang[m] = np.maximum(hang[m], sm(.0034, .0010, np.array([np.linalg.norm(q - v, axis=1).min() for v in P[m]]))); hang[lab == 3] = 1          # where the lips meet nothing shines
hide = np.load(os.path.join(OUT, "cache.npy")) if os.path.exists(os.path.join(OUT, "cache.npy")) else np.zeros(len(T), bool)      # what the shirt covers
ao = np.load(os.path.join(OUT, "ao_skin.npy")) if os.path.exists(os.path.join(OUT, "ao_skin.npy")) else np.ones(len(P)); ao = (.42 + .58 * np.clip(ao, 0, 1))[:, None]
ao = np.where((lab == 3)[:, None], 1, ao ** np.array([.80, 1.0, 1.06]))                  # what reaches a fold of skin has bounced on skin
dp = np.interp(ax, [0, .015, .023, .030, .040], [.113, .111, .104, .098, .085]) - z; cheek = (lab == 0) & (hang > .5) & (y < 1.618) & (z > .02) & (ax < .05)
ao = np.where(cheek[:, None], ao * (.10 + .90 * sm(.009, .001, dp))[:, None], ao)          # the inside of a cheek is dark a centimetre behind the lips
part("skin", P, uv, T[~hide], W, 0, ao, N=N, fw=fw, fx=fx, lid=lid, sk=np.c_[cu, np.maximum(ear, wing), hang])
# teeth and tongue: MakeHuman's own, a plain colour each
C = np.load(os.path.join(OUT, "corps.npz")); A, AW, F = C["all"], C["allW"], C["F"]; WHITE = np.array([[.9995, .0005]])
for nm, col, j in (("tu", (.60, .55, .46), 0.), ("tl", (.52, .47, .39), 1.), ("tongue", (.30, .085, .075), 1.)):
    f = F[C[nm]]; u, inv = np.unique(f, return_inverse=True); q = inv.reshape(f.shape); t = np.vstack([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
    p = A[u].copy(); p[:, 2] -= .0028; w = np.zeros((len(u), len(BN))); w[:, BI["head"]] = 1; fwt = np.c_[np.full(len(u), j), np.zeros((len(u), 3))]
    shade = (sm(.080, .104, p[:, 2]) * sm(.026, .014, np.abs(p[:, 0])))[:, None] * .85 + .15                                    # the back of a mouth is dark
    part(nm, p, np.repeat(WHITE, len(u), 0), t, w, 9, np.asarray(col) * shade, fw=fwt, fx=np.zeros((len(u), 4)))
for nm in ("shirt", "blazer", "hair", "lash"):
    f = os.path.join(OUT, "v_%s.npz" % nm)
    if os.path.exists(f):
        G = np.load(f); part(nm, G["pos"], G["uv"], G["tri"], G["W"], G["kind"] if "kind" in G else {"shirt": 8, "blazer": 7, "hair": 6}[nm], G["col"], N=G["nrm"] if "nrm" in G else None,
                             fw=G["fw"] if "fw" in G else None, fx=G["fx"] if "fx" in G else None, lid=G["lid"] if "lid" in G else None, sk=G["sk"] if "sk" in G else None)
# lashes: a strip off the edge of each upper lid, which goes down with it
LX, LY, LW, LH = 1336, 1024, 218, 48
for sg, gx, hi, need, rr in LINE:
    m = 26; q = np.linspace(gx[0] + .0004, gx[-1] - .0002, m); k9 = np.ones(5) / 5; sm5 = lambda v: np.convolve(np.pad(np.interp(q, gx, v), 2, mode="edge"), k9, "valid"); rr = np.array(rr); rr[~np.isfinite(rr)] = np.nanmedian(rr); a, nd, r9 = sm5(hi), sm5(need), sm5(rr); u = np.linspace(0, 1, m)
    ln = (.0046 + .0040 * sm(.05, .7, u)) * (1 - .25 * sm(.93, 1, u)); rows = []
    for t in (0., .4, .75, 1.):
        d = ln * t; rows.append(np.c_[sg * (q + (u - .42) * .55 * d), E["y"] + r9 * np.sin(a) + d * (-.10 + .62 * t), E["z"] + r9 * np.cos(a) + d * (.93 - .30 * t) - .0004])
    R = np.array(rows); i = np.arange(4 * m).reshape(4, m); a0, b0, c0, d0 = (v.ravel() for v in (i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1])); tt = np.vstack([np.c_[a0, b0, c0], np.c_[a0, c0, d0]]); tt = np.vstack([tt, tt[:, ::-1]])
    ww = np.zeros((4 * m, len(BN))); ww[:, BI["head"]] = 1; uvv = np.stack([np.broadcast_to((LX + 2 + u * (LW - 4)) / 2048, (4, m)), np.broadcast_to(1 - (LY + LH - 2 - np.array([0, .4, .75, 1.])[:, None] * (LH - 4)) / 2048, (4, m))], 2).reshape(-1, 2)
    part("lash", R.reshape(-1, 3), uvv, tt, ww, 10, (.10, .08, .07), N=np.repeat([[0, .3, .95]], 4 * m, 0), lid=np.c_[np.tile((nd + .04) * sg, 4), np.zeros(4 * m)])
def lash_picture():
    from PIL import ImageDraw
    K = 6; im = Image.new("L", (LW * K, LH * K), 0); d = ImageDraw.Draw(im); g = np.random.default_rng(5)
    for i in range(74):
        x = (i + .5 + g.uniform(-.5, .5)) / 74 * LW; l = LH * g.uniform(.62, .98); b = g.uniform(-5, 5)
        for j in range(10): t = j / 10; d.line([((x + b * t * t) * K, (LH - t * l) * K), ((x + b * (t + .1) ** 2) * K, (LH - (t + .1) * l) * K)], fill=255, width=max(3, int(15 * (1 - t) ** .8)))
    a = np.asarray(im, np.float32) / 255; a[-int(3.0 * K):] = 1; return a.reshape(LH, K, LW, K).mean((1, 3))
# ---------------- merge and write ----------------
for p in parts:
    for k in ("P", "uv", "N", "W", "col", "fw", "fx", "lid", "sk"): assert np.isfinite(p[k]).all(), (p["name"], k, "is not a number somewhere")
n0 = 0; TT = []
for p in parts: TT.append(p["T"] + n0); n0 += len(p["P"])
cat = lambda k: np.concatenate([p[k] for p in parts]); T = np.vstack(TT); use = np.unique(T); mp = -np.ones(n0, np.int64); mp[use] = np.arange(len(use)); T = mp[T]
g = {k: cat(k)[use] for k in ("P", "uv", "N", "W", "kind", "col", "fw", "fx", "lid", "sk")}
ix = np.argsort(-g["W"], 1)[:, :4]; w4 = np.take_along_axis(g["W"], ix, 1); w4 /= w4.sum(1, keepdims=True); q = np.round(w4 * 255); q[:, 0] += 255 - q.sum(1)
lo = g["P"].min(0); sp = g["P"].max(0) - lo; ulo, usp = 0., 1.
i1 = lambda a: np.clip(np.round(a * 127), -127, 127).astype(np.int8); u1 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8); pad = lambda a, v=0: np.c_[a, np.full(len(a), v)]
LID = 1.6
chunks = dict(pos=np.round((g["P"] - lo) / sp * 65535 - 32768).astype(np.int16), uv=np.round(np.clip(g["uv"], 0, 1) * 65535).astype(np.uint16), nrm=i1(pad(g["N"])),
              si=ix.astype(np.uint8), sw=q.astype(np.uint8), kind=g["kind"].astype(np.uint8), col=np.round(np.clip(srgb(g["col"]), 0, 1) * 255).astype(np.uint8),
              fw=u1(g["fw"]), fx=i1(g["fx"]), lid=np.round(np.clip(g["lid"] / LID, -1, 1) * 32767).astype(np.int16), sk=u1(pad(g["sk"])), index=T.astype(np.uint16 if len(use) < 65536 else np.uint32))
ty = {"int16": "i2", "uint16": "u2", "uint8": "u1", "int8": "i1", "uint32": "u4"}; off = 0; H = {}; blob = b""
for k, a in chunks.items():
    r = a.ravel(); blob += b"\0" * (-len(blob) % 4); H[k] = dict(t=ty[str(r.dtype)], n=int(r.size), off=len(blob)); blob += r.tobytes()
r5 = lambda v: [round(float(q), 5) for q in v]
hdr = dict(v=1, bones=BN, joints={k: r5(v) for k, v in rig["joints"].items()}, flex={k: r5(v) for k, v in rig["flex"].items()}, eye={k: round(v, 5) for k, v in E.items()},
           lo=r5(lo), span=[float(v) for v in sp], lid=LID, chunks=H, parts={p["name"]: len(p["T"]) for p in parts})
j = json.dumps(hdr, separators=(",", ":")).encode(); j += b" " * (-(8 + len(j)) % 4)
open(os.path.join(ROOT, "simon.bin"), "wb").write(b"VCS1" + struct.pack("<I", len(j)) + j + blob)
print("verts", len(use), "tris", len(T), hdr["parts"], "simon.bin %.0f Ko" % ((8 + len(j) + len(blob)) / 1024))
# ---------------- the two pictures ----------------
al = np.load(os.path.join(OUT, "peau_alb.npy")); h = np.load(os.path.join(OUT, "peau_h.npy")); nx = np.load(os.path.join(OUT, "peau_n.npy"))
gy, gx = np.gradient(h * 3.2); n2 = np.stack([-gx, gy], 2) + nx * .55
for nm in ("shirt", "blazer"):
    f = os.path.join(OUT, "t_%s.npz" % nm)
    if os.path.exists(f):
        G = np.load(f); m = G["m"]; al[m] = G["alb"][m]; n2[m] = G["n"][m]
alpha = np.ones(al.shape[:2], np.float32)
al[LY:LY + LH, LX:LX + LW] = .3; alpha[LY:LY + LH, LX:LX + LW] = lash_picture()
al[-6:, -6:] = 1; al[:6, -6:] = 1; al[-3:, -3:] = 1; al[-6:, :] = np.where(al[-6:, :].sum(2, keepdims=True) == 0, 1, al[-6:, :])
hole = al.sum(2) == 0; al[hole] = lin(np.array([0xcb, 0xa3, 0x84]) / 255.)
l = np.sqrt(np.clip(1 - (n2 ** 2).sum(2), .05, 1)); n3 = np.dstack([n2, l]); n3 /= np.linalg.norm(n3, axis=2, keepdims=True)
Q = int(os.environ.get("Q", 84))
def save(a, name, q):
    im = Image.fromarray(a); im.save(os.path.join(ROOT, name + ".webp"), quality=q, method=6, exact=True); im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(ROOT, name + "-1k.webp"), quality=q, method=6)
    print(name, *["%.0f Ko" % (os.path.getsize(os.path.join(ROOT, name + s + ".webp")) / 1024) for s in ("", "-1k")])
save(np.dstack([(srgb(al) * 255 + .5).astype(np.uint8), (alpha * 255 + .5).astype(np.uint8)]), "simon-peau", Q); save(np.clip(n3 * 127.5 + 128, 0, 255).astype(np.uint8), "simon-relief", 88)
