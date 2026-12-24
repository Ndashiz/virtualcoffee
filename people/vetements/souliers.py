"""Four pairs of shoes on the foot of people.bin: sneaker, derby, boot, loafer.
Out: out/v_<name>.npz, both levels, like finitions.py.   blender -b -P souliers.py [-- look]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from etoffe import *
UPV = np.array([0., 1, 0]); foot = V[(V[:, 0] > 0) & (V[:, 1] < .045)][:, [0, 2]]; near = Near(V, T); AK = np.eye(len(BN))[BI["ankleR"]]
# slots: 0 upper, 7 sole, 8 lining and elastic, 9 laces, 10 heel tab and strap (the upper, darker), 11 the welt
KINDS = dict(
    sneaker=dict(ext=.006, point=.0, off=.0075, lip=.0035, top=(.027, .024), toe=.012, heel=0., col=(.097, -.021, .046, .066), hy=(.084, .070, .096), roll=.0045, laces=5, tongue=.120),
    derby=dict(ext=.014, point=.30, off=.0065, lip=.0040, top=(.021, .0105), toe=.0, heel=.012, col=(.097, -.021, .044, .066), hy=(.086, .066, .090), roll=.0028, laces=4, tongue=.104),
    boot=dict(ext=.012, point=.18, off=.0068, lip=.0040, top=(.026, .0125), toe=.0, heel=.014, col=(.102, -.030, .031, .041), hy=(.172, .164, .170), roll=.0026, laces=0, tongue=0),
    loafer=dict(ext=.012, point=.22, off=.0060, lip=.0030, top=(.017, .0090), toe=.0, heel=.010, col=(.099, -.004, .043, .082), hy=(.078, .055, .068), roll=.0026, laces=0, tongue=0))
def outline(n, off, ext, point):
    a = np.linspace(0, 2 * np.pi, 720, endpoint=False); d = np.c_[np.sin(a), np.cos(a)]; q = foot[(foot @ d.T).argmax(0)] + d * (off + .0050)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.roll(q, -1, 0) - q, axis=1))]; ex = np.vstack([q, q[:1]]); g = np.arange(720) / 720 * s[-1]; q = np.c_[np.interp(g, s, ex[:, 0]), np.interp(g, s, ex[:, 1])]                # even steps first: a corner held forty points
    for _ in range(560): q = q * .5 + (np.roll(q, 1, 0) + np.roll(q, -1, 0)) * .25
    x, z = q.T; k = sm(.09, .20, z); z = z + ext * k; x = x + (.103 - x) * point * sm(.10, .215, z); inner = sm(.085, .06, x) * np.exp(-((z - .015) / .040) ** 2); x = x + .0055 * inner; q = np.c_[x, z]
    s = np.r_[0, np.cumsum(np.linalg.norm(np.roll(q, -1, 0) - q, axis=1))]; i0 = int(np.argmin(q[:, 1] + np.abs(q[:, 0] - .098) * .2)); g0 = np.arange(n) / n; g0 = g0 - .055 * np.sin(4 * np.pi * g0) / 2 + .045 * np.sin(2 * np.pi * g0) / 1; g = (g0 * s[-1] + s[i0]) % s[-1]; ex = np.vstack([q, q[:1]]); q = np.c_[np.interp(g, s, ex[:, 0]), np.interp(g, s, ex[:, 1])]
    t = np.roll(q, -1, 0) - np.roll(q, 1, 0); m = unit(np.c_[t[:, 1], -t[:, 0]]); m = m * (1 if (m * (q - q.mean(0))).sum() > 0 else -1); return q, m
TOE = np.array([(0, 0), (-.022, .16), (-.005, .32), (.060, .46), (.18, .55), (.36, .65), (.55, .76), (.76, .885), (1, 1)]); SIDE = np.array([(0, 0), (-.09, .18), (-.08, .36), (.02, .53), (.20, .68), (.42, .80), (.62, .89), (.82, .96), (1, 1)]); BACK = np.array([(0, 0), (-.12, .20), (-.10, .42), (.06, .62), (.28, .77), (.50, .87), (.70, .94), (.86, .98), (1, 1)])
def quads(nr, nc, closed=True):
    c = np.arange(nc if closed else nc - 1); r = np.arange(nr - 1); r, c = [k.ravel() for k in np.meshgrid(r, c, indexing="ij")]; d = (c + 1) % nc; return np.r_[np.c_[r * nc + c, r * nc + d, (r + 1) * nc + d], np.c_[r * nc + c, (r + 1) * nc + d, (r + 1) * nc + c]]
PARTS = []
def add(R, slot, sub, out, closed=True, ao=1., edge=1.):
    """a grid of points; out: a point inside, or the way it faces"""
    nr, nc = R.shape[:2]; Q = R.reshape(-1, 3); t = quads(nr, nc, closed); a, b, c = Q[t[:, 0]], Q[t[:, 1]], Q[t[:, 2]]; n = np.cross(b - a, c - a); ok = np.linalg.norm(n, axis=1) > 1e-10; t, n = t[ok], n[ok]; m = (Q[t].mean(1) - out[1]) if out[0] == "from" else np.broadcast_to(out[1], n.shape)
    if (np.sum(n * m, 1) > 0).mean() < .5: t = t[:, ::-1]
    f = lambda v: np.broadcast_to(np.asarray(v, float).reshape(np.shape(v) + (1,) * (2 - np.ndim(v))), (nr, nc)).ravel().copy(); PARTS.append(dict(L=Q, tri=t, slot=f(slot), sub=np.full(len(Q), sub), ao=f(ao), edge=f(edge)))
def shoe(name, lod):
    K = KINDS[name]; PARTS.clear(); n = 18 if lod else 52; O, m = outline(n, K["off"], K["ext"], K["point"]); z = O[:, 1]; toe, heel = sm(.03, .17, z), sm(-.02, -.085, z); yt = K["top"][1] + (K["top"][0] - K["top"][1]) * sm(.07, -.03, z) + K["toe"] * sm(.15, .20, z)
    cx, cz, ca, cb = K["col"]; th = np.arctan2(O[:, 0] - cx, z - (cz + .02)); C = np.c_[cx + ca * np.sin(th), np.zeros(n), cz + cb * np.cos(th)]; hb, hs, hf = K["hy"]; c = np.cos(th); C[:, 1] = np.where(c > 0, hs + (hf - hs) * np.abs(c) ** 2.2, hs + (hb - hs) * np.abs(c) ** 2.0)
    if name != "loafer": C = out_of(C, near, .005)
    low_ = np.c_[.098 + .041 * np.sin(th), np.full(n, .092), -.022 + .061 * np.cos(th)] if name == "boot" else C                                          # a shaft stands on an ankle
    pr = (TOE[None] * toe[:, None, None] + BACK[None] * heel[:, None, None] + SIDE[None] * np.maximum(0, 1 - toe - heel)[:, None, None]) / np.maximum(1, toe + heel)[:, None, None]; g = np.linspace(0, 1, 5 if lod else 10); g = g ** .92; kn = np.linspace(0, 1, 9)
    R = []
    for s in g: a, b = [np.array([np.interp(s, kn, pr[i, :, j]) for i in range(n)]) for j in (0, 1)]; R.append(np.c_[O[:, 0] + (low_[:, 0] - O[:, 0]) * a, yt + (low_[:, 1] - yt) * b, O[:, 1] + (low_[:, 2] - O[:, 1]) * a])
    R = np.array(R); R[..., 2] += .0075 * heel * sm(0, .12, g)[:, None]                                              # the counter leans in, under the trouser hem
    for _ in range(2): R[1:-1] = R[1:-1] * .5 + (R[:-2] + R[2:]) * .15 + (np.roll(R[1:-1], 1, 1) + np.roll(R[1:-1], -1, 1)) * .10
    nb = len(R); inn = np.array([cx, .05, cz]) - 0; ro = K["roll"]; wall = unit(np.c_[C[:, 0] - cx, np.zeros(n), C[:, 2] - cz])
    if name == "boot": sh = np.linspace(0, 1, 3 if lod else 6)[1:]; bul = lambda s: .004 * np.sin(np.pi * s); R = np.concatenate([R, np.array([low_ + (C - low_) * s + wall * bul(s) for s in sh])]); 
    slot = np.zeros((len(R), n))
    if name == "boot": q = (np.abs(np.abs(th) - np.pi / 2) < .34); slot[-(2 if lod else 6):, q] = 8
    if name == "sneaker": slot[-(1 if lod else 4):, heel > .75] = 10
    ao = np.ones((len(R), n)); ao[0] = .62; ao[1] = .88; up = Near(R.reshape(-1, 3), quads(len(R), n)); add(R, slot, 5 if name == "sneaker" else 4, ("from", np.array([.1, .035, .03])), ao=ao)
    top = R[-1]; add(np.array([top, top + UPV * ro * .8 - wall * ro * .4, top + UPV * ro * .7 - wall * ro * 1.2, top - wall * ro * 1.7 - UPV * .004, top - wall * ro * 1.9 - UPV * (.028 if name != "loafer" else .022)]), [0, 0, 0, 8, 8], 5 if name == "sneaker" else 4, ("way", UPV), ao=[.95, 1, .9, .5, .25])
    # the sole: a welt, a side, a heel with its hollow in front of it, a bottom
    Q = O + m * K["lip"]; yb = np.where(True, .0, .0) + K["heel"] * .85 * sm(-.030, -.022, z) * sm(.070, .030, z); mid = np.c_[np.full(n, .103), np.clip(z, -.05, .16)]; f = lambda p, y: np.c_[p[:, 0], np.broadcast_to(y, n), p[:, 1]]
    S = [f(O - m * .003, yt + .0012), f(Q - m * .0008, yt + .0008), f(Q, yt - .0010), f(Q + m * (.0012 if name == "sneaker" else 0), (yt + yb) * .5), f(Q - m * .0005, yb + .0022), f(Q - m * .0030, yb), f(mid, yb + .0005)]; S = [S[0], S[2], S[4], S[6]] if lod else S
    add(np.array(S), 7, 6, ("from", np.array([.103, .012, .04])), ao=[.6, 1, .9, .5] if lod else [.55, .95, 1, 1, .85, .6, .5])
    front = np.argmax(O[:, 1] - np.abs(O[:, 0] - .105) * .3); ray = lambda x, z_, y0=.2: up.t.ray_cast(Vector((x, y0, z_)), Vector((0, -1, 0)))
    def on(x, z_):
        h = ray(x, z_); return (np.array(h[0]), np.array(h[1]) * (1 if h[1][1] > 0 else -1)) if h[0] else None
    def strip(P, N, wide, off, slot, sub=6, lift=.0022):
        """a flat lace along points"""
        tg = unit(np.gradient(P, axis=0)); b = unit(np.cross(N, tg)); add(np.array([P + b * wide * s + N * (off + lift * k) for s, k in ((-1, 0), (-.8, 1), (.8, 1), (1, 0))]), slot, sub, ("way", N.mean(0)), closed=False)
    xc = cx + .004
    if K["tongue"] and not lod:                                                                                      # the tongue comes up out of the collar
        tz, ty = C[front, 2], C[front, 1]; G_ = []
        for s in np.linspace(0, 1, 5): w_ = .019 + .004 * s; y = ty - .012 + (K["tongue"] - ty + .012) * s; zz = tz - .004 - .012 * s + .004 * s * s; G_.append([[xc + w_ * u, y - .004 * u * u * (1 + s), zz - .010 * u * u] for u in np.linspace(-1, 1, 7)])
        G_ = np.array(G_); add(G_, 0 if name == "sneaker" else 10, 5 if name == "sneaker" else 4, ("way", np.array([0, .3, 1.])), closed=False, ao=[.5, .8, 1, 1, 1]); add(np.array([G_[-1], G_[-1] + [0, .0018, -.0018], G_[-1] + [0, .0006, -.0040], G_[1] + [0, 0, -.0045]]), [0, 0, 8, 8], 5, ("way", np.array([0, 1., -.6])), closed=False, ao=.8)
    if K["laces"] and not lod:
        for i, zz in enumerate(np.linspace(C[front, 2] + .010, C[front, 2] + (.062 if name == "sneaker" else .046), K["laces"])):
            h = [on(xc + u, zz + .0035 * (abs(u) / .017) * (1 if i % 2 else .4)) for u in np.linspace(-.0185, .0185, 7)]
            if all(h): P, N = np.array([q[0] for q in h]), unit(np.array([q[1] for q in h])); strip(P, N, .0031 if name == "sneaker" else .0016, .0006, 9)
        h = on(xc, C[front, 2] + .013)
        if h:                                                                                                         # the bow
            c0, N0_ = h[0] + h[1] * .004, unit(h[1]); fw = unit(np.array([0, 0, 1.]) - N0_ * N0_[2]); sd = np.cross(N0_, fw); r = .0026 if name == "sneaker" else .0015
            for sg in (-1, 1):
                a = np.linspace(0, 2 * np.pi, 11); lp = c0 + sd * (sg * (.0165 * (1 - np.cos(a)) * .5 * 1.25))[:, None] + fw * (.0070 * np.sin(a) + .010 * (1 - np.cos(a)) * .5)[:, None] + N0_ * (.0035 * np.sin(a * .5) ** 2 + .0008)[:, None] - UPV * (.006 * ((1 - np.cos(a)) * .5) ** 2)[:, None]; strip(lp, np.repeat(N0_[None], 11, 0), r, 0, 9, lift=.0016)
                s = np.linspace(0, 1, 6); e = c0 + sd * (sg * (.004 + .017 * s))[:, None] + fw * (.004 + .020 * s)[:, None]; q = [on(*p[[0, 2]]) for p in e]; e = np.array([k[0] + k[1] * .0014 if k else p for k, p in zip(q, e)]); strip(e, np.array([unit(k[1]) if k else N0_ for k in q]), r * .8, .0005, 9, lift=.0016)
            strip(c0 + sd * np.linspace(-.0035, .0035, 3)[:, None] + N0_ * .001, np.repeat(N0_[None], 3, 0), .0038, 0, 9, lift=.0030)
    if name == "loafer":                                                                                              # the strap over the vamp
        zz = C[front, 2] + .021; h = [on(x, zz - .010 * abs(x - xc) / .05) for x in np.linspace(.060, .158, 6 if lod else 13)]; h = [k for k in h if k]; P, N = np.array([k[0] for k in h]), unit(np.array([k[1] for k in h])); strip(P, N, .0115, .0003, 10, 4)
    if name in ("derby", "boot") and not lod:                                                                         # the pull or the counter: a strip up the heel
        i = int(np.argmin(O[:, 1])); q = R[1:, i]; N = unit(np.repeat(np.array([[0, .1, -1.]]), len(q), 0)); strip(q, N, .0055, .0004, 10, 4, lift=.0012)
    A = {}; o = 0; L, tri, W_, sl, sb, ao_, ed = [], [], [], [], [], [], []
    for p in PARTS: L.append(p["L"]); tri.append(p["tri"] + o); sl.append(p["slot"]); sb.append(p["sub"]); ao_.append(p["ao"]); ed.append(p["edge"]); o += len(p["L"])
    L, tri = np.vstack(L), np.vstack(tri); near(L); w = near.carry(W); k = sm(.075, .150, L[:, 1])[:, None]; w = AK * (1 - k) + w * k; ml = [BI[b[:-1] + ("L" if b[-1] == "R" else "R")] if b[-1] in "LR" else i for i, b in enumerate(BN)]
    L2 = np.vstack([L, L * [-1, 1, 1]]); nL = len(L2); z0 = np.zeros((nL, 3)); two = lambda a: np.r_[np.concatenate(a), np.concatenate(a)]
    return dict(X=L2, L=L2, D=z0, W=np.vstack([w, w[:, ml]]), tri=np.vstack([tri, tri[:, ::-1] + o]), uv=np.full((nL, 2), -1.), slot=two(sl), sub=two(sb), edge=two(ed), ao=two(ao_), rep=np.arange(nL), bend=z0, inn=np.zeros(nL))
for nm in KINDS:
    res = {}
    for lod in (0, 1): A = shoe(nm, lod); print("[shoe]", nm, lod, len(A["L"]), "points", len(A["tri"]), "triangles", A["L"].min(0).round(3), A["L"].max(0).round(3), flush=True); res.update({k + str(lod): v for k, v in A.items()})
    y = V[:, 1]; res["cut"] = np.where(y < .16, KINDS[nm]["hy"][1] - .004 - y, -1.); np.savez(os.path.join(OUT, "v_%s.npz" % nm), **res)
