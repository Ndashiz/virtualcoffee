"""The skin of the hands: three complexions and one relief, 2 x 2 tiles of 512.
Photographs (CC0: skins02 pack, MakeHuman community), kept as how much each point
DIFFERS from the back of its own hand, in linear light, so that index.html lays
them on the tone it gives each person: a byte is 127.5 x sqrt(ratio).
  young | old          red knuckles and tendons; the same, creased and spotted
  dark  | relief       a pale palm and dark creases; normal x, y, and the hollows
The nails are taken OUT of the photographs: index.html draws them (nail, in
mains.bin), sharp at any distance.
Run mains.py first. Reads downloaded files:
  python3 -I peau.py "$(python3 -m site --user-site)" [skins folder]      writes ../../mains.jpg"""
import os, sys, time
sys.path.append(sys.argv[1]); HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, "..", "simon"))
import numpy as np
from PIL import Image
import carte
np.seterr(all="ignore")
SKINS = sys.argv[2] if len(sys.argv) > 2 else os.path.expanduser("~/dev/virtualcoffee-sources/skins02"); N = 512; U0, V0, US = .5665, .0040, .2000; t0 = time.time()
Z = np.load(os.path.join(HERE, "out", "mains.npz")); P, T, UV = Z["fineP"], Z["fineT"], Z["fineUV"]; J = Z["joints"]
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); VN = np.zeros_like(P); [np.add.at(VN, T[:, k], n) for k in range(3)]; VN = unit(VN)
px = ((UV - [U0, V0]) / US).reshape(-1, 2); px = np.c_[px[:, 0], 1 - px[:, 1]] * N; tri = np.arange(len(px)).reshape(-1, 3)
cov, known, (pos, nor) = carte.raster(px, tri, [P[T].reshape(-1, 3).astype(np.float32), VN[T].reshape(-1, 3).astype(np.float32)], N, N, 14)
# ---- where the nails are ----
nail = np.zeros((N, N), np.float32); rim = np.zeros((N, N), np.float32)
for r in Z["nails"]:
    c, d, k, hw, a, b = r[:3], r[3:6], r[6:9], r[9], r[10], r[11]; q = pos - c; u, v, h = q @ np.cross(k, d) / hw, (q @ d - a) / (b - a), q @ k
    e = np.maximum(np.abs(u), np.maximum(-v * 3 + .9, v * 1.05 - .10)); on = (np.abs(h) < .006) & (np.linalg.norm(q, axis=2) < .016); nail = np.maximum(nail, on * (e < 1.42)); rim = np.maximum(rim, on * sm(1.6, 1.25, e))
back = sm(.2, .7, nor @ np.array([1., 0, 0])) * sm(-.02, -.04, pos[..., 1]) * sm(-.112, -.095, pos[..., 1]) * (1 - rim) * cov
inn = cov.copy()
for _ in range(3): inn &= np.roll(inn, 1, 0) & np.roll(inn, -1, 0) & np.roll(inn, 1, 1) & np.roll(inn, -1, 1)      # the photograph's own edge is blurred with what was round it
def fill(im, hole):
    """what is under the nails and past the edge, from the skin nearest to it"""
    w = (inn * (hole < .02))[..., None].astype(np.float32); out = im * w; done = w[..., 0] > 0
    for k in (1, 2, 4, 8, 16, 32, 64):
        x, y = carte.blur(im * w, k), carte.blur(w, k)[..., 0]; new = ~done & (y > .06); out[new] = (x / np.maximum(y, 1e-6)[..., None])[new]; done |= new
    out[~done] = out[done].mean(0); soft = carte.blur((~(w[..., 0] > 0)).astype(np.float32)[..., None], 2); return out * (1 - soft) + carte.blur(out, 2) * soft
def crop(path):
    im = np.asarray(Image.open(path).convert("RGB"), np.float32) / 255; H, W = im.shape[:2]; y, x = np.mgrid[0:N, 0:N] + .5
    return carte.sample(im, (U0 + x / N * US) * W, (1 - V0 - (1 - y / N) * US) * H).astype(np.float32)
hand = np.where(known, sm(-.003, -.026, pos[..., 1]), 1)[..., None]                                             # 0 where the picture ends, at the wrist
sheet = np.full((N * 2, N * 2, 3), 127.5, np.float32); lum = {}
for name, (f, X, Y, k) in dict(young=("tetes/young.png", 0, 0, .85), old=("tetes/old.png", 1, 0, 1.1), dark=("tetes/african.png", 0, 1, .9)).items():
    a = carte.lin(crop(os.path.join(SKINS, f))); a = fill(a, nail); m = back > .5; ref = np.median(a[m], 0); lg = np.log(np.clip(a / ref, .04, 12)); lum[name] = lg.mean(2)
    g = lg.mean(2, keepdims=True); lg = (g + (lg - g) * (.62 if name == "young" else .85)) * k                 # a red knuckle, not a burnt one
    if name == "dark": lg = lg * (.42 + .52 * sm(-.05, -.55, nor[..., 0]))[..., None]             # the palm stays pale; the back is one skin, not patches of two
    # the edge of the picture (the wrist) goes to nothing: there the arm takes over
    w = hand; r = np.exp(lg * w); sheet[Y * N:(Y + 1) * N, X * N:(X + 1) * N] = 127.5 * np.sqrt(np.clip(r, 0, 4))
    print(name, "ref", (carte.srgb(ref) * 255).round(), "ratio 1%% %.2f 99%% %.2f palm %.2f" % (*np.percentile(r[cov], [1, 99]), np.exp(np.median((lg * w).mean(2)[cov & (nor[..., 0] < -.6) & (pos[..., 1] < -.04)]))))
# ---- the relief: his is a photograph's too, and only its fine part is kept, the hand has its own shape ----
nm = crop(os.path.join(SKINS, "skins/mindfront_aksel_skin/Aksel_Skin_NRM.png")) * 2 - 1; g = -nm[..., :2] / np.clip(nm[..., 2:], .25, 1); w = (cov * (1 - rim))[..., None].astype(np.float32)
wide = carte.blur(g * w, 16) / np.maximum(carte.blur(w, 16), 1e-3); g = (g - wide) * w
# which way is up on it: creases are dark, and low
lo = lum["old"] - carte.blur(lum["old"][..., None], 4)[..., 0]
best = max((1, -1), key=lambda s: -np.corrcoef((np.gradient(g[..., 0], axis=1) + np.gradient(g[..., 1] * -s, axis=0))[back > .3], lo[back > .3])[0, 1]); print("green is up" if best > 0 else "green is down")
# ---- the skin over a joint: three or four folds across the back of it, one across the pad ----
h = np.zeros((N, N), np.float32); rng = np.random.default_rng(5)
for f in range(5):
    for k in (1, 2):
        c = J[f, k]; d = unit(J[f, k + 1] - J[f, k - 1]); q = pos - c; t = q @ d; r = np.linalg.norm(q - t[..., None] * d, axis=2); bk = np.array([1., 0, 0]) if f else unit(np.array([.6, 0, .8])); bk = unit(bk - d * (bk @ d)); side = np.cross(bk, d)
        on = (r < .016) * (np.abs(t) < .014); up = nor @ bk; s = q @ side
        for i, o in enumerate((-.0048, -.0022, 0., .0026, .0050)[:5 if k == 1 else 3]):
            bow = o + .10 * s * s / .008 * (1 if o >= 0 else -1) + rng.uniform(-.0003, .0003); h -= on * sm(.05, .55, up) * np.exp(-((t - bow) / .00055) ** 2) * (.9 if k == 1 else .55) * rng.uniform(.7, 1)
        h -= on * sm(-.05, -.5, up) * (np.exp(-((t - .0004) / .0006) ** 2) + (.6 * np.exp(-((t + .0022) / .0005) ** 2) if k == 1 else 0)) * 1.1
h = carte.blur(h[..., None], 1, 1)[..., 0] * (1 - rim) * cov; hx, hy = np.gradient(h, axis=1), np.gradient(h, axis=0)
gx, gy = g[..., 0] * .9 + hx * .30, g[..., 1] * -best * .9 + hy * .30                                        # slopes, x to the right, y down
gx, gy = np.clip(gx, -1.2, 1.2) * hand[..., 0], np.clip(gy, -1.2, 1.2) * hand[..., 0]; l = np.sqrt(1 + gx ** 2 + gy ** 2); cav = np.clip(1 + (h * .22 + np.clip(lo * .6, -.2, .06)) * hand[..., 0], .5, 1)
sheet[N:, N:] = np.stack([127.5 - 127.5 * gx / l, 127.5 + 127.5 * gy / l, 255 * cav], 2)                       # a normal: x right, y up (v)
OUT = os.path.join(HERE, "..", "..", "mains.jpg"); Image.fromarray(np.clip(np.round(sheet), 0, 255).astype(np.uint8)).save(OUT, quality=82, subsampling=0, optimize=True); print("mains.jpg %d KB, %.1f s" % (os.path.getsize(OUT) // 1024, time.time() - t0))
