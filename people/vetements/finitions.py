"""2/3 — what a tailor adds, then two weights of mesh and the folds as a picture.
In: out/c_<name>.npz. Out: out/v_<name>.npz (both levels) and out/p_<name>.npy (the
folds: slopes against the light mesh and the shade in the hollows, standing | seated).
  blender -b -P finitions.py -- tee|sweater|shirt|trousers|polo|hoodie|over|coat|dress|wide|shorts"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from etoffe import *
sys.path.insert(0, os.path.join(HERE, "..", "simon")); from carte import raster, blur
from mathutils.kdtree import KDTree
NAME = sys.argv[sys.argv.index("--") + 1]; BASE = KIN.get(NAME, NAME); TOP = BASE != "trousers"; OPEN = OPENS.get(NAME); of = lambda d: d[NAME] if NAME in d else d[BASE]; t0 = time.time(); log = lambda *a: print("[fin %s %.0fs]" % (NAME, time.time() - t0), *a, flush=True)
C = np.load(os.path.join(OUT, "c_%s.npz" % NAME)); P, t, w, ht, prs, HP, HW = (C[k] for k in ("P", "t", "w", "ht", "prs", "HP", "HW")); n = len(P); M0, M1 = mats(STAND), mats(SEAT)
WY, SY = J["wristR"][1], J["shoulderR"][1]; HEMS = dict(tee=.895, sweater=.900, shirt=.945, trousers=.045, polo=.880, hoodie=.880, over=.835, shorts=.475, **LONG); CUFFS = dict(tee=SY - .215, sweater=WY + .004, shirt=WY + .030, trousers=0, polo=SY - .225, dress=SY - .200, hoodie=WY, over=WY + .012, coat=WY - .004); HEM, CUFF, HEMT, CUFFT = of(HEMS), of(CUFFS), HEMS[BASE], CUFFS[BASE]      # T: of the picture it borrows
arm = wb(w, *ARM) > .5
_t = open(os.path.join(ROOT, "tetes.bin"), "rb").read(); _h = json.loads(_t[8:8 + struct.unpack("<I", _t[4:8])[0]]); _o = 8 + struct.unpack("<I", _t[4:8])[0]
def head_neck():
    """the neck everybody wears: what no collar may cut into"""
    c = _h["chunks"]; k = "base" if "base" in c else "pos"; q = np.frombuffer(_t, "<i2", c[k]["n"], _o + c[k]["off"]).reshape(-1, 3); X = np.array(_h["lo"]) + (q.astype(float) + 32768) / 65535 * np.array(_h["span"]); f = c["index"] if "index" in c else c["tri"]; F = np.frombuffer(_t, "<u2", f["n"], _o + f["off"]).reshape(-1, 3).astype(int); F = F[X[F][:, :, 1].max(1) < 1.56]; return X, F
# ---------------- the light mesh: the fall without its small folds ----------------
U0, U1 = unpose(C["stand"], HW, M0), unpose(C["seat"], HW, M1); body = Near(V, T)
def light(U, it):
    S = G.laplacian(U, ht, it, .5); b = np.unique(G.boundary_edges(ht)); S[b] = rim(U, ht, 60 if BASE == "tee" else 24)[b]; return S[:n]
def polar(X, cx, cz, off=0.):
    """how far from an upright axis a surface is, all round and at every height"""
    a = np.arctan2(X[:, 2] - cz, X[:, 0] - cx); rr = np.hypot(X[:, 0] - cx, X[:, 2] - cz); kd = KDTree(len(X)); [kd.insert((np.cos(b) * .12, np.sin(b) * .12, y), i) for i, (b, y) in enumerate(zip(a, X[:, 1]))]; kd.balance()
    def f(b, y):
        o = []
        for p, q in zip(np.ravel(b), np.ravel(y)): h = kd.find_n((np.cos(p) * .12, np.sin(p) * .12, q), 5); g = np.array([1 / (k[2] + .002) for k in h]); o.append(sum(rr[k[1]] * v for k, v in zip(h, g)) / g.sum())
        return np.array(o) + off
    return f
def within(U, f, cx, cz, k):
    """what goes under something else: drawn in to it, k from 0 to 1"""
    i = np.nonzero(k > 0)[0]; U = U.copy(); x, z = U[i, 0] - cx, U[i, 2] - cz; r0 = np.hypot(x, z); q = 1 + (np.minimum(r0, f(np.arctan2(z, x), U[i, 1])) / r0 - 1) * k[i]; U[i, 0], U[i, 2] = cx + x * q, cz + z * q; return U
CZ = -.005; CUFFR = {}
if NAME == "shirt":                                                                        # its tail in the trousers, its sleeves in their cuffs
    B_ = np.load(os.path.join(OUT, "c_trousers.npz")); k = B_["HP"][:, 1] > .93; hy = HP[:, 1]; ka = sm(1.045, 1.004, hy) * (wb(HW, *ARM) < .5)
    U0, U1 = [within(U, polar(unpose(B_[s_], B_["HW"], M_)[k], 0, CZ, -.005), 0, CZ, ka) for U, s_, M_ in ((U0, "stand", M0), (U1, "seat", M1))]
    for sg in (1, -1):
        cx, cz = sg * J["shoulderR"][0], J["shoulderR"][2]; m = (wb(W, "elbow", "wrist") > .6) & (V[:, 0] * sg > 0) & (V[:, 1] > WY - .03) & (V[:, 1] < WY + .13); g = polar(V[m], cx, cz); aa = np.linspace(0, 2 * np.pi, 48, endpoint=False); yy = np.linspace(WY - .01, WY + .11, 7); tb = np.array([g(aa, np.full(48, y)) for y in yy]); fq = np.fft.rfft(tb, axis=1); fq[:, 3:] = 0; sq = np.fft.irfft(fq, 48, axis=1); sq = sq + np.maximum(0, (tb - sq).max(1, keepdims=True)) + .0045        # a cuff is an oval, not a wrist
        sq = np.maximum(sq, sq[2:4].mean(0) * .97)
        def fn(b, y, sq=sq): b = np.ravel(b) % (2 * np.pi) / (2 * np.pi) * 48; i = b.astype(int) % 48; a = b - np.floor(b); j = np.clip((np.ravel(y) - yy[0]) / (yy[1] - yy[0]), 0, 5.999); q = j.astype(int); e = j - q; v = lambda q: sq[q, i] * (1 - a) + sq[q, (i + 1) % 48] * a; return v(q) * (1 - e) + v(q + 1) * e
        CUFFR[sg] = fn; k = sm(WY + .100, WY + .070, hy) * (wb(HW, *ARM) > .5) * (HP[:, 0] * sg > 0); U0, U1 = [within(U, lambda b, y: fn(b, y) - .002, cx, cz, k) for U in (U0, U1)]
if BASE == "sweater":                                                                      # ribs hold: hem on the hips, cuffs on the wrists, the knit blouses over them
    B_ = np.load(os.path.join(OUT, "c_trousers.npz")); k = (B_["HP"][:, 1] > .84); hy = HP[:, 1]; ka = sm(HEM + .085, HEM + .040, hy) * (wb(HW, *ARM) < .5)
    U0, U1 = [within(U, polar(unpose(B_[s_], B_["HW"], M_)[k], 0, CZ, .0115), 0, CZ, ka) for U, s_, M_ in ((U0, "stand", M0), (U1, "seat", M1))]
    for sg in (1, -1): cx, cz = sg * J["shoulderR"][0], J["shoulderR"][2]; m = (wb(W, "elbow", "wrist") > .6) & (V[:, 0] * sg > 0) & (V[:, 1] < WY + .12); f = polar(V[m], cx, cz, .0075); k = sm(WY + .080, WY + .050, hy) * (wb(HW, *ARM) > .5) * (HP[:, 0] * sg > 0); U0, U1 = [within(U, f, cx, cz, k) for U in (U0, U1)]
if NAME in ("over", "coat"):                                                               # a cuff is buttoned: the sleeve comes in over its last ten centimetres
    r0 = .0445 if NAME == "over" else .0505; hy = HP[:, 1]
    for sg in (1, -1):
        cx, cz = sg * J["wristR"][0], J["wristR"][2]; q = (wb(HW, *ARM) > .5) & (HP[:, 0] * sg > 0); k = sm(CUFF + .125, CUFF + .020, hy) * q
        for U in (U0, U1): d = U[:, [0, 2]] - [cx, cz]; r = np.maximum(1e-4, np.hypot(*d.T)); s_ = 1 - k * np.clip(1 - r0 / r, 0, 1); U[:, 0], U[:, 2] = cx + d[:, 0] * s_, cz + d[:, 1] * s_
if NAME == "dress":                                                                        # taken in at the waist
    k = (V[:, 1] > .86) & (V[:, 1] < 1.2) & (wb(W, *ARM) < .3); f = polar(V[k], 0, CZ, .016); hy = HP[:, 1]; ka = np.exp(-((hy - 1.005) / .045) ** 2) * (wb(HW, *ARM) < .5); U0, U1 = [within(U, f, 0, CZ, ka) for U in (U0, U1)]
L0, L1 = light(U0, 7), light(U1, 7)
k = arm if TOP else P[:, 1] < .90; L0 = out_of(L0, body, .0042, k); L1 = out_of(L1, body, .0042, k)                    # the real arm, the real leg, not the form
if NAME == "shirt":
    for sg in (1, -1): k = sm(WY + .100, WY + .070, P[:, 1]) * arm * (P[:, 0] * sg > 0); L0, L1 = [within(U, lambda b, y: CUFFR[sg](b, y) - .002, sg * J["shoulderR"][0], J["shoulderR"][2], k) for U in (L0, L1)]
D = G.laplacian(L1 - L0, t, 2, .5); D = D * sm(.86, .99, P[:, 1])[:, None] if NAME in LONG else D      # on a chair a skirt goes with the thighs, it does not hang through the seat
D = np.clip(D, -.049, .049); log("light mesh", n, len(t), "seated differs by mm", (np.percentile(np.linalg.norm(D, axis=1), [50, 90, 99]) * 1000).round(1))
# ---------------- islands of the picture ----------------
AX, AZ = J["shoulderR"][0], J["shoulderR"][2]
def flat(P, isl):
    """where on its tile a point of the cut lies, 0..1 both ways, and unwrapped across the seam by faces()"""
    if TOP:
        s = isl > 0; sg = np.where(isl == 2, -1., 1.); fi = np.where(s, np.arctan2(P[:, 2] - AZ, (P[:, 0] * sg - AX)), np.arctan2(P[:, 0], P[:, 2] - .01))      # sleeve: 0 outward, seam inside; trunk: 0 in front, seam down the back
        ro = np.hypot(P[:, 0], P[:, 2] - .01); yy = np.where(s, P[:, 1], P[:, 1] - .28 * sm(1.275, 1.46, P[:, 1]) * (ro - .08)); lo = np.where(s, CUFFT - .012, HEMT - .062); hi = np.where(s, 1.340, 1.530); return fi / (2 * np.pi) + .5, np.minimum(1, np.abs((yy - lo) / (hi - lo)))      # longer than the picture: back up it
    sg = np.where(isl == 1, -1., 1.); fi = np.arctan2(P[:, 2] - np.interp(P[:, 1], [.06, .5, .8], [-.018, .0, .024]), P[:, 0] * sg - .094); dx = P[:, 0] * sg - .094; ro = np.hypot(dx, P[:, 2] - np.interp(P[:, 1], [.06, .5, .8], [-.018, .0, .024])); return fi / (2 * np.pi) + .5, (P[:, 1] + .6 * np.maximum(ro - .065, 0) * sm(.3, -.6, dx / np.maximum(ro, 1e-4)) - .03) / (1.075 - .03)      # the fork is level: it would be a line
TILE = [(0, 576), (576, 800), (800, 1024)] if TOP else [(0, 512), (512, 1024)]; PAD = .075
def islands(P, tri, w):
    """cut the mesh into islands: a corner used by two islands, or on both sides of a wrap, is doubled"""
    c = P[tri].mean(1)
    if TOP: a = (wb(w, *ARM)[tri].mean(1) > .5) & (c[:, 1] < 1.285); f = np.where(a, np.where(c[:, 0] > 0, 1, 2), 0)
    else:                                                                                  # below the fork a face goes with the leg that leads it: one trouser leg may cross the middle
        lr = (wb(w, "hipL", "kneeL", "ankleL") - wb(w, "hipR", "kneeR", "ankleR"))[tri].mean(1) * np.sign(J["hipL"][0]); f = np.where(np.where(c[:, 1] < .80, lr, c[:, 0]) > 0, 0, 1)
    cor = tri.ravel(); fi = np.repeat(f, 3); u, v = flat(P[cor], fi); u = u.reshape(-1, 3); far = (u.max(1) - u.min(1)) > .5; u = np.where(far[:, None] & (u < .5), u + 1, u).ravel()
    X = np.array([a for a, b in TILE])[fi]; WI = np.array([b - a for a, b in TILE])[fi]; uv = np.c_[(X + WI * (PAD + u / (1 + PAD) * (1 - 2 * PAD) * 1.0)) / 1024, .008 + .984 * (1 - v)]
    key = np.c_[cor, fi, np.round(uv * 8192)].astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); return cor[first], inv.ravel().reshape(-1, 3), uv[first], f
def frame(N):
    """a tangent that never jumps, but where a normal points straight down"""
    a = 1 / np.maximum(1 + N[:, 1], .02); return unit(np.c_[1 - N[:, 0] ** 2 * a, -N[:, 0], -N[:, 0] * N[:, 2] * a])
# ---------------- seams and stitches, as a relief on the cut ----------------
def relief(X, isarm):
    """height in metres, and a tint, for points of the cut (X at rest)"""
    x, y, z = X.T; ax = np.abs(x); h = np.zeros(len(X)); k = np.ones(len(X)); line = lambda d, r: np.exp(-(d / r) ** 2)
    def seam(d, on=1., along=y, deep=.0011, pucker=.0007):
        nonlocal h, k
        h = h - on * deep * line(d, .0022) + on * pucker * line(d, .012) * np.sin(along * 330 + 3 * np.sin(along * 71)); k = k * (1 - .30 * on * line(d, .0018))
    if TOP:
        hole = ax - (.143 + .034 * sm(1.29, 1.46, y)); seam(hole, sm(1.27, 1.31, y) * (y < 1.50), z)
        sh = z - (-.028 - .10 * (ax - .10)); seam(sh, sm(1.40, 1.44, y) * (hole < .002) * sm(.075, .085, ax), x)                                    # the shoulder
        if NAME != "sweater": seam(np.where(ax > .15, 9, z - .012), (y < 1.24) * (hole < 0), y)                                                  # the flank
        ed = np.where(isarm, y - CUFF, y - HEM)
        if NAME == "tee": h = h + .0009 * sm(.0215, .0195, ed); k = k * (1 - .16 * line(ed - .0195, .0012) - .10 * line(ed - .0165, .0010)); h = h - .0004 * line(ed - .018, .0035)
        if NAME == "sweater": h = h + .0010 * line(ed - .053, .0035)
        if NAME == "shirt": yk = y - 1.405 + .0; seam(yk, (z < -.03) * (hole < 0) * .55, x, .0009, .0004)                                          # the yoke, across the back
    else:
        sg = np.sign(x); cx = ax - .094; cz = np.interp(y, [.06, .5, .8, 1.0], [-.018, .0, .024, .010]); r = np.hypot(cx, z - cz) + 1e-6; fi = np.arctan2(z - cz, cx)
        seam(fi * r, (y < .985) * (cx > 0), y); seam((np.pi - np.abs(fi)) * r, (y < .80) * 1., y); seam(x, (y > .82) * (y < .97), y, .0010, .0005)      # side, inside leg, middle
        fly = ax * 0 + np.where(x > 0, np.hypot(np.maximum(0, .895 - y), 0) + np.abs(x - .036 * sm(.855, .90, y)), 9); on = (z > .03) * (y < .963) * (y > .86); h = h + .0010 * on * sm(.0, .004, .036 * sm(.855, .90, y) - x) * (x > 0); k = k * (1 - .25 * on * line(fly, .0013))
        a, b = np.array([.085, .960]), np.array([.150, .815]); d = (b - a) / np.linalg.norm(b - a); q = np.c_[ax - a[0], y - a[1]]; s = q @ d; e = q @ np.array([-d[1], d[0]]); on = (s > 0) * (s < .155) * (z > .0) * 1.; h = h + .0016 * on * sm(.002, -.002, e) * line(np.minimum(e, 0), .03); k = k * (1 - .40 * on * line(e, .0016) - .14 * on * line(e + .006, .0010))      # the slanted pocket
        bx, by = ax - .080, y - .868; on = (z < -.02) * 1.; box = np.maximum(np.abs(bx) - .062, np.abs(by) - .004); h = h - .0012 * on * sm(.002, -.001, box) + .0006 * on * line(box - .003, .003); k = k * (1 - .45 * on * sm(.0016, -.0006, box)); bt = np.hypot(bx, by + .017); h = h + .0012 * on * sm(.0056, .0042, bt); k = k * (1 - .3 * on * line(bt - .0056, .0012))       # the back pocket: a welt and a button
        ed = y - (HEM + .060 * sm(-.06, .05, z)); h = h + .0010 * sm(.031, .028, ed); k = k * (1 - .16 * line(ed - .0285, .0014))
    return h, k
# ---------------- the folds ----------------
def shade(S, Tt, reach=.045, rays=20):
    """how open each point is, a hand's breadth around"""
    N_ = G.vnormals(S, Tt); bv = BVHTree.FromPolygons([Vector(p) for p in S], Tt.tolist()); g = np.random.default_rng(3); q = g.normal(size=(rays, 3)); q = unit(q); o = np.zeros(len(S))
    for i, (p, m) in enumerate(zip(S, N_)):
        for d in q:
            c = d @ m; d2 = d if c > 0 else -d; h = bv.ray_cast(Vector(p + m * .0012), Vector(d2), reach)
            if h[0] is not None: o[i] += abs(c) * (1 - h[3] / reach)
    return np.clip(1 - 2.2 * o / rays, 0, 1)
def calm(s, uv, src, x_):
    """where the two sides of a cut do not agree (armpit, fork: folds finer than a texel), the folds die out"""
    def at(u): x, y = np.clip(u[:, 0] * wt - .5, 0, wt - 1.01), np.clip(u[:, 1] * wh - .5, 0, wh - 1.01); i, j = x.astype(int), y.astype(int); a, b = (x - i)[:, None], (y - j)[:, None]; return (s[j, i] * (1 - a) + s[j, i + 1] * a) * (1 - b) + (s[j + 1, i] * (1 - a) + s[j + 1, i + 1] * a) * b
    o = np.argsort(src, kind="stable"); k = np.nonzero(src[o][1:] == src[o][:-1])[0]; a, b = o[k], o[k + 1]; g = np.abs(at(uv[a]) - at(uv[b])).max(1); bad = P[src[a[g > .22]]]; log("cuts that disagree", len(bad), "of", len(a), "gap 50/90/99", np.percentile(g, [50, 90, 99]).round(3), "around", bad.mean(0).round(2) if len(bad) else "")
    if not len(bad): return np.ones(s.shape[:2])
    kd = KDTree(len(bad)); [kd.insert(p, i) for i, p in enumerate(bad)]; kd.balance(); f = np.ones(s.shape[:2]); X = x_.reshape(-1, 3); F = f.ravel(); m = np.nonzero(np.abs(X).sum(1) > 0)[0]; near_ = m[((X[m] > bad.min(0) - .05) & (X[m] < bad.max(0) + .05)).all(1)]; F[near_] = [sm(.006, .042, kd.find(X[i])[2]) for i in near_]; return F.reshape(f.shape)
src, tri2, uv, isl = islands(P, t, w); wt, wh = 1024, 512
N0 = G.vnormals(L0, t); T0 = frame(N0); pic = np.zeros((wh * 2, wt, 3), np.float32)
hs, he = halve(tri2, len(src)); HN, HTt = N0[src], T0[src]; mid = lambda A: finer(A, he); Hsrc = np.r_[src, np.full(len(he), -1)]
look_ = {tuple(sorted(k)): i + n for i, k in enumerate(prs.tolist())}; Hsrc[len(src):] = [look_[tuple(sorted((src[a], src[b])))] for a, b in he]                       # the doubled fine mesh, back to the one that fell
huv = mid(uv) * [wt, wh]; hw_ = HW[Hsrc]; Xc = HP[Hsrc]
for k, (F, M) in enumerate(((C["stand"], M0), (C["seat"], M1)) if NAME not in KIN else ()):
    F = G.taubin(F, ht, 2); Nf = G.vnormals(F, ht); ao = shade(F, ht); ao = G.smooth_field(ao[:, None], ht, 1, .5)[:, 0]
    nl, tl = turn(mid(HN), hw_, M), turn(mid(HTt), hw_, M); cov, known, (a, b, c, e, x_) = raster(huv, hs, [Nf[Hsrc], nl, tl, ao[Hsrc][:, None], np.c_[Xc, wb(hw_, *ARM)]], wt, wh, pad=10)
    b = unit(b); c = unit(c - (c * b).sum(2, keepdims=True) * b); d = np.cross(b, c); a = unit(a); nz = np.maximum((a * b).sum(2), .25); s = np.stack([(a * c).sum(2), (a * d).sum(2)], 2) / nz[..., None]
    isarm = x_[..., 3].ravel() > .5; x_ = x_[..., :3]; X_ = x_.reshape(-1, 3); H0, K0 = relief(X_, isarm); H0, K0 = H0.reshape(wh, wt), K0.reshape(wh, wt); gu, gv = np.zeros((wh, wt)), np.zeros((wh, wt))
    # the relief's own slope, along the same tangents: by the least squares of its neighbours in space
    dxu = (np.roll(x_, -1, 1) - np.roll(x_, 1, 1)); dxv = (np.roll(x_, -1, 0) - np.roll(x_, 1, 0)); nr = raster(huv, hs, [mid(HN), mid(HTt)], wt, wh, pad=10)[2]; n0 = unit(nr[0]); t0_ = unit(nr[1] - (nr[1] * n0).sum(2, keepdims=True) * n0); b0_ = np.cross(n0, t0_)
    A11, A12, A21, A22 = (dxu * t0_).sum(2), (dxu * b0_).sum(2), (dxv * t0_).sum(2), (dxv * b0_).sum(2); hu, hv = np.roll(H0, -1, 1) - np.roll(H0, 1, 1), np.roll(H0, -1, 0) - np.roll(H0, 1, 0); de = A11 * A22 - A12 * A21; ok = (np.abs(de) > 1e-8) & (np.abs(hu) < .004) & (np.abs(hv) < .004)
    gu[ok] = ((hu * A22 - hv * A12) / np.where(ok, de, 1))[ok]; gv[ok] = ((hv * A11 - hu * A21) / np.where(ok, de, 1))[ok]; g2 = np.clip(np.stack([gu, gv], 2), -.9, .9); s = s - g2 * cov[..., None]                                                          # past the edge of the cut a seam does not smear
    fade = calm(s, uv, src, x_)[..., None]; s = s * fade; e = 1 - (1 - e) * fade
    l = 1 / np.sqrt(1 + (s ** 2).sum(2)); q = np.dstack([s[..., 0] * l, s[..., 1] * l, (.35 + .65 * e[..., 0]) * np.where(cov, K0, 1)]); q[~known] = [0, 0, 1]; pic[k * wh:(k + 1) * wh] = q; log("folds", k, "mean slope", np.abs(s[cov]).mean().round(3), "covered %.2f" % cov.mean())
if NAME not in KIN: np.save(os.path.join(OUT, "p_%s.npy" % NAME), pic)
# ---------------- parts: the cloth and what is sewn on it ----------------
PARTS = []                                                                                # name, P (cut), L (rest), D, W, tri, uv or None, slot, sub, edge
def bends(X, w):
    """which joint opens or shuts the folds here: (elbow or knee, hip, shoulder)"""
    y = X[:, 1]; a = wb(w, *ARM)
    if not TOP: k = sm(.72, .60, y); return np.c_[k, 1 - k, 0 * k]
    e = a * sm(1.33, 1.22, y); h = (1 - a) * sm(1.17, 1.03, y); return np.c_[e, h, np.clip(1 - e - h, 0, 1)]
def add(name, X, L, D, w, tri, uv=None, slot=0, sub=0, edge=None, flatn=None): PARTS.append(dict(name=name, X=X, L=L, D=D, W=w, tri=tri, uv=np.full((len(L), 2), -1.) if uv is None else uv, slot=slot, sub=np.full(len(L), sub), edge=np.ones(len(L)) if edge is None else edge, rep=np.arange(len(L)) if flatn is None else flatn))
def edge_of(X, w):
    a = wb(w, *ARM) > .5; y = X[:, 1]; return np.clip((np.where(a & TOP, y - CUFF, y - HEM) if TOP else y - (HEM + .060 * sm(-.06, .05, X[:, 2]))) / .10, 0, 1)
low = Near(L0, t, N0); cut_ = Near(P, t)
def on_cloth(X):
    """what a point laid on the cloth moves with"""
    _, m, d = low(X); return low.carry(P), low.carry(D), low.carry(w), m
exec(open(os.path.join(HERE, "details.py")).read())
def tuck_in(A):
    """trousers under a tee or a sweater: how much they have to give, standing and seated"""
    r_ = np.zeros(len(A["L"])); i = np.nonzero(A["X"][:, 1] > .85)[0]
    for g in ("tee", "sweater"):
        B_ = np.load(os.path.join(OUT, "c_%s.npz" % g)); k = (B_["HP"][:, 1] < 1.10) & (wb(B_["HW"], *ARM) < .5)
        for s_, M_, U in (("stand", M0, A["L"]), ("seat", M1, A["L"] + A["D"])): f = polar(unpose(B_[s_], B_["HW"], M_)[k], 0, CZ, -.008); x, z = U[i, 0], U[i, 2] - CZ; r_[i] = np.maximum(r_[i], np.hypot(x, z) - f(np.arctan2(z, x), np.maximum(U[i, 1], .905)))
    return np.clip(r_ * sm(.862, .900, A["X"][:, 1]), 0, .04)
SIDE = wb(w, *ARM) if TOP else (np.where(P[:, 1] < .80, (wb(w, "hipL", "kneeL", "ankleL") - wb(w, "hipR", "kneeR", "ankleR")) * np.sign(J["hipL"][0]), P[:, 0]) > 0).astype(float); SF = SIDE[t]
SEAM = np.bincount(np.unique(islands(P, t, w)[0], return_inverse=True)[1], minlength=len(P)) > 1 if len(np.unique(islands(P, t, w)[0])) == len(P) else np.zeros(len(P), bool)
def lighter(lod):
    """the same cloth with fewer points. Near by, two thirds are enough (the folds are in the picture), but the
    seams and the armpit keep theirs. Each point left reads its own side: at rest a sleeve lies against the
    flank, and the nearest cloth is the wrong one — a web of triangles under every raised arm"""
    wipe(); o = mesh("m", L0, t); free = np.ones(len(L0))
    if lod == 0: free[SEAM] = 0; free[(SIDE > .03) & (SIDE < .97) & (L0[:, 1] > 1.22)] = 0 if TOP else 1
    for g, a in (("free", free), ("side", SIDE)):
        G_ = o.vertex_groups.new(name=g)
        for i_, x in enumerate(a.tolist()): G_.add([i_], x, "REPLACE")
    m = o.modifiers.new("d", "DECIMATE"); m.ratio = (.66, .34)[lod]; m.use_collapse_triangulate = True; m.vertex_group = "free"; m.vertex_group_factor = 0
    me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; co = np.zeros(len(me.vertices) * 3, np.float32); me.vertices.foreach_get("co", co); C = cafe(co.reshape(-1, 3)).astype(float)
    sd = np.array([sum(g.weight for g in v.groups if g.group == 1) for v in me.vertices]) > .5; R = [np.zeros((len(C), k.shape[1])) for k in (P, D, w)]
    T_ = np.array([p.vertices[:] for p in me.polygons]); E_ = np.vstack([T_[:, [0, 1]], T_[:, [1, 2]], T_[:, [2, 0]]]); E_ = np.vstack([E_, E_[:, ::-1]]); side = lambda W_: wb(W_, *ARM); up = P[t][:, :, 1].mean(1) > 1.25              # up there the two sides are one cloth
    for _ in range(3):
        for q, f in ((sd, (SF.mean(1) > .5) | up & (SF.max(1) > .2)), (~sd, (SF.mean(1) <= .5) | up & (SF.min(1) < .8))):
            n = Near(L0, t[f], N0); n(C[q])
            for r, k in zip(R, (P, D, w)): r[q] = n.carry(k)
        if not TOP: break
        a = side(R[2]); mean = np.bincount(E_[:, 0], a[E_[:, 1]], len(C)) / np.maximum(1, np.bincount(E_[:, 0], minlength=len(C))); bad = np.abs(a - mean) > .42      # alone of its neighbours: it read the other side
        if not bad.any(): break
        log("on the wrong side", lod, int(bad.sum())); sd[bad] = mean[bad] > .5
    return C, np.array([p.vertices[:] for p in me.polygons]), R
def main(lod):
    LQ, tq, (Q, DQ, WQ) = lighter(lod)
    if NAME == "shirt": tq = tq[Q[tq][:, :, 1].max(1) > .980]                              # what the trousers hide of its tail
    s, q, uv, _ = islands(Q, tq, WQ); u_, inv_ = np.unique(q, return_inverse=True); q = inv_.reshape(q.shape); s, uv = s[u_], uv[u_]; add("cloth", Q[s], LQ[s], DQ[s], WQ[s], q, uv, sub=0 if TOP else 32, edge=edge_of(Q[s], WQ[s]), flatn=np.unique(s, return_index=True, return_inverse=True)[1][np.unique(s, return_inverse=True)[1]])
res = {}
for lod in (0, 1):
    PARTS.clear(); main(lod); details(lod); o = 0; A = {k: [] for k in ("X", "L", "D", "W", "tri", "uv", "slot", "sub", "edge", "rep")}
    for p in PARTS:
        for k in A: A[k].append(p[k] + o if k in ("tri", "rep") else np.full(len(p["L"]), p["slot"]) if k == "slot" else p[k])
        o += len(p["L"])
    A = {k: np.concatenate(v) for k, v in A.items()}; A["bend"] = bends(A["X"], A["W"]); A["inn"] = tuck_in(A) if not TOP or NAME == "dress" else np.zeros(o); log("level", lod, {p["name"]: len(p["tri"]) for p in PARTS if p["name"] != "button"}, "total", o, len(A["tri"])); [res.__setitem__("%s%d" % (k, lod), v) for k, v in A.items()]
np.savez(os.path.join(OUT, "v_%s.npz" % NAME), **res); log("done")
