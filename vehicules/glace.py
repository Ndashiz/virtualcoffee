"""ICE CUBE's truck: the box, its frame, its doors, what is under it and what is in it.
Origin: on the ground, at (14.5, .06, 2.0745) of the café. The doors turn on the
courier's own hinges (XI, HZ), the deck is where he takes his bags."""
from fourgons import *
XI, XO, Y0, Y1, HZ, DECK = 11.410 - 14.5, 11.495 - 14.5, .561 - .06, 2.574 - .06, 1.0805, .84 - .06
BX0, BX1, BY0, BY1, BZ = -3.0, .98, .70, 2.66, 1.125
def rivets(P, axis, r=.0055):
    """heads along a line of points; axis: where they stick out"""
    return join(*[lathe([(r, 0), (0, .0032)], 5, 2, 60).move(p, axis) for p in P])
FZ, BZR = np.eye(3), rot(1, math.pi); FX = rot(1, math.pi / 2); BXR = rot(1, -math.pi / 2)       # z -> +z, -z, +x, -x
def grid_on(f, u, v, off=.002):
    """a picture laid on a surface: f(u, v) -> point, normal"""
    U, W = np.meshgrid(u, v, indexing='ij'); n, m_ = U.shape; V, N = f(U.ravel(), W.ravel()); T = []
    for i in range(n - 1):
        for j in range(m_ - 1): a = i * m_ + j; T += [(a, a + m_, a + m_ + 1), (a, a + m_ + 1, a + 1)]
    m = M(V + N * off, T, N); g = np.cross(m.V[m.T[:, 1]] - m.V[m.T[:, 0]], m.V[m.T[:, 2]] - m.V[m.T[:, 0]])
    if (g * N[m.T[:, 0]]).sum() < 0: m.T = m.T[:, ::-1].copy()
    m.uv = np.c_[(U.ravel() - u[0]) / (u[-1] - u[0]), (W.ravel() - v[0]) / (v[-1] - v[0])]; return m
def body(k=1., near=True):
    P = Parts(); jx = [-2.0, -1.0, .0]
    F = lambda x, y, z: round_and(.05, x - BX1, BX0 - x, y - BY1, BY0 - y, np.abs(z) - BZ - .003 * np.sin(np.clip((x - BX0) / 1.0, 0, 3.98) * math.pi) ** 2)
    S = Skin(F, (BX0 - .05, BY0 - .05, -.05), (BX1 + .05, BY1 + .05, BZ + .06), .02); m = S.mesh(); m = cut(m, np.maximum(m.V[:, 0] - BX0 - .025, np.maximum(np.abs(m.V[:, 2]) - 1.06, np.maximum(m.V[:, 1] - 2.58, .72 - m.V[:, 1]))))[1]
    x, y, z = m.V.T; e = np.sort(np.c_[np.minimum(x - BX0, BX1 - x), np.minimum(y - BY0, BY1 - y), BZ - np.abs(z)], 1)[:, 1]; edge_z, flat = cut(m, e - .062)
    sl = lambda a, q=1.: S.dress(thin(a, int(need(a, unit(S.grad(a.V))) * k * q)))
    a = S.dress(thin(edge_z, 1500 if near else 420)); a.V = a.V + a.N * .0035; P.both('alu', fold(a, .001, .006, False)); lo, up = cut(flat, np.where(np.abs(flat.V[:, 2]) > BZ - .03, flat.V[:, 1] - 1.0, 1.)); P.both('blanc', sl(up)); P.both('bleu', sl(lo))
    for q in jx:                                          # the joints between two panels, and their rivets
        P.both('blanc', box((q - .024, BY0 + .06, BZ - .004), (q + .024, BY1 - .06, BZ + .008), .003)); P.add('blanc', box((q - .024, BY1 - .006, -BZ + .06), (q + .024, BY1 + .007, BZ - .06), .003))
        if near: P.both('acier', rivets([(q + d, y, BZ + .008) for d in (-.013, .013) for y in np.linspace(BY0 + .12, BY1 - .12, 9)], FZ))
    if near: P.both('acier', rivets([(x, y, BZ + .003) for y in (BY0 + .032, BY1 - .034) for x in np.linspace(BX0 + .09, BX1 - .09, 14)], FZ))
    # the frame of the doors: posts, lintel, sill, cast corners
    P.both('alu', box((XI - .015, .40, HZ + .003), (BX0 + .03, BY1, BZ + .010), .008)); P.add('alu', box((XI - .015, Y1 + .004, -HZ - .01), (BX0 + .03, BY1 + .004, HZ + .01), .008)); P.add('alu', box((XI - .015, .40, -HZ - .01), (BX0 + .04, Y0 - .003, HZ + .01), .008))
    for y0, y1 in ((BY1 - .09, BY1 + .012), (.392, .47)): P.both('acier', box((XI - .024, y0, HZ - .035), (BX0 + .07, y1, BZ + .018), .014))
    P.add('caoutchouc', box((XI - .040, BY1 + .000, -1.08), (XI + .01, BY1 + .016, 1.08), .006))     # the gutter
    for z in (-.95, .95): P.add('noir', box((XI - .026, 2.575, z - .062), (XI - .012, 2.625, z + .062), .006)); P.add('rouge', box((XI - .034, 2.582, z - .052), (XI - .025, 2.618, z + .052), .004)); P.add('rougefond', box((XI - .0285, 2.584, z - .050), (XI - .026, 2.616, z + .050), .0))
    P.add('noir', box((XI - .026, 2.575, -.20), (XI - .012, 2.625, .20), .006)); P.add('stop', box((XI - .032, 2.583, -.18), (XI - .025, 2.617, .18), .003)); P.add('grain', box((XI - .075, 2.535, .33), (XI - .010, 2.585, .39), .010)); P.add('lentille', lathe([(.016, -.004), (0, -.007)][::-1], 10, 0).move((XI - .074, 2.56, .36)))
    # the keepers the locking rods turn in
    for z in (.13, -.13): P.add('acier', box((XI - .050, .435, z - .035), (XI - .012, .478, z + .035), .006)); P.add('acier', box((XI - .050, 2.535, z - .035), (XI - .012, 2.572, z + .035), .006))
    # the step, chequered; the beam with its lamps and its plate; the bar; hooks
    P.add('acier', box((-3.20, .372, -.92), (XI - .010, .392, .92), .004)); P.add('acier', box((-3.20, .345, -.92), (-3.188, .392, .92), .002))
    if near:
        for i in range(24):
            for j in range(3): x, z = -3.178 + j * .026, -.88 + i * .0765 + (j % 2) * .038; P.add('zinc', M([(x - .010, .3925, z - .003), (x + .010, .3925, z - .003), (x, .3965, z), (x - .010, .3925, z + .003), (x + .010, .3925, z + .003)], [(0, 2, 1), (3, 4, 2), (0, 3, 2), (1, 2, 4)]).flat())
    P.add('noir', box((XI - .03, .235, -1.06), (XI + .05, .362, 1.06), .012)); P.both('noir', box((-2.99, .24, .40), (-2.90, .52, .48), .01))
    for z0, z1, mat, bk in ((.80, 1.035, 'rouge', 'rougefond'), (.715, .795, 'ambreverre', 'ambre'), (.635, .710, 'clair', 'chrome')):
        P.both('laque', box((XI - .040, .252, z0 - .006), (XI - .028, .345, z1 + .006), .004)); P.both(bk, box((XI - .043, .262, z0 + .004), (XI - .039, .335, z1 - .004), .0)); P.both(mat, box((XI - .062, .256, z0), (XI - .041, .341, z1), .008))
        if mat == 'rouge': P.both('stop', box((XI - .050, .283, z0 + .025), (XI - .0435, .314, z1 - .025), .002))
    P.add('noir', box((-3.194, .215, -.272), (XI - .02, .347, .272), .006))
    P.both('noir', box((XI - .045, .30, .345), (XI - .01, .345, .42), .006)); P.add('acier', tube([(XI - .05, .262, .20), (XI - .10, .262, .20), (XI - .10, .262, .26), (XI - .05, .262, .26)], .010, 6))
    under(P, near); cold(P, near)
    f = lambda u, v: (np.c_[u, v, np.full(len(u), 0.)], None)
    for s_ in (1, -1):                                    # the name on the flanks: it reads from the outside on both
        def on(u, v, s_=s_): x = u * s_ * 1. ; X = np.where(True, -1.005 + u * s_, 0); return np.c_[X, v, s_ * (BZ + .003 * np.sin(np.clip((X - BX0), 0, 3.98) * math.pi) ** 2)], np.tile([0, 0, float(s_)], (len(u), 1))
        P.add('logo_glace', grid_on(on, np.linspace(-1.745, 1.745, 15 if near else 5), np.linspace(1.12, 2.18, 3), .0095))
    return P.done()
def under(P, near):
    P.both('noir', box((-2.98, .50, .36), (1.6, .66, .44), .008))                                      # the rails
    for x in (-2.7, -1.2, -.2, .7): P.add('noir', box((x - .04, .52, -1.02), (x + .04, .69, 1.02), .006))
    # tank, spare wheel, the guards against going under
    P.add('alu', box((-.95, .30, .52), (.18, .66, .93), .06)); P.add('noir', lathe([(.05, 0), (.05, .025), (0, .03)], 12, 2).move((-.05, .57, .93)));
    for x in (-.75, -.02): P.add('noir', box((x - .02, .295, .515), (x + .02, .665, .936), .01))
    P.both('alu', box((-1.30, .33, 1.075), (.88, .43, 1.100), .008)); P.both('alu', box((-1.30, .53, 1.075), (.88, .63, 1.100), .008))
    for x in (-1.15, -.2, .75): P.both('noir', box((x - .025, .33, 1.02), (x + .025, .69, 1.076), .006))
    # twin wheels: the outer one hollow
    ax = 12.62 - 14.5; R = .352                           # twin wheels, the outer one hollow: placed by vehicules.py
    P.add('noir', tube([(ax, R, -.9), (ax, R, .9)], .055, 8)); P.add('noir', lathe([(0, -.16), (.13, -.09), (.13, .09), (0, .16)], 12, 2).move((ax, R, 0)))
    A = np.linspace(.10, math.pi - .10, 15 if near else 7); a = .435; V, N, T = [], [], []       # the mudguard, an arc over both
    for q in A:
        for r, n in ((a, -1), (a + .008, 1)):
            for z in (.60, 1.095): V.append((ax + math.cos(q) * r, R + math.sin(q) * r * .86, z)); N.append((math.cos(q) * n, math.sin(q) * n, 0))
    for i in range(len(A) - 1):
        b = i * 4
        for s_, o in ((0, 0), (2, 1)): t = [(b + s_, b + s_ + 1, b + s_ + 5), (b + s_, b + s_ + 5, b + s_ + 4)]; T += [k[::-1] for k in t] if o else t
        T += [(b + 1, b + 3, b + 7), (b + 1, b + 7, b + 5)]
    m = M(V, T); m = m.flat(35); c = m.V - [ax, R, .85]; P.both('caoutchouc', m)
    P.both('caoutchouc', box((ax - .455, .13, .62), (ax - .443, .42, 1.09), .003)); P.both('blanc', box((ax - .457, .22, .80), (ax - .4545, .28, .92), .0))
    for y in (0,): P.add('noir', box((.98, .80, -.86), (1.035, 2.16, .86), .02))                         # the bellows to the cab
    P.add('acier', tube([(-1.2, .40, -.60), (-.2, .40, -.60), (.4, .40, -.35)], .035, 8)); P.add('noir', box((-.9, .30, -.95), (-.15, .64, -.55), .03))
def cold(P, near):
    """the refrigerating unit over the cab"""
    x0, x1, y0, y1, z = BX1 - .01, 1.46, 2.42, 2.78, .72; f = lambda X, Y, Z: round_and(.06, X - x1 + .30 * (Y - y0) * 1., x0 - X, Y - y1 + .05 * (Z / z) ** 2, y0 - Y, np.abs(Z) - z); k = Skin(f, (x0 - .04, y0 - .04, -z - .04), (x1 + .04, y1 + .04, z + .04), .02); m = dress_(k, thin(whole(k), 420 if near else 90)); P.add('blanc', m)
    X = lambda y: x1 - .30 * (y - y0) + .002
    for c in (-.34, .34):                                 # two fans behind a guard
        y = 2.60; R = unit(np.array([1, .30, 0])); B = np.c_[[0, 0, -1.], np.cross(R, [0, 0, -1.]), R]; g = [('noir', lathe([(.128, .0005), (0, .0005)][::1], 22, 2)), ('grain', lathe([(.128, 0), (.140, .014), (.150, 0)], 22, 2, 50))]
        if near: g += [('grain', tube([(math.cos(a) * r, math.sin(a) * r, .012) for a in np.linspace(0, 2 * math.pi, 21)[:-1]], .0022, 3, closed=True)) for r in (.03, .06, .09, .115)] + [('grain', tube([(math.cos(a) * .02, math.sin(a) * .02, .014), (math.cos(a) * .132, math.sin(a) * .132, .010)], .003, 3)) for a in np.arange(6) * math.pi / 3] + [('acier', lathe([(.03, .003), (0, .005)], 10, 2))]
        for mat, m in g:
            fl = np.cross(m.V[m.T[:, 1]] - m.V[m.T[:, 0]], m.V[m.T[:, 2]] - m.V[m.T[:, 0]]); m = m if (fl * m.N[m.T[:, 0]]).sum() > 0 else M(m.V, m.T[:, ::-1], m.N)
            if mat == 'noir' and m.N[:, 2].mean() < 0: m = M(m.V, m.T[:, ::-1], -m.N)
            P.add(mat, m.move((X(y) + .001, y, c), B))
    for i in range(5): P.both('noir', box((x0 + .08, 2.50 + i * .035, z - .02), (x0 + .34, 2.515 + i * .035, z + .0025), .002))
    P.both('noir', box((x0 + .02, 2.36, .45), (x0 + .10, 2.45, .55), .01))
def leaf(near=True):
    """a door in its hinge's own frame: outer face at x 0, from z 0 (the hinge) to its free edge; the other is its mirror"""
    P = Parts(); L = HZ; t = XO - XI; P.add('blanc', box((.0, Y0 + .003, .006), (t, Y1 - .003, L - .003), .004))
    for a, b in (((-.004, Y0 + .003, .006), (.004, Y0 + .040, L - .003)), ((-.004, Y1 - .040, .006), (.004, Y1 - .003, L - .003)), ((-.004, Y0 + .003, .006), (.004, Y1 - .003, .040)), ((-.004, Y0 + .003, L - .036), (.004, Y1 - .003, L - .003))): P.add('alu', box(a, b, .0015))
    P.add('caoutchouc', box((.004, Y0 - .002, .0), (.030, Y1 + .002, .008), .002)); P.add('caoutchouc', box((.004, Y0 + .003, L - .006), (.030, Y1 - .003, L + .0005), .002)); P.add('caoutchouc', box((.004, Y0 - .003, .006), (.030, Y0 + .005, L - .004), .002)); P.add('caoutchouc', box((.004, Y1 - .005, .006), (.030, Y1 + .003, L - .004), .002))
    P.add('isolant', box((t - .001, Y0 + .02, .02), (t + .012, Y1 - .02, L - .02), .004))
    for y in (.68, 1.18, 1.76, 2.34):                     # four hinges, 3 cm proud, with their knuckle and bolts
        P.add('acier', box((-.014, y - .030, .012), (.0, y + .030, .235), .004)); P.add('acier', lathe([(0, -.052), (.0155, -.050), (.0155, .050), (0, .052)], 10, 1).move((-.018, y, .006)))
        if near:
            for z in (.075, .135, .20): P.add('acier', lathe([(.0095, 0), (.0095, .005), (.006, .008), (0, .008)], 6, 2, 25).move((-.014, y, z), BXR))
    rz = L - .13; P.add('zinc', tube([(-.034, Y0 - .045, rz), (-.034, Y1 + .040, rz)], .0125, 10 if near else 6))      # one rod, from sill to lintel
    for y in (Y0 - .035, Y1 + .030): P.add('zinc', box((-.050, y - .010, rz - .028), (-.018, y + .010, rz + .010), .004))
    for y in (.60, .98, 1.32, 2.10, 2.42): P.add('acier', box((-.048, y - .022, rz - .030), (.0, y + .022, rz + .030), .005))
    y = 1.12; P.add('zinc', box((-.060, y - .018, rz - .020), (-.030, y + .018, rz + .020), .006)); P.add('zinc', bar([(-.052, y, rz - .01 - q) for q in np.linspace(0, .34, 6)], .013, .006)); P.add('acier', box((-.062, y - .030, rz - .345), (.0, y + .030, rz - .295), .005)); P.add('laiton', box((-.074, y - .052, rz - .334), (-.056, y - .016, rz - .306), .005)); P.add('acier', tube([(-.065, y - .018, rz - .330), (-.065, y + .004, rz - .326), (-.065, y + .004, rz - .314), (-.065, y - .018, rz - .310)], .0032, 5))
    m = P.done(); return m
def bay(near=True):
    """what one sees with the doors open: insulated walls, a ribbed floor, rails, crates"""
    P = Parts(); x0, x1, z, y0, y1 = -2.99, .90, 1.055, DECK - .012, 2.505
    def quad(a, b, c, d, n, mat, nu=10, nv=5):
        U, W = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); a, b, c, d = map(lambda q: np.array(q, float), (a, b, c, d)); U, W = U.ravel()[:, None], W.ravel()[:, None]; V = (a * (1 - U) + b * U) * (1 - W) + (d * (1 - U) + c * U) * W; T = [t for i in range(nu - 1) for j in range(nv - 1) for t in ((i * nv + j, (i + 1) * nv + j, (i + 1) * nv + j + 1), (i * nv + j, (i + 1) * nv + j + 1, i * nv + j + 1))]
        m = M(V, T, np.tile(np.array(n, float), (len(V), 1))); f = np.cross(m.V[T[0][1]] - m.V[T[0][0]], m.V[T[0][2]] - m.V[T[0][0]])
        if f @ m.N[0] < 0: m.T = m.T[:, ::-1].copy()
        P.add(mat, m)
    for s in (-1, 1): quad((x0, y0, s * z), (x1, y0, s * z), (x1, y1, s * z), (x0, y1, s * z), (0, 0, -s), 'isolant', 14, 8)
    quad((x1, y0, -z), (x1, y0, z), (x1, y1, z), (x1, y1, -z), (-1, 0, 0), 'isolant', 8, 8); quad((x0, y1, -z), (x1, y1, -z), (x1, y1, z), (x0, y1, z), (0, -1, 0), 'isolant', 14, 8); quad((x0, y0, -z), (x1, y0, -z), (x1, y0, z), (x0, y0, z), (0, 1, 0), 'alu', 14, 8)
    P.add('alu', box((x0 - .01, .50, -z), (x0 + .02, y0 + .004, z), .003))
    for q in np.linspace(-1.0, 1.0, 27): P.add('alu', box((x0, y0, q - .006), (x1, y0 + .012, q + .006), .0))
    for q in (-2.0, -1.0, 0.): P.both('joint', box((q - .004, y0, z - .003), (q + .004, y1, z + .001), .0)); P.add('joint', box((q - .004, y1 - .003, -z), (q + .004, y1 + .001, z), .0))
    for y in (1.25, 1.85): P.both('alu', box((x0 + .10, y - .035, z - .022), (x1, y + .035, z - .001), .004))
    P.both('alu', box((x0, y0, z - .05), (x1, y0 + .16, z - .001), .02))                               # kicking strips
    P.add('tube', box((-2.80, 2.462, -.92), (-2.755, 2.490, .92), .008)); P.add('tube', box((-1.2, 2.480, -.03), (.2, 2.498, .03), .008))
    P.add('blanc', box((.42, 2.02, -.62), (.90, 2.44, .62), .04)); P.both('noir', lathe([(.0, 0), (.14, 0)], 18, 2).flip().move((.418, 2.23, .29), BXR) if 0 else lathe([(.135, -.004), (.145, .008), (.155, -.004)], 18, 2, 50).move((.418, 2.23, .29), BXR)); P.both('noir', slab([(math.cos(a) * .135, math.sin(a) * .135) for a in np.linspace(0, 2 * math.pi, 19)[:-1]], -.002, .001, .0005).move((.418, 2.23, .29), BXR))
    # insulated crates on the left, strapped; a hand truck on the right
    r = np.random.RandomState(4); h = .33
    for i in range(3):
        for j in range(3 if i else 2):
            x, y = -1.62 + i * .62, y0 + .014 + j * h; a = 'bleu' if (i + j) % 2 else 'caisse'; d = r.uniform(-.012, .012); P.add(a, box((x - .28 + d, y, -1.025), (x + .28 + d, y + h - .055, -.63 + d), .022)); P.add('caisse' if a == 'bleu' else 'bleu', box((x - .29 + d, y + h - .058, -1.032), (x + .29 + d, y + h - .004, -.62 + d), .018)); P.add('noir', box((x - .07 + d, y + .16, -.632 + d), (x + .07 + d, y + .185, -.612 + d), .006))
    for x in (-1.45, -.55): P.add('orange', box((x - .022, 1.0, -.612), (x + .022, 1.85 if x > -1 else 1.62, -.606), .0)); P.add('orange', box((x - .022, 1.845 if x > -1 else 1.615, -1.05), (x + .022, 1.852 if x > -1 else 1.622, -.606), .0))
    hx, hz = -1.35, .93
    for d in (-.20, .20): P.add('rougepeint', tube([(hx + d, y0 + .10, hz - .10), (hx + d, y0 + .62, hz), (hx + d, y0 + 1.12, hz + .05), (hx + d * .8, y0 + 1.22, hz + .02)], .014, 7)); P.add('pneu', lathe([(.05, -.03), (.11, -.028), (.12, 0), (.11, .028), (.05, .03)], 14, 0, 40).move((hx + d * 1.25, y0 + .12, hz - .02)))
    for y in (.30, .62, .92): P.add('rougepeint', tube([(hx - .20, y0 + y, hz - .06 + y * .08), (hx + .20, y0 + y, hz - .06 + y * .08)], .011, 6))
    P.add('acier', box((hx - .23, y0 + .016, hz - .34), (hx + .23, y0 + .024, hz - .08), .003)); P.add('orange', box((hx - .30, 1.83, hz + .075), (hx + .30, 1.87, hz + .082), .0))
    return P.done()
