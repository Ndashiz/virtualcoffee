"""3a/5 — the cut and the fall. Shirt and coat are shells off the new body, evenly
meshed; the coat is then let fall by Blender's cloth while he goes from standing to
his seat at the table. Writes out/coupe_<name>.npz.  blender -b -P s3a_coupe.py -- [frames]"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from habits import *
t0 = time.time(); log = lambda *a: print("[cut %.0fs]" % (time.time() - t0), *a, flush=True)
D = np.load(os.path.join(OUT, "corps.npz")); A, AW, F = D["all"], D["allW"], D["F"][D["bodyF"]]
u, inv = np.unique(F, return_inverse=True); q = inv.reshape(F.shape); V = A[u].astype(float); W = AW[u].astype(float); T = np.vstack([q[:, [0, 1, 2]], q[:, [0, 2, 3]]])
x, y, z = V.T; wb = lambda *n: W[:, [BI[k] for k in BN if any(k.startswith(m) for m in n)]].sum(1)
arm = wb("shoulder", "elbow", "twist", "wrist", "f"); hand = wb("wrist", "f1", "f2", "f3", "f4", "f5"); leg = wb("hip", "knee", "ankle"); isA = arm > .5; isL = leg > .5
Vs = G.taubin(V, T, 24); Ns = G.vnormals(Vs, T); body = Near(Vs, T, Ns, W); skin = Near(V, T, None, W)
trunk = ~isA & (hand < .1) & (leg < .3) & (y < 1.45); hang = block(Vs, trunk, -.01, .80, 1.44); kb = sm(1.445, 1.36, y) * sm(.5, .2, arm)
Vr = hang(Vs, trunk, kb)                                  # the coat's own dummy; the shirt keeps to the man
fa = isA[T].all(1); near_arm = Near(Vs, T[fa], Ns, W); near_trunk = Near(Vs, T[~isA[T].any(1)], Ns, W)
nb = V[(np.abs(y - 1.50) < .008) & (np.abs(x) < .062)]; NZ = (nb[:, 2].min() + nb[:, 2].max()) / 2; log("neck", NZ, "half", np.abs(nb[:, 0]).max(), (nb[:, 2].max() - nb[:, 2].min()) / 2)
def neck(rx, rz, yf, yb):
    e = np.sqrt((x / rx) ** 2 + ((z - NZ) / rz) ** 2) - 1; t = np.clip((z - (NZ - rz)) / (2 * rz), 0, 1); return np.minimum(np.maximum(e * .08, yb + (yf - yb) * t - y), 1.54 - y)
def top(hem, cuff, nk):
    nk = neck(*nk); f = np.where(isA, np.minimum(nk, y - cuff), np.minimum(y - hem, nk)); return np.where(isL & (y < hem + .05), -1., f)
WY = J["wristR"][1]
def coat():
    f = top(.845, WY + .010, (.088, .084, 1.42, 1.492)); f = np.where((y < .93) & (G.vnormals(V, T)[:, 1] < -.25) & ~isA, -1., f)      # no gusset
    w = np.where(y > 1.07, .084 * np.clip((y - 1.07) / .375, 0, 1) ** .85, np.where(y < 1.05, (1.05 - y) * .22, 0) - .004)
    return np.where((z > .0) & ~isA & (y < 1.48), np.minimum(f, (np.abs(x) - w) / 2), f)
def shirt():
    f = top(.98, WY - .010, (.0665, .064, 1.450, 1.492)); w = .026 * np.clip((y - 1.392) / .06, 0, 1)
    return np.where((z > .0) & ~isA & (y < 1.5) & (y > 1.385), np.minimum(f, (np.abs(x) - w) / 2), f)
def shell(name, f, off, size, rounds=5, dummy=None):
    near_t = near_trunk if dummy is None else Near(dummy, T[~isA[T].any(1)], G.vnormals(dummy, T), W)
    P, t, w, _ = G.clip(V, T, W, f); P, t, w = G.largest_component(P, t, w); a = w[:, [BI[k] for k in BN if k[:5] in ("shoul", "elbow", "twist", "wrist")]].sum(1) > .5
    def push(P, a, o):
        o = o(P); P = out_of(P, near_arm, o, a); return out_of(P, near_t, o, ~a)
    for r in range(rounds): P = push(G.laplacian(P, t, 6, .5), a, off)
    s = Near(P, t, None, w); P, t = even(P, t, size, s); w = grid_weights(P, t, s, w)      # from the shell itself: an armpit is not an arm
    a = w[:, [BI[k] for k in BN if k[:5] in ("shoul", "elbow", "twist", "wrist")]].sum(1) > .5; P = push(G.laplacian(P, t, 2, .4), a, off); P = G.smooth_rim(P, t, 8)
    e = np.linalg.norm(P[t[:, 0]] - P[t[:, 1]], axis=1); log(name, len(P), len(t), "edge mm", (np.percentile(e, [2, 50, 98]) * 1000).round(1)); return P, t, w, a
sleeve = lambda P: sm(1.40, 1.25, P[:, 1])
P, t, w, a = shell("shirt", shirt(), lambda P: .0045 + .006 * sm(1.30, 1.05, P[:, 1]), .0135); np.savez(os.path.join(OUT, "coupe_shirt.npz"), rest=P, tri=t, W=w)
P, t, w, a = shell("coat", coat(), lambda P: .014 + .008 * sm(1.30, 1.10, P[:, 1]) + .006 * sm(.165, .185, np.abs(P[:, 0])) * sm(1.40, 1.30, P[:, 1]), .0165, dummy=Vr)
# ---- the fall ----
# Laid on the seated body and smoothed there, then let go: the cloth keeps the
# lengths it had on the standing one, so what the elbow and the shoulder save
# has to go somewhere. That is a fold.
NF = int(os.environ.get("NF", 46)); M1 = mats(1.); BEND = float(os.environ.get("BEND", 9))
ht, prs = halve(t, len(P)); HP = np.vstack([P, P[prs].mean(1)]); HW = np.vstack([w, w[prs].mean(1)])
Nr = G.vnormals(Vr, T); Bs = pose(Vr + Nr * .0045 * (1 - np.clip(hand, 0, 1))[:, None], W, M1); BN2 = G.vnormals(Bs, T); pa = Near(Bs, T[fa], BN2); pt = Near(Bs, T[~isA[T].any(1)], BN2)
Q = pose(P, w, M1); o = .011 + .006 * a
for r in range(9): Q = G.laplacian(Q, t, 5 if r < 6 else 2, .5); Q = out_of(out_of(Q, pa, o, a), pt, o, ~a)
for _ in range(40):                                        # slivers: their corners slide to the middle of their neighbours
    h = np.linalg.norm(np.cross(Q[t[:, 1]] - Q[t[:, 0]], Q[t[:, 2]] - Q[t[:, 0]]), axis=1) / np.linalg.norm(Q[t] - Q[np.roll(t, 1, 1)], axis=2).max(1); bad = np.unique(t[h < .004])
    if not len(bad): break
    k = np.ones(len(Q), bool); k[bad] = False; Q = G.laplacian(Q, t, 1, .5, pin=k); P = G.laplacian(P, t, 1, .5, pin=k)
HP = np.vstack([P, P[prs].mean(1)])
Q = G.smooth_rim(Q, t, 14); S0 = np.vstack([Q, Q[prs].mean(1)]); S0 = G.laplacian(S0, ht, 2, .4)
sc = bpy.context.scene; sc.frame_start = 1; sc.frame_end = NF; sc.render.fps = 30
for q in list(bpy.data.objects): bpy.data.objects.remove(q)
keep = T[(wb("wrist", "f1", "f2", "f3", "f4", "f5", "knee", "ankle", "head")[T] < .5).all(1)]; # between arm and flank there is no room for two layers and a dummy: it gives way there
sq = np.zeros(len(T), bool); fc = Bs[T].mean(1); tr = ~isA[T].any(1)
for grp, other in ((np.nonzero(fa)[0], pt), (np.nonzero(tr)[0], pa)): L, _, dd = other(fc[grp]); sq[grp] = np.linalg.norm(fc[grp] - L, axis=1) < .030
keep = T[(wb("wrist", "f1", "f2", "f3", "f4", "f5", "knee", "ankle", "head")[T] < .5).all(1) & ~sq & (fa | tr)]; log("dummy", len(keep), "gives way", int(sq.sum()))
ob = mesh("body", Bs, keep); ob.modifiers.new("k", "COLLISION"); c = ob.collision; c.thickness_outer = .003; c.thickness_inner = .02; c.cloth_friction = 12; c.damping = .5
g = mesh("coat", S0, ht); g.shape_key_add(name="Basis"); rk = g.shape_key_add(name="rest"); rk.data.foreach_set("co", blender(HP).astype(np.float32).ravel()); rk.value = 0; vg = g.vertex_groups.new(name="pin")
hx, hy, hz = np.abs(HP[:, 0]), HP[:, 1], HP[:, 2]; B = np.unique(G.boundary_edges(ht)); rim = np.zeros(len(HP), bool); rim[B] = True
pin = .35 * sm(1.41, 1.455, hy) * sm(.20, .15, hx); pin = np.maximum(pin, .9 * sm(1.455, 1.48, hy))                       # the shoulders are built
pin = np.maximum(pin, .8 * (rim & (hy > 1.08) & (hz > 0) & (hx < .10)))                                                    # the edge the lapel rolls on
pin = np.maximum(pin, 1. * ((hy > 1.05) & (hy < 1.085) & (hx < .012) & (hz > 0)))                                          # the button
for i in np.nonzero(pin > .01)[0]: vg.add([int(i)], float(pin[i]), "REPLACE")
m = g.modifiers.new("cl", "CLOTH"); s = m.settings; s.quality = 9; s.mass = .3; s.air_damping = 4; s.tension_stiffness = 25; s.compression_stiffness = 25; s.shear_stiffness = 8; s.bending_stiffness = BEND; s.bending_model = os.environ.get("BM", "ANGULAR"); s.tension_damping = 20; s.compression_damping = 20; s.shear_damping = 12; s.bending_damping = 3
s.rest_shape_key = rk; s.vertex_group_mass = "pin"; s.pin_stiffness = 1.; m.collision_settings.collision_quality = 2; m.collision_settings.distance_min = .003; m.collision_settings.use_self_collision = False; m.point_cache.frame_start = 1; m.point_cache.frame_end = NF
e = np.linalg.norm(S0[ht] - S0[np.roll(ht, 1, 1)], axis=2); ar = np.linalg.norm(np.cross(S0[ht[:, 1]] - S0[ht[:, 0]], S0[ht[:, 2]] - S0[ht[:, 0]]), axis=1) / e.max(1); log("thinnest triangle, mm", (ar.min() * 1000).round(2), "under 1 mm:", int((ar < 1e-3).sum()))
log("falling", len(HP), "points", NF, "frames")
for i in range(1, NF + 1): sc.frame_set(i)
e = g.evaluated_get(bpy.context.evaluated_depsgraph_get()); co = np.zeros(len(HP) * 3, np.float32); e.data.vertices.foreach_get("co", co); S = cafe(co.reshape(-1, 3)).astype(float)
S = G.taubin(S, ht, 2); log("moved, mm", (np.percentile(np.linalg.norm(S - S0, axis=1), [50, 90, 99, 100]) * 1000).round(1))
np.savez(os.path.join(OUT, os.environ.get("NAME", "coupe_coat.npz")), rest=HP, tri=ht, low=t, nlow=len(P), W=HW, sim=S, start=S0, M=M1, arm=HW[:, [BI[k] for k in BN if k[:5] in ("shoul", "elbow", "twist", "wrist")]].sum(1)); fr = [M1]
Bp = pose(V, W, fr[-1]); D2 = np.load(os.path.join(OUT, "coupe_shirt.npz")); sh = pose(D2["rest"], D2["W"], fr[-1])
R = os.environ.get("LOOK")
if R: look(R + "_%s.png", [(Bp, T, (.8, .6, .5)), (sh, D2["tri"], (.85, .85, .82)), (S if not os.environ.get("RAW") else S0, ht, (.35, .42, .6))],
           {"f": ((.1, 1.55, 1.75), (0, 1.25, .1), 50), "q": ((1.2, 1.6, 1.3), (0, 1.22, .1), 50), "b": ((-1.0, 1.7, -1.5), (0, 1.2, 0), 50)})
log("done")
