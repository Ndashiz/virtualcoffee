"""The cars: what each is, and how one is made of panels."""
from forme import *
from roues import wheel

# what a piece is made of: a name of PAL (vehicules.py), 'paint', or a glass
class Parts:
    def __init__(s): s.p = {}
    def add(s, mat, *A):
        for a in A:
            if a is not None and len(a.T): s.p.setdefault(mat, []).append(a)
    def both(s, mat, *A):
        for a in A:
            if a is not None and len(a.T): s.add(mat, a, a.mirror())
    def done(s): return {k: join(*v) for k, v in s.p.items()}

CARS = {
 'citadine': dict(L=4.05, W=1.76, fa=.80, wb=2.56, R=.316, arch=.362, tw=.195, rr=.203, rim='cinq', sill=.20, belt=.93, ys=[(-2, .85), (-1, .82), (1.0, .775), (2, .70)],
   deck=[(-2.05, .965), (-1.2, .985), (0, .985), (1.0, 1.0), (1.16, .99), (1.45, .95), (1.72, .885), (1.90, .80), (2.05, .68)],
   front=[(.14, 1.86), (.22, 1.95), (.34, 2.005), (.48, 2.022), (.62, 2.012), (.74, 1.975), (.86, 1.90)], bowf=.16,
   rear=[(.18, -1.90), (.28, -1.98), (.45, -2.022), (.56, -2.018), (.64, -1.975), (.95, -1.945), (1.05, -1.935)], bowr=.10,
   wind=[(.95, 1.17), (1.1, .905), (1.25, .60), (1.36, .35), (1.45, .10)], bowW=.17,
   back=[(.93, -1.94), (1.05, -1.90), (1.2, -1.83), (1.32, -1.765), (1.42, -1.70)], bowB=.09,
   roof=[(.45, 1.385), (.2, 1.425), (-.2, 1.447), (-.7, 1.438), (-1.2, 1.412), (-1.7, 1.37)], wbelt=.805, tum=.33, tail=.07, spoiler=-1.80,
   dlo=[(.84, .965, .02), (.78, 1.0, .02), (.33, 1.322, .10), (-.10, 1.355, .3), (-1.02, 1.325, .3), (-1.40, 1.20, .06), (-1.26, 1.035, .05), (-.2, .985, .9)], posts=[-.27, -1.04],
   door1=[(.80, .30, .05), (.86, .60, .3), (.855, .93, .03), (.32, 1.358, .1), (-.10, 1.392, .3), (-.27, 1.394, .01), (-.27, .30, .05)],
   door2=[(-.274, .30, .05), (-.274, 1.394, .01), (-1.02, 1.365, .3), (-1.27, 1.27, .08), (-1.22, .95, .12), (-1.0, .74, .16), (-.86, .52, .3), (-.80, .30, .06)],
   ws=[(1.13, .70, .06), (.33, .545, .09)], rs=[(-1.76, 1.325, .55, .05), (-1.90, 1.045, .655, .07)],
   hood=[(1.17, .0), (1.13, .72, .05), (1.55, .735, .3), (1.84, .60, .12), (1.925, .30, .5), (1.935, 0)],
   head=[(.50, .628, .015), (.49, .690, .015), (.80, .752, .2), (1.30, .815, .02), (1.35, .800, .01), (1.10, .700, .15), (.82, .628, .06)], heads=[(.575, .668, .030), (.665, .676, .030)],
   tails=[(.36, .800, .012), (.36, .872, .012), (.80, .918, .2), (1.20, .935, .02), (1.21, .905, .02), (1.06, .800, .10), (.80, .775, .1)],
   gate=[(0, 1.345), (.575, 1.330, .03), (.70, .98, .1), (.655, .80, .05), (.60, .555, .06), (0, .545)],
   grille=[(0, .628), (.455, .632, .012), (.455, .676, .012), (0, .672)], intake=[(0, .285), (.60, .300, .03), (.50, .475, .05), (0, .485)], bars='nid',
   fog=[(.80, .315, .02), (.74, .485, .03), (.90, .50, .03), (.95, .36, .03)], bump=(1.50, .705), rbump=(-1.72, .70), plate=(.565, .355), rplate=.665, handle=[(-.17, .845), (-1.03, .865)], pillar3=True),
 'berline': dict(L=4.72, W=1.84, fa=.84, wb=2.84, R=.332, arch=.378, tw=.225, rr=.226, rim='dix', sill=.19, belt=.94, ys=[(-2.3, .875), (-1, .835), (1.2, .785), (2.3, .70)],
   deck=[(-2.40, 1.035), (-2.25, 1.045), (-1.9, 1.04), (-1.4, 1.01), (0, .985), (1.2, .995), (1.40, .985), (1.75, .94), (2.05, .875), (2.24, .795), (2.40, .67)],
   front=[(.14, 2.19), (.22, 2.29), (.34, 2.345), (.48, 2.362), (.62, 2.354), (.74, 2.32), (.86, 2.24)], bowf=.18,
   rear=[(.18, -2.23), (.28, -2.315), (.45, -2.362), (.57, -2.355), (.66, -2.30), (.88, -2.27), (1.0, -2.305), (1.1, -2.33)], bowr=.13,
   wind=[(.95, 1.41), (1.1, 1.13), (1.25, .81), (1.36, .55), (1.44, .28)], bowW=.18, back=[(.98, -1.92), (1.1, -1.66), (1.22, -1.36), (1.33, -1.03), (1.42, -.68)], bowB=.10, kb=.42,
   roof=[(.55, 1.385), (.3, 1.422), (-.1, 1.442), (-.5, 1.432), (-.9, 1.395), (-1.3, 1.33)], wbelt=.835, tum=.36, tail=.06,
   dlo=[(1.07, .975, .02), (1.0, 1.01, .02), (.53, 1.322, .10), (.10, 1.348, .3), (-.60, 1.325, .4), (-1.10, 1.195, .3), (-1.40, 1.075, .02), (-1.25, 1.035, .06), (0, .99, .9)], posts=[-.05, -.90],
   door1=[(1.02, .29, .05), (1.09, .60, .3), (1.09, .94, .03), (.52, 1.356, .1), (.10, 1.385, .3), (-.05, 1.388, .01), (-.05, .29, .05)],
   door2=[(-.054, .29, .05), (-.054, 1.388, .01), (-.60, 1.36, .3), (-1.02, 1.262, .10), (-1.12, 1.00, .12), (-1.00, .78, .16), (-.86, .55, .3), (-.79, .29, .06)],
   ws=[(1.37, .72, .06), (.50, .535, .09)], rs=[(-.80, 1.345, .50, .05), (-1.83, 1.055, .62, .07)], rwiper=False, finx=-.72,
   hood=[(1.42, 0), (1.37, .74, .05), (2.14, .63, .12), (2.25, .30, .5), (2.265, 0)],
   head=[(.47, .650, .012), (.47, .712, .012), (.82, .765, .2), (1.36, .835, .015), (1.40, .820, .01), (1.12, .725, .15), (.84, .648, .05)], heads=[(.555, .685, .028), (.645, .692, .028)],
   tails=[(.37, .845, .012), (.37, .905, .012), (.80, .945, .2), (1.28, .955, .02), (1.30, .925, .02), (1.08, .845, .10), (.80, .822, .1)], split=.66,
   gate=[(0, 1.35), (.655, 1.35, .02), (.66, .93, .1), (.62, .62, .06), (0, .61)], gated=.55,
   grille=[(0, .520), (.42, .530, .03), (.50, .700, .03), (0, .715)], bars='nid', shine=True, intake=[(0, .275), (.66, .285, .03), (.60, .400, .04), (0, .405)],
   fog=None, bump=(1.83, .72), rbump=(-1.99, .76), plate=(.47, .35), rplate=.755, handle=[(.05, .868), (-.80, .885)]),
 'suv': dict(L=4.50, W=1.87, fa=.87, wb=2.68, R=.355, arch=.405, tw=.235, rr=.229, rim='cinq', sill=.27, belt=1.06, gb=1.05, H=1.9, low=.56, flare=.03, ys=[(-2.2, .99), (-1, .95), (1, .905), (2.2, .85)], clad=.045, rocker=.12, lip=.10, diff=.16,
   deck=[(-2.30, 1.105), (-1.3, 1.115), (0, 1.115), (1.0, 1.135), (1.14, 1.13), (1.5, 1.10), (1.85, 1.045), (2.06, .965), (2.18, .88), (2.30, .74)],
   front=[(.20, 2.06), (.30, 2.17), (.42, 2.228), (.58, 2.252), (.76, 2.245), (.90, 2.205), (1.02, 2.12)], bowf=.16,
   rear=[(.24, -2.11), (.35, -2.20), (.52, -2.252), (.67, -2.245), (.76, -2.195), (1.0, -2.165), (1.18, -2.15)], bowr=.09,
   wind=[(1.07, 1.17), (1.2, .94), (1.35, .65), (1.5, .35), (1.62, .07)], bowW=.17, back=[(1.05, -2.165), (1.2, -2.10), (1.35, -2.02), (1.48, -1.94), (1.60, -1.86)], bowB=.08,
   roof=[(.4, 1.565), (.15, 1.612), (-.3, 1.645), (-.8, 1.642), (-1.4, 1.615), (-1.9, 1.575)], wbelt=.85, tum=.30, tail=.06, spoiler=-1.98,
   dlo=[(.87, 1.095, .02), (.81, 1.13, .02), (.33, 1.50, .10), (-.10, 1.54, .3), (-1.05, 1.515, .3), (-1.55, 1.395, .06), (-1.40, 1.19, .06), (-.2, 1.115, .9)], posts=[-.24, -1.10],
   door1=[(.86, .42, .05), (.925, .72, .3), (.915, 1.06, .03), (.32, 1.537, .1), (-.10, 1.578, .3), (-.24, 1.580, .01), (-.24, .42, .05)],
   door2=[(-.244, .42, .05), (-.244, 1.580, .01), (-1.05, 1.553, .3), (-1.38, 1.460, .08), (-1.32, 1.10, .12), (-1.07, .87, .16), (-.88, .64, .3), (-.80, .42, .06)],
   ws=[(1.13, .745, .06), (.33, .575, .09)], rs=[(-1.93, 1.525, .58, .05), (-2.12, 1.185, .69, .07)],
   hood=[(1.18, 0), (1.13, .77, .05), (1.97, .66, .12), (2.08, .30, .5), (2.095, 0)],
   head=[(.51, .775, .015), (.50, .850, .015), (.82, .905, .2), (1.26, .950, .02), (1.30, .930, .01), (1.10, .845, .15), (.84, .770, .06)], heads=[(.59, .815, .032), (.685, .820, .032)],
   tails=[(.52, .885, .015), (.52, .985, .015), (.86, 1.045, .2), (1.16, 1.065, .02), (1.18, 1.02, .02), (1.05, .895, .10), (.82, .865, .1)], split=.70,
   gate=[(0, 1.545), (.615, 1.525, .03), (.745, 1.15, .1), (.695, .92, .05), (.635, .665, .06), (0, .655)],
   grille=[(0, .665), (.44, .672, .03), (.475, .845, .02), (0, .850)], bars='vert', shine=True, intake=[(0, .385), (.62, .395, .03), (.54, .545, .05), (0, .555)],
   fog=[(.83, .44, .02), (.79, .60, .03), (.93, .62, .03), (.98, .48, .03)], bump=(1.71, .845), rbump=(-1.86, .83), plate=(.61, .47), rplate=.785, handle=[(-.14, .985), (-1.09, 1.005)], rails=(-1.55, .12), railz=.575, sens=.13, mirk=1.08),
 'electrique': dict(L=4.26, W=1.80, fa=.80, wb=2.72, R=.338, arch=.384, tw=.215, rr=.236, rim='aero', sill=.20, belt=.985, gb=.98, H=1.8, ys=[(-2.1, .90), (-1, .865), (1, .82), (2.1, .75)],
   deck=[(-2.17, 1.02), (0, 1.03), (1.2, 1.06), (1.36, 1.045), (1.6, 1.00), (1.85, .925), (2.03, .825), (2.17, .69)],
   front=[(.16, 1.97), (.25, 2.06), (.36, 2.112), (.50, 2.132), (.66, 2.125), (.80, 2.08), (.92, 2.0)], bowf=.18,
   rear=[(.20, -2.01), (.30, -2.095), (.46, -2.132), (.58, -2.127), (.66, -2.085), (.95, -2.055), (1.08, -2.045)], bowr=.10,
   wind=[(1.0, 1.37), (1.15, 1.09), (1.3, .77), (1.42, .49), (1.52, .19)], bowW=.18, back=[(.98, -2.05), (1.1, -2.0), (1.25, -1.92), (1.38, -1.84), (1.5, -1.76)], bowB=.09,
   roof=[(.5, 1.475), (.25, 1.518), (-.2, 1.550), (-.7, 1.545), (-1.2, 1.517), (-1.8, 1.460)], wbelt=.82, tum=.31, tail=.065, spoiler=-1.90,
   dlo=[(1.01, 1.025, .02), (.95, 1.06, .02), (.45, 1.42, .10), (0, 1.456, .3), (-1.0, 1.425, .3), (-1.52, 1.27, .05), (-1.34, 1.10, .08), (-.1, 1.045, .9)], posts=[-.16, -1.12],
   door1=[(.90, .32, .05), (.975, .62, .3), (.985, .985, .03), (.44, 1.456, .1), (0, 1.493, .3), (-.16, 1.495, .01), (-.16, .32, .05)],
   door2=[(-.164, .32, .05), (-.164, 1.495, .01), (-1.0, 1.465, .3), (-1.36, 1.350, .08), (-1.30, 1.0, .12), (-1.09, .79, .16), (-.94, .56, .3), (-.88, .32, .06)],
   ws=[(1.33, .735, .06), (.43, .56, .09)], rs=[(-1.835, 1.410, .57, .05), (-2.015, 1.09, .67, .07)],
   hood=[(1.38, 0), (1.33, .745, .05), (1.92, .63, .12), (2.02, .30, .5), (2.035, 0)],
   head=[(.40, .715, .010), (.40, .752, .010), (.82, .800, .2), (1.22, .872, .015), (1.25, .855, .01), (1.05, .770, .15), (.80, .712, .06)], heads=[(.60, .736, .017), (.655, .741, .017), (.71, .747, .017)],
   tails=[(-.4, .868, 0), (-.4, .905, 0), (.80, .930, .2), (1.20, .960, .02), (1.22, .925, .02), (1.06, .850, .10), (.80, .856, .1)], split=.675,
   gate=[(0, 1.435), (.60, 1.415, .03), (.725, 1.06, .1), (.675, .85, .05), (.615, .575, .06), (0, .565)],
   intake=[(0, .290), (.68, .300, .03), (.62, .415, .04), (0, .42)], fog=None, bump=(1.63, .775), rbump=(-1.83, .745), plate=(.51, .39), rplate=.715, handle=[(-.05, .905), (-1.02, .925)], pipe=False),
}
CARS['break'] = dict(CARS['berline'], back=[(.95, -2.265), (1.1, -2.185), (1.25, -2.095), (1.38, -2.01), (1.46, -1.955)], kb=.88, bowB=.09, deck=[(-2.40, 1.0), (-1.4, .995), (0, .985), (1.2, .995), (1.40, .985), (1.75, .94), (2.05, .875), (2.24, .795), (2.40, .67)],
   rear=[(.18, -2.23), (.28, -2.315), (.45, -2.362), (.57, -2.355), (.66, -2.30), (.88, -2.275), (1.05, -2.265)], roof=[(.55, 1.385), (.3, 1.422), (-.1, 1.447), (-.9, 1.450), (-1.6, 1.430), (-2.05, 1.402)], tail=.05, spoiler=-2.08, rwiper=True, finx=-1.55,
   dlo=[(1.07, .975, .02), (1.0, 1.01, .02), (.53, 1.322, .10), (.10, 1.352, .3), (-1.30, 1.345, .4), (-1.93, 1.30, .05), (-1.80, 1.045, .05), (0, .99, .9)], posts=[-.05, -.98],
   door1=[(1.02, .29, .05), (1.09, .60, .3), (1.09, .94, .03), (.52, 1.356, .1), (.10, 1.390, .3), (-.05, 1.394, .01), (-.05, .29, .05)],
   door2=[(-.054, .29, .05), (-.054, 1.394, .01), (-.60, 1.394, .3), (-1.10, 1.385, .06), (-1.13, 1.00, .12), (-1.00, .78, .16), (-.86, .55, .3), (-.79, .29, .06)],
   rs=[(-2.03, 1.355, .56, .05), (-2.215, 1.055, .66, .07)], gate=[(0, 1.375), (.59, 1.36, .03), (.71, 1.02, .1), (.665, .85, .05), (.62, .60, .06), (0, .59)], gated=.52,
   tails=[(.40, .845, .012), (.40, .915, .012), (.80, .965, .2), (1.16, 1.00, .02), (1.19, .96, .02), (1.04, .845, .10), (.80, .822, .1)], rplate=.735, grille=[(0, .535), (.45, .545, .02), (.45, .690, .02), (0, .700)], bars='vert', shine=False, rails=(-1.95, .22), railz=.535, railmat='laque', rim='cinq')

def pressed(L, u, v):
    """panels stamped into the metal: [(outline, depth, width of its slope)]"""
    d = 0.
    if u.ndim == 3:                                       # a grid: they only depend on two of the three
        ax = next(i for i in range(3) if np.ptp(np.take(u, 0, i) - np.take(u, -1, i)) == 0 and np.ptp(np.take(v, 0, i) - np.take(v, -1, i)) == 0 and abs(np.take(u, 0, i).flat[0] - np.take(u, -1, i).flat[0]) < 1e-12 and abs(np.take(v, 0, i).flat[0] - np.take(v, -1, i).flat[0]) < 1e-12); return np.expand_dims(pressed(L, np.take(u, 0, ax), np.take(v, 0, ax)), ax)
    for P, h, w in L: d = d + h * sm(0, w, -inside(P, u, v))
    return d

def field(c):
    hw = c['W'] / 2; ys, deck, front, rear, wind, back, roof = (spl(*c[k]) for k in ('ys', 'deck', 'front', 'rear', 'wind', 'back', 'roof'))
    hl = c['L'] / 2; ax = [hl - c['fa'], hl - c['fa'] - c['wb']]; R, ar = c['R'], c['arch']; s0 = c['sill']; low = c.get('low', .43); flare = c.get('flare', .024); gb = c.get('gb', .93)
    def F(x, y, z):
        x, y, z = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(z, float)); a = np.abs(z); t = x / hl
        # the flank: full at the shoulder line, tucked above it, hollowed below, the wings swollen over the wheels
        w = hw - .055 * soft(t - .30, .25) ** 1.6 - .06 * soft(-t - .35, .25) ** 1.6
        Y = ys(x); w = w - c.get('tuck', .36) * soft(y - Y, .012) - .16 * soft(low + .03 * t * -1 - y, .02) - .10 * np.square(np.minimum(y - Y, 0))
        w = w - .016 * bump(y, low + .11, .10) * sm(ax[0] - ar - .02, ax[0] - ar - .3, x) * sm(ax[1] + ar + .02, ax[1] + ar + .3, x)
        for q in ax:
            d = np.hypot(x - q, y - R) - ar; w = w + flare * np.where(d > 0, np.exp(-(d / .11) ** 2), 1) * sm(.12, .3, y)
        if c.get('press'): w = w - pressed(c['press'], x, y)
        side = a - w; u = a / hw
        f = x - (front(y) - c['bowf'] * u ** 2.4); b = -(x - (rear(y) + c['bowr'] * u ** 2.4 + (pressed(c['rpress'], a, y) if c.get('rpress') else 0)))
        A = round_and(.20, side, f); A = round_and(c.get('rbr', .16), A, b)
        top = (y - (deck(x) - .055 * (a / .8) ** 2)) * .96
        A = round_and(c.get('rdeck', .05), A, top); A = round_and(.05, A, s0 - y + .10 * soft(np.abs(t) - .86, .02))
        # the greenhouse
        wg = c['wbelt'] - .05 * soft(t - .1, .2) ** 2 - c['tail'] * soft(-t - .15, .25) ** 1.5 - c['tum'] * (y - gb) - .16 * np.square(np.maximum(y - gb, 0))
        g = (a - wg) * .95; g = round_and(c.get('rtop', .085), g, (y - (roof(x) - .05 * (a / .6) ** 2)))
        g = round_and(.07, g, (x - (wind(y) - c['bowW'] * (a / .7) ** 2)) * c.get('kw', .48)); g = round_and(c.get('rback', .06), g, -(x - (back(y) + c['bowB'] * (a / .7) ** 2 + (pressed(c['rpress'], a, y) if c.get('rpress') else 0))) * c.get('kb', .9)); g = round_and(.02, g, gb - .13 - y)
        if c.get('spoiler'):
            q = c['spoiler']; r = roof(x) - .05 * (a / .6) ** 2; e = round_and(.012, y - r - .004, r - .052 - .10 * (x - q) - y, q + .05 * (a / .6) ** 2 - x, a - .615, x - q - .5); g = round_or(.012, g, e)
        return round_or(.022, A, g)
    F.ax = ax; F.top = c.get('H', 1.8) + .1; F.roof, F.deck, F.front, F.rear, F.wind, F.back = roof, deck, front, rear, wind, back; return F


def word(t, h):
    """a name in small metal letters"""
    c = bpy.data.curves.new('w', 'FONT'); c.body = t; c.size = h * 1.45; c.extrude = .0016; c.resolution_u = 1; c.space_character = 1.35; o = bpy.data.objects.new('w', c); bpy.context.scene.collection.objects.link(o); dg = bpy.context.evaluated_depsgraph_get(); dg.update(); e = o.evaluated_get(dg).to_mesh()
    e.calc_loop_triangles(); V = np.array([v.co[:] for v in e.vertices]); T = np.array([t_.vertices[:] for t_ in e.loop_triangles]); bpy.data.objects.remove(o); return M(V, T)
NOMS = dict(citadine='SENNE', berline='MEUSE', suv='ARDENNE', electrique='VOLTA E', **{'break': 'MEUSE SW'})
class Car:
    """one half is made, then the other; `k` thins, `near` keeps what only a close eye sees"""
    def __init__(s, name, k=1., near=True):
        c = s.c = dict(CARS[name], nom=NOMS[name]) if isinstance(name, str) else name; s.k, s.near = k * .62, near; s.F = F = field(c); s.hl, s.hw = c['L'] / 2, c['W'] / 2; s.P = Parts(); s.eye = []
        s.S = Skin(F, (-s.hl - .06, .10, -.03), (s.hl + .06, c.get('H', 1.8), s.hw + .07), .0125); s.m = s.S.mesh(); s.shell()
    # -- cutting
    def lift(s, f, g=.0024):
        a, b = cut(s.m, f(s.m.V) + g); s.m = cut(b, f(b.V) - g)[1]; return a
    def slim(s, a, q=1., off=0.): return s.S.dress(thin(a, int(need(a, unit(s.S.grad(a.V))) * s.k * q)), off)
    def panel(s, a, mat='paint', b=.003, deep=.014, q=1., off=0., both=True):
        if not len(a.T): return
        a = crumbs(s.slim(a, q, off)); a = fold(a, b, deep, s.near) if deep and (s.near or deep > .02) else a; (s.P.both if both else s.P.add)(mat, a)
    def well(s, a, deep, wall='noir', floor='noir', q=.5):
        """a hollow the shape of `a`: walls and a floor"""
        a = s.slim(a, q); w = fold(a, 0., deep, False); w = w.take(w.T[len(a.T):]); w.flip(); s.P.both(wall, w)
        if floor: f = a.copy(); f.V = f.V - f.N * deep; s.P.both(floor, f)
    def zAt(s, x, y):
        a, b = .2, s.hw + .05
        for _ in range(24):
            q = (a + b) / 2
            if s.F(x, y, q) < 0: a = q
            else: b = q
        return a
    def xAt(s, y, z, front=True):
        a, b = 0., (s.hl + .05) * (1 if front else -1)
        for _ in range(26):
            q = (a + b) / 2
            if s.F(q, y, z) < 0: a = q
            else: b = q
        return a
    def wrap(s, P, front=True, x0=None):
        P = poly(P); hl = s.hl; lim = hl - 1.1 if x0 is None else x0
        return lambda V: np.where((V[:, 0] if front else -V[:, 0]) > lim, inside(P, np.abs(V[:, 2]) + (hl - V[:, 0] if front else hl + V[:, 0]), V[:, 1]), 1.)
    def half(s, P):                                       # an outline given for one side only, across the middle
        P = [tuple(p) + (0,) * (3 - len(p)) for p in P]; return poly(P + [(-u, v, r) if len(P) and P[0][0] == 0 else (u, v, r) for u, v, r in P[::-1] if u != 0])
    # -- the shell, in the order the outlines are taken
    def shell(s):
        c, F, P = s.c, s.F, s.P; hl, hw, R, ar = s.hl, s.hw, c['R'], c['arch']
        for q in [q for q in F.ax if q > c.get('xmin', -99)]: s.m = cut(s.m, np.maximum(np.hypot(s.m.V[:, 0] - q, s.m.V[:, 1] - R) - ar, .30 - s.m.V[:, 2]))[1]
        if c.get('clad'):
            w = c['clad']; a = s.lift(lambda V: np.where(V[:, 2] > .5, np.minimum(*[np.maximum(np.hypot(V[:, 0] - q, V[:, 1] - R) - ar - w, -1) for q in F.ax]), 1.), .001); s.panel(a, 'grain', b=.004, deep=.03, off=.004)
        dlo = poly(c['dlo']); a = s.lift(lambda V: np.where(V[:, 2] > .42, inside(dlo, V[:, 0], V[:, 1]), 1.), 0.)
        inn = inside(dlo, a.V[:, 0], a.V[:, 1]) + .012
        for i, q in enumerate(c['posts']): inn = np.maximum(inn, (.030 if i == 0 else .011) - np.abs(a.V[:, 0] - q - (.0 if i else .018)))
        pane, black = cut(a, inn); s.panel(black, 'laque', deep=.010, off=-.0015); s.panel(pane, 'vitre' if not c.get('van') else 'vitre', deep=0, off=-.0045, q=.8)
        (x0, z0, r0), (x1, z1, r1) = c['ws']; o1 = poly([(x0, -z0, r0), (x0, z0, r0), (x1, z1, r1), (x1, -z1, r1)]); bw = c['bowW']
        ws = lambda V: np.where((V[:, 0] > x1 - .1) & (V[:, 1] > F.deck(V[:, 0]) - .04) & (V[:, 0] < x0 + .1), inside(o1, V[:, 0] + bw * (V[:, 2] / .7) ** 2, V[:, 2]), 1.)
        a = s.lift(ws, .001); inn, frit = cut(a, ws(a.V) + .028); s.panel(inn, 'parebrise', deep=0, off=-.003); s.panel(frit, 'laque', deep=.008, off=-.003)
        if c.get('rs'):
            (xa, ya, za, ra), (xb, yb, zb, rb) = c['rs']; o2 = poly([(-za, ya, ra), (za, ya, ra), (zb, yb, rb), (-zb, yb, rb)])
            rs = lambda V: np.where((V[:, 0] < xa + .16) & (V[:, 1] > min(ya, yb) - .1), inside(o2, V[:, 2], V[:, 1]), 1.)
            a = s.lift(rs, .001); inn, frit = cut(a, rs(a.V) + .024); s.panel(inn, 'lunette', deep=0, off=-.003); s.panel(frit, 'laque', deep=.008, off=-.003)
        s.dark = s.m.copy()                               # the shell without its windows, for the lining
        s.lamps(); s.mouths()
        s.back_shell = s.slim(s.m, .30, -.016); s.P.both('noir', s.back_shell)         # dark, behind every joint
        # the openings
        hd = s.half(c['hood']) if c['hood'][0][1] != 0 else poly([(x, z, *r) for x, z, *r in c['hood']] + [(x, -z, *r) for x, z, *r in c['hood'][-2:0:-1]])
        s.panel(s.lift(lambda V: np.where((V[:, 0] > 1.0 * hl / 2.02) & (V[:, 1] > .60), inside(hd, V[:, 0], V[:, 2]), 1.)))
        d1, d2 = poly(c['door1']), poly(c['door2']) if c.get('door2') else None
        for d in (d1, d2):
            if d is not None: s.panel(s.lift(lambda V: np.where(V[:, 2] > .42, inside(d, V[:, 0], V[:, 1]), 1.)))
        if c.get('gate'): g = s.half(c['gate']); a = s.lift(lambda V: np.where(V[:, 0] < -hl + c.get('gated', .42), inside(g, V[:, 2], V[:, 1]), 1.)); s.panel(cut(a, .0035 - a.V[:, 2])[0] if c.get('twin') else a)
        (bx, by), (rx, ry) = c['bump'], c['rbump']
        fb = poly([(hl + .3, 0), (hl + .3, by + c.get('bby', .10)), (hl - .18, by + c.get('bby', .10), .1), (bx, by, .06), (bx - .02, 0)]); s.fbump = s.lift(lambda V: inside(fb, V[:, 0], V[:, 1]))
        rb = poly([(-hl - .3, 0), (-hl - .3, ry), (rx + .05, ry, .05), (rx, ry - .10, .06), (rx + .04, 0)]); s.rbump = s.lift(lambda V: inside(rb, V[:, 0], V[:, 1]))
        for b, fr in ((s.fbump, True), (s.rbump, False)):
            y = c['sill'] + (c.get('lip', .055) if fr else c.get('diff', .13)); d = b.V[:, 1] - y - (0 if fr else .03) + (.0 if fr else .10 * sm(.5, .72, b.V[:, 2])); lo, up = cut(b, d); s.panel(up, c.get('bmat', 'paint'), deep=.02); s.panel(lo, 'grain', deep=.02)
        ys = c['sill'] + c.get('rocker', .075); lo, up = cut(s.m, np.where(np.abs(s.m.V[:, 0]) < hl - .3, s.m.V[:, 1] - ys, 1.)); s.panel(up, deep=.028); s.panel(lo, 'grain', deep=.02)
        s.wheels(); s.fittings(); s.under(); s.extra()
    def extra(s):
        """the maker's ring, the model's name, the fuel flap on the right-hand side only"""
        c, P = s.c, s.P; g = c.get('grille'); y = max(p[1] for p in g) + .028 if g else .70
        if c.get('badge'): y = c['badge']
        for front in (True, False):
            yy = y if front else c.get('rbadge', c['belt'] - .02); e = .01; x0, x1 = s.xAt(yy - .03, 0., front), s.xAt(yy + .03, 0., front); d = unit(np.array([x1 - x0, .06, 0.])); n = np.array([d[1], -d[0], 0.]) * (1 if front else -1); u = np.cross(d, n); R = np.c_[u, d, n]; q = np.array([s.xAt(yy, 0., front), yy, 0.])
            P.add('chrome', tube([(math.cos(a) * .046, math.sin(a) * .032, .004) for a in np.linspace(0, 2 * math.pi, 25 if s.near else 11)[:-1]], .0045, 5 if s.near else 3, closed=True).move(tuple(q), R)); P.add('laque', slab([(math.cos(a) * .046, math.sin(a) * .032) for a in np.linspace(0, 2 * math.pi, 25 if s.near else 11)[:-1]], -.004, .002, .001).move(tuple(q), R)); P.add('chrome', tube([(-.026, -.016, .003), (0, .020, .004), (.026, -.016, .003)], .0042, 4).move(tuple(q), R))
        if not s.near: return
        x, yf, r = s.F.ax[1] - .02, c['belt'] - .10, .078; P.add('noir', tube([(x + a, yf + b, s.zAt(x + a, yf + b) + .0012) for a, b in poly([(-r, -r, .03), (r, -r, .03), (r, r, .03), (-r, r, .03)], 4)], .0021, 4, closed=True))
        if c.get('nom') != 'MEUSE SW':                    # leaves off the plane trees, along the wipers (not on the police's)
            r = np.random.RandomState(len(c['nom'] or 'x') * 5); x0 = c['ws'][0][0]
            for i in range(9):
                zz = r.uniform(-.62, .62); xx = x0 + r.uniform(.00, .10) - c['bowW'] * (zz / .7) ** 2 if i < 6 else x0 + r.uniform(.3, .9); yy = float(yTop(s.F, xx, abs(zz))) + .005; a, b = r.uniform(0, 6.28), r.uniform(.016, .030); u, v = np.array([math.cos(a), 0, math.sin(a)]) * b, np.array([-math.sin(a), 0, math.cos(a)]) * b * .55; o = np.array([xx, yy, zz]); g = unit(s.S.grad(np.array([[xx, yy, abs(zz)]])))[0]; g[2] *= np.sign(zz); u -= g * (u @ g); v -= g * (v @ g)
                m = M(np.array([o - u, o + v + g * .004, o + u + g * .007, o - v]), [(0, 1, 2), (0, 2, 3)]); m = m if np.cross(m.V[1] - m.V[0], m.V[2] - m.V[0]) @ g > 0 else M(m.V, m.T[:, ::-1].copy()); P.add('feuille' if i % 3 else 'feuille2', m.flat(60))
        if c.get('nom'):
            m = word(c['nom'], .032); w = float(m.V[:, 0].max()); z0 = -.29 - w; y = c['belt'] - .05
            # on the metal of the gate: 25 mm clear of the lamps, of the number plate and of the gate's own edge
            U, W = np.meshgrid(np.linspace(z0, z0 + w, 25), np.linspace(-.004, .036, 5)); clear = lambda y: inside(poly(c['tails'], 4), np.abs(U), W + y).min() > .025 and inside(poly(c['gate'], 4), np.abs(U), W + y).max() < -.02
            def bent(y): X = [s.xAt(y + q, abs(z0 + w / 2), False) for q in (-.012, .016, .044)]; return abs(X[0] - 2 * X[1] + X[2])      # not across a crease either
            Y = [q for q in y - np.arange(80) * .005 if clear(q)]; y = min((q for q in Y if q > Y[0] - .10), key=lambda q: bent(q) + .012 * (Y[0] - q)) if Y else 0.
            assert y > .3, c['nom'] + ': no room for its name on the gate'
            print('[veh] nom', c['nom'], 'y %.3f' % y, 'feu a %.0f mm' % (1000 * inside(poly(c['tails'], 4), np.abs(U), W + y).min())); z = m.V[:, 0] + z0; V = np.c_[[s.xAt(float(y + b), abs(float(a)), False) for a, b in zip(z, m.V[:, 1])] - m.V[:, 2] - .002, y + m.V[:, 1], z]; P.add('chrome', M(V, m.T).flat(20))

    def lamps(s):
        c, P, F, hl = s.c, s.P, s.F, s.hl
        f = s.wrap(c['head']); a = s.lift(f, .0015); s.well(a, .075, 'laque', 'laque')
        d = f(a.V); y = a.V[:, 1]; g = cut(cut(a, d + .008)[0], -(d_(f, cut(a, d + .008)[0]) + .019))[0] if s.near else cut(a, d + .010)[0]
        P.both('drl', s.slim(g, .35, -.010)); s.panel(a, 'clair', deep=0, q=.6)
        if s.near:
            for z, y, r in c['heads']:
                x = s.xAt(y, z) - .030
                P.both('chrome', lathe([(r, .010), (r * .97, -.004), (r * .80, -.022)], 20, 0, 40).move((x, y, z))); P.both('lentille', lathe([(r * .82, -.020), (r * .74, -.006), (r * .5, .006), (0, .012)], 18, 0, 60).move((x, y, z)))
        if not c.get('tails'): return
        f = s.wrap(c['tails'], False); a = s.lift(f, .0015)
        if c.get('gate') and s.near:
            zc = c.get('split', .665); a1, r = cut(a, a.V[:, 2] - zc + .0022); _, a2 = cut(r, r.V[:, 2] - zc - .0022); A = [a1, a2]
        else: A = [a]
        for a in A:
            s.well(a, .045, 'rougefond', 'rougefond'); d = f(a.V); s.panel(a, 'rouge', deep=.0, q=.6)
            g = cut(cut(a, d + .014)[0], -(d_(f, cut(a, d + .014)[0]) + .024))[0]; P.both('stop', s.slim(g, .35, -.010))
            if s.near:
                h = cut(a, d + .034)[0]
                if len(h.T) > 20: P.both('chrome', s.slim(h, .25, -.034))
    def mouths(s):
        """grille, intake, pockets: hollows with a mesh laid in them"""
        c, P, hl = s.c, s.P, s.hl
        for k, dp in (('grille', .035), ('intake', .06)):
            if not c.get(k): continue
            g = s.half(c[k]); f = lambda V: np.where(V[:, 0] > hl - .45, inside(g, V[:, 2], V[:, 1]), 1.); a = s.lift(f, .001)
            if not len(a.T): continue
            s.well(a, dp); b = c.get('bars', 'nid') if k == 'grille' else c.get('ibars', 'lames')
            if s.near: P.both('chrome' if c.get('shine') and k == 'grille' else 'grain', s.lattice(g, b, .012))
        if c.get('fog'):
            a = s.lift(s.wrap(c['fog']), .001); s.well(a, .04, 'grain', 'grain')
            if s.near: z, y = np.mean([p[0] for p in c['fog']]) - .10, np.mean([p[1] for p in c['fog']]) - .01; x = s.xAt(y, z + .05) - .030; P.both('chrome', lathe([(.030, .008), (.026, -.008), (.0, -.012)], 16, 0, 40).move((x, y, z))); P.both('clair', lathe([(.030, .008), (.015, .013), (0, .014)], 14, 0, 60).move((x, y, z)))
        # the plate's recess in the tailgate
        if c.get('recess', True) and c.get('rplate'):
            y = c['rplate']; r = poly([(-.285, y - .068, .02), (.285, y - .068, .02), (.262, y + .085, .02), (-.262, y + .085, .02)]); a = s.lift(lambda V: np.where(V[:, 0] < -hl + .4, inside(r, V[:, 2], V[:, 1]), 1.), .0005); s.well(a, .022, 'paint', 'paint')
    def lattice(s, g, kind, deep):
        z1 = g[:, 0].max(); y0, y1 = g[:, 1].min(), g[:, 1].max(); h = .0036 if kind == 'nid' else .005; nz, ny = int(z1 / h) + 2, int((y1 - y0) / h) + 2; Z, Y = np.meshgrid(np.linspace(0, z1, nz), np.linspace(y0, y1, ny), indexing='ij'); i = (np.arange(nz - 1)[:, None] * ny + np.arange(ny - 1)).ravel()
        m = M(np.c_[Z.ravel() * 0, Y.ravel(), Z.ravel()], np.vstack([np.c_[i, i + 1, i + ny + 1], np.c_[i, i + ny + 1, i + ny]])); m = cut(m, inside(g, m.V[:, 2], m.V[:, 1]) + .001)[0]; y, z = m.V[:, 1], m.V[:, 2]
        if kind == 'nid': d = hexa(z, y, .026, .005)
        elif kind == 'lames': p = .040; d = np.abs(((y - y0) / p) % 1 - .5) * p - .0055
        else: p = .027; d = np.abs((z / p) % 1 - .5) * p - .0050
        d = np.minimum(d, -inside(g, z, y) - .005) if kind != 'lames' else d; m = cut(m, d)[0]; m = thin(m, int(len(edge(m, False)) * (.34 if kind == 'nid' else .13)) + 12); y, z = m.V[:, 1], m.V[:, 2]; z[np.abs(z) < 1e-3] = 0
        a, b = np.full(len(y), s.hl - .6), np.full(len(y), s.hl + .05)
        for _ in range(22): q = (a + b) / 2; k = s.F(q, y, z) < 0; a, b = np.where(k, q, a), np.where(k, b, q)
        m.V[:, 0] = a; f = np.cross(m.V[m.T[:, 1]] - m.V[m.T[:, 0]], m.V[m.T[:, 2]] - m.V[m.T[:, 0]])
        if f[:, 0].sum() < 0: m.T = m.T[:, ::-1].copy()
        m.N = unit(s.S.grad(m.V)); m.V = m.V - m.N * deep; return fold(m, .0008, .012, False)
    def wheels(s):
        c, P = s.c, s.P; R, h = c['R'], c['tw'] / 2; zc = s.hw - .012 - h; s.whl = []       # the wheels are pieces of their own: they turn, and four share one
        for i, q in enumerate(s.F.ax):
            if q < c.get('xmin', -99): continue
            s.whl.append((q, R - .007, zc, i))
            a = c['arch']; n = 18 if s.near else 9; A = np.linspace(-.18, math.pi + .18, n); z1 = s.hw - .035; z0 = zc - h - .06; V = np.vstack([np.c_[q + np.cos(A) * (a + .004), R + np.sin(A) * (a + .004), np.full(n, z)] for z in (z1, z0)]); T = []
            for j in range(n - 1): T += [(j, j + 1, j + n), (j + 1, j + n + 1, j + n)]
            N = np.tile(np.c_[-np.cos(A), -np.sin(A), 0 * A], (2, 1)); m = M(V, T, N); f = np.cross(V[T[0][1]] - V[T[0][0]], V[T[0][2]] - V[T[0][0]])
            if f @ N[0] < 0: m.T = m.T[:, ::-1].copy()
            P.both('coque', m); fan = M(np.vstack([[q, R, z0], V[n:]]), [(0, j + 1, j + 2) for j in range(n - 1)], np.tile([0, 0, 1.], (n + 1, 1))); fn = np.cross(fan.V[1] - fan.V[0], fan.V[2] - fan.V[0])
            if fn[2] < 0: fan.T = fan.T[:, ::-1].copy()
            P.both('noir', fan)
    def fittings(s):
        c, P, near = s.c, s.P, s.near; hl, hw = s.hl, s.hw
        if c.get('van'): return s.van_fittings()
        # mirrors: a shell in two tones on a foot, its glass
        x, y = c.get('mirror', (c['dlo'][0][0] - .10, c['belt'] + .115)); z = s.zAt(x, y - .10) + .115; big = c.get('mirk', 1.)
        def f(X, Y, Z):
            X, Y, Z = (X - x) / big, (Y - y) / big, (Z - z) / big; a = round_and(.030, np.abs(Y - .012 * Z / .1) - .062 - .10 * np.minimum(Z, 0) * -0, np.abs(Z) - .102); a = round_and(.045, a, X - .085 + 2.6 * Z * Z + 5 * Y * Y, -X - .030); return a
        k = Skin(f, (x - .07, y - .11, z - .15), (x + .13, y + .11, z + .15), .007); m = whole(k); lo, up = cut(m, m.V[:, 1] - y + .022 + .10 * (m.V[:, 0] - x)); n = 150 if near else 40
        for a, mat in ((up, 'paint'), (lo, 'laque')): P.both(mat, dress_(k, thin(a, n)))
        g = poly([(-.080, -.040, .02), (.084, -.042, .02), (.086, .045, .025), (-.076, .042, .025)], 4); P.both('glace', slab(g, 0, .002, .001).move(R=rot(1, -math.pi / 2 + .10)).move((x - .0315 * big, y + .001, z), k=1.) if big == 1 else slab(g * big, 0, .002, .001).move(R=rot(1, -math.pi / 2 + .10)).move((x - .0315 * big, y, z)))
        P.both('laque', box((x - .012, y - .085 * big, s.zAt(x, y - .11) - .02), (x + .050, y - .050 * big, z - .02), .012))
        if near: P.both('ambre', box((x + .058 * big, y - .012, z + .02), (x + .066 * big, y - .006, z + .088), .002))
        # handles: the hollow and the bar
        for hx, hy in c.get('handle', []):
            zz = s.zAt(hx, hy); 
            if near: P.both('noir', lathe([(.034, 0), (.030, -.0005), (0, -.0006)], 16, 2).move((hx - .055, hy, zz + .0012)))
            q = np.linspace(-.105, .015, 7); P.both(c.get('handmat', 'paint'), bar([(hx + u, hy + .002, s.zAt(hx + u, hy) + .004 + .020 * (1 - abs((u + .045) / .062) ** 4)) for u in q], .0105, .006))
        # wipers
        F = s.F; x0 = c['ws'][0][0]
        if near:
            def on(xx, zz, up=.012): return (xx - c['bowW'] * (zz / .7) ** 2, float(yTop(F, xx - c['bowW'] * (zz / .7) ** 2, zz)) + up, zz)
            for a, b, p in (((x0 - .035, -.62), (x0 - .10, .02), (x0 + .045, -.52)), ((x0 - .035, -.02), (x0 - .12, .55), (x0 + .045, .08))):
                q = [on(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, .010) for t in np.linspace(0, 1, 7)]; P.add('caoutchouc', tube(q, .0055, 4)); mid = on((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .022); P.add('grain', tube([on(*p, .012), on((p[0] + (a[0] + b[0]) / 2) / 2, (p[1] + (a[1] + b[1]) / 2) / 2, .030), mid], [.010, .007, .005], 5))
            # the scuttle's grille
            V, T, n = [], [], 56                                   # laid on the metal finely enough not to dive under it between two points
            for z in np.linspace(-1, 1, n) * (c['ws'][0][1] - .06):
                x = x0 + .035 - c['bowW'] * (z / .7) ** 2; e = .030 * (1 - (abs(z) / c['ws'][0][1]) ** 6) + .004
                for u in (1, .33, -.33, -1): V.append((x + e * u, float(yTop(F, x + e * u, abs(z))) + .0035, z))
            for i in range(n - 1):
                for k in range(3): a = 4 * i + k; T += [(a, a + 1, a + 4), (a + 1, a + 5, a + 4)]
            m = M(V, T); fl = m.flat(60); 
            if fl.N[:, 1].mean() < 0: m.T = m.T[:, ::-1].copy(); fl = m.flat(60)
            P.add('grain', fl)
        # aerial, third stop lamp, emblem
        if c.get('fin', True): xf = c.get('finx', -hl + .62); yf = float(yTop(F, xf, 0.)); P.add('paint', fin().move((xf, yf - .002, 0)))
        if c.get('spoiler'): q = c['spoiler']; P.add('stop', box((q - .006, float(F.roof(q)) - .034, -.15), (q + .02, float(F.roof(q)) - .018, .15), .003))
        if near and c.get('rs') and c.get('rwiper', True):
            y0 = c['rs'][1][1] - .012; pt = lambda yy, zz: (s.xAt(yy, zz, False) - .014, yy, zz); P.add('grain', lathe([(.018, .012), (.016, 0), (0, -.002)], 12, 0, 30).move((s.xAt(y0, 0, False) - .010, y0, 0))); P.add('grain', tube([pt(y0, 0), pt(y0 + .04, .12), pt(y0 + .055, .30)], [.009, .006, .004], 5)); P.add('caoutchouc', tube([pt(y0 + .05, z) for z in (.02, .15, .33)], .005, 4))
        if c.get('rails'):
            x0_, x1_ = c['rails']; z_ = c.get('railz', .56); q = np.linspace(x0_, x1_, 9); P.both(c.get('railmat', 'acier'), tube([(u, float(yTop(F, u, z_)) + (.0 if i in (0, 8) else .030), z_) for i, u in enumerate(q)], .012, 7 if near else 4))
        # parking sensors
        if near:
            for y, z, fr in ((.52, .33, 1), (.53, .62, 1), (.47, .33, 0), (.48, .62, 0)):
                y += c.get('sens', 0); x = s.xAt(y, z, fr); g = s.S.grad(np.array([[x, y, z]]))[0]; g /= np.linalg.norm(g); a = lathe([(.0115, 0), (.0105, .0012), (0, .0016)], 12, 2, 30); u = unit(np.cross([0, 1, 0], g)); P.both('joint', a.move((x, y, z), np.c_[u, np.cross(g, u), g]))
    def under(s):
        c, P = s.c, s.P; hl, hw = s.hl, s.hw; y = c['sill'] + .02; a = s.F.ax; z = hw - .10; ar = c['arch'] + .01
        for x0, x1, w in ((-hl + .30, a[1] - ar, z), (-hl + .11, -hl + .30, z - .24), (a[1] + ar, a[0] - ar, z), (a[0] + ar, hl - .30, z), (hl - .30, hl - .10, z - .22), (a[1] - ar, a[1] + ar, hw - c['tw'] - .09), (a[0] - ar, a[0] + ar, hw - c['tw'] - .09)):
            V = [(x0, y, -w), (x1, y, -w), (x1, y, w), (x0, y, w)]; 
            if x1 < c.get('xmin', -99): continue
            P.add('noir', M(V, [(0, 1, 2), (0, 2, 3)], np.tile([0, -1., 0], (4, 1))))
        if s.near and c.get('pipe', True):
            P.add('acier', tube([(-hl + .06, y + .02, .46), (-hl + .35, y - .02, .46), (-.6, y - .015, .10), (hl - 1.1, y - .01, .06)], .026, 7)); P.add('chrome', lathe([(.030, -.05), (.031, .03), (.026, .03), (.025, -.05)], 14, 0, 40).move((-hl + .055, y + .022, .46)))
            for q in a: P.both('noir', tube([(q - .05, c['R'] - .06, .30), (q, c['R'] - .02, hw - c['tw'] - .02)], .022, 5))
def crumbs(m, least=4e-4):
    """without the slivers a cut leaves behind it"""
    if not len(m.T): return m
    q = np.unique(np.round(m.V * 1e5).astype(np.int64), axis=0, return_inverse=True)[1].reshape(-1); T = q[m.T]; l = np.arange(q.max() + 1)
    while True:
        k = l[T].min(1); o = l.copy(); np.minimum.at(l, T.ravel(), np.repeat(k, 3)); l = l[l]
        if (o == l).all(): break
    A = np.linalg.norm(np.cross(m.V[m.T[:, 1]] - m.V[m.T[:, 0]], m.V[m.T[:, 2]] - m.V[m.T[:, 0]]), axis=1) / 2; S = np.bincount(l[T[:, 0]], A, len(l)); return m.take(m.T[S[l[T[:, 0]]] > least])
def d_(f, m): return f(m.V)
def hexa(u, v, p, w):
    """distance to the walls of a honeycomb of pitch p, less half their width"""
    q = np.array([1, 1.7320508]) * p; a = np.stack([(u + q[0] / 2) % q[0] - q[0] / 2, (v + q[1] / 2) % q[1] - q[1] / 2]); b = np.stack([u % q[0] - q[0] / 2, v % q[1] - q[1] / 2]); k = (a ** 2).sum(0) < (b ** 2).sum(0); x, y = np.abs(np.where(k, a, b)); return p / 2 - np.maximum(x, x * .5 + y * .8660254) - w / 2
def yTop(F, x, z):
    a, b = .5, 2.2 if not hasattr(F, 'top') else F.top
    for _ in range(26):
        q = (a + b) / 2
        if F(x, q, z) < 0: a = q
        else: b = q
    return a
def whole(k):
    """a small closed field, both halves"""
    F = k.F; n = np.ceil((k.hi - k.lo) / k.h).astype(int) + 1; ax = [k.lo[i] + np.arange(n[i]) * k.h for i in range(3)]; A = F(ax[0][:, None, None], ax[1][None, :, None], ax[2][None, None, :]).astype(np.float32)
    g = openvdb.FloatGrid(1.); g.copyFromArray(np.clip(A, -1, 1)); P, T, Q = g.convertToPolygons(0., 0.); T = np.vstack([T, Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]).astype(int); m = M(P * k.h + k.lo, T)
    f = np.cross(m.V[T[:, 1]] - m.V[T[:, 0]], m.V[T[:, 2]] - m.V[T[:, 0]]); g = k.grad(m.V[T].mean(1))
    if (f * g).sum() < 0: m.T = m.T[:, ::-1].copy()
    m.V = k.on(m.V); return m
def dress_(k, m): m.V = k.on(m.V, it=3); m.N = unit(k.grad(m.V)); return m
def bar(P, h, t):
    """a flat bar with round edges, along points: a door handle"""
    P = np.array(P, float); n = len(P); a = np.arange(8) / 8 * 2 * math.pi; V, N, T = [], [], []; D = unit(np.gradient(P, axis=0))
    for i in range(n):
        o = unit(np.cross(D[i], [0, 1, 0])); o = o if o[2] > 0 else -o; e = .75 if i in (0, n - 1) else 1
        for q in a: w = np.array([0, 1, 0]) * math.sin(q) * h * e + o * math.cos(q) * t * e; V.append(P[i] + w); N.append(unit(np.array([0, 1, 0]) * math.sin(q) / h + o * math.cos(q) / t))
    for i in range(n - 1):
        for j in range(8): p, q, s, r = i * 8 + j, i * 8 + (j + 1) % 8, (i + 1) * 8 + j, (i + 1) * 8 + (j + 1) % 8; T += [(p, q, r), (p, r, s)]
    m = M(V, T, np.array(N)); f = np.cross(m.V[m.T[:, 1]] - m.V[m.T[:, 0]], m.V[m.T[:, 2]] - m.V[m.T[:, 0]])
    if (f * m.N[m.T[:, 0]]).sum() < 0: m.T = m.T[:, ::-1].copy()
    return m
def fin():
    f = lambda X, Y, Z: round_and(.006, np.abs(Z) - .020 * np.sqrt(np.maximum(.0004, 1 - np.clip(Y / .062, 0, 1) ** 1.5)) - .002 + .012 * np.maximum(0, X / .09), Y - .060 * np.clip((.095 - X) / .15, 0, 1) ** .8, -.082 - X + .25 * Y, -Y - .004)
    k = Skin(f, (-.11, -.015, -.035), (.12, .075, .035), .004); return dress_(k, thin(whole(k), 110))
