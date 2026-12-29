"""What one sees through the glass: seats, dashboard, wheel, lining, people."""
from voitures import *
def smooth(k, *f):
    a = f[0]
    for b in f[1:]: h = np.maximum(k - np.abs(a - b), 0) / k; a = np.minimum(a, b) - h * h * k / 4
    return a
def rbox(X, Y, Z, a, b, c, r): return round_and(r, np.abs(X) - a, np.abs(Y) - b, np.abs(Z) - c)
def ell(X, Y, Z, a, b, c): q = np.sqrt((X / a) ** 2 + (Y / b) ** 2 + (Z / c) ** 2); return (q - 1) * min(a, b, c)
def cap(X, Y, Z, A, B, r0, r1):
    A, B = np.array(A), np.array(B); e = B - A; t = np.clip(((X - A[0]) * e[0] + (Y - A[1]) * e[1] + (Z - A[2]) * e[2]) / (e @ e), 0, 1); return np.sqrt((X - A[0] - e[0] * t) ** 2 + (Y - A[1] - e[1] * t) ** 2 + (Z - A[2] - e[2] * t) ** 2) - (r0 + (r1 - r0) * t)
def solid(f, lo, hi, h, n): k = Skin(f, lo, hi, h); return dress_(k, thin(whole(k), n))
def seat(w=.25, n=330, bench=False):
    """origin: where the back meets the cushion, on the middle line"""
    c, s = math.cos(.36), math.sin(.36)
    def f(X, Y, Z):
        a = np.abs(Z); q = a if not bench else np.minimum(np.abs(a - w * .52), 9)
        cu = rbox(X - .22, Y + .03 - .10 * (X - .2) - .06 * np.maximum(0, (q if not bench else a) - w + .07), Z, .25, .075, w, .05); u, v = (X + .02) * c + (Y - .30) * s, -(X + .02) * s + (Y - .30) * c     # the back, leaning
        bk = rbox(u + .02 + .05 * (v + .1) ** 2 - .10 * np.maximum(0, a - w + .06), v, Z, .055, .33, w * (1 if bench else 1 - .10 * 0) - .05 * np.maximum(0, v), .045)
        H = [rbox(u + .015, v - .43, Z - z, .042, .085, .125, .040) for z in ((-w * .55, w * .55) if bench else (0,))]; g = .004 * np.cos(np.clip(a / w * 9, 0, 14))
        return smooth(.03, cu + g, bk + g, *[smooth(.01, *H)])
    return solid(f, (-.42, -.16, -w - .06), (.55, .86, w + .06), .02 if not bench else .026, n)
def person(cap_=False, n=900, wheel_=True):
    """somebody at the wheel, hips at the seat's origin: skin, hair, coat"""
    hx, hy = .02, .66; hd = lambda X, Y, Z: smooth(.05, ell(X - hx - .01, Y - hy - .02, Z, .098, .118, .076), ell(X - hx - .035, Y - hy + .055, Z, .066, .070, .055), cap(X, Y, Z, (hx - .03, hy - .20, 0), (hx - .012, hy - .06, 0), .056, .052), ell(X - hx - .108, Y - hy + .012, Z, .020, .026, .014))
    skin = solid(hd, (-.16, .44, -.12), (.20, .82, .12), .011, n // 4)
    hr = lambda X, Y, Z: np.maximum(ell(X - hx + .004, Y - hy - .034, Z, .108, .120, .086), -(ell(X - hx - .075, Y - hy + .035, Z, .10, .115, .10))) if not cap_ else np.minimum(round_and(.02, ell(X - hx - .004, Y - hy - .060, Z, .118, .085, .096), hy + .055 - Y), rbox(X - hx - .125, Y - hy - .062 + .25 * (X - hx - .1), Z, .050, .005, .066, .004))
    hair = solid(hr, (-.16, .48, -.13), (.24, .86, .13), .010, n // 6)
    def t(X, Y, Z):
        a = smooth(.10, cap(X, Y, Z, (-.02, .10, 0), (-.075, .34, 0), .150, .155), cap(X, Y, Z, (-.055, .43, -.13), (-.055, .43, .13), .068, .068))
        for s in (-1, 1):
            e = (.13, .17, s * .27) if wheel_ else (.08, .14, s * .25); h = (.36, .27, s * .15) if wheel_ else (.28, .06, s * .10); a = smooth(.05, a, cap(X, Y, Z, (-.055, .42, s * .17), e, .058, .046), cap(X, Y, Z, e, h, .044, .034)); a = smooth(.06, a, cap(X, Y, Z, (.02, .05, s * .09), (.42, .10, s * .11), .085, .062))
        return a
    coat = solid(t, (-.28, -.10, -.36), (.52, .54, .36), .019, n // 2)
    hands = join(*[lathe([(0, -.05), (.036, -.03), (.040, .01), (0, .05)], 8, 0, 60).move((.385, .285, s * .15)) for s in (-1, 1)]) if wheel_ else None
    P = Parts(); P.add('peau', skin, *([hands] if hands else [])); P.add('uniforme' if cap_ else 'cheveux', hair); P.add('uniforme' if cap_ else 'manteau', coat)
    if cap_: P.add('jaune', box((-.232, .20, -.13), (-.215, .24, .13), .004))
    return P.done()
def steering(n=24):
    P = Parts(); a = np.arange(n) / n * 2 * math.pi; P.add('garniture', tube(np.c_[np.cos(a) * 0, np.cos(a) * .180, np.sin(a) * .185], .0145, 7, closed=True)); P.add('garniture', solid(lambda X, Y, Z: rbox(X - .025, Y + .010, Z, .028, .058, .072, .025), (-.03, -.10, -.10), (.08, .08, .10), .012, 90))
    for z, y in ((-.18, -.01), (.18, -.01), (0, -.178)): P.add('laque', tube([(.022, -.01 * (y > -.1) - .04 * (y < -.1), z * .3), (.004, y, z)], .012, 5))
    P.add('noir', tube([(.03, -.01, 0), (.30, -.09, 0)], .032, 7)); return P.done()
def cabin(C, van=False):
    """the lining and the furniture of a car; seats, wheel and people are pieces of their own, set by places()"""
    c, F, P, hl, hw = C.c, C.F, Parts(), C.hl, C.hw; fl = c['sill'] + .07; b = c['belt']; W = c['wbelt'] - .07
    d = C.dark; d = cut(d, fl - d.V[:, 1])[0]; d = cut(d, d.V[:, 0] - (c['ws'][0][0] + .02))[0]
    if van: d = cut(d, (c['door1'][-1][0] - .10) - d.V[:, 0])[0]
    top = c['gb'] + .28 if c.get('gb') else 1.21; up, lo = cut(d, top - d.V[:, 1])
    for m, mat, q in ((lo, 'garniture', .22), (up, 'ciel', .20)):
        if len(m.T): P.both(mat, C.slim(m, q, -.045).flip())
    x1 = c['ws'][0][0] - .02; x0 = -hl + .22 if not van else c['door1'][-1][0] - .10
    P.add('tapis', M([(x0, fl, -W), (x1, fl, -W), (x1, fl, W), (x0, fl, W)], [(0, 2, 1), (0, 3, 2)], np.tile([0, 1., 0], (4, 1))))
    yd = b + .015; xs = places(C, van)['volant'][0]
    def dash(X, Y, Z):
        q = np.abs(Z) - W + .01; t = round_and(.05, Y - yd - .03 * np.exp(-((Z + .36) / .20) ** 2) + .05 * (X - xs - .15), xs + .10 + .55 * np.maximum(0, yd - .16 - Y) - .05 * np.exp(-((Z + .36) / .20) ** 2) - X, X - x1 - .03, q, fl + .2 - Y); return t
    m = solid(dash, (xs - .05, fl + .15, -W - .03), (x1 + .10, yd + .10, W + .03), .025, 420); P.add('garniture', m)
    P.add('ecran', box((xs + .06, yd - .02, -.115), (xs + .075, yd + .115, .125), .006)); P.add('ecran', box((xs + .078, yd - .03, -.47), (xs + .088, yd + .045, -.25), .004))
    for z in (-W + .10, W - .10): P.add('chrome', box((xs + .098, yd - .10, z - .06), (xs + .108, yd - .045, z + .06), .008))
    P.add('garniture', box((xs - .62, fl, -.11), (xs + .16, fl + .30, .11), .05)); P.add('laque', tube([(xs - .10, fl + .28, 0), (xs - .13, fl + .40, 0)], .020, 7))
    (xw, zw, _), (xt, zt, _) = c['ws']; yt = float(yTop(F, xt + .10, 0.)) - .075; P.add('garniture', solid(lambda X, Y, Z: rbox(X - xt - .03, Y - yt, Z, .018, .032, .12, .016), (xt - .02, yt - .05, -.15), (xt + .09, yt + .05, .15), .010, 80)); P.add('noir', box((xt + .06, yt + .015, -.05), (xt + .13, yt + .06, .05), .01))
    for s in (-1, 1):                                     # sun visors, belts, door pulls
        yv = float(yTop(F, xt + .005, .52)) - .060; P.add('ciel', box((xt - .135, yv, s * .36 - .16), (xt - .005, yv + .013, s * .36 + .16), .005))
    if not van:
        pb = c['posts'][0]; P.both('noir', strip_z(C, pb, top)); xr = places(C, van)['banquette'][0]; ys = b + .02
        V = [(-hl + .17, ys, -W + .06), (xr - .22, ys, -W + .02), (xr - .22, ys, W - .02), (-hl + .17, ys, W - .06)]
        if c.get('rs') and c.get('kb', .9) < .6: V[0], V[3] = (c['rs'][1][0] + .02, ys, -W + .08), (c['rs'][1][0] + .02, ys, W - .08)
        P.add('tapis', M(V, [(0, 2, 1), (0, 3, 2)], np.tile([0, 1., 0], (4, 1))))
        for h in (0, 1):                                  # the belts, front and rear, down from their posts
            xb = pb - .05 if not h else xr - .20; q = [(xb, b + .36, W - .085 - .03 * h), (xb + .03, b + .10, W - .055), (xb + .05, b - .16, W - .045)]; w = .023
            V = [v for a in q for v in ((a[0] - w, a[1], a[2]), (a[0] + w, a[1], a[2]))]; T = [t for i in range(2) for t in ((2 * i, 2 * i + 1, 2 * i + 2), (2 * i + 1, 2 * i + 3, 2 * i + 2))]
            for f in (-1, 1): P.both('noir', M(np.array(V) + [0, 0, f * .001], T, np.tile([0, 0, float(f)], (6, 1))))
        if c.get('rs'):                                   # the heated rear screen's wires
            (xa, _, za, _), (xo, _, zo, _) = c['rs'][:2]
            for t in np.linspace(.24, .90, 10):
                xx = xa + (xo - xa) * t; hw_ = (za + (zo - za) * t) - .07; e = .0008; V, T = [], []
                for z in np.linspace(-hw_, hw_, 9):
                    for u in (-e, e): V.append((xx + u, float(yTop(F, xx + u, abs(z))) - .010, z))
                for i in range(8): T += [(2 * i, 2 * i + 1, 2 * i + 2), (2 * i + 1, 2 * i + 3, 2 * i + 2)]
                P.add('sac', M(V, T, np.tile([-.5, .87, 0], (18, 1))))
        P.both('garniture', box((pb + .16, b - .20, W - .055), (pb + .62, b - .15, W + .02), .02))
    else:
        P.add('ciel', M([(x0 + .01, fl, -W), (x0 + .01, fl, W), (x0 + .01, 2.15, W - .05), (x0 + .01, 2.15, -W + .05)], [(0, 1, 2), (0, 2, 3)], np.tile([1., 0, 0], (4, 1))))
    return P.done()
def strip_z(C, x, top):
    q = np.linspace(C.c['belt'] - .25, top + .06, 6); V = []
    for y in q: z = C.zAt(x - .02, y) - .075; V += [(x - .045, y, z), (x + .0, y, z)]
    m = M(V, [t for i in range(5) for t in ((2 * i, 2 * i + 1, 2 * i + 2), (2 * i + 1, 2 * i + 3, 2 * i + 2))]); g = m.flat(60)
    if g.N[:, 2].mean() < 0: m.T = m.T[:, ::-1].copy(); g = m.flat(60)
    return g
def places(C, van=False):
    c = C.c; fl = c['sill'] + .07; x = (c['posts'][0] + .06) if not van else c['door1'][-1][0] + .26; y = max(fl + .27, c['belt'] - (.41 if not van else .36)); z = .37 if not van else .52
    return dict(siege=(x, y, z), volant=(x + (.46 if not van else .50), c['belt'] - .02, -z), banquette=(c['posts'][1] + .16 if not van else 0, y + .02, 0))
def things():
    """what people leave in a car"""
    T = {}; P = Parts()                                   # a child's seat
    P.add('garniture', solid(lambda X, Y, Z: smooth(.04, rbox(X - .10, Y - .06, Z, .17, .06, .20, .04), rbox(X + .06 + .3 * (Y - .3), Y - .32, Z, .045, .28, .20 - .0 * Y, .04), rbox(X - .02 + .3 * (Y - .3), Y - .30, np.abs(Z) - .19, .10, .22, .025, .024)), (-.26, -.03, -.25), (.32, .66, .25), .02, 320)); P.add('rougepeint', solid(lambda X, Y, Z: rbox(X - .03 + .3 * (Y - .3), Y - .28, Z, .02, .20, .12, .018), (-.16, .04, -.16), (.20, .54, .16), .02, 60)); T['enfant'] = P.done()
    P = Parts(); P.add('caisse_carton', box((-.17, 0, -.24), (.17, .24, .24), .004)); P.add('ciel', box((-.03, .2402, -.24), (.03, .2412, .24), .0)); T['carton'] = P.done()
    P = Parts(); P.add('sac', solid(lambda X, Y, Z: smooth(.05, ell(X, Y - .15, Z, .13, .17, .20), rbox(X, Y - .09, Z, .11, .09, .19, .05)), (-.17, -.02, -.24), (.17, .36, .24), .018, 220)); P.add('garniture', tube([(-.02, .28, -.09), (0, .40, -.05), (0, .40, .05), (-.02, .28, .09)], .008, 5)); T['sac'] = P.done()
    P = Parts(); P.add('manteau', solid(lambda X, Y, Z: smooth(.05, ell(X, Y - .05 - .02 * np.sin(Z * 22), Z, .19, .055, .24), ell(X + .08, Y - .08, Z - .10, .09, .05, .16)), (-.24, -.03, -.30), (.24, .18, .30), .02, 220)); T['veste'] = P.done()
    P = Parts(); P.add('hivis', solid(lambda X, Y, Z: ell(X, Y - .02 - .012 * np.sin(Z * 30 + X * 20), Z, .14, .028, .24), (-.18, -.03, -.28), (.18, .08, .28), .016, 160)); P.add('alu', box((-.02, .035, -.20), (.02, .048, .20), .003)); T['gilet'] = P.done()
    P = Parts(); P.add('blanc', solid(lambda X, Y, Z: round_and(.02, round_and(.03, np.abs(X) - .075 + .25 * Y, np.abs(Z) - .24 + .15 * Y), np.abs(Y - .07) - .055), (-.12, -.02, -.29), (.12, .16, .29), .012, 160)); P.add('noir', box((-.09, -.012, -.25), (.09, .018, .25), .006))     # a taxi's sign
    w = word('TAXI', .062); c = float(w.V[:, 0].max()) / 2
    for f in (1, -1): V = np.c_[f * (.0585 - .25 * (w.V[:, 1] + .045 - .045) + .0 + .001), w.V[:, 1] + .045, -f * (w.V[:, 0] - c)]; m = M(V, w.T).flat(20); n = np.cross(m.V[m.T[:, 1]] - m.V[m.T[:, 0]], m.V[m.T[:, 2]] - m.V[m.T[:, 0]]); P.add('laque', m)
    T['taxi'] = P.done()
    P = Parts(); P.add('bleu', box((-.004, 0, -.055), (.004, .15, .055), .0)); P.add('blanc', box((-.002, .03, -.04), (.0055, .10, .04), .0)); T['disque'] = Parts.done(P)
    for q in T['disque'].values(): q.V[:, 0] -= q.V[:, 1] * .45
    P = Parts(); x, z = 2.75, 1.27; P.add('blanc', box((x - .13, .05, z - .19), (x + .13, 1.42, z + .19), .03)); P.add('gris', box((x - .17, 0, z - .23), (x + .17, .055, z + .23), .01)); P.add('laque', box((x - .136, 1.02, z - .13), (x - .126, 1.32, z + .13), .004)); P.add('tube', box((x - .1385, 1.22, z - .09), (x - .1355, 1.235, z + .09), 0)); P.add('bleu', box((x - .134, .30, z - .15), (x - .128, .86, z + .15), .002)); P.add('noir', box((x - .165, .90, z + .04), (x - .12, .98, z + .12), .012))     # the car's charger and its cable
    q = [(x - .16, .93, z + .08), (x - .30, .70, z + .09), (x - .42, .12, z + .06), (x - .60, .016, z + .02), (1.6, .014, z + .12), (.8, .014, z - .02), (0, .014, z + .10), (-.8, .014, z + .02), (-1.22, .05, z - .06), (-1.38, .45, z - .20), (-1.41, .80, z - .28), (-1.41, .885, z - .33), (-1.41, .885, z - .39)]
    P.add('caoutchouc', tube(q, .011, 6)); P.add('noir', tube([(-1.41, .87, z - .27), (-1.41, .885, z - .375)], [.026, .034], 9)); T['borne'] = P.done(); return T
