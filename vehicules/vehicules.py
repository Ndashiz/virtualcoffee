"""  blender -b -P vehicules.py [-- only names]      writes ../vehicules.bin

Layout: "VCC1", u32 header length, a JSON header (pieces, models, info, and `chunks`: where
each array is, NAME:p points, :n normals, :a sky, :i triangles, :t picture), then the arrays.
A PIECE is a mesh cut by stuff: [stuff, first index, count]; a MODEL is a list of
pieces and where they go: [piece, x, y, z, turn about y, mirrored]. Points are 16 bits
over the piece's box, normals 8 bits, `ao` how much of the sky a point sees."""
import bpy, os, sys, json, struct, time; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from forme import *; import forme; import voitures as V, fourgons as G, glace as I, habitacle as H
from roues import wheel
t0 = time.time(); log = lambda *a: print("[veh %.0fs]" % (time.time() - t0), *a, flush=True)
def rays(n):
    i = np.arange(n) + .5; r = np.sqrt(i / n); a = i * 2.39996; return np.c_[r * np.cos(a), r * np.sin(a), np.sqrt(1 - r * r)]
def orient(D, name=''):
    """a triangle faces where its points' normals do: the page draws one side only"""
    for k, a in D.items():
        if len(a.T): g = np.cross(a.V[a.T[:, 1]] - a.V[a.T[:, 0]], a.V[a.T[:, 2]] - a.V[a.T[:, 0]]); a.T = np.where(((g * a.N[a.T].sum(1)).sum(1) < 0)[:, None], a.T[:, ::-1], a.T)
    return D
def bake(parts, ctx, n=40, far=1.6):
    """ambient occlusion by vertex, against the whole vehicle standing on its ground"""
    A = join(*ctx); g = M([(-9, 0, -9), (9, 0, -9), (9, 0, 9), (-9, 0, 9)], [(0, 2, 1), (0, 3, 2)], np.tile([0, 1., 0], (4, 1))); A = join(A, g); T = BVHTree.FromPolygons(A.V.tolist(), A.T.tolist()); D = rays(n); out = {}
    for k, m in parts.items():
        N = m.N; u = unit(np.cross(N, np.where(np.abs(N[:, 1:2]) < .9, [[0, 1., 0]], [[1., 0, 0]]))); w = np.cross(N, u); o = np.empty(len(N))
        for i in range(len(N)):
            p = Vector(m.V[i] + N[i] * .004); s = 0.; under = 0
            for d in D[:, :1] * u[i] + D[:, 1:2] * w[i] + D[:, 2:] * N[i]:
                _, fn, _, h = T.ray_cast(p, Vector(d), far); s += 1. if h is None else min(1., h / far) ** .7 * .6
                if h is not None and fn.dot(Vector(d)) > 0: under += 1
            o[i] = s / n if under < n * .4 else .72           # a corner buried in another piece says nothing of the face it ends
        out[k] = o
    return out
def join_(L):
    D = {}
    for k, m in L: D.setdefault(k, []).append(m)
    return {k: join(*v) for k, v in D.items()}
THIN = ('caoutchouc', 'joint', 'chrome', 'logo_glace', 'logo_bravo', 'jaune', 'feuille', 'feuille2', 'orange')     # too thin to shade a panel by its corners
GLASS = ('vitre', 'parebrise', 'lunette', 'clair', 'rouge', 'ambreverre')
P, MOD, blobs, off = [], {}, [], 0
CH = {}
def put(name, a, t):
    global off
    b = a.tobytes(); CH[name] = dict(off=off, n=a.size, t=t); b += b'\0' * (-len(b) % 4); blobs.append(b); off += len(b)
ids = {}
def piece(name, D, ao=None):
    if isinstance(D, M): D = {'tissu': D}
    orient(D)
    D = {k: D[k] for k in sorted(D, key=lambda k: (k in GLASS, k)) if len(D[k].T)}; m = join(*D.values()); lo, hi = m.V.min(0) - 1e-4, m.V.max(0) + 1e-4; parts = []; i = 0; n = 0; T = []
    O = np.concatenate([ao[k] if ao and k in ao else np.ones(len(a.V)) for k, a in D.items()]); uv = any(k.startswith('logo') for k in D)
    for k, a in D.items():
        # points in the order their triangles ask for them: it packs better and draws faster
        t = a.T.ravel(); u, f = np.unique(t, return_index=True); o = u[np.argsort(f)]; r = np.zeros(len(a.V), int); r[o] = np.arange(len(o)); a.o = o + n; a.t = r[a.T]
        n += len(a.V)
    order = np.concatenate([a.o for a in D.values()]); b = 0
    for k, a in D.items(): T.append(a.t + b); parts.append([k, i, len(a.T) * 3, b, len(a.o)]); i += len(a.T) * 3; b += len(a.o)
    q = np.round((m.V[order] - lo) / (hi - lo) * 65535).astype('<u2'); T = np.vstack(T).ravel(); e = dict(n=name, lo=[round(float(x), 5) for x in lo], hi=[round(float(x), 5) for x in hi], parts=parts, v=len(order), i=len(T))
    c = name + ':'; put(c + 'p', q, 'u2'); put(c + 'n', np.round(m.N[order] * 127).astype(np.int8), 'i1'); put(c + 'a', np.round(np.clip(O[order], 0, 1) * 255).astype(np.uint8), 'u1'); put(c + 'i', T.astype('<u2'), 'u2'); assert len(order) < 65536
    if uv: e['uv'] = 1; put(c + 't', np.round(np.clip(m.uv[order], 0, 1) * 65535).astype('<u2'), 'u2')
    ids[name] = len(P); P.append(e); log(name, len(order), 'points', len(T) // 3, 'triangles'); return len(P) - 1
def total(m): return sum(P[ids[q[0]]]['i'] // 3 for q in m)
if __name__ == '__main__':
    only = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else None; bpy.ops.wm.read_factory_settings(use_empty=True)
    piece('siege', H.seat()); piece('banquette', H.seat(.60, 460, True)); piece('volant', H.steering()); piece('conducteur', H.person()); piece('agent', H.person(True)); piece('agent2', H.person(True, wheel_=False))
    for k, d in H.things().items(): piece(k, d)
    wheels = {}
    def run(name, C, near, van=False, more=None):
        L = '' if near == 2 else '~' if near else '~~'; c = C.c; D = C.P.done(); lst = [[name + L, 0, 0, 0, 0, 0]]
        for x, y, z, i in C.whl:
            w = 'roue:' + (c.get('roue') or name) + ('' if near == 2 else '~')
            if w not in ids: piece(w, *(lambda q: (orient(q), bake(q, list(q.values()), 24, .3)))(join_(wheel(c['rim'], c['R'], c['tw'], c['rr'], near == 2))))
            lst += [[w, x, y, z, 0, 0], [w, x, y, -z, 0, 1]]
        if name == 'camion':
            w = 'roue:creux' + ('' if near == 2 else '~'); u = 'roue:van' + '~'
            if w not in ids: piece(w, *(lambda q: (orient(q), bake(q, list(q.values()), 24, .3)))(join_(wheel('creux', c['R'], c['tw'], c['rr'], near == 2))))
            lst += [[w, -1.88, .345, .965, 0, 0], [w, -1.88, .345, -.965, 0, 1], [u, -1.88, .345, .705, 0, 0], [u, -1.88, .345, -.705, 0, 1]]
        if near == 2: cab = H.cabin(C, van); D = {k: join(*[q[k] for q in (D, cab) if k in q]) for k in set(D) | set(cab)}
        if more: D = {k: join(*[q[k] for q in (D, more) if k in q]) for k in set(D) | set(more)}
        orient(D); solid_ = [m for k, m in D.items() if k not in GLASS and k not in THIN]; piece(name + L, D, bake(D, solid_, 40 if near == 2 else 20)); pl = H.places(C, van); s = pl['siege']
        if near: lst += [['siege', s[0], s[1], -s[2], 0, 0], ['siege', s[0], s[1], s[2], 0, 0], ['volant', *pl['volant'], 0, 0]] + ([] if van else [['banquette', *pl['banquette'], 0, 0]])
        MOD[name + L] = lst; info[name] = dict(L=c['L'], W=c['W'], R=c['R'], ax=C.F.ax, sill=c['sill'], belt=c['belt'], tw=c['tw'], arch=c['arch'], siege=s, volant=pl['volant'], banquette=pl['banquette'], plate=[C.xAt(c['plate'][0], 0.) if c.get('plate') else 0, c['plate'][0] if c.get('plate') else 0], rplate=[C.xAt(c['rplate'], 0., False), c['rplate']] if c.get('rplate') else 0); log(name + L, total(lst))
    info = {}
    for n in V.CARS:
        if only and n not in only: continue
        for near, k in ((1, .20), (2, .55)): COARSE[0] = near < 2; run(n, V.Car(n, k, near == 2), near)
    if not only or 'fourgon' in only:
        for near, k in ((1, .20), (2, .55)):
            COARSE[0] = near < 2; C = G.Van('fourgon', k, near == 2); S = V.Parts(); gz = lambda u, v: C.zAt(u, v)
            for s_ in (1, -1):
                def on(u, v, s_=s_): x = -.98 + u * s_; z = np.array([C.zAt(a, b) for a, b in zip(x, v)]); p = np.c_[x, v, z]; n = unit(C.S.grad(p)); p[:, 2] *= s_; n[:, 2] *= s_; return p, n
                S.add('logo_bravo', I.grid_on(on, np.linspace(-1.32, 1.32, 25 if near == 2 else 9), np.linspace(1.36, 2.16, 9 if near == 2 else 5), .0022))
                def on2(u, v, s_=s_): z = np.array([C.zAt(a, b) for a, b in zip(u, v)]); p = np.c_[u, v, z]; n = unit(C.S.grad(p)); p[:, 2] *= s_; n[:, 2] *= s_; return p, n
                S.add('jaune', I.grid_on(on2, np.linspace(-2.86, .93, 20 if near == 2 else 8), np.linspace(.86, .95, 2), .0018))
            for a, b in ((-.735, -.012), (.012, .735)):
                def on3(u, v): z = u; x = np.array([C.xAt(b_, a_, False) for a_, b_ in zip(z, v)]); p = np.c_[x, v, z]; n = C.S.grad(np.c_[x, v, np.abs(z)]); n[:, 2] *= np.sign(z); return p, unit(n)
                m = I.grid_on(on3, np.linspace(a, b, 9 if near == 2 else 4), np.linspace(1.47, 1.915, 5 if near == 2 else 2), .0022); m.uv[:, 0] = (m.V[:, 2] + .735) / 1.47; S.add('logo_bravo', m)
            run('fourgon', C, near, True, S.done())
    if not only or 'camion' in only:
        for near, k in ((1, .20), (2, .55)):
            COARSE[0] = near < 2; C = G.Van('cabine', k, near == 2); run('camion', C, near, True, I.body(1. if near == 2 else .4, near == 2)); L = I.leaf(near == 2); S = V.Parts(); z0, z1 = (1.145 - 2.0745, 3.004 - 2.0745)
            for nm, z_a, z_b, ua, ub in (('porte_g', z0, 0., 0., .5), ('porte_d', 0., z1, .5, 1.)):
                g = I.grid_on(lambda u, v: (np.c_[u * 0 - .0062, v, u], np.tile([-1., 0, 0], (len(u), 1))), np.linspace(z_a, z_b, 3), np.linspace(1.424 - .06, 1.987 - .06, 2), 0.); g.uv[:, 0] = ua + (ub - ua) * g.uv[:, 0]; g.V[:, 2] += I.HZ if nm == 'porte_g' else -I.HZ
                D = {k_: (m if nm == 'porte_g' else m.mirror()) for k_, m in L.items()}; D['logo_glace'] = g; orient(D); piece(nm + ('' if near == 2 else '~'), D, bake(D, list(D.values()), 24, .4))
        COARSE[0] = False; B = orient(I.bay()); piece('baie', B, bake(B, list(B.values()), 48, 2.2))
    head = json.dumps(dict(stuff=json.load(open(os.path.join(HERE, 'matieres.json'))), pieces=P, models=MOD, info=info, chunks=CH), separators=(',', ':'), default=float).encode(); head += b' ' * (-len(head) % 4); raw = b'VCC1' + struct.pack('<I', len(head)) + head + b''.join(blobs); out = os.path.join(HERE, '..', 'vehicules.bin'); open(out, 'wb').write(raw)
    import gzip; log('vehicules.bin', len(raw) // 1024, 'KB,', len(gzip.compress(raw, 6)) // 1024, 'KB on the wire')
