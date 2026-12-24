"""cloth tools, inside Blender: shells off a body, an even mesh, a pose, a fall of cloth"""
import bpy, bmesh, json, os, sys, struct
import numpy as np
from mathutils import Vector, Quaternion, Matrix
from mathutils.bvhtree import BVHTree
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "out")
for d in (HERE, os.path.join(HERE, "..")): sys.path.insert(0, d)
import garmentlib as G
rig = json.load(open(os.path.join(OUT, "rig.json"))); BN = rig["bones"]; BI = {n: i for i, n in enumerate(BN)}; J = {k: np.array(v) for k, v in rig["joints"].items()}
PAR = {"spine": "pelvis", "chest": "spine", "neck": "chest", "head": "neck"}
for S in "LR": PAR.update({"clav" + S: "chest", "shoulder" + S: "chest", "elbow" + S: "shoulder" + S, "twist" + S: "elbow" + S, "wrist" + S: "elbow" + S, "hip" + S: "pelvis", "knee" + S: "hip" + S, "ankle" + S: "knee" + S})
for n in BN:
    if n[0] == "f" and n[1].isdigit(): PAR[n] = "wrist" + n[3] if n[2] == "1" else "f" + n[1] + str(int(n[2]) - 1) + n[3]
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
class Near:
    """nearest point of a surface: place, smooth normal, and what its corners carry"""
    def __init__(s, V, T, N=None, W=None):
        s.V, s.T, s.W = V, T, W; s.N = G.vnormals(V, T) if N is None else N
        s.t = BVHTree.FromPolygons([Vector(p) for p in V], T.tolist())
    def __call__(s, P, far=None):
        n = len(P); L, M, D = np.zeros((n, 3)), np.zeros((n, 3)), np.zeros(n); I = np.zeros((n, 3), int); B = np.zeros((n, 3))
        for i, p in enumerate(P):
            q, fn, f, d = s.t.find_nearest(Vector(p)); q = np.array(q); a, b, c = s.T[f]; A = s.V[a]; u, v, w = s.V[b] - A, s.V[c] - A, q - A
            uu, uv, vv, wu, wv = u @ u, u @ v, v @ v, w @ u, w @ v; e = uu * vv - uv * uv or 1e-15; x, y = (vv * wu - uv * wv) / e, (uu * wv - uv * wu) / e
            k = np.clip([1 - x - y, x, y], 0, 1); m = k @ s.N[[a, b, c]]; L[i], M[i], D[i], I[i], B[i] = q, m / (np.linalg.norm(m) or 1), d, (a, b, c), k
        s.I, s.B = I, B; return L, M, np.einsum("ij,ij->i", P - L, M)
    def facing(s, P, N, reach=.03):
        """like calling it, but only what looks the same way: a flank is not a sleeve"""
        n = len(P); I = np.zeros((n, 3), int); B = np.zeros((n, 3))
        for i, p in enumerate(P):
            c = [(d, f, q) for q, fn, f, d in s.t.find_nearest_range(Vector(p), reach) if np.dot(s.N[s.T[f]].mean(0), N[i]) > .2]
            if c: d, f, q = min(c, key=lambda k: k[0])
            else: q, fn, f, d = s.t.find_nearest(Vector(p))
            q = np.array(q); a, b, c = s.T[f]; A = s.V[a]; u, v, w = s.V[b] - A, s.V[c] - A, q - A
            uu, uv, vv, wu, wv = u @ u, u @ v, v @ v, w @ u, w @ v; e = uu * vv - uv * uv or 1e-15; x, y = (vv * wu - uv * wv) / e, (uu * wv - uv * wu) / e
            k = np.clip([1 - x - y, x, y], 0, 1); I[i], B[i] = (a, b, c), k / k.sum()
        s.I, s.B = I, B; return s
    def carry(s, A): return (A[s.I] * s.B[..., None]).sum(1)
def out_of(P, near, off, mask=None):
    m = np.ones(len(P), bool) if mask is None else mask; P = P.copy()
    if m.any():
        L, M, d = near(P[m]); o = np.broadcast_to(off, (len(P),))[m]; k = d < o; q = P[m]; q[k] += M[k] * (o[k] - d[k])[:, None]; P[m] = q
    return P
def even(V, T, size, project, rounds=6):
    """edges all about `size` long, open edges kept as lines"""
    bm = bmesh.new(); vs = [bm.verts.new(p) for p in V]
    for t in T:
        try: bm.faces.new([vs[i] for i in t])
        except ValueError: pass
    for r in range(rounds):
        e = [x for x in bm.edges if x.calc_length() > size * 1.36]
        bmesh.ops.subdivide_edges(bm, edges=e, cuts=1); bmesh.ops.triangulate(bm, faces=bm.faces[:])
        done = set(); col = []
        for x in sorted(bm.edges, key=lambda q: q.calc_length()):
            if x.calc_length() > size * .72: break
            a, b = x.verts
            if a in done or b in done: continue
            if (a.is_boundary != b.is_boundary) or (a.is_boundary and not x.is_boundary): 
                # a point inside slides onto the edge line
                if a.is_boundary and b.is_boundary: continue
                k, g = (a, b) if a.is_boundary else (b, a); g.co = k.co; col.append(x)
            else: m = (a.co + b.co) / 2; a.co = m; b.co = m; col.append(x)
            for y in (a, b):
                done.add(y); [done.add(q.other_vert(y)) for q in y.link_edges]
        bmesh.ops.collapse(bm, edges=col, uvs=False)
        bmesh.ops.beautify_fill(bm, faces=bm.faces[:], edges=[x for x in bm.edges if not x.is_boundary], method="ANGLE")
        bmesh.ops.triangulate(bm, faces=bm.faces[:])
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
            bm.verts.ensure_lookup_table(); P = np.array([v.co for v in bm.verts]); L, M, d = project(P)
            for v, l in zip(bm.verts, L): v.co = l
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS"); bm.normal_update(); bm.verts.index_update()
    V = np.array([v.co for v in bm.verts]); T = np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free(); return V, T
def halve(T, n):
    """every triangle in four: corners first, then the middles. Returns T, pairs"""
    E = np.sort(np.vstack([T[:, [0, 1]], T[:, [1, 2]], T[:, [2, 0]]]), 1); U, inv = np.unique(E, axis=0, return_inverse=True); m = inv.ravel().reshape(3, -1) + n; a, b, c = T.T; ab, bc, ca = m
    return np.vstack([np.c_[a, ab, ca], np.c_[ab, b, bc], np.c_[ca, bc, c], np.c_[ab, bc, ca]]), U
# ---- the pose, taken from the page (pose.json: skinning matrices in the body's own space) ----
_p = json.load(open(os.path.join(HERE, "pose.json"))); POSE = {k: np.array(v).reshape(4, 4).T for k, v in _p["bones"].items()}
for n in ("neck", "head"): POSE[n] = POSE["chest"].copy()
TABLE = _p["table"] - _p["root"][13]
_Q = {n: Matrix(POSE[n][:3, :3].tolist()).to_quaternion() for n in BN}; _loc = {n: (_Q[PAR[n]].inverted() @ _Q[n]) if n in PAR else _Q[n] for n in BN}
_shift = {n: np.linalg.inv(POSE[PAR[n]])[:3, :3] @ (POSE[n] @ np.r_[J[n], 1])[:3] + np.linalg.inv(POSE[PAR[n]])[:3, 3] - J[n] if n in PAR else np.zeros(3) for n in BN}
def mats(t):
    """skinning matrices, 0 the rest pose, 1 the seat: every joint turns by a share"""
    M = {}
    for n in BN:
        q = Quaternion().slerp(_loc[n], t); R = np.array(q.to_matrix()); A = np.eye(4); A[:3, :3] = R; A[:3, 3] = J[n] + _shift[n] * t - R @ J[n]; M[n] = (M[PAR[n]] @ A) if n in PAR else A
    return np.stack([M[n] for n in BN])
def pose(P, W, M): return np.einsum("ij,ijk,ik->ij" if 0 else "ijk,ik->ij", np.einsum("nb,bij->nij", W, M)[:, :3], np.c_[P, np.ones(len(P))])
def unpose(P, W, M):
    A = np.einsum("nb,bij->nij", W, M); return np.linalg.solve(A[:, :3, :3], (P - A[:, :3, 3])[..., None])[..., 0]
def unturn(N, W, M):
    A = np.einsum("nb,bij->nij", W, M)[:, :3, :3]; n = np.einsum("nji,nj->ni", A, N); return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)
def block(P, sel, cz, y0, y1, drop=.10, dy=.01, na=72):
    """what a coat hangs on: every slice of the trunk made convex, and no slice
    much narrower than the ones above it"""
    ys = np.arange(y0, y1 + dy, dy); th = np.linspace(-np.pi, np.pi, na, endpoint=False); R = np.zeros((len(ys), na)); d = np.c_[np.sin(th), np.cos(th)]
    for i, yy in enumerate(ys):
        s = P[sel & (np.abs(P[:, 1] - yy) < dy * 1.2)][:, [0, 2]] - [0, cz]
        sup = (s @ d.T).max(0) if len(s) else np.zeros(na)                              # support of the hull, then its radius
        c = np.cos(th[None] - th[:, None]); R[i] = np.where(c > .05, sup[None] / np.maximum(c, .05), 9).min(1)
    for i in range(len(ys) - 2, -1, -1): R[i] = np.maximum(R[i], R[i + 1] - drop * dy)
    for _ in range(3): R[1:-1] = (R[:-2] + 2 * R[1:-1] + R[2:]) / 4; R = (np.roll(R, 1, 1) + 2 * R + np.roll(R, -1, 1)) / 4
    def out(Q, s, k):
        """push the points of Q in s out to the block, k 0..1 of the way"""
        a = np.arctan2(Q[s, 0], Q[s, 2] - cz); r = np.hypot(Q[s, 0], Q[s, 2] - cz); u = (a + np.pi) / (2 * np.pi) * na; i = u.astype(int) % na; f = u - np.floor(u); v = np.clip((Q[s, 1] - y0) / dy, 0, len(ys) - 1.001); j = v.astype(int); g = v - j
        b = (R[j, i] * (1 - f) + R[j, (i + 1) % na] * f) * (1 - g) + (R[j + 1, i] * (1 - f) + R[j + 1, (i + 1) % na] * f) * g; q = np.maximum(1, 1 + (b / r - 1) * k[s]); Q = Q.copy(); Q[s, 0] *= q; Q[s, 2] = cz + (Q[s, 2] - cz) * q; return Q
    return out
def blender(P): return np.c_[P[:, 0], -P[:, 2], P[:, 1]]
def cafe(P): return np.c_[P[:, 0], P[:, 2], -P[:, 1]]
def pc2(path, frames):
    f = open(path, "wb"); f.write(b"POINTCACHE2\0" + struct.pack("<iiffi", 1, len(frames[0]), 1.0, 1.0, len(frames))); [f.write(blender(a).astype("<f4").tobytes()) for a in frames]; f.close()
def mesh(name, V, T):
    me = bpy.data.meshes.new(name); me.from_pydata(blender(V).tolist(), [], T.tolist()); me.shade_smooth(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def follow(o, path):
    m = o.modifiers.new("c", "MESH_CACHE"); m.cache_format = "PC2"; m.filepath = path; m.frame_start = 1; return m
def grid_weights(P, T, near, W, it=4):
    near.facing(P, G.vnormals(P, T)); w = near.carry(W); w = G.smooth_field(w, T, it, .5); return w / w.sum(1, keepdims=True)
def look(path, items, views, res=(700, 760)):
    """workbench pictures: items (V, T, colour)"""
    s = bpy.context.scene
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for i, (V, T, c) in enumerate(items):
        o = mesh("l%d" % i, V, T); m = bpy.data.materials.new("m"); m.diffuse_color = (*c, 1); o.data.materials.append(m)
    s.render.engine = "BLENDER_WORKBENCH"; s.display.shading.light = "STUDIO"; s.display.shading.color_type = "MATERIAL"; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True; s.render.resolution_x, s.render.resolution_y = res; s.view_settings.view_transform = "Standard"
    cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); bpy.context.collection.objects.link(cam); s.camera = cam
    for k, (a, t, lens) in views.items():
        a, t = [Vector((q[0], -q[2], q[1])) for q in (a, t)]; cam.data.lens = lens; cam.location = a; cam.rotation_euler = (t - a).to_track_quat("-Z", "Y").to_euler(); s.render.filepath = path % k; bpy.ops.render.render(write_still=True)
