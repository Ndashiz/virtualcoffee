"""Cloth tools for coupe.py: the body of people.bin, its two poses, shells cut off
it, an even mesh, and Blender's cloth. Café axes throughout: y up, z forward, metres."""
import bpy, bmesh, json, os, sys, struct, math
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, os.path.join(HERE, "..")); import garmentlib as G
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
# ---------------- who is cut like whom (characters audit, lot 10) ----------------
KIN = dict(polo="tee", dress="tee", hoodie="sweater", over="shirt", coat="shirt", wide="trousers", shorts="trousers")   # and borrows its folds: no picture of its own
OPENS = {"over": lambda y: .034 + .030 * sm(1.42, 1.10, y), "coat": lambda y: .040 + .034 * sm(1.42, 1.05, y)}           # half the gap down the front
LONG = dict(coat=.600, dress=.500)                                                         # below the fork there is no body to cut it from: the hem is carried on down
# ---------------- the body ----------------
raw = open(os.path.join(ROOT, "people.bin"), "rb").read(); _hl = struct.unpack("<I", raw[4:8])[0]; H = json.loads(raw[8:8 + _hl])
def chunk(k): c = H["chunks"][k]; return np.frombuffer(raw, {"i2": "<i2", "u2": "<u2", "u1": "u1"}[c["t"]], c["n"], 8 + _hl + c["off"]), c
def part(k):
    q, c = chunk(k + ".pos"); P = np.array(c["lo"]) + (q.reshape(-1, 3).astype(float) + 32768) / 65535 * np.array(c["span"]); T = chunk(k + ".index")[0].reshape(-1, 3).astype(int)
    W = np.zeros((len(P), len(BN))); I, w = chunk(k + ".skinIndex")[0].reshape(-1, 4), chunk(k + ".skinWeight")[0].reshape(-1, 4) / 255.
    for j in range(4): np.add.at(W, (np.arange(len(P)), I[:, j]), w[:, j])
    return P, T, W / W.sum(1, keepdims=True)
BN = H["bones"]; BI = {n: i for i, n in enumerate(BN)}; J = {k: np.array(v) for k, v in H["joints"].items()}
PAR = {"spine": "pelvis", "chest": "spine", "neck": "chest", "head": "neck"}
for S in "LR": PAR.update({"shoulder" + S: "chest", "elbow" + S: "shoulder" + S, "wrist" + S: "elbow" + S, "hip" + S: "pelvis", "knee" + S: "hip" + S, "ankle" + S: "knee" + S})
V, T, W = part("body")
wb = lambda W, *n: W[:, [BI[k] for k in BN if k[:-1] in n or k in n]].sum(1)
ARM, LEG = ("shoulder", "elbow", "wrist"), ("hip", "knee", "ankle")
# ---------------- poses ----------------
def rot(x, y, z):                                          # three's Euler XYZ, degrees
    a, b, c = np.radians([x, y, z]); X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]]); Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]]); Z = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]]); return X @ Y @ Z
def mats(p):
    """skinning matrices of a pose {joint: (x, y, z)}; a side-less name is mirrored"""
    r = {}
    for k, (x, y, z) in p.items():
        if k in BI: r[k] = (x, y, z)
        else: r[k + "L"] = (x, y, z); r[k + "R"] = (x, -y, -z)
    M = {}
    for n in BN:
        R = rot(*r.get(n, (0, 0, 0))); A = np.eye(4); A[:3, :3] = R; A[:3, 3] = J[n] - R @ J[n]; M[n] = M[PAR[n]] @ A if n in PAR else A
    return np.stack([M[n] for n in BN])
STAND = {"shoulder": (3, 0, -9), "elbow": (-13, 0, 0), "hip": (-3, 0, -2), "knee": (6, 0, 0)}
SEAT = {"shoulder": (-45, 25, -8), "elbow": (-70, 0, 0), "hip": (-82, 0, -4), "knee": (100, 0, 0)}
def pose(P, W, M): return np.einsum("nij,nj->ni", np.einsum("nb,bij->nij", W, M)[:, :3], np.c_[P, np.ones(len(P))])
def unpose(P, W, M): A = np.einsum("nb,bij->nij", W, M); return np.linalg.solve(A[:, :3, :3], (P - A[:, :3, 3])[..., None])[..., 0]
def turn(N, W, M): return unit(np.einsum("nij,nj->ni", np.einsum("nb,bij->nij", W, M)[:, :3, :3], N))
# ---------------- surfaces ----------------
class Near:
    """nearest point of a surface: place, smooth normal, signed distance; carry() reads what its corners hold"""
    def __init__(s, V, T, N=None): s.V, s.T, s.N = V, T, G.vnormals(V, T) if N is None else N; s.t = BVHTree.FromPolygons([Vector(p) for p in V], T.tolist())
    def _set(s, P, hits):
        f = np.array([h[1] for h in hits]); q = np.array([h[0] for h in hits]); a, b, c = s.T[f].T; A = s.V[a]; u, v, w = s.V[b] - A, s.V[c] - A, q - A; d = lambda m, n: np.einsum("ij,ij->i", m, n)
        uu, uv, vv, wu, wv = d(u, u), d(u, v), d(v, v), d(w, u), d(w, v); e = uu * vv - uv * uv; e[np.abs(e) < 1e-18] = 1e-18; x, y = (vv * wu - uv * wv) / e, (uu * wv - uv * wu) / e
        k = np.clip(np.c_[1 - x - y, x, y], 0, 1); s.B = k / k.sum(1, keepdims=True); s.I = s.T[f]; m = unit(s.carry(s.N)); return q, m, d(P - q, m)
    def __call__(s, P): return s._set(P, [(h[0], h[2]) for h in (s.t.find_nearest(Vector(p)) for p in P)])
    def facing(s, P, N, reach=.03, least=.2):
        """only what looks the same way: a flank is not a sleeve"""
        fn = s.N[s.T].mean(1); H = []
        for p, n in zip(P, N):
            c = [(h[3], h[0], h[2]) for h in s.t.find_nearest_range(Vector(p), reach) if fn[h[2]] @ n > least]
            if c: h = min(c, key=lambda k: k[0]); H.append((h[1], h[2]))
            else: h = s.t.find_nearest(Vector(p)); H.append((h[0], h[2]))
        return s._set(P, H)
    def carry(s, A): return (A[s.I] * s.B[..., None]).sum(1)
def out_of(P, near, off, mask=None):
    m = np.ones(len(P), bool) if mask is None else mask; P = P.copy()
    if m.any(): L, M, d = near(P[m]); o = np.broadcast_to(off, (len(P),))[m]; k = d < o; q = P[m]; q[k] += M[k] * (o[k] - d[k])[:, None]; P[m] = q
    return P
def even(V, T, size, project, rounds=6):
    """edges all about `size` long, open edges kept as lines (as in simon/habits.py)"""
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in V]
    for t in T:
        try: bm.faces.new([vs[i] for i in t])
        except ValueError: pass
    for r in range(rounds):
        e = [x for x in bm.edges if x.calc_length() > size * 1.36]
        bmesh.ops.subdivide_edges(bm, edges=e, cuts=1); bmesh.ops.triangulate(bm, faces=bm.faces[:]); done = set(); col = []
        for x in sorted(bm.edges, key=lambda q: q.calc_length()):
            if x.calc_length() > size * .72: break
            a, b = x.verts
            if a in done or b in done: continue
            if (a.is_boundary != b.is_boundary) or (a.is_boundary and not x.is_boundary):
                if a.is_boundary and b.is_boundary: continue
                k, g = (a, b) if a.is_boundary else (b, a); g.co = k.co; col.append(x)
            else: m = (a.co + b.co) / 2; a.co = m; b.co = m; col.append(x)
            for y in (a, b): done.add(y); [done.add(q.other_vert(y)) for q in y.link_edges]
        bmesh.ops.collapse(bm, edges=col, uvs=False)
        bmesh.ops.beautify_fill(bm, faces=bm.faces[:], edges=[x for x in bm.edges if not x.is_boundary], method="ANGLE"); bmesh.ops.triangulate(bm, faces=bm.faces[:])
        for _ in range(3):
            new = {}
            for v in bm.verts:
                if not v.link_edges: continue
                if v.is_boundary:
                    nb = [x.other_vert(v).co for x in v.link_edges if x.is_boundary]
                    if len(nb) != 2 or (nb[0] - v.co).angle(v.co - nb[1], 0) > .7: continue
                    new[v] = v.co * .6 + (nb[0] + nb[1]) * .2
                else: new[v] = v.co * .4 + sum((x.other_vert(v).co for x in v.link_edges), Vector()) / len(v.link_edges) * .6
            for v, c in new.items(): v.co = c
        if project:
            bm.verts.ensure_lookup_table(); L, _, _ = project(np.array([v.co for v in bm.verts]))
            for v, l in zip(bm.verts, L): v.co = l
    for _ in range(4):                                                                     # nothing flat, nothing double, or the cloth solver gives up without a word
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=size * .12); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges[:], dist=size * .12); bmesh.ops.triangulate(bm, faces=bm.faces[:]); seen = set(); bad = []
        for f in bm.faces:
            k = frozenset(f.verts)
            if k in seen: bad.append(f)
            seen.add(k)
        for x in bm.edges:
            if len(x.link_faces) > 2: bad += sorted(x.link_faces, key=lambda f: f.calc_area())[:len(x.link_faces) - 2]
        flat = [x for f in bm.faces for x in f.edges if f.calc_area() < size * size * .02 and x.calc_length() == min(q.calc_length() for q in f.edges)]
        if bad: bmesh.ops.delete(bm, geom=list(set(bad)), context="FACES")
        flat = [x for x in set(flat) if x.is_valid]
        if flat: bmesh.ops.collapse(bm, edges=flat, uvs=False)
        if not bad and not flat: break
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS"); bm.normal_update(); bm.verts.index_update()
    V = np.array([v.co for v in bm.verts]); T = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); return V, T
def rim(V, T, n):
    """straighten the open edges along themselves without drawing the rings in (Taubin)"""
    B = G.boundary_edges(T); E = np.vstack([B, B[:, ::-1]]); i = np.unique(B); V = V.copy(); C = np.zeros(len(V)); np.add.at(C, E[:, 0], 1)
    for k in range(2 * n): S = np.zeros_like(V); np.add.at(S, E[:, 0], V[E[:, 1]]); V[i] += (.5 if k % 2 == 0 else -.52) * (S[i] / C[i, None] - V[i])
    return V
def halve(T, n):
    """every triangle in four: corners first, then the middles. Returns T, pairs"""
    E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); U, inv = np.unique(E, axis=0, return_inverse=True); m = inv.ravel().reshape(3, -1) + n; a, b, c = T.T; ab, bc, ca = m
    return np.vstack([np.c_[a, ab, ca], np.c_[ab, b, bc], np.c_[ca, bc, c], np.c_[ab, bc, ca]]), U
def finer(A, prs): return np.vstack([A, A[prs].mean(1)])
def loops(T):
    nx = {a: b for a, b in G.boundary_edges(T).tolist()}; out = []
    while nx:
        a, b = nx.popitem(); L = [a, b]
        while b in nx: b = nx.pop(b); L.append(b)
        out.append(L[:-1] if L[0] == L[-1] else L)
    return out
# ---------------- Blender ----------------
def blender(P): return np.c_[P[:, 0], -P[:, 2], P[:, 1]]
def cafe(P): return np.c_[P[:, 0], P[:, 2], -P[:, 1]]
def mesh(name, V, T):
    me = bpy.data.meshes.new(name); me.from_pydata(blender(V).tolist(), [], T.tolist()); me.shade_smooth(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def wipe():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def fall(start, rest, tri, pin, dummies, frames=40, bend=2., mass=.25, thick=.0025, stiff=20, shrink=0., self_=False, gravity=1., hem=None, quality=7):
    """cloth from `start`, wanting the lengths of `rest`. dummies: (P, T) or (list of P per frame, T)"""
    wipe(); sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = frames; sc.render.fps = 30; sc.gravity = (0, 0, -9.81 * gravity)
    for i, (P, t) in enumerate(dummies):
        ob = mesh("d%d" % i, P, t); ob.modifiers.new("k", "COLLISION"); c = ob.collision; c.thickness_outer = .002; c.thickness_inner = .02; c.cloth_friction = 8; c.damping = .5
    g = mesh("cloth", start, tri); g.shape_key_add(name="Basis"); rk = g.shape_key_add(name="rest"); rk.data.foreach_set("co", blender(rest).astype(np.float32).ravel()); rk.value = 0; vg = g.vertex_groups.new(name="pin")
    for i in np.nonzero(pin > .01)[0]: vg.add([int(i)], float(min(1, pin[i])), "REPLACE")
    m = g.modifiers.new("cl", "CLOTH"); s = m.settings; s.quality = quality; s.mass = mass; s.air_damping = 3; s.tension_stiffness = stiff; s.compression_stiffness = stiff; s.shear_stiffness = stiff * .35; s.bending_stiffness = bend; s.bending_model = "ANGULAR"
    s.tension_damping = 15; s.compression_damping = 15; s.shear_damping = 10; s.bending_damping = 1.5; s.rest_shape_key = rk; s.vertex_group_mass = "pin"; s.pin_stiffness = 1.; s.shrink_min = shrink
    if hem is not None:                                                                   # cloth turned up and stitched is three layers thick
        hg = g.vertex_groups.new(name="hem"); hg.add([int(i) for i in np.nonzero(hem)[0]], 1., "REPLACE"); s.vertex_group_bending = "hem"; s.bending_stiffness_max = max(12., bend * 8)
    c = m.collision_settings; c.collision_quality = 2; c.distance_min = thick; c.use_self_collision = self_; c.self_distance_min = .003; m.point_cache.frame_start = 1; m.point_cache.frame_end = frames
    for i in range(1, frames + 1): sc.frame_set(i)
    e = g.evaluated_get(bpy.context.evaluated_depsgraph_get()); co = np.zeros(len(start) * 3, np.float32); e.data.vertices.foreach_get("co", co); return cafe(co.reshape(-1, 3)).astype(float)
def look(path, items, views, res=(620, 760)):
    """workbench pictures: items (V, T, colour)"""
    wipe(); s = bpy.context.scene
    for i, (V, T, c) in enumerate(items): o = mesh("l%d" % i, V, T); m = bpy.data.materials.new("m"); m.diffuse_color = (*c, 1); o.data.materials.append(m)
    s.render.engine = "BLENDER_WORKBENCH"; s.display.shading.light = "STUDIO"; s.display.shading.color_type = "MATERIAL"; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True; s.render.resolution_x, s.render.resolution_y = res; s.view_settings.view_transform = "Standard"
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); bpy.context.collection.objects.link(cam); s.camera = cam
    for k, (a, t, lens) in views.items():
        a, t = [Vector((q[0], -q[2], q[1])) for q in (a, t)]; cam.data.lens = lens; cam.location = a; cam.rotation_euler = (t - a).to_track_quat("-Z", "Y").to_euler(); s.render.filepath = path % k; bpy.ops.render.render(write_still=True)
