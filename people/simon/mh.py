"""MakeHuman's base body, read straight from its CC0 files (numpy only).
Coordinates come out in metres, Y up, face +Z, feet at 0. The character's LEFT
is +x there; the cafe calls +x "R": bones are renamed here, once."""
import json, os
import numpy as np
SRC = os.environ.get("MH_SRC", os.path.expanduser("~/dev/virtualcoffee-sources/makehuman/a8bc2d54/makehuman/data"))

class Base:
    def __init__(s):
        V, VT, F, FT, G = [], [], [], [], {}
        g = None
        for l in open(os.path.join(SRC, "3dobjs/base.obj")):
            if l.startswith("v "): V.append([float(x) for x in l.split()[1:4]])
            elif l.startswith("vt "): VT.append([float(x) for x in l.split()[1:3]])
            elif l.startswith("g "): g = l.split()[1]
            elif l.startswith("f "):
                q = [t.split("/") for t in l.split()[1:]]
                G.setdefault(g, []).append(len(F))
                F.append([int(t[0]) - 1 for t in q]); FT.append([int(t[1]) - 1 for t in q])
        s.V = np.array(V); s.VT = np.array(VT); s.F = np.array(F); s.FT = np.array(FT)
        s.G = {k: np.array(sorted(set(v))) for k, v in G.items()}
        sk = json.load(open(os.path.join(SRC, "rigs/default.mhskel")))
        s.bones, s.jv = sk["bones"], sk["joints"]
        w = json.load(open(os.path.join(SRC, "rigs/default_weights.mhw")))["weights"]
        s.wn = sorted(w); s.W = np.zeros((len(s.V), len(s.wn)))
        for i, n in enumerate(s.wn):
            for v, x in w[n]: s.W[v, i] = x
        s.W /= np.maximum(s.W.sum(1, keepdims=True), 1e-9)
    def target(s, name, k=1.0):
        for l in open(os.path.join(SRC, "targets", name + ".target")):
            if l.startswith("#") or not l.strip(): continue
            p = l.split(); s.V[int(p[0])] += k * np.array([float(x) for x in p[1:4]])
        return s
    def joint(s, bone, end="head"): return s.V[s.jv[s.bones[bone][end]]].mean(0)
    def metres(s, H):
        b = np.unique(s.F[s.G["body"]])
        s.V[:, 1] -= s.V[b, 1].min(); s.V *= H / s.V[b, 1].max()
        return s
