"""Everybody's hands (characters audit, lot 8, 2026-12-24).

The cast's hand was 400 points and one bone: tubes, no nail, one curl for life.
Here is one with anatomy (MakeHuman's CC0 base, the files Simon's body was made
from), fifteen bones and nails. One topology, three shapes:
  M  a man's, 20 cm from the wrist to the tip of the middle finger
  F  a woman's, on the same length (index.html takes 9 % off a woman's hand)
  S  Simon's own (people/simon/simon.json), in his metres
Everything is written for the RIGHT hand (+x in the cafe), about its own wrist:
fingers down (-y), the palm to the thigh (-x), the thumb in front (+z). The left
one is its mirror.

  blender -b -P mains.py            writes ../../mains.bin and out/mains.npz
  blender -b -P mains.py -- voir    and pictures of it in out/
Reads ../../people.bin (the forearm it goes on) and ../simon/mh.py."""
import bpy, os, sys, json, struct, time
import numpy as np
import mathutils.kdtree
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, os.path.join(HERE, "..", "simon")); import mh
t0 = time.time(); log = lambda *a: print("[main %.1fs]" % (time.time() - t0), *a, flush=True)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
TRIS = (2900, 720); LEN = .200; TOPY = .050                      # triangles near and far, wrist to fingertip, how far up the forearm it goes
def vnormals(V, T):
    f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); N = np.zeros_like(V)
    for k in range(3): np.add.at(N, T[:, k], f)
    return unit(N)
# ---------------- the forearm it goes on ----------------
raw = open(os.path.join(ROOT, "people.bin"), "rb").read(); hl = struct.unpack("<I", raw[4:8])[0]; H = json.loads(raw[8:8 + hl]); TY = {"i2": "<i2", "u2": "<u2", "u1": "u1"}
def chunk(k): c = H["chunks"][k]; return np.frombuffer(raw, TY[c["t"]], c["n"], 8 + hl + c["off"]), c
q, c = chunk("body.pos"); B = np.array(c["lo"]) + (q.reshape(-1, 3).astype(float) + 32768) / 65535 * np.array(c["span"]); BT = chunk("body.index")[0].reshape(-1, 3).astype(int)
BI, BW = (chunk("body." + k)[0].reshape(-1, 4) for k in ("skinIndex", "skinWeight")); W1 = np.array(H["joints"]["wristR"])
m = (np.abs(B[:, 0] - W1[0]) < .062) & (B[:, 1] < 1.10) & (B[:, 1] > .84); FORE = np.isin(BI, [H["bones"].index(n) for n in ("wristR", "elbowR", "shoulderR")]); m &= ((BW * FORE).sum(1) > 200); arm = BVHTree.FromPolygons([Vector(p - W1) for p in B], BT[m[BT].all(1)].tolist())
ow = (BW * (BI == H["bones"].index("wristR"))).sum(1) / 255.; k = m & (B[:, 1] > .85) & (np.abs(B[:, 0] - W1[0]) < .04); ys = np.arange(-.05, .061, .01); OW = np.array([ow[k & (np.abs(B[:, 1] - W1[1] - y) < .009)].mean() for y in ys])
log("the old wrist's weight by height", dict(zip(ys.round(2).tolist(), OW.round(2).tolist())))
AX = np.array([.0018, 0, .0015])                                                          # the forearm's axis, from the wrist joint
def on_arm(P):
    Q = P.copy()
    for i, p in enumerate(P):
        d = np.array([p[0] - AX[0], 0, p[2] - AX[2]]); d /= np.linalg.norm(d) + 1e-9
        h = arm.ray_cast(Vector((AX[0] + d[0] * .08, min(p[1], .16), AX[2] + d[2] * .08)), Vector(-d), .08)[0]
        if h is not None: Q[i] = h
    return Q
# ---------------- MakeHuman's hand, in three shapes ----------------
def base(kind):
    b = mh.Base()
    if kind == "S":
        SH = json.load(open(os.path.join(HERE, "..", "simon", "simon.json")))
        for n, x in SH["targets"].items():
            for q in ([n.replace("*", c) for c in "lr"] if "*" in n else [n]): b.target(q, x)
        b.metres(1.75); b.V[:, 2] -= .040 * sm(.95, 1.40, b.V[:, 1]); return b                               # s1_corps.py brings the chest back, and the arms with it
    # a woman's: the same bones, slimmer fingers, less muscle in them (no other file than Simon's was fetched)
    b.target("macrodetails/caucasian-male-young", {"M": 1, "F": .25}[kind]); b.target("macrodetails/universal-male-young-averagemuscle-averageweight", {"M": 1, "F": .25}[kind])
    if kind == "F":
        for c in "lr": b.target("armslegs/%s-hand-fingers-diameter-decr" % c, .55); b.target("armslegs/%s-hand-fingers-length-incr" % c, .12)
    return b.metres(1.75)
def frame(a, h): a = unit(a); h = unit(h - a * (h @ a)); return np.c_[a, h, np.cross(a, h)]
def local(b, V):
    """as people/simon/s1_corps.py lays his: the hand's own frame, then the forearm turned until it goes on from the wrist"""
    Wr = b.joint("wrist.L"); d = b.joint("finger3-1.L") - Wr; ac = b.joint("finger5-1.L") - b.joint("finger2-1.L")
    R = frame(np.array([0, -1., 0]), np.array([0, 0, -1.])) @ frame(d, ac).T
    return (V - Wr) @ R.T
HANDW = ("wrist", "metacarpal", "finger", "lowerarm02")
def build(kind):
    b = base(kind); P = local(b, b.V); J = {}
    for f in range(1, 6):
        for k in (1, 2, 3): J["f%d%d" % (f, k)] = local(b, b.joint("finger%d-%d.L" % (f, k))[None])[0]
        J["t%d" % f] = local(b, b.joint("finger%d-3.L" % f, "tail")[None])[0]
    if kind != "S":
        s = LEN / -J["t3"][1]; P *= s; J = {k: v * s for k, v in J.items()}
    return b, P, J
SHAPES = {k: build(k) for k in "MFS"}; b = SHAPES["M"][0]
hw = sum(b.W[:, b.wn.index(n)] for n in b.wn if n.endswith(".L") and n.startswith(HANDW))
bf = b.G["body"]; F, FT = b.F[bf], b.FT[bf]; PM = SHAPES["M"][1]; k = (hw[F].min(1) > .02) & (PM[F][:, :, 1].min(1) < TOPY) & (np.abs(PM[F][:, :, 0]).max(1) < .1); F, FT = F[k], FT[k]
use = np.unique(F); Q = np.searchsorted(use, F); log("source: %d points, %d quads; length S %.3f" % (len(use), len(Q), -SHAPES["S"][2]["t3"][1]))
BONES = ["elbow", "wrist"] + ["f%d%d" % (f, k) for f in range(1, 6) for k in (1, 2, 3)]
def share(n):
    n = n.split(".")[0]
    return "f" + n[6] + n[8] if n.startswith("finger") else "wrist"
G = np.zeros((len(use), len(BONES)))
for i, n in enumerate(b.wn):
    if n.endswith(".L") and n.startswith(HANDW): G[:, BONES.index(share(n))] += b.W[use, i]
G /= np.maximum(G.sum(1, keepdims=True), 1e-9)
# ---------------- twice as fine, as a mesh that Blender can thin ----------------
bpy.ops.wm.read_factory_settings(use_empty=True)
def obj(name, V, quads, uv=None, W=None):
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], quads.tolist()); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o)
    if uv is not None: me.uv_layers.new(name="uv").data.foreach_set("uv", uv.reshape(-1))
    if W is not None:
        for j, n in enumerate(BONES):
            g = o.vertex_groups.new(name=n)
            for i in np.nonzero(W[:, j] > 1e-4)[0]: g.add([int(i)], float(W[i, j]), "REPLACE")
    return o
def baked(o):
    d = bpy.context.evaluated_depsgraph_get(); d.update(); e = o.evaluated_get(d); me = bpy.data.meshes.new_from_object(e, depsgraph=d); me.calc_loop_triangles()
    V = np.array([v.co for v in me.vertices]); T = np.array([t.vertices for t in me.loop_triangles]); L = np.array([t.loops for t in me.loop_triangles])
    uv = np.zeros(len(me.loops) * 2); me.uv_layers[0].data.foreach_get("uv", uv) if me.uv_layers else None
    W = np.zeros((len(V), len(o.vertex_groups)))
    for v in me.vertices:
        for g in v.groups: W[v.index, g.group] = g.weight
    return V, T, L, uv.reshape(-1, 2), W, me
FINE = {}
for kd in "MFS":
    o = obj("s" + kd, SHAPES[kd][1][use], Q, b.VT[FT], G); mo = o.modifiers.new("s", "SUBSURF"); mo.levels = mo.render_levels = 1; mo.boundary_smooth = "PRESERVE_CORNERS"
    V, T, L, uv, W, me = baked(o)
    # what the smoothing took off the fingers' thickness, given back
    keep = obj("c", SHAPES[kd][1][use], Q); d0 = np.array([v.co for v in keep.data.vertices]); V += vnormals(V, T) * .00022
    FINE[kd] = V
log("fine: %d points %d triangles" % (len(V), len(T)))
# ---------------- the nails ----------------
FREE = dict(M=.0005, S=.0005, F=.0011)                                                    # how far the free edge stands off the fingertip
BEDS = [[9039, 9038, 9036, 9037, 9035, 9034], [9085, 8364, 8365, 9084, 8362, 8363, 8361, 8360], [9123, 8550, 8551, 9122, 8548, 8549, 8547, 8546], [9161, 8736, 8737, 9160, 8734, 8735, 8733, 8732], [9199, 8922, 8923, 9198, 8920, 8921, 8919, 8918]]   # the bed of each nail in base.obj, two quads a row, from the cuticle out
def nails(kd):
    """MakeHuman cut a nail as a dish with a folded rim; the dish gives the plate its place: middle, half width, cuticle, end"""
    b, P, J = SHAPES[kd]; out = []
    for f, L in enumerate(BEDS):
        q = P[b.F[L]]; w = np.cross(q[:, 2] - q[:, 0], q[:, 3] - q[:, 1]); n = unit(w.sum(0)); mid = q.mean(1); d = mid[-2:].mean(0) - mid[:2].mean(0); d = unit(d - n * (n @ d)); s = np.cross(n, d)
        pts = P[np.unique(b.F[L])]; c = pts.mean(0); x, t, h = (pts - c) @ s, (pts - c) @ d, (pts - c) @ n; x0 = (x.max() + x.min()) / 2; c = c + s * x0; x = x - x0; hw = (x.max() - x.min()) / 2
        side = np.abs(x) > hw * .55; out.append(dict(c=c, d=d, n=n, s=s, hw=hw, t0=t.min(), t1=t.max(), k=np.polyfit(t[side], h[side], 1)))     # k: the height of the bed along its two sides
        if kd == "M": log("nail %d: %.1f mm wide, %.1f long" % (f + 1, 2e3 * hw, 1e3 * (t.max() - t.min())))
    return out
NAIL = {k: nails(k) for k in "MFS"}
def nail_uv(V, r):
    q = V - r["c"]; return q @ r["s"] / r["hw"], (q @ r["d"] - r["t0"]) / (r["t1"] - r["t0"]), q @ r["n"]
def plates(V, kd):
    """the dish filled: a plate curved across, going under the cuticle, standing a little off the tip"""
    V = V.copy()
    for r in NAIL[kd]:
        u, v, h = nail_uv(V, r); L = r["t1"] - r["t0"]; t = v * L + r["t0"]; top = np.polyval(r["k"], t) + r["hw"] * (.30 * (1 - np.clip(u, -1, 1) ** 2)) + .0002
        edge = np.maximum(np.abs(u), np.hypot(np.abs(u), np.clip((.22 - v) / .22, 0, 2) * .95)); on = (edge < 1.04) & (v > -.05) & (v < 1.12) & (np.abs(h) < .0035)
        corner = np.hypot(np.abs(u), np.clip((v - .72) / .30, 0, 2) * .62); k = on * sm(1.04, .93, edge) * sm(1.10, 1.0, v) * sm(1.12, .92, corner); goal = top - .0007 * sm(.16, -.02, v)
        # what is past the end and just under it goes along, less and less: the free edge is a step, not a tear
        out = (np.abs(u) < 1.15) & (v > .7) & (v < 1.6) & (h - top > -.0045); w = out * sm(.72, 1.0, v) * sm(.95, .45, np.abs(u)) * sm(-.0042, -.0008, h - top)
        V += (k * (goal - h))[:, None] * r["n"]; V += (w * FREE[kd])[:, None] * r["d"]
    return V
for kd in "MFS": FINE[kd] = plates(FINE[kd], kd)
# ---------------- on the forearm ----------------
def seat(V):
    """above the wrist the hand is the old forearm, so that sleeves, cuffs and the bare arm of a tee go on from it"""
    w = sm(-.012, .022, V[:, 1]); m = np.nonzero(w > 0)[0]; V = V.copy(); V[m] += (on_arm(V[m]) - V[m]) * w[m, None]; return V
RAW = {k: v.copy() for k, v in FINE.items()}
for kd in "MF": FINE[kd] = seat(FINE[kd])
class Skin:
    """from a point on the fine hand M to the same point on the others, and to its weights"""
    def __init__(s, V, T): s.V, s.T = V, T; s.t = BVHTree.FromPolygons([Vector(p) for p in V], T.tolist())
    def at(s, P):
        F, B = np.zeros(len(P), int), np.zeros((len(P), 3))
        for i, p in enumerate(P):
            h, _, f, _ = s.t.find_nearest(Vector(p)); a, b, c = s.V[s.T[f]]; v0, v1, v2 = b - a, c - a, np.array(h) - a
            d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; q = d00 * d11 - d01 * d01 + 1e-30; y, z = (d11 * d20 - d01 * d21) / q, (d00 * d21 - d01 * d20) / q
            F[i] = f; B[i] = np.clip([1 - y - z, y, z], 0, 1); B[i] /= B[i].sum()
        return F, B
WF = W / np.maximum(W.sum(1, keepdims=True), 1e-9)
# the wrist's share by height, as the old body had it: the arm above goes on in one piece
yy = FINE["M"][:, 1]; own = np.interp(yy, ys, OW) ; own = np.where(yy < -.03, sm(-.075, -.03, yy) * (own - 1) + 1, own); hand = WF[:, 1:].copy(); hand[:, 0] += WF[:, 0]; WF = np.c_[1 - own, hand * own[:, None]]
# ---------------- thinned: what is flat goes first; the fingertips are blown up while it is done, so that they keep more ----------------
def thin(V, tris, name):
    big = V.copy(); C = SHAPES["M"][2]
    for f in range(1, 6):                                                                                 # each finger on its own, and fanned out: neighbours must not touch
        c = C["t%d" % f]; own = WF[:, [BONES.index("f%d%d" % (f, k)) for k in (1, 2, 3)]].sum(1); big += (V - c) * (.80 * sm(.045, .012, np.linalg.norm(V - c, axis=1)) * own)[:, None] + own[:, None] * [0, 0, (3 - f) * .024 if f > 1 else 0]
    big[:, 1] += (V[:, 1] > .02) * (V[:, 1] - .02) * -.3                                                  # and the wrist, under a cuff, less
    o = obj(name, big * 10, T, uv[L], None)
    mo = o.modifiers.new("d", "DECIMATE"); mo.ratio = tris / len(T); mo.use_collapse_triangulate = True
    P2, T2, L2, uv2, _, me = baked(o); sk = Skin(big * 10, T); F2, B2 = sk.at(P2); return (V[T[F2]] * B2[..., None]).sum(1), T2, uv2[L2]
SK = Skin(FINE["M"], T); LODS = []
g3 = np.random.default_rng(3); a, r = (np.arange(48) + .5) / 48, (np.arange(48) * .6180339) % 1; HEMI = np.c_[np.sqrt(a) * np.cos(2 * np.pi * r), np.sqrt(a) * np.sin(2 * np.pi * r), np.sqrt(1 - a)]
def shade(P, N):
    out = np.ones(len(P)); FAR = .030
    for i in range(len(P)):
        w = N[i]; x = unit(np.cross(w, [0, 1, 0] if abs(w[1]) < .9 else [1, 0, 0])); y = np.cross(w, x); o = Vector(P[i] + w * .0004); s = 0.
        for h in HEMI:
            d = SK.t.ray_cast(o, Vector(x * h[0] + y * h[1] + w * h[2]), FAR)[3]
            if d is not None: s += 1 - (d / FAR) ** .7
        out[i] = 1 - s / len(HEMI)
    return out
for lod, tris in enumerate(TRIS):
    P2, T2, U2 = thin(FINE["M"], tris, "t%d" % lod)
    key = np.round(np.c_[T2.reshape(-1), U2.reshape(-1, 2) * 40000]).astype(np.int64); u, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    vi = u[:, 0]; X = dict(P=P2[vi], T=inv.reshape(-1, 3), uv=U2.reshape(-1, 2)[first], weld=vi)
    F1, B1 = SK.at(X["P"]); mix = lambda A: (A[T[F1]] * B1[..., None]).sum(1)
    for kd in "FS": X[kd] = mix(FINE[kd])
    X["W"] = mix(WF); X["ao"] = shade(X["P"], mix(vnormals(FINE["M"], T)))
    # where on which nail: u across (-1..1), v from the cuticle (0) to the end (1), both going on past it over the
    # whole fingertip, so that a big triangle still draws a straight edge; round the pad v runs out to 2
    best = np.full(len(vi), 9.); un, vn = np.zeros(len(vi)), np.full(len(vi), -2.)
    for r in NAIL["M"]:
        a_, b_, h = nail_uv(X["P"], r); d = np.linalg.norm(X["P"] - r["c"], axis=1); m = (d < best) & (d < .026); best[m] = d[m]; un[m] = np.clip(a_[m], -2, 2); b_ = np.clip(b_, -2, 2); vn[m] = (b_ + sm(-.0030, -.0065, h) * (2 - b_))[m]
    X["nail"] = np.c_[un, vn]; LODS.append(X); log("LOD%d: %d points, %d triangles, shade %.2f to 1" % (lod, len(vi), len(X["T"]), X["ao"].min()))
np.savez(os.path.join(OUT, "mains.npz"), **{"%s%d" % (k, i): v for i, X in enumerate(LODS) for k, v in X.items()}, fineP=FINE["M"], fineT=T, fineUV=uv[L], nails=np.array([[*r["c"], *r["d"], *r["n"], r["hw"], r["t0"], r["t1"]] for r in NAIL["M"]]),
         joints=np.array([[SHAPES["M"][2][n] for n in ("f%d1" % f, "f%d2" % f, "f%d3" % f, "t%d" % f)] for f in range(1, 6)]))
# ---------------- how thick a finger is under each joint, and the axis it bends about ----------------
def rig_of(kd):
    J = SHAPES[kd][2]; t = BVHTree.FromPolygons([Vector(p) for p in RAW[kd]], T.tolist()); ax, th = [], []
    for f in range(1, 6):
        p = [J["f%d%d" % (f, k)] for k in (1, 2, 3)] + [J["t%d" % f]]; dr = unit(p[3] - p[0]); n = np.array([-1., 0, 0]) if f > 1 else unit(np.array([-.72, 0, -.70])); a = unit(np.cross(dr, n)); ax.append(a); r = []
        for k in range(4):
            d = unit(p[min(k + 1, 3)] - p[max(k - 1, 0)] if k < 3 else p[3] - p[2]); q = p[k] - d * (.007 if k == 3 else 0); m = unit(np.cross(a, d)); h = t.ray_cast(Vector(q), Vector(m), .03)[3]; r.append(h if h else .008)
        th.append(r)
    return dict(J={k: [round(float(c), 5) for c in v] for k, v in J.items()}, ax=[[round(float(c), 4) for c in a] for a in ax], pad=[[round(float(c), 4) for c in r] for r in th], nail=[[round(float(c), 5) for c in (*r["c"], *r["n"], r["hw"])] for r in NAIL[kd]])
RIG = {k: rig_of(k) for k in "MFS"}; log("pads, mm", (np.array(RIG["M"]["pad"]) * 1e3).round(1).tolist())
# ---------------- the tile of the picture, and where the same skin is in Simon's own ----------------
U0, V0, US = .5665, .0040, .2000; tile = lambda u: (u - [U0, V0]) / US
# people/simon/s2_peau.py puts the two hands of the source picture at 1.25 in his: right of the middle his right one
fit = {"R": [US * 1.25, 0, ((U0 * 2048 - 1164) * 1.25 + 1546) / 2048, 0, US * 1.25, 1 - ((2048 - V0 * 2048 - 1641) * 1.25 + 8) / 2048],
       "L": [-US * 1.25, 0, (((1.124410 - U0) * 2048 - 736) * 1.25 + 1046) / 2048, 0, US * 1.25, 1 - ((2048 - (V0 + .000485) * 2048 - 1641) * 1.25 + 8) / 2048]}
# ---------------- everything into one file ----------------
blob, chunks = bytearray(), {}
def put(k, a, t):
    while len(blob) % 4: blob.append(0)
    chunks[k] = dict(t=t, off=len(blob), n=int(a.size)); blob.extend(a.astype({"i1": "i1", "u1": "u1", "i2": "<i2", "u2": "<u2"}[t]).tobytes())
def inside(X):
    """past the wrist the base's own map is the arm's, somewhere else on the picture: those points read it where the hand's ends"""
    u = tile(X["uv"]); ok = ((u > -.01) & (u < 1.01)).all(1); far = np.flatnonzero(~ok); near = np.flatnonzero(ok)
    u[far] = u[near[np.linalg.norm(X["P"][far][:, None] - X["P"][near][None], axis=2).argmin(1)]]; return np.clip(u, 0, 1)
lo = np.array([-.075, -.215, -.110]); span = np.array([.150, .290, .220]); q16 = lambda P: np.clip(np.round((P - lo) / span * 65535 - 32768), -32768, 32767)
for i, X in enumerate(LODS):
    s = "@1" if i else ""
    for kd, P in (("M", X["P"]), ("F", X["F"])) + ((("S", X["S"]),) if not i else ()): put(kd + s, q16(P), "i2")
    put("uv" + s, inside(X) * 65535, "u2"); put("nail" + s, np.round(X["nail"] * 63), "i1"); put("ao" + s, np.round(X["ao"] * 255), "u1"); put("weld" + s, X["weld"], "u2"); put("index" + s, X["T"], "u2")
    o = np.argsort(-X["W"], axis=1)[:, :4]; w = np.take_along_axis(X["W"], o, 1); w /= w.sum(1, keepdims=True); w8 = np.floor(w * 255); w8[:, 0] += 255 - w8.sum(1); put("si" + s, o, "u1"); put("sw" + s, w8, "u1")
hdr = json.dumps(dict(bones=BONES, lo=lo.tolist(), span=span.tolist(), len=LEN, rig=RIG, simonUV=fit, chunks=chunks), separators=(",", ":")).encode()
while len(hdr) % 4: hdr += b" "
open(os.path.join(ROOT, "mains.bin"), "wb").write(struct.pack("<II", 0x314D4356, len(hdr)) + hdr + bytes(blob)); log("mains.bin %d KB" % ((8 + len(hdr) + len(blob)) // 1024))
if "voir" in sys.argv: exec(open(os.path.join(HERE, "voir.py")).read()); pictures()
