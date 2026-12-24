"""1/5 — the body. MakeHuman's base (CC0), shaped by its own targets, set on the
cafe's landmarks (eyes 1.646, lips 1.5745, hips .855, knees .5025) and laid in
the rig's rest pose: limbs straight down, palms to the thighs. Weights come
from MakeHuman's own rig (139 bones), summed onto the cafe's 17 joints plus
collarbones, a forearm twist and three phalanges a finger.
Writes out/corps.npz + out/rig.json. python3 s1_corps.py"""
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, HERE)
import mh
# ---- who he is: MakeHuman's sliders, read against photo.jpg ----
SHAPE = json.load(open(os.path.join(HERE, "simon.json")))
b = mh.Base()
for n, k in SHAPE["targets"].items():
    for q in ([n.replace("*", c) for c in "lr"] if "*" in n else [n]): b.target(q, k)
b.metres(1.75)
V, W0, wn = b.V, b.W, b.wn
sm = lambda a, c, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (c - a), 0, 1))
unit = lambda v: v / np.linalg.norm(v)

# ---- the trunk stays; the chest and the head come back 4 cm, the head grows ----
eyeL = V[np.unique(b.F[b.G["helper-l-eye"]])].mean(0)
HK, EY, EZ = SHAPE["head"], 1.646, .0885
def field(P):
    Q = P.copy()
    Q[:, 2] -= .040 * sm(.95, 1.40, P[:, 1])
    h = sm(1.47, 1.56, P[:, 1] - .30 * np.clip(P[:, 2] - .06, 0, .1)) * (np.abs(P[:, 0]) < .14)
    T = (P - [0, eyeL[1], eyeL[2]]) * HK + [0, EY, EZ]
    Q = Q + (T - Q) * h[:, None]
    return Q
def jt(bone, end="head"): return field(b.joint(bone, end)[None])[0]
P0 = field(V)

# ---- limbs: each bone's segment onto the cafe's, blended by the weights ----
UP, FORE = .272, .247
J = {}
Id = np.eye(4)
def rigid(src, dst, A, Bm, scale=(1, 1, 1)):
    """frame A (columns) at src -> frame Bm at dst, scaled along A's columns"""
    R = Bm @ np.diag(scale) @ A.T
    M = np.eye(4); M[:3, :3] = R; M[:3, 3] = dst - R @ src; return M
def frame(a, h):
    a = unit(a); h = unit(h - a * (h @ a)); return np.c_[a, h, np.cross(a, h)]
X = {}                                              # MH bone -> 4x4
S, E, Wr = jt("upperarm01.L"), jt("lowerarm01.L"), jt("wrist.L")
S1 = np.array([.187, 1.405, -.030]); E1 = S1 - [0, UP, 0]; W1 = E1 - [0, FORE, 0]
hinge = np.cross(E - S, Wr - E); DN = np.array([0, -1., 0])
Bt = frame(DN, np.array([-1., 0, 0]))
Mu = rigid(S, S1, frame(E - S, hinge), Bt, (UP / np.linalg.norm(E - S), 1, 1))
Mf = rigid(E, E1, frame(Wr - E, hinge), Bt, (FORE / np.linalg.norm(Wr - E), 1, 1))
d = jt("finger3-1.L") - Wr; ac = jt("finger5-1.L") - jt("finger2-1.L")
Mh = rigid(Wr, W1, frame(d, ac), frame(DN, np.array([0, 0, -1.])))
# the forearm turns over between the elbow and the wrist
def about_axis(p, ax, t):
    K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]])
    R = np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K
    M = np.eye(4); M[:3, :3] = R; M[:3, 3] = p - R @ p; return M
a0 = (Mf[:3, :3] @ unit(ac)); a0[1] = 0; a0 = unit(a0)
tw = np.arctan2(np.cross(a0, [0, 0, -1.])[1], a0 @ [0, 0, -1.])
print("forearm twist to bring the palm to the thigh: %.0f deg" % np.degrees(tw))
Mt = about_axis(W1, np.array([0, 1., 0]), tw * .62) @ Mf
Mf = about_axis(E1, np.array([0, 1., 0]), tw * .18) @ Mf
Mc = np.eye(4); Mc[:3, 3] = S1 - S
Hp, Kn, An = jt("upperleg02.L"), jt("lowerleg01.L"), jt("foot.L")
H1, K1, A1 = np.array([.0944, .855, .024]), np.array([.0944, .5025, .008]), np.array([.0944, .0723, -.030])
side = np.array([1., 0, 0]); 
def leg(p, q, p1, q1): return rigid(p, p1, frame(q - p, side), frame(q1 - p1, side), (np.linalg.norm(q1 - p1) / np.linalg.norm(q - p), 1, 1))
Mth, Msh = leg(Hp, Kn, H1, K1), leg(Kn, An, K1, A1)
toe = jt("foot.L", "tail") - An; toe[1] = 0
Mft = rigid(An, A1, frame(np.array([0, 1., 0]), toe), frame(np.array([0, 1., 0]), np.array([.10, 0, 1.])))
def of(n):
    if n.startswith("clavicle"): return Mc * .5 + Id * .5
    if n.startswith("shoulder01"): return Mc
    if n.startswith("upperarm"): return Mu
    if n.startswith("lowerarm01"): return Mf
    if n.startswith("lowerarm02"): return Mt
    if n.startswith(("wrist", "metacarpal", "finger")): return Mh
    if n.startswith("upperleg01"): return Mth * .5 + Id * .5
    if n.startswith("upperleg02"): return Mth
    if n.startswith("lowerleg"): return Msh
    if n.startswith(("foot", "toe")): return Mft
    return Id
mirror = np.diag([-1., 1, 1, 1])
XF = np.array([of(n) if n.endswith(".L") else mirror @ of(n[:-2] + ".L") @ mirror if n.endswith(".R") else Id for n in wn])
Mv = np.einsum("vb,bij->vij", W0, XF)
P1 = np.einsum("vij,vj->vi", Mv[:, :3, :3], P0) + Mv[:, :3, 3]
def through(M, p): return M[:3, :3] @ p + M[:3, 3]

# ---- the cafe's joints, and the new ones ----
J.update(pelvis=[0, .855, 0], spine=[0, .969, .010], chest=[0, 1.155, .008], neck=[0, 1.55, .020], head=[0, 1.685, .0159])
CL = through(Mc * .5 + Id * .5, jt("clavicle.L"))
R = dict(shoulder=S1, elbow=E1, wrist=W1, hip=H1, knee=K1, ankle=A1, clav=CL, twist=E1 * .5 + W1 * .5)
flex = {}
for f in range(1, 6):
    pts = [through(Mh, jt("finger%d-%d.L" % (f, k))) for k in (1, 2, 3)] + [through(Mh, jt("finger%d-3.L" % f, "tail"))]
    for k in range(3): R["f%d%d" % (f, k + 1)] = pts[k]
    dr = unit(pts[3] - pts[0])
    # the palm faces -x: a finger closes toward it, about an axis across the hand
    n = np.array([-1., 0, 0]) if f > 1 else unit(np.array([-.72, 0, -.70]))
    flex["f%d" % f] = unit(np.cross(dr, n)).tolist()
    R["t%d" % f] = pts[3]
tips = {k: R.pop(k) for k in list(R) if k[0] == "t" and k[1:].isdigit()}
for k, p in R.items():
    J[k + "R"] = list(p); J[k + "L"] = [-p[0], p[1], p[2]]
CORE = ["pelvis", "spine", "chest", "neck", "head", "shoulderL", "elbowL", "wristL", "shoulderR", "elbowR", "wristR",
        "hipL", "kneeL", "ankleL", "hipR", "kneeR", "ankleR"]
EXTRA = [k + s for s in "LR" for k in ["clav", "twist"] + ["f%d%d" % (f, k) for f in range(1, 6) for k in (1, 2, 3)]]
BONES = CORE + EXTRA; BI = {n: i for i, n in enumerate(BONES)}
def share(n):
    s = "R" if n.endswith(".L") else "L"; n0 = n.split(".")[0]
    if n0 in ("root", "pelvis"): return {"pelvis": 1}
    if n0 == "spine05": return {"pelvis": .35, "spine": .65}
    if n0 == "spine04": return {"spine": 1}
    if n0 == "spine03": return {"spine": .5, "chest": .5}
    if n0 in ("spine02", "spine01", "breast"): return {"chest": 1}
    if n0 == "neck01": return {"chest": .5, "neck": .5}
    if n0 in ("neck02", "neck03"): return {"neck": 1}
    if n0 == "clavicle": return {"chest": .35, "clav" + s: .65}
    if n0 == "shoulder01": return {"clav" + s: .7, "shoulder" + s: .3}
    if n0.startswith("upperarm"): return {"shoulder" + s: 1}
    if n0 == "lowerarm01": return {"elbow" + s: 1}
    if n0 == "lowerarm02": return {"twist" + s: 1}
    if n0 == "wrist" or n0.startswith("metacarpal"): return {"wrist" + s: 1}
    if n0.startswith("finger"): return {"f" + n0[6] + n0[8] + s: 1}
    if n0 == "upperleg01": return {"pelvis": .5, "hip" + s: .5}
    if n0 == "upperleg02": return {"hip" + s: 1}
    if n0.startswith("lowerleg"): return {"knee" + s: 1}
    if n0.startswith(("foot", "toe")): return {"ankle" + s: 1}
    return {"head": 1}
A = np.zeros((len(wn), len(BONES)))
for i, n in enumerate(wn):
    for k, x in share(n).items(): A[i, BI[k]] = x
Wc = W0 @ A
# the skull is rigid above the same plane as everybody's (index.html, skullT)
y1 = 1.5645 - .425 * P1[:, 2]; t = np.clip((P1[:, 1] - (y1 - .065)) / .065, 0, 1); t = t * t * (3 - 2 * t)
m = P1[:, 1] > 1.42; rest = Wc.copy(); rest[:, BI["head"]] = 0; rs = rest.sum(1, keepdims=True)
rest = np.where(rs > 1e-6, rest / np.maximum(rs, 1e-6), np.eye(len(BONES))[BI["neck"]])
Wc[m] = rest[m] * (1 - t[m, None]); Wc[m, BI["head"]] = t[m]

# ---- keep the body, its tongue and teeth; quads to triangles, UV seams split ----
def part(groups, drop=None):
    fs = np.concatenate([b.G[g] for g in groups]); F, FT = b.F[fs], b.FT[fs]
    key = F.astype(np.int64) * 100000 + FT; u, inv = np.unique(key.ravel(), return_inverse=True)
    vi, ti = u // 100000, u % 100000; Q = inv.reshape(-1, 4)
    T = np.vstack([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]])
    return vi, b.VT[ti], T, Q
vi, uv, T, Q = part(["body"])
np.savez(os.path.join(OUT, "corps.npz"), pos=P1[vi], uv=uv, tri=T, quad=Q, W=Wc[vi], src=vi, all=P1, allW=Wc,
         F=b.F, eye=np.unique(b.F[b.G["helper-l-eye"]]), tights=b.G["helper-tights"], bodyF=b.G["body"],
         lashL=np.concatenate([b.G["helper-l-eyelashes-1"], b.G["helper-l-eyelashes-2"]]),
         lashR=np.concatenate([b.G["helper-r-eyelashes-1"], b.G["helper-r-eyelashes-2"]]),
         tu=b.G["helper-upper-teeth"], tl=b.G["helper-lower-teeth"], tongue=b.G["helper-tongue"], VT=b.VT, FT=b.FT)
ec = P1[np.unique(b.F[b.G["helper-l-eye"]])]
eye = dict(x=float(ec[:, 0].mean()), y=float(ec[:, 1].mean()), z=float((ec[:, 2].min() + ec[:, 0].ptp() / 2) if hasattr(ec, "ptp") else ec[:, 2].min() + (ec[:, 0].max() - ec[:, 0].min()) / 2),
           r=float((ec[:, 0].max() - ec[:, 0].min()) / 2))
json.dump(dict(H=1.75, bones=BONES, joints={k: [round(float(c), 5) for c in v] for k, v in J.items()}, flex=flex,
               tips={k: [round(float(c), 5) for c in v] for k, v in tips.items()}, eye=eye,
               lengths=dict(upLen=UP, foreLen=FORE, handLen=float(W1[1] - tips["t3"][1]), thigh=.3525, shank=.4302)),
          open(os.path.join(OUT, "rig.json"), "w"), indent=1)
bv = np.unique(b.F[b.G["body"]]); B = P1[bv]
print("verts", len(vi), "tris", len(T), "top %.3f floor %.3f" % (B[:, 1].max(), B[:, 1].min()), "eye", {k: round(v, 4) for k, v in eye.items()})
c = B[B[:, 1] > 1.6]; print("head %.1f x %.1f cm deep, tall %.1f" % (200 * c[:, 0].max(), 100 * (c[:, 2].max() - c[:, 2].min()), 100 * (B[:, 1].max() - B[(np.abs(B[:, 0]) < .01) & (B[:, 2] > .07) & (B[:, 1] > 1.48)][:, 1].min())))
s = B[(np.abs(B[:, 1] - 1.36) < .03)]; print("shoulders %.1f cm" % (200 * s[:, 0].max()), "hand %.1f" % (100 * (W1[1] - tips["t3"][1])))
