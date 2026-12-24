"""What a photographed skin has and a flat colour does not: the lips where they
are, the lines of an old forehead, freckles, the red of a nostril. Four CC0 skins
(skins02 pack, MakeHuman community) are laid on the head N and unrolled the way
index.html paints a face (angle round the head by height), and only what DIFFERS
from their own mean tone is kept: grey 128 is no difference, half is 64. The tone
stays the one the page gives each person.
Reads downloaded files: python3 -I peaux.py "$(python3 -m site --user-site)" [skins folder]
Run tetes.py first (out/tetes.npz). Writes ../../peaux.jpg, 2 x 2 faces."""
import os, sys, time
sys.path.append(sys.argv[1]); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "simon"))
import numpy as np
from PIL import Image
import mh, carte
SKINS = sys.argv[2] if len(sys.argv) > 2 else os.path.expanduser("~/dev/virtualcoffee-sources/skins02/tetes")
ORDER = ["young", "freckles", "old", "african"]; W, H = 640, 480; TH, Y0, YH = 200 * np.pi / 180, 1.53, .24      # FACE_TH, FACE_Y0, FACE_YH of index.html
t0 = time.time(); Z = np.load(os.path.join(HERE, "out", "tetes.npz")); P, use, F = Z["P"][:int(Z["n"])], Z["use"], Z["F"]; b = mh.Base()
row = {tuple(sorted(f)): i for i, f in enumerate(b.F.tolist())}; k = np.array([row[tuple(sorted(f))] for f in F.tolist()])
A, UV = np.searchsorted(use, b.F[k]), b.VT[b.FT[k]]; q = P[A]; c = q.mean(1); m = (np.abs(np.arctan2(q[..., 0], q[..., 2])).max(1) < 1.95) & (c[:, 1] > 1.50)
nz = np.cross(q[:, 2] - q[:, 0], q[:, 3] - q[:, 1]); m &= (nz * (c * [1, 0, 1])).sum(1) > 0; A, UV, q, c = A[m], UV[m], q[m], c[m]        # what looks outward, the outermost last
o = np.argsort(np.hypot(c[:, 0], c[:, 2])); q, UV = q[o], UV[o]; n = len(q)
px = np.stack([(np.arctan2(q[..., 0], q[..., 2]) / TH + .5) * W, (1 - (q[..., 1] - Y0) / YH) * H], 2).reshape(-1, 2); i = np.arange(n * 4).reshape(-1, 4); T = np.vstack([np.stack([i[:, [0, 1, 2]], i[:, [0, 2, 3]]], 1).reshape(-1, 3)])
np.seterr(all="ignore"); cov, known, (uv,) = carte.raster(px, T, [UV.reshape(-1, 2)], W, H, 8)
yy, xx = np.mgrid[0:H, 0:W]; th = ((xx + .5) / W - .5) * TH; y = Y0 + YH * (1 - (yy + .5) / H)
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
hair = np.degrees(np.arcsin(np.clip((y - 1.665) / .1, -1, 1))) - np.interp(np.degrees(np.abs(th)), [0, 22, 40, 54, 64, 69, 80, 180], [33, 34, 33, 25, 12, -12, -18, -18])        # HL2 of index.html
face = sm(1, -9, hair) * sm(1.32, .95, np.abs(th)) * sm(1.735, 1.700, y) * sm(1.532, 1.55, y) * known; out = np.zeros((H * 2, W * 2, 3), np.uint8)
el = lambda cx, cy, rx, ry: np.hypot((np.abs(th) - cx) / rx, (y - cy) / ry); LIPS = sm(1.15, .9, el(0, 1.5745, .27, .0175)); EYES = sm(1.2, .8, el(.33, 1.647, .20, .013))      # neither the lips nor the eyes tint what is round them
for k, s in enumerate(ORDER):
    im = np.asarray(Image.open(os.path.join(SKINS, s + ".png")).convert("RGB"), np.float32) / 255; h, w = im.shape[:2]
    a = carte.sample(im, uv[..., 0] * w, (1 - uv[..., 1]) * h); w0 = ((face > .5) * (1 - LIPS) * (1 - EYES))[..., None].astype(np.float32); ref = np.median(a[face > .9], 0)
    # the broad shading of the photograph is the lamp of another room: only a third of it stays, and none of its colour
    lg = np.log(np.clip(a / ref, .08, 4)); wide = carte.blur(lg * w0, 26) / np.maximum(carte.blur(w0, 26), 1e-3); g3 = wide.mean(2, keepdims=True); d = lg - wide + g3 * .33; g3 = d.mean(2, keepdims=True); d = ((d - g3) * (.45 + .55 * LIPS)[..., None] + np.where(g3 > 0, g3 * (.45 if s == "african" else .8), g3)) * face[..., None]; d = np.where(EYES[..., None] > 0, np.maximum(d, -.42 + .30 * EYES[..., None]), d)      # the photograph's eyes are shut: their slit is not a colour of the lids
    v = np.clip(np.exp(d) * 128, 0, 255); X, Y = (k % 2) * W, (k // 2) * H; out[Y:Y + H, X:X + W] = v.round(); print(s, "ref", (ref * 255).round(), "range %.2f %.2f" % (np.exp(d).min(), np.exp(d).max()))
Image.fromarray(out).save(os.path.join(HERE, "..", "..", "peaux.jpg"), quality=78, subsampling=0, optimize=True); print("done %.1fs %d bytes" % (time.time() - t0, os.path.getsize(os.path.join(HERE, "..", "..", "peaux.jpg"))))
