"""4/5 — Simon keeps the hair he had: the shell the cast's code cuts for him
(coiffure.npz, read off the page with ?simon=ancien), moved out or in by the
difference between the skull it was cut on and this one. Same strands, same
fringe of locks: index.html draws both. Writes out/v_hair.npz. python3 s4_coiffure.py"""
import json, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "out")
C0 = np.array([0, 1.665, .012]); unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def ears(p): return (np.abs(p[:, 0]) > .0735) & (p[:, 1] > 1.59) & (p[:, 1] < 1.70) & (p[:, 2] > -.045) & (p[:, 2] < .04)
def skull(P):
    """the radius from C0 in a direction, the ears left out, averaged over a few degrees"""
    q = P[(P[:, 1] > 1.52) & ~ears(P)] - C0; r = np.linalg.norm(q, axis=1); u = q / r[:, None]
    def f(d):
        w = np.exp((unit(d) @ u.T - 1) / .0045); s = w.sum(1); return (w @ r) / np.maximum(s, 1e-9)
    return f
def fit(new_skin, old):
    H = old["hair"].astype(float); q = H - C0; r = np.linalg.norm(q, axis=1, keepdims=True); d = skull(new_skin)(q) - skull(old["skin"].astype(float))(q); u = q / r; el = np.degrees(np.arcsin(u[:, 1])); az = np.abs(np.degrees(np.arctan2(u[:, 0], u[:, 2])))
    k = 1 - .45 * sm(38, 60, az) * sm(150, 110, az) * sm(26, 4, el)                                    # the sides lie closer than they did: short hair
    ro = skull(old["skin"].astype(float))(q); rn = ro + d; return C0 + u * (rn + np.maximum((r[:, 0] - ro) * k, np.minimum(r[:, 0] - ro, .0022)))[:, None], d
def normals(P, T):
    n = np.zeros_like(P); f = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]])
    k = np.unique(np.round(P * 2e4).astype(int), axis=0, return_inverse=True)[1].ravel(); m = np.zeros((k.max() + 1, 3))
    for c in range(3): np.add.at(m, k[T[:, c]], f)
    return unit(m[k])
if __name__ == "__main__":
    old = np.load(os.path.join(HERE, "coiffure.npz")); S = np.load(os.path.join(OUT, "peau.npz")); BN = json.load(open(os.path.join(OUT, "rig.json")))["bones"]
    P, d = fit(S["pos"][np.unique(S["tri"][(S["lab"] == 0)[S["tri"]].all(1)])], old); T = old["tri"].astype(int); W = np.zeros((len(P), len(BN))); W[:, BN.index("head")] = 1
    np.savez(os.path.join(OUT, "v_hair.npz"), pos=P, tri=T, uv=np.repeat([[.9995, .0005]], len(P), 0), nrm=normals(P, T), W=W, col=old["col"], kind=np.full(len(P), 6), fx=old["fx"] / 127., sk=np.zeros((len(P), 3)))
    print("hair moved, mm", np.percentile(d * 1000, [0, 25, 50, 75, 100]).round(1), "tris", len(T))
