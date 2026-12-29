"""Wheels: a rim is a dished face cut along its spokes, each edge folded back."""
from forme import *
TAU = 2 * math.pi
def face(r0, dish, spoke, n, depth=.035, crown=.012, tris=90, b=.0022):
    """one sector of a rim, turned n times. dish(r) height; spoke(r, a) < 0 on the metal, in metres (a: angle from the sector's middle)"""
    nr, na = 60, 72; r = np.linspace(.022, r0, nr); a = np.linspace(-math.pi / n, math.pi / n, na); R, A = np.meshgrid(r, a, indexing='ij'); V = np.c_[(R * np.cos(A)).ravel(), (R * np.sin(A)).ravel(), np.zeros(R.size)]
    i = (np.arange(nr - 1)[:, None] * na + np.arange(na - 1)).ravel(); T = np.vstack([np.c_[i, i + na, i + na + 1], np.c_[i, i + na + 1, i + 1]]); m = M(V, T)
    pol = lambda V: (np.hypot(V[:, 0], V[:, 1]), np.arctan2(V[:, 1], V[:, 0])); m = cut(m, spoke(*pol(V)))[0]
    def H(x, y): r = np.hypot(x, y); d = np.minimum(0, spoke(r, np.arctan2(y, x))); return dish(r) - crown * np.exp(d / .010)
    m.V[:, 2] = H(m.V[:, 0], m.V[:, 1]); m = thin(m, tris); x, y = m.V[:, 0], m.V[:, 1]; e = 5e-4; m.V[:, 2] = H(x, y); m.N = unit(np.c_[-(H(x + e, y) - H(x - e, y)) / (2 * e), -(H(x, y + e) - H(x, y - e)) / (2 * e), np.ones(len(x))])
    E = edge(m, False); an = np.arctan2(m.V[:, 1], m.V[:, 0]); lim = np.abs(np.abs(an) - math.pi / n) < 2e-3; keep = ~(lim[E[:, 0]] & lim[E[:, 1]])
    # the sector's own cut is not an edge
    f = M(m.V, m.T, m.N); global edge_; f2 = fold_(f, E[keep], b, depth); return join(*[f2.move(R=rot(2, k * TAU / n)) for k in range(n)])
def fold_(m, E, b, deep):
    if not len(E): return m
    o = np.zeros_like(m.V); d = unit(m.V[E[:, 1]] - m.V[E[:, 0]]); z = np.array([0, 0, 1.])
    for k in (0, 1): np.add.at(o, E[:, k], np.cross(d, z))
    u, i = np.unique(E, return_inverse=True); a, c = i.reshape(-1, 2).T; V, N, O = m.V[u], m.N[u], unit(o[u]); n = len(u); P1 = V + O * b - z * b; P2 = P1 - z * deep; T = []
    for r in ((0, 1), (2, 3)): A0, C0, A1, C1 = r[0] * n + a, r[0] * n + c, r[1] * n + a, r[1] * n + c; T += [np.c_[C0, A0, A1], np.c_[C0, A1, C1]]
    return join(m, M(np.vstack([V, P1, P1, P2]), np.vstack(T), np.vstack([N, unit(N * .5 + O), O, O])))
def seg(r, a, r0, w0, r1, w1, a0=0., a1=None):
    """a bar from (r0, angle a0) to (r1, a1), half-widths w0 -> w1"""
    a1 = a0 if a1 is None else a1; x, y = r * np.cos(a), r * np.sin(a); p, q = np.array([r0 * math.cos(a0), r0 * math.sin(a0)]), np.array([r1 * math.cos(a1), r1 * math.sin(a1)]); e = q - p; t = np.clip(((x - p[0]) * e[0] + (y - p[1]) * e[1]) / (e @ e), 0, 1)
    return np.hypot(x - p[0] - e[0] * t, y - p[1] - e[1] * t) - (w0 + (w1 - w0) * t)
def smin(k, a, b): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k / 4
def design(kind, r0):
    k = r0 / .203; hub = lambda r: r - .040 * k; lip = lambda r: (r0 - .007) - r
    if kind == 'cinq':       # five double spokes
        f = lambda r, a: smin(.022, smin(.018, np.minimum(seg(r, a, .03 * k, .013 * k, r0, .0095 * k, .10, .185), seg(r, a, .03 * k, .013 * k, r0, .0095 * k, -.10, -.185)), hub(r)), lip(r)); return 5, f, lambda r: .010 - .030 * np.maximum(0, 1 - r / (.6 * r0)) ** 1.6
    if kind == 'dix':        # ten fine spokes, in V
        f = lambda r, a: smin(.018, smin(.016, np.minimum(seg(r, a, .034 * k, .010 * k, r0, .006 * k, .0, .20), seg(r, a, .034 * k, .010 * k, r0, .006 * k, -.0, -.20)), hub(r)), lip(r)); return 7, f, lambda r: .012 - .034 * np.maximum(0, 1 - r / (.75 * r0)) ** 1.4
    if kind == 'aero':       # a nearly closed disc, slots
        def f(r, a): s = -seg(r, a, .095 * k, .008 * k, r0 * .90, .021 * k, .0, .16); return np.maximum(s, -9 * r)
        return 6, f, lambda r: .010 - .010 * (1 - r / r0)
    if kind == 'creux':      # the outer wheel of a pair: the same, turned inside out
        f = lambda r, a: -(np.hypot(r * np.cos(a) - .148 * k, r * np.sin(a)) - .0165 * k); return 8, f, lambda r: -.105 + .055 * sm(.085 * k, .050 * k, r) + .100 * sm(.168 * k, r0, r)
    if kind == 'tole':       # a van's steel wheel: round holes, a raised crown
        f = lambda r, a: -(np.hypot(r * np.cos(a) - .138 * k, r * np.sin(a)) - .0185 * k); return 9, f, lambda r: -.030 + .034 * bump(r, .098 * k, .030 * k) + .036 * sm(.165 * k, r0, r)
def wheel(kind='cinq', R=.316, tw=.205, rr=.203, near=True):
    """-> [(material, mesh)], the outer face toward +z, centred on the axle; tyre width along z"""
    n = 34 if near else 16; h = tw / 2; w = R - rr; s = [(rr - .004, h * .74), (rr + .006, h * .90), (rr + w * .28, h * 1.03), (rr + w * .55, h * 1.06), (rr + w * .82, h * .99), (R - .009, h * .87), (R, h * .70)]
    g = []
    if near:
        s = [(rr - .004, h * .74), (rr + .004, h * .88), (rr + .012, h * .93), (rr + w * .30, h * 1.03), (rr + w * .33, h * 1.045), (rr + w * .55, h * 1.06), (rr + w * .80, h * 1.0), (R - .014, h * .92), (R - .005, h * .83), (R, h * .68)]
        for q in (.30,): g += [(R, h * (q + .05)), (R - .007, h * (q + .035)), (R - .007, h * (q - .035)), (R, h * (q - .05))]
    prof = s + g + [(a, -b) for a, b in g[::-1]] + [(a, -b) for a, b in s[::-1]]; tyre = lathe([(a, b) for a, b in prof[::-1]], n, 2, 40)
    N, f, dish = design(kind, rr); zf = h * .70; out = [('pneu', tyre)]; steel = kind in ('tole', 'creux')
    rm = face(rr - .004, dish, f, N, .030, .010 if not steel else .003, 62 if near else 16); out.append(('jante', rm.move((0, 0, zf - .012))))
    lip = lathe([(rr - .028, -h * .8), (rr - .016, -.02), (rr - .012, zf - .02), (rr - .004, zf - .004), (rr + .005, zf + .003), (rr + .008, zf - .004), (rr + .004, zf - .014)], n, 2, 40); out.append(('jante', lip))
    out.append(('noir', lathe([(rr - .03, -h * .78), (.02, -h * .78)], 14 if near else 8, 2)))
    if near:
        dr = min(rr - .045, .135); out.append(('disque', lathe([(dr, -.022), (dr, .0), (dr * .56, .0), (dr * .54, .016), (.02, .016)], 32, 2, 30)))
        out.append(('frein', box((-.055, dr * .52, -.034), (.055, dr * 1.10, .022), .012).move(R=rot(2, -.9)))); c0 = zf - .012 + float(dish(np.array([.0]))[0])
        out.append(('noir', lathe([(.027, c0 - .01), (.027, c0 + .005), (.024, c0 + .008), (0, c0 + .009)], 16, 2, 30)))
        for i in range(5):
            a = i / 5 * TAU + .3; q = .058 if not steel else .072; z = zf - .012 + float(dish(np.array([q]))[0]); out.append(('acier', lathe([(.0085, -.012), (.0085, .004), (.0065, .008), (0, .008)], 6, 2, 20).move((q * math.cos(a), q * math.sin(a), z - .001))))
    return out
def seat_down(m, R, press=.007):
    """the tyre on the road: flat where it bears, a little wider above"""
    m = m.copy(); y = m.V[:, 1]; k = np.exp(-((y + R) / .05) ** 2); m.V[:, 2] *= 1 + .05 * k; f = y < -R + press; m.V[f, 1] = -R + press; m.N[f] = unit(m.N[f] * [1, .2, 1] + [0, -.2, 0]); return m
