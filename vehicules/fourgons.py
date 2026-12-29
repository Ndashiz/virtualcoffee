"""The two vans. BravoReno: a panel van, pressed steel. ICE CUBE: a chassis cab and
its insulated box; the box's doors and floor keep the courier's own measures (VAN_*
in index.html): he opens them by hand."""
from voitures import *

R_ = lambda x0, y0, x1, y1, r=.06: poly([(x0, y0, r), (x1, y0, r), (x1, y1, r), (x0, y1, r)], 4)
NOSE = dict(W=2.04, R=.352, arch=.415, tw=.225, rr=.212, rim='tole', roue='van', sill=.30, gb=1.32, belt=1.32, H=2.72, low=.62, flare=.020, van=True, ys=[(-3, 1.5), (3, 1.42)], tuck=.12, tum=.055, wbelt=.992, rtop=.15, kw=.74, tail=0., rdeck=.045, pipe=False, recess=False, fin=False)
def front(hl):
    """the face both share, measured back from the nose"""
    k = lambda P: [(p[0], p[1] + hl) for p in P]; q = lambda P: [(p[0] + hl, *p[1:]) for p in P]
    return dict(front=k([(.22, -.13), (.34, -.045), (.50, -.005), (.68, 0), (.88, -.012), (1.04, -.055), (1.18, -.14)]), bowf=.20, wind=k([(1.28, -.56), (1.5, -.75), (1.75, -.97), (2.0, -1.20), (2.2, -1.40), (2.4, -1.62)]), bowW=.16,
     hood=q([(-.60, 0), (-.66, .80, .05), (-.20, .70, .14), (-.095, .30, .5), (-.09, 0)]), ws=[(-.60 + hl, .855, .07), (-1.40 + hl, .765, .10)],
     head=[(.66, .865, .02), (.64, 1.02, .02), (.92, 1.13, .2), (1.36, 1.275, .03), (1.42, 1.24, .02), (1.26, 1.03, .15), (.96, .85, .06)], heads=[(.735, .945, .040), (.84, .965, .040)],
     grille=[(0, .735), (.52, .745, .03), (.585, 1.00, .03), (0, 1.02)], bars='lames', intake=[(0, .40), (.66, .41, .04), (.60, .57, .05), (0, .58)], ibars='lames', fog=[(.88, .46, .02), (.86, .62, .03), (1.02, .64, .03), (1.06, .50, .03)],
     door1=q([(-1.40, .52, .05), (-1.36, .80, .3), (-1.02, 1.16, .2), (-1.00, 1.34, .03), (-1.50, 2.04, .12), (-1.56, 2.115, .08), (-2.05, 2.14, .04), (-2.05, .52, .05)]), dlo=q([(-1.045, 1.375, .02), (-1.545, 2.015, .10), (-2.0, 2.045, .05), (-2.0, 1.375, .04)]), posts=[], bump=(hl - .62, .70), bby=.0, bmat='gris', lip=.09, plate=(.64, None), handle=[(hl - 1.90, 1.24)], mirror=(hl - 1.11, 1.60))

VANS = {
 'fourgon': dict(NOSE, **front(3.05), L=6.10, fa=.98, wb=3.70, deck=[(-3.2, 1.36), (0, 1.36), (2.2, 1.375), (2.40, 1.36), (2.65, 1.295), (2.86, 1.205), (2.97, 1.12), (3.1, .98)],
   rear=[(.25, -2.97), (.40, -3.03), (.60, -3.05), (1.0, -3.05), (1.4, -3.05)], bowr=.035, rbr=.10, back=[(1.0, -3.055), (1.5, -3.050), (2.0, -3.030), (2.3, -3.010), (2.6, -2.98)], bowB=.035, rback=.085, kb=1.,
   roof=[(1.72, 2.30), (1.45, 2.40), (1.0, 2.47), (.2, 2.52), (-1, 2.53), (-2.4, 2.52), (-3.05, 2.50)], rs=None, xmin=-99,
   # the cargo's flank: two blind windows and a long rib; the slide's rail
   press=[(R_(-.32, 1.42, .84, 2.10, .10), .012, .035), (R_(-1.62, 1.42, -.46, 2.10, .10), .012, .035), (R_(-2.78, 1.42, -1.76, 2.10, .10), .012, .035), (R_(-.60, .66, .84, 1.12, .08), .007, .05)],
   rpress=[(R_(.12, .74, .76, 1.12, .06), .012, .03), (R_(.10, 1.20, .78, 1.34, .05), .010, .03)],
   door2=[(.985, .50, .05), (.985, 2.17, .05), (-.40, 2.17, .05), (-.40, .50, .05)], gate=[(0, .66), (.845, .66, .04), (.86, 1.4, .5), (.805, 2.36, .07), (0, 2.37)], gated=.30, twin=True,
   tails=[(.885, .93, .02), (.885, 1.62, .02), (.98, 1.66, .02), (1.10, 1.62, .03), (1.11, 1.00, .03), (1.00, .92, .02)], split=5., rbump=(-2.62, .645), diff=.05, rocker=.16, rplate=.50),
 'cabine': dict(NOSE, **front(3.2), L=6.40, fa=1.08, wb=4.0, xmin=0., deck=[(0, 1.36), (2.35, 1.375), (2.55, 1.36), (2.80, 1.295), (3.01, 1.205), (3.12, 1.12), (3.25, .98)],
   rear=[(.25, 1.04), (.5, 1.02), (1.4, 1.02)], bowr=.02, rbr=.07, back=[(1.0, 1.02), (1.5, 1.02), (2.0, 1.03), (2.4, 1.05)], bowB=.02, rback=.09, kb=1., roof=[(1.87, 2.25), (1.62, 2.31), (1.3, 2.33), (1.0, 2.33)], rtop=.13, rs=None, door2=None, gate=None, tails=None, rbump=(-9, .5), rocker=.16, press=[]),
}
class Van(Car):
    def __init__(s, name, k=1., near=True): super().__init__(VANS[name], k, near)
    def van_fittings(s):
        c, P, near, hl, hw = s.c, s.P, s.near, s.hl, s.hw; x, y = c['mirror']; z = s.zAt(x, 1.42) + .155
        # tall mirrors: two glasses in one shell, on two arms
        f = lambda X, Y, Z: round_and(.035, round_and(.05, np.abs(Y - y) - .19, np.abs(Z - z) - .105), X - x - .075 + 3. * (Z - z) ** 2 + .8 * (Y - y) ** 2, x - .035 - X)
        k = Skin(f, (x - .07, y - .24, z - .15), (x + .12, y + .24, z + .15), .009); m = dress_(k, thin(whole(k), 170 if near else 44)); P.both('grain', m)
        for y0, y1 in ((y - .165, y - .085), (y - .065, y + .165)): P.both('glace', slab(R_(-.080, y0, .080, y1, .02), 0, .002, .001).move(R=rot(1, -math.pi / 2 + .06)).move((x - .0365, 0, z)))
        for a in (-.11, .10): P.both('grain', tube([(x + .02, y + a, s.zAt(x - .05, y + a * .7 - .06) - .03), (x + .025, y + a, z - .07)], .016, 6))
        P.both('ambre', box((x + .070, y - .03, z + .02), (x + .078, y - .012, z + .09), .002))
        for hx, hy in c['handle'] + ([(.86, 1.24)] if c.get('door2') else []):
            zz = s.zAt(hx, hy); P.both('noir', box((hx - .075, hy - .045, zz - .02), (hx + .06, hy + .045, zz + .0015), .02 * 0 + .003)); P.both('grain', bar([(hx + u, hy, s.zAt(hx + u, hy) + .006 + .022 * (1 - abs(u / .085) ** 4)) for u in np.linspace(-.085, .085, 7)], .014, .008))
        F = s.F; bw = c['bowW']; x0 = c['ws'][0][0]
        def on(xx, zz, up): xx -= bw * (zz / .7) ** 2; return (xx, float(yTop(F, xx, zz)) + up, zz)
        for a, b, p in (((x0 - .05, -.74), (x0 - .10, .02), (x0 + .05, -.60)), ((x0 - .05, 0), (x0 - .12, .72), (x0 + .05, .12))):
            q = [on(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, .010) for t in np.linspace(0, 1, 7 if near else 3)]; P.add('caoutchouc', tube(q, .006, 4)); P.add('grain', tube([on(*p, .012), on((p[0] + (a[0] + b[0]) / 2) / 2, (p[1] + (a[1] + b[1]) / 2) / 2, .032), on((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .022)], [.011, .008, .006], 5 if near else 3))
        V = []; zs = np.linspace(-1, 1, 13) * (c['ws'][0][1] - .03)
        for zz in zs: e = .036 * (1 - (abs(zz) / c['ws'][0][1]) ** 6) + .004; V += [on(x0 + .05 + e, zz, .002), on(x0 + .05 - e, zz, .002)]
        T = [t for i in range(12) for t in ((2 * i, 2 * i + 1, 2 * i + 2), (2 * i + 1, 2 * i + 3, 2 * i + 2))]; m = M(V, T); g = m.flat(60)
        if g.N[:, 1].mean() < 0: m.T = m.T[:, ::-1].copy(); g = m.flat(60)
        P.add('grain', g)
        # the side rubbing strip
        if c.get('door2'):
            for u0, u1 in ((c['door1'][-1][0] + .01 - .0, .995), (.975, -.39), (-.41, s.F.ax[1] + .47), (s.F.ax[1] - .47, -2.60)):
                u0, u1 = max(u0, u1), min(u0, u1)
                if u0 - u1 > .1: q = np.linspace(u0 - .012, u1 + .012, 5); P.both('gris', bar([(u, .70, s.zAt(u, .70) + .004) for u in q], .055, .010))
    def extra(s):
        if not s.c.get('gate'): return
        c, P, near, hl = s.c, s.P, s.near, s.hl; xr = lambda y, z: s.xAt(y, z, False)
        # hinges on the outer edge, steel, 3 cm proud, and their check straps
        for y in (.86, 1.52, 2.20):
            z = .855 - max(0, y - 1.4) * .055; x = xr(y, z); P.both('gris', tube([(x - .012, y - .06, z + .012), (x - .012, y + .06, z + .012)], .017, 8)); P.both('gris', box((x - .016, y - .035, z - .13), (x + .004, y + .035, z + .005), .006)); P.both('gris', box((x - .012, y - .03, z + .01), (x + .02, y + .03, z + .065), .006))
        # the handle in its hollow, the lock, the high stop lamp, the lights of the plate, the camera
        x = xr(1.06, .10); P.add('noir', box((x - .004, .985, .045), (x + .02, 1.135, .125), .004)); P.add('grain', box((x - .026, 1.0, .062), (x - .008, 1.12, .102), .008)); P.add('acier', lathe([(.012, .01), (.012, -.006), (0, -.007)][::-1], 10, 0).move((x, .955, .085)))
        x = xr(2.40, .0) if s.F(-hl + .12, 2.42, 0.) < 0 else -hl + .1; P.add('noir', box((x - .022, 2.395, -.20), (x + .05, 2.435, .20), .008)); P.add('stop', box((x - .026, 2.403, -.17), (x - .018, 2.427, .17), .002))
        P.add('grain', box((x - .030, 2.385, -.022), (x, 2.400, .022), .004))
        # rain gutter over the doors, the central rubber, the step
        P.add('caoutchouc', tube([(xr(y, .0) - .002, y, 0) for y in np.linspace(.68, 2.35, 9)], .0065, 5))
        P.add('grain', box((-hl - .055, .545, -.52), (-hl + .10, .575, .52), .008))
        for q in np.linspace(-.46, .46, 13 if near else 5): P.add('noir', box((-hl - .045, .574, q - .012), (-hl + .02, .580, q + .012), .001))
        P.add('noir', box((-hl - .060, .415, -.272), (-hl - .01, .547, .272), .006))       # the plate's holder, clear of the step
        for z in (-.40, .40): P.add('noir', box((-hl - .058, .40, z - .10), (-hl - .02, .50, z + .10), .01))
        # exhaust, tow hook, mud flaps
        P.add('acier', tube([(-hl + .10, .30, -.62), (-hl + .6, .30, -.62), (-1.9, .33, -.45)], .032, 8)); P.both('caoutchouc', box((s.F.ax[1] - .50, .14, .72), (s.F.ax[1] - .488, .46, .95), .003))
        # the electrician's roof: two rails, three bars, a ladder, the conduit tube
        zr = .74; top = lambda x, z: float(yTop(s.F, x, z)); n = 8 if near else 5
        for x in (.75, -.75, -2.45):
            for q in (-zr, zr): P.add('acier', box((x - .03, top(x, zr) - .01, q - .03), (x + .03, 2.64, q + .03), .006))
            P.add('alu', box((x - .025, 2.62, -.86), (x + .025, 2.655, .86), .008)); P.both('noir', box((x - .027, 2.615, .855), (x + .027, 2.66, .872), .006))
        for z in (.12, .50): P.add('alu', box((-2.75, 2.655, z - .014), (1.05, 2.725, z + .014), .005))
        for i in range(13 if near else 7): x = -2.62 + i * 3.55 / (12 if near else 6); P.add('alu', tube([(x, 2.690, .12), (x, 2.690, .50)], .015, n))
        P.add('pvc', lathe([(.062, -1.55), (.066, -1.55), (.066, 1.55), (.062, 1.55)], 18 if near else 10, 0, 30).move((-.85, 2.725, -.42)))
        for e in (-1.56, 1.50): P.add('noir', lathe([(0, 0), (.070, 0), (.070, .06), (0, .06)], 18 if near else 10, 0, 30).move((-.85 + e, 2.725, -.42)))
        for x in (.75, -.75, -2.45) if near else ():
            for z in (.31, -.42): P.add('orange', box((x - .016, 2.650, z - (.215 if z > 0 else .078)), (x + .016, 2.735 if z > 0 else 2.798, z - (.208 if z > 0 else .072)), .002)); P.add('orange', box((x - .016, 2.650, z + (.208 if z > 0 else .072)), (x + .016, 2.735 if z > 0 else 2.798, z + (.215 if z > 0 else .078)), .002)); P.add('orange', box((x - .016, 2.727 if z > 0 else 2.792, z - (.215 if z > 0 else .078)), (x + .016, 2.735 if z > 0 else 2.800, z + (.215 if z > 0 else .078)), .002))
        # the slide's rail on the right flank
        z = s.zAt(-1.3, 1.28); P.both('noir', box((-2.35, 1.262, z - .02), (-.42, 1.290, z + .004), .003))
