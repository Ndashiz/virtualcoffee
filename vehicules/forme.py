"""The vehicles' workshop, the tools (vehicles audit, lots 2 to 8, 2026-12-29).

A body is a FIELD: F(x, y, z) < 0 inside. Flanks, nose, deck, roof are each a
function, and they meet by round_and() / round_or(), a fillet of a given radius:
that is where the thread of light on a car's edges comes from. The field is
meshed fine, its points set exactly on F = 0, then CUT along drawn outlines into
panels (doors, bonnet, glass, lamps), thinned, and each panel gets its folded
edge. Normals are always the field's own, so a thinned panel still shines
like a full one.

Car space: x forward, y up, z to the right; the ground is y 0. Half a car is
made (z > 0) and mirrored."""
import numpy as np, openvdb, bpy, math
from mathutils import Vector
from mathutils.bvhtree import BVHTree

unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def sm(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def soft(x, w):                       # max(x, 0), rounded over w
    return .5 * (x + np.sqrt(x * x + w * w))
def bump(x, c, w): return np.exp(-((x - c) / w) ** 2)
def round_and(r, *f):
    a = f[0]
    for b in f[1:]:
        u, v = a + r, b + r
        a = np.where((u > 0) & (v > 0), np.hypot(np.maximum(u, 0), np.maximum(v, 0)) - r, np.maximum(a, b))
    return a
def round_or(r, a, b): return -round_and(r, -a, -b)
def spl(*pts):
    """a natural cubic through (x, y) points, straight on beyond its ends"""
    P = np.array(sorted(pts), float); x, y = P[:, 0], P[:, 1]; n = len(x); h = np.diff(x)
    A = np.eye(n); b = np.zeros(n)
    for i in range(1, n - 1):
        A[i, i - 1:i + 2] = h[i - 1], 2 * (h[i - 1] + h[i]), h[i]; b[i] = 6 * ((y[i + 1] - y[i]) / h[i] - (y[i] - y[i - 1]) / h[i - 1])
    M = np.linalg.solve(A, b)
    s0 = (y[1] - y[0]) / h[0] - h[0] * M[1] / 6; s1 = (y[-1] - y[-2]) / h[-1] + h[-1] * M[-2] / 6
    def f(q):
        q = np.asarray(q, float); i = np.clip(np.searchsorted(x, q) - 1, 0, n - 2); d = h[i]; t = q - x[i]; u = x[i + 1] - q
        v = M[i] * u ** 3 / (6 * d) + M[i + 1] * t ** 3 / (6 * d) + (y[i] / d - M[i] * d / 6) * u + (y[i + 1] / d - M[i + 1] * d / 6) * t
        return np.where(q < x[0], y[0] + s0 * (q - x[0]), np.where(q > x[-1], y[-1] + s1 * (q - x[-1]), v))
    return f

# ---- outlines -------------------------------------------------------------
def poly(pts, n=7):
    """[(u, v, radius)] -> a closed outline with its corners rounded"""
    P = [np.array(p[:2], float) for p in pts]; R = [p[2] if len(p) > 2 else 0 for p in pts]; out = []
    for i, p in enumerate(P):
        a, b = P[i - 1], P[(i + 1) % len(P)]; u, v = a - p, b - p; lu, lv = np.linalg.norm(u), np.linalg.norm(v); u, v = u / lu, v / lv
        c = np.clip(u @ v, -1, 1); th = math.acos(c)
        if R[i] <= 0 or th > 3.1: out.append(p); continue
        t = min(R[i] / math.tan(th / 2), lu * .48, lv * .48); r = t * math.tan(th / 2); o = p + unit(u + v) * (r / math.sin(th / 2))
        s, e = p + u * t - o, p + v * t - o; a0 = math.atan2(s[1], s[0]); da = (math.atan2(e[1], e[0]) - a0 + math.pi) % (2 * math.pi) - math.pi
        m = max(2, int(abs(da) / (math.pi / 2) * n) + 1)
        for k in range(m + 1): q = a0 + da * k / m; out.append(o + r * np.array([math.cos(q), math.sin(q)]))
    return np.array(out)
def inside(P, u, v):
    """signed distance to a closed outline, negative within"""
    P = np.asarray(P, float); Q = np.roll(P, -1, 0); d = np.full(u.shape, 1e9); s = np.zeros(u.shape, bool)
    for a, b in zip(P, Q):
        e = b - a; L = e @ e
        if L < 1e-14: continue
        w0, w1 = u - a[0], v - a[1]; t = np.clip((w0 * e[0] + w1 * e[1]) / L, 0, 1); d = np.minimum(d, (w0 - e[0] * t) ** 2 + (w1 - e[1] * t) ** 2)
        c = (a[1] > v) != (b[1] > v); s ^= c & (u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1] + 1e-30) + a[0])
    return np.where(s, -1, 1) * np.sqrt(d)

# ---- a mesh: V points, N normals, T triangles ------------------------------
class M:
    def __init__(s, V, T, N=None): s.V = np.asarray(V, float).reshape(-1, 3); s.T = np.asarray(T, int).reshape(-1, 3); s.N = N; s.uv = None
    def copy(s): m = M(s.V.copy(), s.T.copy(), None if s.N is None else s.N.copy()); m.uv = None if s.uv is None else s.uv.copy(); return m
    def take(s, T):
        u, i = np.unique(T, return_inverse=True); m = M(s.V[u], i.reshape(-1, 3), None if s.N is None else s.N[u]); m.uv = None if s.uv is None else s.uv[u]; return m
    def flip(s): s.T = s.T[:, ::-1].copy(); s.N = None if s.N is None else -s.N; return s
    def mirror(s): m = s.copy(); m.V[:, 2] *= -1; m.T = m.T[:, ::-1].copy(); m.N = m.N * [1, 1, -1] if m.N is not None else None; return m
    def move(s, d=(0, 0, 0), R=None, k=1.):
        m = s.copy(); m.V = m.V * k
        if R is not None: m.V = m.V @ np.asarray(R).T; m.N = unit(m.N / k @ np.asarray(R).T) if m.N is not None else None
        m.V = m.V + d; return m
    def flat(s, angle=None):
        """its own normals: faceted, or smoothed under `angle` degrees"""
        f = np.cross(s.V[s.T[:, 1]] - s.V[s.T[:, 0]], s.V[s.T[:, 2]] - s.V[s.T[:, 0]]); fu = unit(f)
        if angle is None:
            m = M(s.V[s.T].reshape(-1, 3), np.arange(len(s.T) * 3), np.repeat(fu, 3, 0)); m.uv = None if s.uv is None else s.uv[s.T].reshape(-1, 2); return m
        ca = math.cos(math.radians(angle)); key = {}; own = [[] for _ in range(len(s.V))]
        _, w = np.unique(np.round(s.V, 6), axis=0, return_inverse=True); w = w.reshape(-1); at = {}
        for t, tri in enumerate(s.T):
            for v in tri: at.setdefault(w[v], []).append(t)
        V, N, T, U = [], [], [], []
        for t, tri in enumerate(s.T):
            r = []
            for v in tri:
                n = unit(sum((f[q] for q in at[w[v]] if fu[q] @ fu[t] > ca), np.zeros(3) + 1e-12)); k = (v, *np.round(n, 3))
                if k not in key: key[k] = len(V); V.append(s.V[v]); N.append(n); U.append(s.uv[v] if s.uv is not None else (0, 0))
                r.append(key[k])
            T.append(r)
        m = M(V, T, np.array(N)); m.uv = np.array(U) if s.uv is not None else None; return m
def join(*A):
    A = [a for a in A if a is not None and len(a.T)]; V, T, N, U, n = [], [], [], [], 0
    if not A: return M(np.zeros((0, 3)), np.zeros((0, 3), int), np.zeros((0, 3)))
    for a in A: V.append(a.V); T.append(a.T + n); N.append(a.N); U.append(a.uv if a.uv is not None else np.zeros((len(a.V), 2))); n += len(a.V)
    m = M(np.vstack(V), np.vstack(T), np.vstack(N)); m.uv = np.vstack(U); return m

def cut(m, d):
    """-> (where d < 0, where d > 0), new points on the line"""
    d = np.where(np.abs(d) < 1e-6, 1e-6, d); s = d[m.T] < 0; c = s.sum(1); neg, pos = [m.T[c == 3]], [m.T[c == 0]]; X = m.T[(c == 1) | (c == 2)]
    if len(X):
        q = d[X] < 0; one = np.where(q.sum(1) == 1, q.argmax(1), (~q).argmax(1)); r = np.arange(len(X)); a, b, e = X[r, one], X[r, (one + 1) % 3], X[r, (one + 2) % 3]
        E = np.vstack([np.sort(np.c_[a, b], 1), np.sort(np.c_[a, e], 1)]); K, i = np.unique(E, axis=0, return_inverse=True); i = i.reshape(-1); n = len(m.V)
        t = (d[K[:, 0]] / (d[K[:, 0]] - d[K[:, 1]]))[:, None]; V = np.vstack([m.V, m.V[K[:, 0]] * (1 - t) + m.V[K[:, 1]] * t]); N = None
        if m.N is not None: N = np.vstack([m.N, unit(m.N[K[:, 0]] * (1 - t) + m.N[K[:, 1]] * t)])
        p, w = n + i[:len(X)], n + i[len(X):]; lone = np.c_[a, p, w]; two = np.vstack([np.c_[p, b, e], np.c_[p, e, w]]); ln = d[a] < 0
        neg += [lone[ln], two[np.r_[~ln, ~ln]]]; pos += [lone[~ln], two[np.r_[ln, ln]]]; m = M(V, m.T, N)
    return m.take(np.vstack(neg)), m.take(np.vstack(pos))

class Skin:
    """a field and what is taken from its surface"""
    def __init__(s, F, lo, hi, h=.0125): s.F = F; s.lo, s.hi, s.h = np.array(lo, float), np.array(hi, float), h
    def grad(s, V, e=4e-4):
        x, y, z = V.T; F = s.F; return np.c_[F(x + e, y, z) - F(x - e, y, z), F(x, y + e, z) - F(x, y - e, z), F(x, y, z + e) - F(x, y, z - e)] / (2 * e)
    def on(s, V, off=0, it=6):
        V = V.copy()
        for _ in range(it):
            g = s.grad(V); f = s.F(*V.T); st = f[:, None] * g / np.maximum((g * g).sum(1), .05)[:, None]; l = np.linalg.norm(st, axis=1, keepdims=True); V -= st * np.minimum(1, .03 / np.maximum(l, 1e-9))
        return V
    def mesh(s):
        n = np.ceil((s.hi - s.lo) / s.h).astype(int) + 1; ax = [s.lo[i] + np.arange(n[i]) * s.h for i in range(3)]; A = np.empty(n, np.float32)
        for i in range(0, n[0], 32): A[i:i + 32] = s.F(ax[0][i:i + 32, None, None], ax[1][None, :, None], ax[2][None, None, :])
        g = openvdb.FloatGrid(1.); g.copyFromArray(np.clip(A, -1, 1)); P, T, Q = g.convertToPolygons(0., 0.)
        T = np.vstack([T, Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]]).astype(int); m = M(P * s.h + s.lo, T)
        f = np.cross(m.V[T[:, 1]] - m.V[T[:, 0]], m.V[T[:, 2]] - m.V[T[:, 0]]); g = s.grad(m.V[T].mean(1))
        if (f * g).sum() < 0: m.T = m.T[:, ::-1].copy()
        m.V = s.on(m.V); m = cut(m, -m.V[:, 2])[0]; return m
    def dress(s, m, off=0.):
        """points on the field, its normals; a point of the mirror plane stays on it"""
        mid = np.abs(m.V[:, 2]) < 2e-3; m.V = s.on(m.V, it=3); m.V[mid, 2] = 0; g = s.grad(m.V); g[mid, 2] = 0; m.N = unit(g)
        if off: m.V = m.V + m.N * off
        return m

def thin(m, n):
    """down to about n triangles, by Blender's quadric collapse"""
    if len(m.T) <= max(n, 4): return m.copy()
    me = bpy.data.meshes.new("t"); me.from_pydata(m.V.tolist(), [], m.T.tolist()); o = bpy.data.objects.new("t", me); bpy.context.scene.collection.objects.link(o)
    d = o.modifiers.new("d", "DECIMATE"); d.ratio = n / len(m.T); d.use_collapse_triangulate = True; dg = bpy.context.evaluated_depsgraph_get(); dg.update(); e = o.evaluated_get(dg).to_mesh()
    V = np.empty(len(e.vertices) * 3); e.vertices.foreach_get("co", V); e.calc_loop_triangles(); T = np.empty(len(e.loop_triangles) * 3, np.int32); e.loop_triangles.foreach_get("vertices", T)
    bpy.data.objects.remove(o); bpy.data.meshes.remove(me); r = M(V.reshape(-1, 3), T.reshape(-1, 3)); return r.take(r.T)

def need(m, N, eps=.0022):
    """how many triangles a panel asks for: its bend, its area, its outline"""
    a, b, c = (m.V[m.T[:, k]] for k in range(3)); A = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2; n0, n1, n2 = (N[m.T[:, k]] for k in range(3))
    k = np.sqrt(np.maximum(1e-9, np.linalg.norm(n1 - n0, axis=1) ** 2 + np.linalg.norm(n2 - n0, axis=1) ** 2) / np.maximum(A * 2, 1e-9)); k = np.minimum(k, 40)
    e = edge(m); L = np.linalg.norm(m.V[e[:, 0]] - m.V[e[:, 1]], axis=1).sum()
    return int(8 + (A * k ** 1.3).sum() / eps * .32 + A.sum() * 22 + L * 9)

def edge(m, mid=True):
    """the directed edges of the outline (not those of the mirror plane)"""
    E = np.vstack([m.T[:, [0, 1]], m.T[:, [1, 2]], m.T[:, [2, 0]]]); n = len(m.V); k = E[:, 0] * n + E[:, 1]; r = E[:, 1] * n + E[:, 0]; E = E[~np.isin(k, r)]
    if mid: E = E[~((np.abs(m.V[E[:, 0], 2]) < 1e-4) & (np.abs(m.V[E[:, 1], 2]) < 1e-4))]
    return E
def fold(m, b=.003, deep=.012, bevel=True):
    """the panel's edge, turned in: a bevel b, then a return `deep` long"""
    E = edge(m)
    if not len(E): return m
    o = np.zeros_like(m.V); d = unit(m.V[E[:, 1]] - m.V[E[:, 0]])
    for k in (0, 1): np.add.at(o, E[:, k], np.cross(d, m.N[E[:, k]]))
    u, i = np.unique(E, return_inverse=True); i = i.reshape(-1, 2); V, N, O = m.V[u], m.N[u], unit(o[u]); n = len(u); mid = np.abs(V[:, 2]) < 1e-4; O[mid, 2] = 0; a, c = i.T
    P1 = V + O * b - N * b; P2 = P1 - N * deep; L = [V, P1, P1, P2] if bevel else [V, V, V, P2]; NN = [N, unit(N * .45 + O), O, O]
    T = []
    for r in ((0, 1), (2, 3)) if bevel else ((2, 3),):
        A0, C0, A1, C1 = r[0] * n + a, r[0] * n + c, r[1] * n + a, r[1] * n + c; T += [np.c_[C0, A0, A1], np.c_[C0, A1, C1]]
    s = M(np.vstack(L), np.vstack(T), np.vstack(NN)); return join(m, s.take(s.T))

# ---- plain pieces -----------------------------------------------------------
def lathe(prof, n, axis=2, smooth=35, closed=False):
    """[(radius, along)] turned round an axis"""
    P = np.array(prof, float); k = len(P); a = np.arange(n) / n * 2 * math.pi; V = []
    for q in a:
        c, s = math.cos(q), math.sin(q); W = np.c_[P[:, 0] * c, P[:, 0] * s, P[:, 1]]; V.append(W if axis == 2 else W[:, [2, 0, 1]] if axis == 0 else W[:, [1, 2, 0]])
    V = np.vstack(V); T = []
    for i in range(n):
        for j in range(k if closed else k - 1):
            p, q, r, t = i * k + j, i * k + (j + 1) % k, (i + 1) % n * k + j, (i + 1) % n * k + (j + 1) % k; T += [(p, r, q), (q, r, t)]
    T = np.array(T); m = M(V, T); A = np.linalg.norm(np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]), axis=1); m.T = T[A > 1e-10]; return m.flat(smooth)
COARSE = [False]
def box(lo, hi, r=.006, seg=1):
    """a box with its edges broken (left sharp in the coarse version, unless the break shows)"""
    if COARSE[0] and r < .012: r = 0.
    lo, hi = np.array(lo, float), np.array(hi, float); r = min(r, (hi - lo).min() * .45); c, h = (lo + hi) / 2, (hi - lo) / 2; V, T, N = [], [], []
    ax = [np.array([-1, -1 + 1e-9, 1 - 1e-9, 1])] ; D = np.eye(3)
    for a in range(3):
        for s in (-1, 1):
            u, v = D[(a + 1) % 3], D[(a + 2) % 3]; n = D[a] * s; b = len(V)
            for i in (-1, 1):
                for j in (-1, 1): V.append(c + n * h[a] + u * i * (h[(a + 1) % 3] - r) + v * j * (h[(a + 2) % 3] - r)); N.append(n)
            T += [(b, b + 2, b + 3), (b, b + 3, b + 1)] if s > 0 else [(b, b + 3, b + 2), (b, b + 1, b + 3)]
    if r > 0:
        F = lambda a, s, i, j: (a * 2 + (s > 0)) * 4 + (i > 0) * 2 + (j > 0)
        def at(a, s, sg):                       # the point of face (a, s) nearest the corner of signs sg
            return F(a, s, sg[(a + 1) % 3], sg[(a + 2) % 3])
        for a in range(3):                      # edges along axis a
            p, q = (a + 1) % 3, (a + 2) % 3
            for i in (-1, 1):
                for j in (-1, 1):
                    A = []
                    for e in (-1, 1): g = [0, 0, 0]; g[a], g[p], g[q] = e, i, j; A.append((at(p, i, g), at(q, j, g)))
                    (x0, y0), (x1, y1) = A; t = [(x0, y0, y1), (x0, y1, x1)]
                    if np.cross(np.array(V[y0]) - V[x0], np.array(V[y1]) - V[x0]) @ (D[p] * i + D[q] * j) < 0: t = [k[::-1] for k in t]
                    T += t
        for i in (-1, 1):
            for j in (-1, 1):
                for k in (-1, 1):
                    g = [i, j, k]; t = [at(0, i, g), at(1, j, g), at(2, k, g)]
                    if np.cross(np.array(V[t[1]]) - V[t[0]], np.array(V[t[2]]) - V[t[0]]) @ np.array(g) < 0: t = t[::-1]
                    T.append(t)
    return M(V, T, np.array(N, float))
def tube(P, r, n=6, caps=True, closed=False):
    """a round bar along points; r one radius, or one a point"""
    P = np.array(P, float); k = len(P); R = np.broadcast_to(np.asarray(r, float), (k,)); D = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0)) if closed else unit(np.gradient(P, axis=0)); up = np.array([0, 1, 0.]) if abs(D[0][1]) < .9 else np.array([1., 0, 0]); V, N, T = [], [], []
    a = unit(np.cross(up, D[0]))
    for i in range(k):
        a = unit(a - D[i] * (a @ D[i])); b = np.cross(D[i], a)
        for j in range(n): q = j / n * 2 * math.pi; w = a * math.cos(q) + b * math.sin(q); V.append(P[i] + w * R[i]); N.append(w)
    for i in range(k if closed else k - 1):
        for j in range(n): p, q, s, t = i * n + j, i * n + (j + 1) % n, (i + 1) % k * n + j, (i + 1) % k * n + (j + 1) % n; T += [(p, q, t), (p, t, s)]
    if caps and not closed:
        for i, s in ((0, -1), (k - 1, 1)):
            b = len(V)
            for j in range(n): V.append(V[i * n + j]); N.append(D[i] * s)
            T += [(b, b + j, b + j + 1) if s > 0 else (b, b + j + 1, b + j) for j in range(1, n - 1)]
    return M(V, T, np.array(N))
def slab(P, z0, z1, b=.002, smooth=30):
    """a closed outline (u, v) with a thickness along z, its front edge broken"""
    P = np.asarray(P, float); n = len(P)
    ar = (P[:, 0] * np.roll(P[:, 1], -1) - np.roll(P[:, 0], -1) * P[:, 1]).sum()
    if ar < 0: P = P[::-1]
    from mathutils.geometry import tessellate_polygon
    t = np.array(tessellate_polygon([[Vector((*p, 0)) for p in P]])); d = unit(np.roll(P, -1, 0) - np.roll(P, 1, 0)); I = P - np.c_[d[:, 1], -d[:, 0]] * b; f = 1 if z1 > z0 else -1
    A = np.cross(np.c_[P[t[:, 1]] - P[t[:, 0]], np.zeros(len(t))], np.c_[P[t[:, 2]] - P[t[:, 0]], np.zeros(len(t))])[:, 2]; t = np.where((A * f > 0)[:, None], t, t[:, ::-1])
    V = np.vstack([np.c_[I, np.full(n, z1)], np.c_[P, np.full(n, z1 - f * b)], np.c_[P, np.full(n, z0)]]); T = [t]; i = np.arange(n); j = (i + 1) % n
    for a, c in ((1, 0), (2, 1)): Q = np.vstack([np.c_[a * n + i, a * n + j, c * n + j], np.c_[a * n + i, c * n + j, c * n + i]]); T.append(Q if f > 0 else Q[:, ::-1])
    return M(V, np.vstack(T)).flat(smooth)
def strip(P, w, up=(0, 1, 0)):
    """a flat ribbon along points, w wide, facing `up`"""
    P = np.array(P, float); D = unit(np.gradient(P, axis=0)); u = np.array(up, float); s = unit(np.cross(D, u)); n = len(P); V = np.vstack([P - s * w / 2, P + s * w / 2]); N = np.tile(u, (2 * n, 1)); T = []
    for i in range(n - 1): T += [(i, i + n, i + 1), (i + 1, i + n, i + n + 1)]
    m = M(V, T, N); f = np.cross(V[T[0][1]] - V[T[0][0]], V[T[0][2]] - V[T[0][0]])
    if f @ u < 0: m.T = m.T[:, ::-1].copy()
    return m
def rot(ax, a):
    c, s = math.cos(a), math.sin(a); return np.array({0: [[1, 0, 0], [0, c, -s], [0, s, c]], 1: [[c, 0, s], [0, 1, 0], [-s, 0, c]], 2: [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax])
