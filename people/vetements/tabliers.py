"""Two aprons: the waiter's long white one, tied at the waist, and the barista's
with a bib. A flat cloth pinned at its band falls over the trousers and the top.
Out: out/v_<name>.npz like finitions.py.   blender -b -P tabliers.py -- apron|bib"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from etoffe import *
NAME = sys.argv[sys.argv.index("--") + 1]; BIB = NAME == "bib"; M = mats(STAND); UPV = np.array([0., 1, 0])
K = dict(apron=dict(hem=.500, half=1.72, top="shirt", round=.0), bib=dict(hem=.585, half=1.62, top="tee", round=.05))[NAME]
C = {k: np.load(os.path.join(OUT, "c_%s.npz" % k)) for k in ("trousers", K["top"])}; TR, TP = C["trousers"], C[K["top"]]; keep = TP["HP"][TP["ht"]][:, :, 1].min(1) > (.99 if K["top"] == "shirt" else 0); dum = [(TR["stand"], TR["ht"]), (TP["stand"], TP["ht"][keep])]; ALL = np.vstack([TR["stand"], TP["stand"][wb(TP["HW"], *ARM) < .3]]); WALL = np.vstack([TR["HW"], TP["HW"][wb(TP["HW"], *ARM) < .3]])
# ---------------- how far out the clothes are, all round, as a hull (cloth bridges the legs) ----------------
from mathutils.geometry import convex_hull_2d
YS = np.arange(.44, 1.32, .02); NA = 180; AN = np.linspace(-np.pi, np.pi, NA, endpoint=False); HU = []
for y in YS:
    q = ALL[np.abs(ALL[:, 1] - y) < .014][:, [0, 2]]; h = q[convex_hull_2d([Vector(p) for p in q])]; e = np.roll(h, -1, 0) - h; r = np.zeros(NA)
    for i, a in enumerate(AN): d = np.array([np.sin(a), np.cos(a)]); den = d[0] * e[:, 1] - d[1] * e[:, 0]; den[np.abs(den) < 1e-12] = 1e-12; s = (h[:, 0] * e[:, 1] - h[:, 1] * e[:, 0]) / den; u = (h[:, 0] * d[1] - h[:, 1] * d[0]) / den; ok = (u >= -1e-6) & (u <= 1 + 1e-6) & (s > 0); r[i] = s[ok].max() if ok.any() else .12
    HU.append(r)
HU = np.array(HU); HANG = HU.copy(); i1 = int(np.argmin(np.abs(YS - 1.0)))
for i in range(i1 - 1, -1, -1): HANG[i] = np.maximum(HU[i], HANG[i + 1] - .0012)
def hull(a, y, T_=HU):
    a = ((np.ravel(a) + np.pi) / (2 * np.pi) * NA) % NA; b = np.clip((np.ravel(y) - YS[0]) / .02, 0, len(YS) - 1.001); i, j = a.astype(int), b.astype(int); s, t = a - i, b - j; g = lambda i, j: T_[j, i % NA]; return (g(i, j) * (1 - s) + g(i + 1, j) * s) * (1 - t) + (g(i, j + 1) * (1 - s) + g(i + 1, j + 1) * s) * t
at = lambda a, y, off, T_=HU: np.c_[np.sin(a) * (hull(a, y, T_) + off), np.ravel(y), np.cos(a) * (hull(a, y, T_) + off)]
# ---------------- the cloth ----------------
D_ = .0125; BAND = 1.000; ytop = 1.275 if BIB else BAND; ny = int(round((ytop - K["hem"]) / D_)) + 1; nx = 71 if BIB else 75; ys = np.linspace(K["hem"], ytop, ny); u = np.linspace(-1, 1, nx); half = np.where(ys <= BAND, K["half"], 0) + 0.
G_, Rst = [], []
for y in ys:
    w = K["half"] if y <= .955 else K["half"] + (.80 - K["half"]) * sm(.955, 1.02, y) + (.60 - .80) * sm(1.02, 1.275, y) if BIB else K["half"]
    a = u * w; fr = at(a, np.full(nx, y), .008 if y < BAND - .02 else .0055, HANG if y < BAND else HU); G_.append(fr); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(fr, axis=0), axis=1))]; full = 1 + (.10 if not BIB else .085) * sm(BAND, BAND - .30, y); Rst.append(np.c_[(s - s[-1] / 2) * full, np.full(nx, y), np.zeros(nx)])
S0, Rst = np.array(G_).reshape(-1, 3), np.array(Rst).reshape(-1, 3); g = np.random.default_rng(5); r, c = [k.ravel() for k in np.meshgrid(np.arange(ny - 1), np.arange(nx - 1), indexing="ij")]; q = r * nx + c; alt = (r + c) % 2 == 0
t = np.vstack([np.c_[q, q + 1, q + nx + 1][alt], np.c_[q, q + nx + 1, q + nx][alt], np.c_[q, q + 1, q + nx][~alt], np.c_[q + 1, q + nx + 1, q + nx][~alt]]); n = np.cross(S0[t[:, 1]] - S0[t[:, 0]], S0[t[:, 2]] - S0[t[:, 0]]); t = t[:, ::-1] if (n * (S0[t].mean(1) * [1, 0, 1])).sum() < 0 else t
wav = np.sin(np.repeat(u[None], ny, 0).ravel() * 21 + 1.3 * np.sin(np.repeat(u[None], ny, 0).ravel() * 5)) * .006 * sm(BAND - .02, BAND - .25, S0[:, 1]); S0 = S0 + unit(S0 * [1, 0, 1]) * (wav + np.abs(wav))[:, None] + g.normal(size=S0.shape) * .0004
yy = S0[:, 1]; uu = np.tile(u, ny); pin = np.where(np.abs(yy - (BAND - .006)) < .010, 1., 0.); pin = np.where((yy > ytop - .001) & (np.abs(uu) > .90) & BIB, 1., pin)
F = fall(S0, Rst, t, pin, dum, frames=46, bend=1.6, mass=.42, thick=.0035, stiff=26, hem=(yy < K["hem"] + .02) | (np.abs(uu) > .97)); print("[apron]", NAME, "fell" if np.isfinite(F).all() and np.abs(F - S0).max() < .5 else "EXPLODED", len(F), len(t), "moved mm", (np.percentile(np.linalg.norm(F - S0, axis=1), [50, 90, 100]) * 1000).round(1), flush=True)
F = G.laplacian(F, t, 1, .4)
# ---------------- how it moves: with the hips, and with whichever thigh is under it ----------------
lowT, topT = Near(TR["stand"], TR["ht"]), Near(TP["stand"], TP["ht"]); PEL = np.eye(len(BN))
def weights(P):
    y = P[:, 1]; topT(P); up = topT.carry(TP["HW"]); s = sm(-.062, .062, P[:, 0])[:, None]; k = (sm(.965, .84, y) * (.86 + .14 * sm(.05, .11, np.abs(P[:, 0]))))[:, None]; W_ = PEL[BI["pelvis"]] * (1 - k) + (PEL[BI["hipR"]] * s + PEL[BI["hipL"]] * (1 - s)) * k; a = sm(.985, 1.06, y)[:, None]; return W_ * (1 - a) + up * a
PARTS = []
def add(P, tri, slot=0, sub=0, edge=None, ao=1., w=None, X=None): PARTS.append(dict(P=P, tri=tri, slot=np.full(len(P), slot), sub=np.full(len(P), sub), edge=np.ones(len(P)) if edge is None else edge, ao=np.broadcast_to(ao, len(P)).astype(float), W=weights(P) if w is None else w))
def grid(R, way, closed=False, **a):
    nr, nc = R.shape[:2]; c = np.arange(nc if closed else nc - 1); r = np.arange(nr - 1); r, c = [k.ravel() for k in np.meshgrid(r, c, indexing="ij")]; d = (c + 1) % nc; T_ = np.r_[np.c_[r * nc + c, r * nc + d, (r + 1) * nc + d], np.c_[r * nc + c, (r + 1) * nc + d, (r + 1) * nc + c]]; Q = R.reshape(-1, 3); n = np.cross(Q[T_[:, 1]] - Q[T_[:, 0]], Q[T_[:, 2]] - Q[T_[:, 0]]); m = way(Q[T_].mean(1)); T_ = T_[:, ::-1] if (np.sum(n * m, 1) > 0).mean() < .5 else T_; add(Q, T_, **a)
out = lambda c: c * [1, 0, 1]
def ribbon(P, N, wide, th=.0016, **a):
    tg = unit(np.gradient(P, axis=0)); b = unit(np.cross(N, tg)); grid(np.array([P - b * wide / 2, P - b * wide * .46 + N * th, P + b * wide * .46 + N * th, P + b * wide / 2]), lambda c: np.broadcast_to(N.mean(0), c.shape), **a)
def dress(lod):
    PARTS.clear(); wipe(); o = mesh("m", F, t); m = o.modifiers.new("d", "DECIMATE"); m.ratio = .22 if lod == 0 else .085; m.use_collapse_triangulate = True; me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; co = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); P = cafe(co.reshape(-1, 3)).astype(float); tr = np.array([p.vertices[:] for p in me.polygons]); fine = Near(F, t); fine(P); q = fine.carry(Rst); wl = np.interp(q[:, 1], ys, np.abs(Rst.reshape(ny, nx, 3)[:, -1, 0])); e = np.minimum(np.minimum(q[:, 1] - K["hem"], wl - np.abs(q[:, 0])), ytop - q[:, 1]); N = G.vnormals(P, tr)
    ao = 1 - .25 * sm(.05, .0, q[:, 1] - K["hem"]) * 0; W_ = weights(P); add(P, tr, sub=3, edge=np.clip(e / .10 * .40, 0, 1), ao=ao, w=W_); add(P - N * .0016, tr[:, ::-1], slot=8, w=W_)
    B = G.boundary_edges(tr); i, inv = np.unique(B, return_inverse=True); inv = inv.ravel().reshape(-1, 2); k = len(i); add(np.vstack([P[i], P[i] - N[i] * .0016]), np.vstack([np.c_[inv[:, 1], inv[:, 0], inv[:, 0] + k], np.c_[inv[:, 1], inv[:, 0] + k, inv[:, 1] + k]]), sub=2, w=np.vstack([W_[i], W_[i]]))
    # the tape: all round the waist, over the cloth in front
    n_ = 36 if lod else 72; a = np.linspace(-np.pi, np.pi, n_, endpoint=False); inside = np.abs(a) < K["half"]; o_ = np.where(inside, .0085, .0045); f = lambda y, d: at(a, np.full(n_, y), o_ + d); tp = [f(.9805, -.003), f(.9808, .0012), f(1.0035, .0014), f(1.0040, -.003)]; grid(np.array(tp), out, closed=True, sub=2)
    # the knot at the back, its loops and its two ends
    c0 = at(np.array([np.pi - .02]), np.array([.992]), .0085)[0]; bk = np.array([0, 0, -1.]); X_ = np.array([1., 0, 0]); m_ = 6 if lod else 10
    a = np.linspace(0, 2 * np.pi, m_, endpoint=False); grid(np.array([c0 + X_ * np.cos(a)[:, None] * .015 * s + UPV * np.sin(a)[:, None] * .012 * s + bk * h for s, h in ((1.0, -.006), (1.08, .002), (.75, .0085), (.1, .010))]), lambda c: c - c0 + bk * .01, closed=True, sub=2)
    for sg in (-1, 1):
        s = np.linspace(0, 1, 5 if lod else 11); an = s * 2 * np.pi; lp = c0 + X_ * (sg * (.043 * (1 - np.cos(an)) * .5))[:, None] - UPV * (.024 * (1 - np.cos(an)) * .5)[:, None] + UPV * (.012 * np.sin(an))[:, None] + bk * (.003 + .011 * np.sin(an * .5))[:, None]; nn = unit(np.repeat(bk[None], len(s), 0) + UPV * .25); ribbon(lp, nn, .020, sub=2)
        y = np.linspace(.985, .985 - (.25 if sg > 0 else .21), 5 if lod else 12); th = np.pi - sg * (.02 + .16 * sm(.985, .80, y) + .03 * np.sin(y * 42)); e_ = at(th, y, .0105 + .004 * np.sin(y * 60 + sg), HANG); ribbon(e_, unit(e_ * [1, 0, 1]), .022, sub=2, w=None)
    fn, Nf = Near(P, tr, N), None
    def patch(cx, cy, w, h, lift, slot, rows, cols, sub=3, sag=0., top_in=True):
        """a square of cloth sewn on the apron: laid on it, from the pattern's own coordinates"""
        ff = Near(Rst, t) if patch.c is None else patch.c; patch.c = ff; X, Y = np.meshgrid(np.linspace(-w / 2, w / 2, cols), np.linspace(-h / 2, h / 2, rows)); p0 = np.c_[X.ravel() + cx, Y.ravel() + cy, np.zeros(X.size)]; ff(p0); L = ff.carry(F); m = unit(ff.carry(G.vnormals(F, t))); bd = np.minimum(w / 2 - np.abs(X), h / 2 + Y).ravel(); tp_ = (h / 2 - Y).ravel(); li = np.where((bd < .0005), .0004, lift) + sag * np.exp(-(tp_ / .035) ** 2) * (1 - (2 * X.ravel() / w) ** 2); L = L + m * li[:, None]; L = out_of(L, fn, np.maximum(li, .0012)); return L, m, np.minimum(bd, tp_), (rows, cols)
    patch.c = None
    if lod == 0:
        P_, m, bd, sh = patch(0 if BIB else .085, .865 if BIB else .850, .230 if BIB else .150, .150, .0022, 0, 9, 15 if BIB else 11, sag=.0045); gp = P_.reshape(sh + (3,)); grid(gp, out, sub=3, edge=np.clip(bd / .10, 0, 1)); grid(np.array([gp[-1], gp[-1] - m.reshape(gp.shape)[-1] * .0018, gp[-1] - m.reshape(gp.shape)[-1] * .0020 - UPV * .02]), lambda c: UPV + 0 * c - out(c), slot=8, sub=2)
    # a towel through the tape, folded once: a long half in front of a short one
    tx, tw = (-.150 if not BIB else -.165), .105; rows = 5 if lod else 13; cols = 4 if lod else 9; X = np.linspace(-.5, .5, cols)
    for off, ln in ((.0045, .235), (.0095, .275)):
        y = np.linspace(1.010, 1.010 - ln, rows); th0 = tx / .150; R = []
        for y_ in y: s = sm(1.0, .93, y_); a = th0 + X * tw * (.55 + .45 * s) / .16; wv = .0045 * np.sin(X * 11 + off * 900) * (1 - .35 * s) + .003 * np.sin(X * 5 + 1); R.append(at(a, np.full(cols, y_), .0105 + off + wv + .004 * sm(.99, .90, y_), HANG))
        R = np.array(R); grid(R, out, slot=12, sub=0, ao=np.repeat(1 - .35 * np.exp(-((y - .992) / .012) ** 2), cols) * (.8 if off < .006 else 1))
        ed = np.concatenate([R[:, 0], R[-1, 1:], R[:-1, -1][::-1]]); grid(np.array([ed, ed - unit(ed * [1, 0, 1]) * .0025]), lambda c: c - np.array([R[..., 0].mean(), .9, R[..., 2].mean()]), slot=12)
    if BIB:                                                                                                                 # the strap, over the shoulders and behind the neck
        cor = F.reshape(ny, nx, 3)[-1]; way = [cor[-2] - UPV * .012, None, None, None, None, None, None, None, cor[1] - UPV * .012]; mid = [(.088, 1.36, .10), (.086, 1.44, .055), (.080, 1.475, -.005), (0, 1.468, -.10), (-.080, 1.475, -.005), (-.086, 1.44, .055), (-.088, 1.36, .10)]; W0 = np.array([way[0]] + [np.array(p) for p in mid] + [way[-1]]); s = np.linspace(0, len(W0) - 1, 22 if lod else 60); q = np.c_[tuple(np.interp(s, np.arange(len(W0)), W0[:, k]) for k in range(3))]
        for _ in range(6): q[1:-1] = q[1:-1] * .5 + (q[:-2] + q[2:]) * .25; l, m, d = topT(q); q = np.where(np.arange(len(q))[:, None] % (len(q) - 1) == 0, q, l + m * .0032)
        l, m, d = topT(q); m = unit(G_smooth(m)); topT(q); ribbon(q, m, .021, sub=2, w=np.tile(topT.carry(TP["HW"]), (4, 1)))
    o_ = 0; A = {k: [] for k in ("P", "tri", "slot", "sub", "edge", "ao", "W")}
    for p in PARTS: [A[k].append(p[k] + o_ if k == "tri" else p[k]) for k in A]; o_ += len(p["P"])
    A = {k: np.concatenate(v) for k, v in A.items()}; L = unpose(A["P"], A["W"], M); z = np.zeros((o_, 3)); print("[apron]", NAME, lod, o_, "points", len(A["tri"]), "triangles", flush=True); return dict(X=L, L=L, D=z, W=A["W"], tri=A["tri"], uv=np.full((o_, 2), -1.), slot=A["slot"], sub=A["sub"], edge=A["edge"], ao=A["ao"], rep=np.arange(o_), bend=z, inn=np.zeros(o_))
def G_smooth(m):
    for _ in range(4): m = m.copy(); m[1:-1] = m[1:-1] * .5 + (m[:-2] + m[2:]) * .25
    return m
res = {}
for lod in (0, 1): res.update({k + str(lod): v for k, v in dress(lod).items()})
np.savez(os.path.join(OUT, "v_%s.npz" % NAME), **res)
