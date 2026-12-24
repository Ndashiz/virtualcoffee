# what is sewn on: bands, collar, cuffs, buttons, belt. Run inside finitions.py, which
# has the light mesh (P cut, L0 standing, D seated, w bones) and `low`, that cloth.
# Everything is laid on the light mesh, and takes from it how it moves.
UPV = np.array([0., 1, 0]); KNEE = 0 if TOP else 32
def around(loop, k):
    """a closed line in k even steps: gives a reader of anything its corners hold"""
    q = L0[loop]; s = np.r_[0, np.cumsum(np.linalg.norm(np.roll(q, -1, 0) - q, axis=1))]; g = np.arange(k) / k * s[-1]; i = np.clip(np.searchsorted(s, g, side="right") - 1, 0, len(loop) - 1); a = ((g - s[i]) / (s[i + 1] - s[i]))[:, None]; A, B = np.array(loop)[i], np.roll(loop, -1)[i]
    return lambda v: v[A] * (1 - a) + v[B] * a
def quads(nr, nc, closed):
    c = np.arange(nc if closed else nc - 1); r = np.arange(nr - 1); r, c = [k.ravel() for k in np.meshgrid(r, c, indexing="ij")]; d = (c + 1) % nc; a, b, e, f = r * nc + c, r * nc + d, (r + 1) * nc + c, (r + 1) * nc + d; return np.r_[np.c_[a, b, f], np.c_[a, f, e]]
def sew(name, R, closed, out, slot=0, sub=0, edge=None, base=None, uv=None, still=False):
    """a grid of points, rows x columns. out(P) says which way is outside for the first rows"""
    nr, nc = R.shape[:2]; Q = R.reshape(-1, 3); T_ = quads(nr, nc, closed); c = Q[T_].mean(1); fn = np.cross(Q[T_[:, 1]] - Q[T_[:, 0]], Q[T_[:, 2]] - Q[T_[:, 0]]); m = out(c)
    if (np.sum(fn * m, 1)[: len(T_) // 4] > 0).mean() < .5: T_ = T_[:, ::-1]
    low((R if base is None else base).reshape(-1, 3)); X, D_, W_ = low.carry(P), low.carry(D), low.carry(w)
    sl = np.repeat(np.asarray(slot), nc) if np.ndim(slot) else slot; add(name, X, Q, D_ * 0 if still else D_, W_, T_, uv, sl, sub + KNEE, edge)
def lie(p, e, m, d, lift):
    """d along the cloth from its edge, lift off it"""
    if d <= .0011: return p + e * d + m * lift
    l, n, _ = low(p + e * d); return l + n * lift
def trim(name, loop, k, prof, into, **a):
    """a profile [(along, off)] carried round an open edge"""
    f = around(loop, k); p, m = f(L0), unit(f(N0)); tg = unit(np.roll(p, -1, 0) - np.roll(p, 1, 0)); e = unit(np.cross(m, tg)); e = e * np.where((e @ into) < 0, -1, 1)[:, None]; e = unit(e + .6 * np.roll(e, 1, 0) + .6 * np.roll(e, -1, 0))
    R = np.array([lie(p, e, m, d, h) for d, h in prof]); B = np.array([lie(p, e, m, max(d, 0), 0) for d, h in prof]); sew(name, R, True, lambda c: low(c)[1], base=B, **a); return R
def button(c, n, r=.0056, h=.0024, k=12, slot=3):
    a = np.linspace(0, 2 * np.pi, k, endpoint=False); x = unit(np.cross(UPV, n)); y = np.cross(n, x); g = lambda q, e: c + (x * np.cos(a)[:, None] + y * np.sin(a)[:, None]) * q + n * e
    R = np.array([g(r, -.0004), g(r, h * .7), g(r * .86, h), g(r * .70, h * .62), g(r * .05, h * .55)]); sew("button", R, True, lambda q: q - c, slot=slot, base=np.repeat(np.repeat(c[None, None], 5, 0), k, 1))
FR = BVHTree.FromPolygons([Vector(p) for p in L0], t.tolist())
def front(x, y):
    h = FR.ray_cast(Vector((x, y, .5)), Vector((0, 0, -1))); return np.array(h[0]) if h[0] else None
LOOPS = [np.array(l) for l in loops(t)]
RET = [(0, .0002), (-.0006, -.0008), (.0004, -.0024), (.020, -.0026)]                       # an edge has a thickness, and goes back inside
def uv_trunk(X): u, v = flat(X, np.zeros(len(X), int)); return np.c_[576 * (PAD + u / (1 + PAD) * (1 - 2 * PAD)) / 1024, .008 + .984 * (1 - v)]
def details(lod):
    far = lod == 1; neck = max(LOOPS, key=lambda l: P[l][:, 1].mean()) if TOP else None; hemL = min(LOOPS, key=lambda l: np.abs(P[l][:, 0]).max() + P[l][:, 1].mean()) if TOP else None
    sl = [l for l in LOOPS if TOP and l is not neck and l is not hemL]
    if NAME in ("tee", "sweater"):
        wd, th = (.019, .0026) if NAME == "tee" else (.026, .0042); f = [(wd, .0003), (wd - .0015, th * .8), (wd * .5, th * 1.15), (.002, th), (-.0012, th * .35), (.0008, -.0012), (.016, -.0022), (.050, -.0026)]
        trim("band", neck, 36 if far else 72, [f[0], f[2], f[4], f[7]] if far else f, -UPV, slot=[1, 1, 1, 2] if far else [1] * 6 + [2, 2], sub=1)
        z = 1.6 if NAME == "sweater" else 1; r = [(a, b * z) for a, b in RET]
        for l in [hemL] + sl: trim("hem", l, (24 if far else 48) if l is hemL else (14 if far else 28), [r[0], r[2], r[3]] if far else r, UPV, slot=[0, 0, 2] if far else [0, 0, 2, 2], sub=2)
    if NAME == "shirt": collar(neck, far); cuffs(far); placket(far)
    if not TOP:
        waist = max(LOOPS, key=lambda l: P[l][:, 1].mean())
        for l in LOOPS:
            if l is not waist: trim("hem", l, 18 if far else 36, [RET[0], RET[2], (.055, -.0030)] if far else RET + [(.055, -.0032)], UPV, slot=[0, 0, 2] if far else [0, 0, 2, 2, 2], sub=2)
        n_ = 32 if far else 64; b = [(.036, .0003), (.0345, .0020), (.018, .0026), (.002, .0022), (-.0008, .0008), (.0008, -.0012), (.018, -.0016)]
        trim("waistband", waist, n_, [b[0], b[2], b[4], b[6]] if far else b, -UPV, sub=2)
        c = [(.0335, .0018), (.0325, .0050), (.018, .0058), (.0035, .0050), (.0025, .0018)]; R = trim("belt", waist, n_, [c[0], c[2], c[4]] if far else c, -UPV, slot=4, sub=2)
        if not far:
            f = around(waist, 360); p, m = f(L0), unit(f(N0)); th = np.degrees(np.arctan2(p[:, 0], p[:, 2]))
            for a in (-42, 42, -112, 112, 180):
                i = int(np.argmin(np.abs((th - a + 180) % 360 - 180))); tg = unit(np.cross(UPV, m[i])); G_ = []
                for d, h in ((.0405, .0004), (.0395, .0075), (.020, .0082), (-.001, .0075), (-.002, .0010)): q = lie(p[i][None], -UPV[None], m[i][None], max(d, 0), 0)[0] + UPV * max(0, -d); G_.append([q + tg * s + m[i] * h * k for s, k in ((-.0052, .75), (-.0045, 1), (.0045, 1), (.0052, .75))])
                G_ = np.array(G_); sew("loop", G_, False, lambda c, v=m[i]: np.repeat(v[None], len(c), 0), sub=2, base=np.repeat(G_[:, 1:2], 4, 1))
            i = int(np.argmin(np.abs(th))); c0 = lie(p[i][None], -UPV[None], m[i][None], .018, .0062)[0]; n0 = m[i]; x = unit(np.cross(UPV, n0)); y = np.cross(n0, x)            # the buckle: a frame, and its tongue
            cor = np.array([[-.024, -.0185], [.024, -.0185], [.024, .0185], [-.024, .0185]]); per = []
            for a_ in range(4): u0, u1 = cor[a_], cor[(a_ + 1) % 4]; e0 = unit(u1 - u0); per += [u0 + e0 * .004, u1 - e0 * .004]
            per = np.array(per); G_ = np.array([[c0 + x * a_[0] * s + y * a_[1] * s + n0 * h for a_ in per] for s, h in ((1.0, 0), (1.0, .0026), (.93, .0034), (.84, .0026), (.84, 0))]); sew("buckle", G_, True, lambda c: np.repeat(n0[None], len(c), 0) + (c - c0) * 40, slot=5, sub=2, base=np.repeat(np.repeat(c0[None, None], 5, 0), 8, 1))
            G_ = np.array([[c0 + x * a_ + y * b_ + n0 * h for b_, h in ((-.0018, .001), (-.0012, .0046), (.0012, .0046), (.0018, .001))] for a_ in (-.021, .0, .0225)]); sew("tongue", G_, False, lambda c: np.repeat(n0[None], len(c), 0), slot=5, sub=2, base=np.repeat(np.repeat(c0[None, None], 3, 0), 4, 1))
# ---------------- the shirt ----------------
def collar(neck, far):
    """a stand round the neck, a leaf over it, open by one button (after Simon's own, s3b_finitions.py)"""
    HX, HF = head_neck(); nk = Near(HX, HF); f = around(neck, 400); line, X0_ = f(L0), f(P); i0 = int(np.argmax(np.where(np.abs(line[:, 0]) < .02, line[:, 2], -9))); line = np.roll(line, -i0, 0); line = line if line[50, 0] < 0 else np.roll(line[::-1], 1, 0)
    on = np.nonzero((np.abs(line[:, 0]) > .0125) | (line[:, 2] < 0))[0]; line = line[on[0]:on[-1] + 1]; ns = 26 if far else 50; s = np.linspace(0, 1, len(line)); g = np.linspace(0, 1, ns); line = np.c_[tuple(np.interp(g, s, line[:, k]) for k in range(3))]; ff = np.abs(2 * g - 1); side = np.where(g < .5, -1., 1.); line = line + UPV * -.004
    O = line - np.array([0, 0, -.008]); O[:, 1] = 0; O = unit(O); stand, fall_ = .033 - .009 * ff, .041 + .030 * sm(.60, 1., ff); roll = .0030; R = []
    rows = (2, 2, 4) if far else (3, 4, 7); lean = -.22 * O + UPV
    for k in range(rows[0]): h = stand * k / rows[0]; R.append(line + lean * h[:, None] + O * .0010)
    top = line + lean * stand[:, None]; top = out_of(top, nk, .0035)
    for k in range(rows[1]): a = np.pi * k / rows[1]; R.append(top + O * (roll * (1 - np.cos(a))) + UPV * roll * np.sin(a))
    st0 = top + O * 2 * roll; dr = unit(-UPV * .90 + O * (.52 + .06 * ff)[:, None] + np.array([1., 0, 0]) * (side * .46 * sm(.70, 1., ff))[:, None])
    for k in range(rows[2]):
        q = (k + .35) / (rows[2] - 1 + .35); p = st0 + dr * (fall_ * q)[:, None]; l, m, d = low(p); lf = .0034 + .003 * np.exp(-(q * fall_ / .010) ** 2); p = np.where((d < lf)[:, None], p + m * (lf - d)[:, None], p - m * ((d - lf) * .85 * sm(.1, 1, q))[:, None]); R.append(p)
    R = np.array(R)
    for _ in range(2): R[1:-1, 1:-1] = R[1:-1, 1:-1] * .5 + (R[:-2, 1:-1] + R[2:, 1:-1] + R[1:-1, :-2] + R[1:-1, 2:]) * .125
    for k in range(rows[0]): R[k] = out_of(R[k], nk, .0030)
    e0 = np.array([np.minimum(np.minimum(ff * 0 + g * .38, (1 - g) * .38), max(0., (len(R) - 1 - k)) / rows[2] * .045) for k in range(len(R))]); U_ = R - O * .0024; N_ = G.vnormals(R.reshape(-1, 3), quads(len(R), ns, False)).reshape(R.shape)
    lo_ = rows[0] + rows[1]; _, mm, _ = low(R[lo_:].reshape(-1, 3)); N_ = N_ * (1 if (N_[lo_:].reshape(-1, 3) * mm).sum() > 0 else -1); base = np.repeat(line[None], len(R), 0); nc = ns
    sew("collar", R[::-1], False, lambda c: low(c)[1], sub=3, edge=np.clip(e0[::-1].ravel() / .10, 0, 1), base=base, still=True)
    last = R[-1]; rim_ = np.concatenate([R[lo_ - 1:, 0], R[-1, 1:], R[lo_ - 1:-1, -1][::-1]]); rn = np.concatenate([N_[lo_ - 1:, 0], N_[-1, 1:], N_[lo_ - 1:-1, -1][::-1]]); E = np.array([rim_, rim_ - rn * .0022]); ctr = R[lo_:].reshape(-1, 3).mean(0); sew("collar rim", E, False, lambda c: c - np.array([0, 1.46, 0]) - UPV * .02, sub=2, base=np.repeat(np.repeat(line[ns // 2][None, None], 2, 0), len(rim_), 1), still=True)
def cuffs(far):
    k = 18 if far else 36; a = np.linspace(0, 2 * np.pi, k, endpoint=False)
    for sg in (1, -1):
        c = np.array([sg * AX, 0, AZ]); prof = [(.072, -.0012), (.0715, .0010), (.064, .0016), (.036, .0016), (.0105, .0016), (.0090, .0004), (.0100, -.0014), (.030, -.0016)]
        if far: prof = [prof[0], prof[2], prof[4], prof[6]]
        R = np.array([[c + np.array([np.cos(q) * r_, WY + h, np.sin(q) * r_]) for q, r_ in zip(a, CUFFR[sg](a, np.full(k, WY + h)) + o)] for h, o in prof]); B = R.copy(); B[..., 1] = np.maximum(B[..., 1], CUFF + .001)
        e = np.repeat(np.clip([(h - .009) / .10 for h, o in prof], 0, 1), k); sew("cuff", R, True, lambda q: (q - c) * [1, 0, 1], sub=3, edge=np.minimum(e, np.repeat(np.clip([(.072 - h) / .10 for h, o in prof], 0, 1), k)), base=B, still=True)
        if not far: q = np.array([np.radians(-75)]) if sg > 0 else np.array([np.radians(-105)]); r_ = CUFFR[sg](q, np.array([WY + .040]))[0] + .0016; n = np.array([np.cos(q[0]), 0, np.sin(q[0])]); button(c + n * r_ + UPV * (WY + .040), n, .0052)
def placket(far):
    ys = np.linspace(1.449, .985, 20 if far else 46); xs, hs = ((-.0165, 0, .0165), (.0002, .0020, .0002)) if far else ((-.0170, -.0158, -.0060, .0060, .0158, .0170), (.0001, .0016, .0020, .0020, .0016, .0001)); R, B = [], []
    for y in ys:
        q = [front(x, y) for x in xs]
        if any(v is None for v in q): continue
        l, m, _ = low(np.array(q)); m = unit(m.mean(0) + m * .3); R.append(l + m * np.array(hs)[:, None]); B.append(l)
    R, B = np.array(R), np.array(B); low(B.reshape(-1, 3)); X = low.carry(P); e = np.tile(np.clip([(.0170 - abs(x)) / .10 for x in xs], 0, 1), len(R)); sew("placket", R, False, lambda c: np.repeat([[0, 0, 1.]], len(c), 0), sub=3, edge=e, base=B, uv=uv_trunk(X))
    if not far:
        for y in (1.398, 1.313, 1.228, 1.143, 1.058): q = front(0, y); l, m, _ = low(q[None]); button(l[0] + m[0] * .0019, m[0])
