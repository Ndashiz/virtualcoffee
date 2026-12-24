"""3b/5 — collar, lapels, cuffs and buttons on the cut of 3a, then everything laid
flat: folds into normals, the shade cloth throws on cloth into the colour.
Works on the SEATED body and brings the result back to the rest pose at the end.
Writes out/v_shirt.npz, v_blazer.npz, t_*.npz, cache.npy, ao_skin.npy.  blender -b -P s3b_finitions.py"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from habits import *
from carte import raster, blur
t0 = time.time(); log = lambda *a: print("[fin %.0fs]" % (time.time() - t0), *a, flush=True)
D = np.load(os.path.join(OUT, "corps.npz")); A, AW, F = D["all"], D["allW"], D["F"][D["bodyF"]]; q4 = lambda F: np.vstack([F[:, [0, 1, 2]], F[:, [0, 2, 3]]])
C = np.load(os.path.join(OUT, "coupe_coat.npz")); M = C["M"]; body = pose(A.astype(float), AW.astype(float), M); bt = q4(F); skin = Near(body, bt)
n = int(C["nlow"]); ct, ch = C["low"], C["tri"]; CR, CW, CS = C["rest"], C["W"], C["sim"].copy(); CS[:, 1] = np.where(CS[:, 2] > .30, np.maximum(CS[:, 1], TABLE + .0015), CS[:, 1])
S = np.load(os.path.join(OUT, "coupe_shirt.npz")); SR, st, SW = S["rest"], S["tri"], S["W"]; SP = pose(SR, SW, M); SP = G.laplacian(SP, st, 4, .4); SP = out_of(SP, skin, .0035); SP = G.smooth_rim(SP, st, 12); far_ = J["wristR"][1] - SR[:, 1] + .004
SP = out_of(SP, skin, .0045, SR[:, 1] < J["wristR"][1] + .05)
cu_ = sm(J["wristR"][1] + .16, J["wristR"][1] + .10, CR[:, 1]) * (np.abs(CR[:, 0]) > .13)                       # near its hem a sleeve leaves room for a cuff
L_, m_, d_ = skin(CS); CS = CS + m_ * (np.clip(.0068 - d_, 0, .006) * cu_)[:, None]; CS[:, 1] = np.where(CS[:, 2] > .30, np.maximum(CS[:, 1], TABLE + .0015), CS[:, 1])
coat = Near(CS, ch); up = np.array([0, 1, .10]); up /= np.linalg.norm(up)
def loops(T):
    nx = {a: b for a, b in G.boundary_edges(T).tolist()}; out = []
    while nx:
        a, b = nx.popitem(); L = [a, b]
        while b in nx: b = nx.pop(b); L.append(b)
        out.append(L[:-1] if L[0] == L[-1] else L)
    return out
def even_line(P, X, k, it=6):
    for _ in range(it): P = np.vstack([P[:1], (P[:-2] + 2 * P[1:-1] + P[2:]) / 4, P[-1:]])
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; u = np.linspace(0, d[-1], k); return np.stack([np.interp(u, d, P[:, i]) for i in range(3)], 1), np.stack([np.interp(u, d, X[:, i]) for i in range(X.shape[1])], 1), u
def grid(R, uvw):
    """rows R (nt, ns, 3) to triangles"""
    a, b = R.shape[:2]; i = np.arange(a * b).reshape(a, b); q = [i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]]; q = [x.ravel() for x in q]; return R.reshape(-1, 3), np.vstack([np.c_[q[0], q[1], q[2]], np.c_[q[0], q[2], q[3]]])
def unit(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
pieces = []                                       # name, garment, posed low, tri, W, uv in metres, and for a cut piece its fine self
def sheet(name, garment, line, W, stand, fall, direction, over, lift, rows=(3, 3, 7), roll=.0028, flip=False):
    """a collar: up inside, over, and down outside. direction(s) the way the fall goes; over: what it lies on"""
    ns = len(line); O = line - np.array([0, 0, 1]) * 0 - NC; O -= (O @ up)[:, None] * up; O = unit(O); R, V = [], []
    d = np.zeros(ns)
    for k in range(rows[0]): t = k / rows[0]; R.append(line + up * (stand * t)[:, None] - O * (.0012 * t)); V.append(stand * t)
    topl = line + up * stand[:, None] - O * .0012
    for k in range(rows[1]):
        a = np.pi * k / rows[1]; hgt = np.minimum(1, stand / .008)[:, None]
        R.append(topl + (O * (roll * (1 - np.cos(a))) + up * roll * np.sin(a)) * hgt); V.append(stand + roll * a)
    base = topl + O * (2 * roll * np.minimum(1, stand / .008))[:, None]; dr = unit(direction)
    for k in range(rows[2]):
        t = (k + .35) / (rows[2] - 1 + .35); p = base + dr * (fall * t)[:, None]
        L, m, dd = over(p); lf = lift * (1 + 1.6 * np.exp(-((t * fall) / .010) ** 2)); lo = dd < lf; far = sm(.0, .5, t) if np.isscalar(t) else 0
        p = np.where(lo[:, None], p + m * (lf - dd)[:, None], p - m * ((dd - lf) * far * sm(0, .02, fall * t))[:, None]); R.append(p); V.append(stand + np.pi * roll + fall * t)
    R, V = np.array(R), np.array(V)
    for _ in range(2): R[1:-1, 1:-1] = R[1:-1, 1:-1] * .5 + (R[:-2, 1:-1] + R[2:, 1:-1] + R[1:-1, :-2] + R[1:-1, 2:]) * .125
    for _ in range(5): R[:, 1:-1] = R[:, 1:-1] * .5 + (R[:, :-2] + R[:, 2:]) * .25
    # the rim, turned under
    e = .0022; under = lambda P, Nn: P - Nn * e
    P, T = grid(R, None); 
    N = G.vnormals(P, T); lo_ = np.arange(ns * (rows[0] + rows[1]), len(P)); over(P[lo_]); _, m_, _ = over(P[lo_])
    if (N[lo_] * m_).sum(1).mean() < 0: T = T[:, ::-1]; N = -N                                  # the outside is the side one sees
    nt = len(R); rim = [i for i in range(ns * rows[0], ns * nt, ns)] + [(nt - 1) * ns + i for i in range(1, ns)] + [i * ns + ns - 1 for i in range(nt - 2, rows[0] - 1, -1)]
    rim = np.array(rim); U = np.linspace(0, np.linalg.norm(np.diff(line, axis=0), axis=1).sum(), ns); uv = np.stack([np.broadcast_to(U, (nt, ns)), V], 2).reshape(-1, 2); k = len(P)
    P2 = np.vstack([P, P[rim], under(P[rim], N[rim])]); b0 = np.arange(len(rim) - 1) + k; b1 = b0 + len(rim); T2 = np.vstack([np.c_[b0, b0 + 1, b1 + 1], np.c_[b0, b1 + 1, b1]]); 
    fn = np.cross(P2[T2[:, 1]] - P2[T2[:, 0]], P2[T2[:, 2]] - P2[T2[:, 0]]); ctr = P2[T2].mean(1) - P.mean(0)
    if (np.einsum("ij,ij->i", fn, ctr) < 0).mean() > .5: T2 = T2[:, ::-1]
    W2 = np.broadcast_to(W, (nt,) + W.shape).reshape(-1, W.shape[1]); edge = np.minimum(np.minimum(uv[:, 0], U[-1] - uv[:, 0]), np.repeat((V[-1] - V).ravel()[:, None], 1, 1).ravel())
    uv2 = np.vstack([uv, uv[rim], uv[rim]]); edge = np.r_[edge, np.zeros(2 * len(rim))]
    pieces.append(dict(name=name, g=garment, P=P2, T=np.vstack([T, T2]), W=np.vstack([W2, W2[rim], W2[rim]]), uv=uv2, edge=edge)); return P, T
NC = pose(np.array([[0, 1.49, -.008]]), np.eye(len(BN))[[BI["chest"]]], M)[0]
# ---------------- the shirt's collar ----------------
L = max((l for l in loops(st) if SR[l][:, 1].mean() > 1.35), key=len); i0 = int(np.argmin(SR[L][:, 1])); L = np.array(L[i0:] + L[:i0]); L = L if SR[L[len(L) // 8], 0] < 0 else L[::-1]
on = SR[L][:, 1] > 1.449; a, b = np.nonzero(on)[0][[0, -1]]; L = L[a:b + 1]; line, wl, u = even_line(SP[L], SW[L], 54); s = u / u[-1]; f = np.abs(2 * s - 1)          # f: 1 in front, 0 at the nape
log("shirt neck line", (u[-1] * 1000).round(), "mm", line[0].round(3), line[-1].round(3))
side = np.where(s < .5, -1., 1.); O = line - NC; O[:, 1] = 0; O = unit(O)
dr = -up * (.93) + O * (.36 + .10 * f)[:, None] + np.array([1., 0, 0]) * (side * .42 * sm(.72, 1., f))[:, None]
shirt = Near(SP, st); both = lambda p: shirt(p)
SC, SCT = sheet("collar", "shirt", line, wl, .030 - .008 * f, .040 + .034 * sm(.55, 1., f), dr, both, .0030)
# the placket: a band down the middle, his left over his right
def placket():
    ys = np.linspace(1.425, 1.02, 34); xs = np.array([-.0165, -.0155, -.008, 0, .008, .0155, .0165]); R = np.zeros((len(ys), len(xs), 3)); near = Near(SR, st)
    for j, xx in enumerate(xs):
        p = np.c_[np.full(len(ys), xx), ys, np.full(len(ys), .2)]
        for _ in range(3): l, m, d = near(p); p = np.c_[np.full(len(ys), xx), ys, l[:, 2]]
        l, m, d = near(p); w = near.carry(SW); R[:, j] = pose(l, w, M); near2 = shirt(R[:, j]); R[:, j] = near2[0] + near2[1] * (.0016 if 0 < j < len(xs) - 1 else -.0005)
        W0 = w if j == 0 else W0
    P, T = grid(R, None); N = G.vnormals(P, T); T = T[:, ::-1] if N[:, 2].mean() < 0 else T; g = np.abs(np.tile(xs, len(ys)))
    pieces.append(dict(name="placket", g="shirt", P=P, T=T, W=np.repeat(W0, len(xs), 0), uv=np.c_[np.tile(xs, len(ys)), np.repeat(1.5 - ys, len(xs))], edge=np.maximum(0, .0155 - g))); return R, W0, ys
PR, PW, PY = placket()
def button(garment, c, nrm, w, r, h, col):
    k = 14; a = np.linspace(0, 2 * np.pi, k, endpoint=False); x = unit(np.cross([0, 1, 0], nrm)); yv = np.cross(nrm, x); ring = lambda q, e: c + (x * np.cos(a)[:, None] + yv * np.sin(a)[:, None]) * q + nrm * e
    P = np.vstack([ring(r, -.0006), ring(r, h * .7), ring(r * .86, h), ring(r * .74, h * .62), (c + nrm * h * .55)[None]]); T = []
    for q in range(3):
        for i in range(k): j = (i + 1) % k; T += [[q * k + i, q * k + j, q * k + k + j], [q * k + i, q * k + k + j, q * k + k + i]]
    T += [[3 * k + i, 3 * k + (i + 1) % k, 4 * k] for i in range(k)]; pieces.append(dict(name="button", g=garment, P=P, T=np.array(T), W=np.repeat(w[None], len(P), 0), uv=None, col=col, edge=np.full(len(P), 1.)))
for yy in (1.372, 1.284, 1.196, 1.108):
    i = int(np.argmin(np.abs(PY - yy))); c = PR[i, 3]; tn = np.cross(PR[i, 4] - PR[i, 2], PR[i - 1, 3] - PR[i + 1, 3]); tn = unit(tn); button("shirt", c, tn if tn[2] > 0 else -tn, PW[i], .0052, .0022, (.78, .76, .72))
# ---------------- the coat's lapels and collar ----------------
L = max((l for l in loops(ct) if (CR[l][:, 1].max() > 1.46) and np.abs(CR[l][:, 0]).max() < .13), key=len); i0 = min(range(len(L)), key=lambda i: (np.abs(CR[L[i], 0]) + (0 if .0 < CR[L[i], 2] else 9) + abs(CR[L[i], 1] - 1.07) * .5)); L = np.array(L[i0:] + L[:i0])
half = L[len(L) // 8]; L = L if CR[half, 0] < 0 else L[::-1]; keepy = CR[L][:, 1] > 1.066; L = L[keepy]
line, wl, u = even_line(CS[L], CW[L], 150, 8); ry = even_line(CR[L], CW[L], 150, 8)[0]; s = u / u[-1]; side = np.where(np.arange(150) < np.argmin(ry[:, 2]), -1., 1.); log("coat neck line", (u[-1] * 1000).round(), "mm, from", ry[0].round(3), "to", ry[-1].round(3))
under = Near(np.vstack([CS, SC]), np.vstack([ch, SCT + len(CS)])); X = np.array([1., 0, 0])
gorge = 1.424                                       # where lapel and collar meet, height at rest
fr = ry[:, 2] > .0
for sg in (-1, 1):
    k = np.nonzero((side == sg) & fr & (ry[:, 1] < gorge))[0]; k = k if ry[k[0], 1] < ry[k[-1], 1] else k[::-1]; l, w, uu = even_line(line[k], wl[k], 40, 2); v = uu / uu[-1]
    wd = .012 + .064 * sm(.0, .85, v) ** .85 + .004 * v; al = -.30 + .40 * v
    d = X * (sg * np.cos(al))[:, None] + up * np.sin(al)[:, None]
    sheet("lapel%+d" % sg, "blazer", l, w, np.full(40, .0012), wd, d, under, .0034, rows=(1, 2, 9), roll=.0022, flip=sg < 0)
k = np.nonzero(~fr | (ry[:, 1] >= gorge - .004))[0]; l, w, uu = even_line(line[k], wl[k], 60, 3); s = uu / uu[-1]; f = np.abs(2 * s - 1); sg = np.where(s < .5, -1., 1.); O = l - NC; O[:, 1] = 0; O = unit(O)
al = .62 * sm(.80, 1., f); bk = -up * .80 + O * .60; ft = X * (sg * np.cos(al))[:, None] + up * (np.sin(al) - .30)[:, None]; mx = sm(.45, .80, f)[:, None]
sheet("coatcollar", "blazer", l, w, .024 * (1 - sm(.35, .95, f)) + .0014, .046 - .004 * f, bk * (1 - mx) + ft * mx, under, .0058, rows=(3, 3, 7), roll=.0030)
b = coat(line[[0, -1]].mean(0)[None] - up * .012); button("blazer", b[0][0], b[1][0], wl[0], .0098, .0036, (.012, .011, .012))
for S1 in "LR":
    w = CW[:, [BI["twist" + S1], BI["wrist" + S1]]].sum(1); sg = 1 if S1 == "R" else -1
    for i in range(3):
        p = np.array([[sg * .235, WY0 + .022 + i * .017, -.052]]) if 0 else np.array([[sg * .232, J["wristR"][1] + .026 + i * .017, -.056]]); nr = Near(CR, ch); a_, m_, _ = nr(p); wq = nr.carry(CW); q = pose(a_, wq, M); z_ = coat(q); button("blazer", z_[0][0], z_[1][0], wq[0], .0068, .0026, (.012, .011, .012))
if os.environ.get("DBG"):
    for p in pieces:
        if p["name"].startswith("lapel"):
            q = p["P"][:12 * 40].reshape(12, 40, 3); print(p["name"], "width mm", (np.linalg.norm(q[-1] - q[0], axis=1)[::5] * 1000).round(), "edge x", (q[0][::5, 0] * 1000).round(), "y", (q[0][::5, 1] * 1000).round(), "tip", (q[-1][::5] * 1000).round().tolist())
    sys.exit()
log("pieces", [(p["name"], len(p["T"])) for p in pieces if p["name"] != "button"])
# ---------------- the cut pieces: what is seen, its panels, its hems ----------------
def covered(P, N, near, reach):
    return np.array([near.t.ray_cast(Vector(p + q * .0004), Vector(q), reach)[0] is not None for p, q in zip(P, N)])
cb = np.unique(G.boundary_edges(ct)); cb = cb[(CR[cb, 1] > 1.06) | (CR[cb, 1] < J["wristR"][1] + .05) & (np.abs(CR[cb, 0]) > .13)]
def near_rim(P, d): 
    r = np.full(len(P), 9.)
    for i in range(0, len(cb), 200): r = np.minimum(r, np.linalg.norm(P[:, None] - CS[cb[i:i + 200]][None], axis=2).min(1))
    return r < d
arm_ = (np.abs(SR[:, 0]) > .13) & (SR[:, 1] < J["wristR"][1] + .13)                  # the shirt's cuff stays inside the coat's: measured along the coat's
for r_ in range(8):                                                                # own normal, which past the hem goes on as the sleeve would
    l_, m_, _ = coat(SP); q_ = SP - l_; s_ = (q_ * m_).sum(1); bad_ = arm_ & (np.linalg.norm(q_, axis=1) < .03) & (s_ > -.0024); SP[bad_] -= (m_ * (s_ + .0026)[:, None])[bad_]
    if r_ < 6: SP = np.where(arm_[:, None], G.laplacian(SP, st, 1, .4), SP); SP = out_of(SP, skin, .0022, arm_)
log("cuff over its sleeve:", int(bad_.sum()), "points at the last round")
Nsh = G.vnormals(SP, st); hid = covered(SP, Nsh, coat, .06) & ~near_rim(SP, .032); hid |= SR[:, 1] < 1.0 * (np.abs(SR[:, 0]) < .15); open_ = np.interp(SR[:, 1], [1.06, 1.12, 1.44, 1.47], [.0, .03, .125, .2]); front = (np.abs(SR[:, 0]) < open_) & (SR[:, 2] > .0); wrist = (SR[:, 1] < J["wristR"][1] + .075) & (np.abs(SR[:, 0]) > .13)
hid |= ~(front | (SR[:, 1] > 1.44) & (np.abs(SR[:, 0]) < .13) | wrist); keep = ~hid[st].any(1) | (~hid[st]).any(1) & (front | wrist)[st].any(1); st2 = st[keep]; log("shirt kept", int(keep.sum()), "of", len(st))
pk = np.load(os.path.join(OUT, "peau.npz")); kp = pose(pk["pos"], pk["W"], M); kt = pk["tri"]; kn = G.vnormals(kp, kt); shn = Near(SP, st); lab = pk["lab"]
low = (lab == 5); hk = np.zeros(len(kp), bool); hk[low] = covered(kp[low], kn[low], shn, .05); sb = np.unique(G.boundary_edges(st)); sb = sb[SR[sb, 1] > 1.38]; dd = np.array([np.linalg.norm(SP[sb] - p, axis=1).min() for p in kp[low]]); hk[np.nonzero(low)[0][dd < .022]] = False
np.save(os.path.join(OUT, "cache.npy"), hk[kt].all(1)); log("skin hidden", int(hk[kt].all(1).sum()))
def panels(R, T, W):
    a = W[:, [BI[k] for k in BN if k[:5] in ("shoul", "elbow", "twist", "wrist")]].sum(1); c = R[T].mean(1); arm = a[T].mean(1) > .5; r = c[:, 0] > 0
    p = np.where(c[:, 2] > -.012, np.where(r, 0, 1), 2); return np.where(arm, np.where(r, 3, 5) + (c[:, 2] > -.035), p)
def cut(name, garment, R, P, T, W, fine=None, hem=None):
    pn = panels(R, T, W); e = {}; root = list(range(len(T)))                       # a panel is what holds together by its EDGES: two bits touching by a corner
    def f_(i):                                                                      # share a point, and the packing tore that point in two
        while root[i] != i: root[i] = root[root[i]]; i = root[i]
        return i
    for i, t in enumerate(T.tolist()):
        for a_, b_ in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            k_ = (min(a_, b_), max(a_, b_), int(pn[i])); j_ = e.setdefault(k_, i)
            if j_ != i: root[f_(i)] = f_(j_)
    pn = np.array([f_(i) for i in range(len(T))]); q_ = len(T) + 1; key = T.astype(np.int64) * q_ + pn[:, None]; u, inv = np.unique(key, return_inverse=True); inv = inv.ravel().reshape(-1, 3); o = u // q_
    pieces.append(dict(name=name, g=garment, P=P[o], T=inv, W=W[o], uv="unwrap", orig=o, N=G.vnormals(P, T)[o], fine=fine, T0=T, edge=np.full(len(o), 1.)))
nt0 = len(ct); cut("coat", "blazer", CR[:n], CS[:n], ct, CW[:n], fine=ch.reshape(4, nt0, 3)); cut("shirt", "shirt", SR, SP, st2, SW)
def band(name, garment, R, P, T, W, depth, sel):
    B = G.boundary_edges(T); B = B[[sel(R[a]) and sel(R[b]) for a, b in B]]; N = G.vnormals(P, T); ids = np.unique(B); mp = {int(v): i for i, v in enumerate(ids)}; q = np.array([[mp[int(a)], mp[int(b)]] for a, b in B]); k = len(ids)
    P2 = np.vstack([P[ids], P[ids] - N[ids] * depth]); T2 = np.vstack([np.c_[q[:, 1], q[:, 0], q[:, 0] + k], np.c_[q[:, 1], q[:, 0] + k, q[:, 1] + k]]); pieces.append(dict(name=name, g=garment, P=P2, T=T2, W=np.vstack([W[ids]] * 2), uv=None, col=None, edge=np.full(2 * k, 1.), dark=np.r_[np.full(k, .8), np.full(k, .25)]))
cuff = lambda p: abs(p[0]) > .13 and p[1] < J["wristR"][1] + .06
band("coathem", "blazer", CR[:n], CS[:n], ct, CW[:n], .007, lambda p: cuff(p) or p[1] < 1.0); band("cuffhem", "shirt", SR, SP, st, SW, .004, cuff)
# ---------------- laid flat ----------------
bpy.ops.wm.read_factory_settings(use_empty=True)
def unspike(P, T, U):
    """a sliver of a triangle can throw its corner across the sheet: no edge may come out over twice as long as its panel's others"""
    e = np.unique(np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1), axis=0); lab_ = np.arange(len(P))
    while True:
        m = np.minimum(lab_[e[:, 0]], lab_[e[:, 1]]); n_ = lab_.copy(); np.minimum.at(n_, e[:, 0], m); np.minimum.at(n_, e[:, 1], m)
        if (n_ == lab_).all(): break
        lab_ = n_
    tot = 0
    for _ in range(40):
        l3 = np.linalg.norm(P[e[:, 0]] - P[e[:, 1]], axis=1) + 4e-4; l2 = np.linalg.norm(U[e[:, 0]] - U[e[:, 1]], axis=1); r_ = l2 / l3; med = {k_: np.median(r_[lab_[e[:, 0]] == k_]) for k_ in np.unique(lab_)}; r_ = r_ / np.array([med[k_] for k_ in lab_[e[:, 0]]])
        cnt = np.zeros(len(P)); np.add.at(cnt, e[:, 0], r_ > 2.0); np.add.at(cnt, e[:, 1], r_ > 2.0); deg = np.bincount(e.ravel(), minlength=len(P)); bad = cnt / np.maximum(deg, 1) >= .5
        if not bad.any(): break
        tot = max(tot, int(bad.sum())); good = ~bad
        for _k in range(60):
            a_ = np.zeros_like(U); c_ = np.zeros(len(P))
            for x_, y_ in ((0, 1), (1, 0)): w_ = np.where(good[e[:, y_]], 1., .05); np.add.at(a_, e[:, x_], U[e[:, y_]] * w_[:, None]); np.add.at(c_, e[:, x_], w_)
            U[bad] = (a_ / np.maximum(c_, 1e-9)[:, None])[bad]
    if tot: log("  sheet: %d corners brought back" % tot, "worst edge now %.1f times" % r_.max())
    return U
def flat(p):
    o = mesh("u", p["P"], p["T"]); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.unwrap(method="ANGLE_BASED", margin=0); bpy.ops.object.mode_set(mode="OBJECT")
    uv = np.zeros(len(o.data.loops) * 2, np.float32); o.data.uv_layers.active.data.foreach_get("uv", uv); li = np.zeros(len(o.data.loops), int); o.data.loops.foreach_get("vertex_index", li); r = np.zeros((len(p["P"]), 2)); r[li] = uv.reshape(-1, 2); bpy.data.objects.remove(o); return unspike(p["P"], p["T"], r)
packed = [p for p in pieces if p["uv"] is not None]
for p in packed:
    if isinstance(p["uv"], str): p["uv"] = flat(p)
n0 = 0; VV, TTT, UU = [], [], []
for p in packed: VV.append(p["P"]); TTT.append(p["T"] + n0); UU.append(p["uv"]); p["v0"] = n0; n0 += len(p["P"])
o = mesh("all", np.vstack(VV), np.vstack(TTT)); ul = o.data.uv_layers.new(); li = np.zeros(len(o.data.loops), int); o.data.loops.foreach_get("vertex_index", li); ul.data.foreach_set("uv", np.vstack(UU)[li].astype(np.float32).ravel())
bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.uv.select_all(action="SELECT"); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=True, scale=True, margin=.004, shape_method="CONCAVE"); bpy.ops.object.mode_set(mode="OBJECT")
uv = np.zeros(len(li) * 2, np.float32); o.data.uv_layers.active.data.foreach_get("uv", uv); U = np.zeros((n0, 2)); U[li] = uv.reshape(-1, 2); X0, Y0, WX, WY = 1050, 1086, 992, 954
U = U[:, :] - U.min(0); U = U / U.max(0); U = np.c_[X0 + U[:, 0] * WX, Y0 + (1 - U[:, 1]) * WY]
for p in packed:                                                                   # a triangle torn by the packing keeps one corner's colour, on corners of its own
    p["px"] = U[p["v0"]:p["v0"] + len(p["P"])]; le_ = lambda: np.linalg.norm(p["px"][p["T"]] - p["px"][np.roll(p["T"], 1, 1)], axis=2).max(1)
    l_ = le_(); bad_ = np.nonzero(l_ > max(60, 12 * np.median(l_)))[0]
    if not len(bad_): continue
    ok_ = np.zeros(len(p["P"]), bool); ok_[np.delete(p["T"], bad_, 0).ravel()] = True; o_ = p["T"][bad_].ravel(); n_ = len(p["P"]); px_ = []
    for t in p["T"][bad_]: g_ = [v for v in t if ok_[v]]; px_ += [p["px"][g_[0] if g_ else t[0]] + d_ for d_ in ([0, 0], [.6, 0], [0, .6])]
    p["px"] = np.vstack([p["px"], px_]); p["T"] = p["T"].copy(); p["T"][bad_] = np.arange(n_, n_ + len(o_)).reshape(-1, 3)
    for k_ in ("P", "W", "uv", "edge", "orig", "N"):
        if isinstance(p.get(k_), np.ndarray): p[k_] = np.concatenate([p[k_], p[k_][o_]])
    log("  %s: %d torn triangles mended" % (p["name"], len(bad_))); assert le_().max() < 90, "a triangle still runs across the sheet"
ar = lambda P, T: np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])[:, None] if P.shape[1] == 3 else ((P[T[:, 1], 0] - P[T[:, 0], 0]) * (P[T[:, 2], 1] - P[T[:, 0], 1]) - (P[T[:, 1], 1] - P[T[:, 0], 1]) * (P[T[:, 2], 0] - P[T[:, 0], 0]))[:, None], axis=-1).sum() / 2
allT = np.vstack(TTT); log("a pixel is %.2f mm of cloth, sheet %.0f%% full" % (1000 * (ar(np.vstack(VV), allT) / ar(U, allT)) ** .5, 100 * ar(U, allT) / (WX * WY)))
# ---------------- shade ----------------
occ_V = [kp, CS, SP]; occ_T = [kt[~hk[kt].all(1)], ch, st2]
for p in pieces:
    if p["name"] not in ("coat", "shirt"): occ_V.append(p["P"]); occ_T.append(p["T"])
k = np.cumsum([0] + [len(v) for v in occ_V]); occ = BVHTree.FromPolygons([Vector(p) for p in np.vstack(occ_V)], np.vstack([t + a for t, a in zip(occ_T, k)]).tolist())
rng = np.random.default_rng(3); NR = 26; z_ = np.sqrt((np.arange(NR) + .5) / NR); ph = np.arange(NR) * 2.39996; ray = np.c_[np.cos(ph) * np.sqrt(1 - z_ ** 2), np.sin(ph) * np.sqrt(1 - z_ ** 2), z_]
def shade(P, N, reach):
    r = np.zeros(len(P))
    for i, (p, q) in enumerate(zip(P, N)):
        a = np.array([0, 1., 0]) if abs(q[1]) < .9 else np.array([1., 0, 0]); x = np.cross(a, q); x /= np.linalg.norm(x) + 1e-12; y = np.cross(q, x); d = ray @ np.stack([x, y, q]); o = Vector(p + q * .0012); s = 0.
        for v in d:
            h = occ.ray_cast(o, Vector(v), reach)[3]
            if h is not None: s += 1 - (h / reach) ** .5 * .6
        r[i] = 1 - s / NR
    return r
CN = G.vnormals(CS, ch); fine_seen = np.zeros(len(CS), bool); fine_seen[ch.ravel()] = True
aoC = shade(CS, CN, .10); log("shade: coat"); aoS = np.ones(len(SP)); us = np.unique(st2); aoS[us] = shade(SP[us], Nsh[us], .08)
np.save(os.path.join(OUT, "ao_skin.npy"), shade(kp, kn, .05).astype(np.float32)); log("shade: skin")
# ---------------- pictures ----------------
Hh = 2048; ALB = {g: np.ones((Hh, Hh, 3), np.float32) for g in ("shirt", "blazer")}; NRM = {g: np.zeros((Hh, Hh, 2), np.float32) for g in ALB}; MK = {g: np.zeros((Hh, Hh), bool) for g in ALB}
sub = lambda a, y0=Y0 - 8, x0=X0 - 8: a - np.array([x0, y0]); BW, BH = WX + 16, WY + 16
for p in packed:
    T = p["T"]; P = p["P"]; N = p.get("N"); N = G.vnormals(P, T) if N is None else N; p["Nl"] = N; px = sub(p["px"]); tid = np.repeat(np.arange(len(T)), 3).astype(np.float32)[:, None]
    e = [P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]]; d = [px[T[:, 1]] - px[T[:, 0]], px[T[:, 2]] - px[T[:, 0]]]; det = d[0][:, 0] * d[1][:, 1] - d[0][:, 1] * d[1][:, 0]
    gu = (e[0] * d[1][:, 1:2] - e[1] * d[0][:, 1:2]) / det[:, None]; gv = (e[1] * d[0][:, 0:1] - e[0] * d[1][:, 0:1]) / det[:, None]            # dP/du, dP/dv (v down)
    ex = np.arange(len(T) * 3).reshape(-1, 3); corner = lambda a: a[T.ravel()]
    if p.get("fine") is not None:
        FN, FA = CN, aoC; ft = np.concatenate([p["fine"][q] for q in range(4)]); fx = np.concatenate([[px[T[:, 0]], (px[T[:, 0]] + px[T[:, 1]]) / 2, (px[T[:, 2]] + px[T[:, 0]]) / 2], [(px[T[:, 0]] + px[T[:, 1]]) / 2, px[T[:, 1]], (px[T[:, 1]] + px[T[:, 2]]) / 2], [(px[T[:, 2]] + px[T[:, 0]]) / 2, (px[T[:, 1]] + px[T[:, 2]]) / 2, px[T[:, 2]]], [(px[T[:, 0]] + px[T[:, 1]]) / 2, (px[T[:, 1]] + px[T[:, 2]]) / 2, (px[T[:, 2]] + px[T[:, 0]]) / 2]]).reshape(4, 3, -1, 2).transpose(0, 2, 1, 3).reshape(-1, 2)
        cov, kn1, (hn, ha) = raster(fx, np.arange(len(fx)).reshape(-1, 3), [FN[ft.ravel()].astype(np.float32), FA[ft.ravel()][:, None].astype(np.float32)], BW, BH, pad=4)
    else: hn = ha = None
    vao = (aoS[p["orig"]] if p["name"] == "shirt" else None); vao = shade(P, N, .08) if vao is None and hn is None else (np.ones(len(P)) if vao is None else vao); p["ao"] = vao
    # tangents live on triangles: carry them per corner
    cn = corner(N).astype(np.float32); at = [cn, np.repeat(gu, 3, 0).astype(np.float32), np.repeat(gv, 3, 0).astype(np.float32), np.c_[corner(vao), corner(p["edge"]), corner(p["uv"])].astype(np.float32)]
    cov, kn2, (ln, tu, tv, ex2) = raster(px[T.ravel()], ex, at, BW, BH, pad=4); Yp, Xp = np.nonzero(kn2); ln = unit(ln[Yp, Xp]); tu, tv = tu[Yp, Xp], tv[Yp, Xp]
    # three.js's frame: gradients of u and v on the surface, one common scale
    q1p = np.cross(tv, ln); q0p = np.cross(ln, tu); Tt = q1p; Bt = -q0p; Tt = Tt * np.sign(np.einsum("ij,ij->i", Tt, tu))[:, None]; Bt = Bt * np.sign(np.einsum("ij,ij->i", Bt, -tv))[:, None]
    sc = 1 / np.sqrt(np.maximum((Tt ** 2).sum(1), (Bt ** 2).sum(1)) + 1e-20); Tt *= sc[:, None]; Bt *= sc[:, None]; ao = ex2[Yp, Xp, 0]; ed = ex2[Yp, Xp, 1]; uvm = ex2[Yp, Xp, 2:]
    if hn is not None:
        h = unit(hn[Yp, Xp]); bad = (hn[Yp, Xp] ** 2).sum(1) < .1; h[bad] = ln[bad]; K = np.stack([Tt, Bt, ln], 2); r = np.linalg.solve(K + np.eye(3) * 1e-6, h[..., None])[..., 0]; r = unit(r); nxy = np.clip(r[:, :2], -.9, .9); ao = ha[Yp, Xp, 0]
    else: nxy = np.zeros((len(Yp), 2))
    c = .30 + .70 * np.clip(ao, 0, 1) ** 1.15; col = np.repeat(c[:, None], 3, 1)
    if p["name"] in ("collar", "placket"):                                       # a line of stitches, 5 mm in from the edge
        d0 = .0048 if p["name"] == "collar" else .0022; dash = (np.sin((uvm[:, 0] + uvm[:, 1]) * 2 * np.pi / .0032) > -.4); col *= (1 - .16 * np.exp(-((ed - d0) / .0009) ** 2) * (.45 + .55 * dash))[:, None]
    if p["name"].startswith(("lapel", "coatc")): col *= (1 - .22 * np.exp(-(ed / .0016) ** 2))[:, None]
    g = p["g"]; y1, x1 = Yp + Y0 - 8, Xp + X0 - 8; ok = (y1 < 2046) & (x1 < 2046) & ~MK[g][np.minimum(y1, 2047), np.minimum(x1, 2047)]; ok |= cov[Yp, Xp] & (y1 < 2046) & (x1 < 2046); y1, x1 = y1[ok], x1[ok]; ALB[g][y1, x1] = col[ok]; NRM[g][y1, x1] = nxy[ok]; MK[g][y1, x1] = True
log("pictures")
lin = lambda h: np.array([(((h >> s & 255) / 255 + .055) / 1.055) ** 2.4 if (h >> s & 255) > 10 else (h >> s & 255) / 255 / 12.92 for s in (16, 8, 0)])
raw = lambda h: np.array([(h >> s & 255) / 255 for s in (16, 8, 0)])                   # the cast's cloth colours are used as written (index.html, dressGeometry)
COL = dict(shirt=raw(0xbdbab3), blazer=raw(0x1f2a44)); WHITE = np.array([[.9995, .0005]])
for g in ("shirt", "blazer"):
    P, T, W, N, UVv, cc, sk = [], [], [], [], [], [], []; k = 0
    for p in pieces:
        if p["g"] != g: continue
        m = len(p["P"]); Nl = p.get("Nl"); Nl = G.vnormals(p["P"], p["T"]) if Nl is None else Nl; w = p["W"] / p["W"].sum(1, keepdims=True); t4 = np.argsort(-w, 1)[:, 4:]; w = w.copy(); np.put_along_axis(w, t4, 0, 1); w /= w.sum(1, keepdims=True)
        P.append(unpose(p["P"], w, M)); N.append(unturn(Nl, w, M)); T.append(p["T"] + k); W.append(w); k += m
        UVv.append(np.c_[p["px"][:, 0] / 2048, 1 - p["px"][:, 1] / 2048] if "px" in p else np.repeat(WHITE, m, 0))
        base = np.repeat(np.asarray(p["col"] if p.get("col") is not None else COL[g])[None], m, 0); cc.append(base * (p["dark"][:, None] if "dark" in p else 1)); sk.append(np.zeros((m, 3)))
    P = np.vstack(P); log(g, "verts", len(P), "tris", sum(len(t) for t in T), "finite", np.isfinite(P).all())
    np.savez(os.path.join(OUT, "v_%s.npz" % g), pos=P, tri=np.vstack(T), W=np.vstack(W), nrm=np.vstack(N), uv=np.vstack(UVv), col=np.vstack(cc), sk=np.vstack(sk)); np.savez(os.path.join(OUT, "t_%s.npz" % g), alb=ALB[g], n=NRM[g], m=MK[g])
R = os.environ.get("LOOK")
if R:
    it = [(kp, kt[~hk[kt].all(1)], (.8, .6, .5)), (SP, st2, (.85, .85, .82))]; it.append((CS, ch, (.35, .42, .6)))
    for p in pieces:
        if p["name"] not in ("coat", "shirt"): it.append((p["P"], p["T"], (.88, .88, .85) if p["g"] == "shirt" and p["name"] != "button" else (.7, .7, .7) if p["g"] == "shirt" else (.05, .05, .06) if p["name"] == "button" else (.33, .40, .58)))
    look(R + "_%s.png", it, {"f": ((.0, 1.62, 1.35), (0, 1.35, .1), 62), "q": ((.75, 1.62, .85), (0, 1.36, .05), 62), "b": ((-.6, 1.75, -1.1), (0, 1.38, 0), 62)}, (900, 900))
log("done")
