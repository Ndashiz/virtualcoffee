"""3/3 — vetements.bin (the clothes, two weights of each) and plis.webp (their folds,
standing on the left half, seated on the right). python3 paquet.py"""
import json, os, struct, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "out"); ROOT = os.path.join(HERE, "..", "..")
LATE = "tenues" in sys.argv                                                              # python3 paquet.py tenues: the clothes of who comes in later, in a file of their own
KIN = dict(polo="tee", dress="tee", hoodie="sweater", over="shirt", coat="shirt", wide="trousers", shorts="trousers")
ORDER = ["tee", "sweater", "shirt", "trousers"]; EXTRA = [k for k in ("sneaker", "derby", "boot", "loafer", "apron", "bib") if os.path.exists(os.path.join(OUT, "v_%s.npz" % k))]; DMAX = .05
NEW = ["polo", "hoodie", "over", "coat", "dress", "wide", "shorts"]; NAMES = NEW if LATE else ORDER + EXTRA
raw = open(os.path.join(ROOT, "people.bin"), "rb").read(); hl = struct.unpack("<I", raw[4:8])[0]; H = json.loads(raw[8:8 + hl])
def body(k): c = H["chunks"][k + ".pos"]; q = np.frombuffer(raw, "<i2", c["n"], 8 + hl + c["off"]).reshape(-1, 3); return np.array(c["lo"]) + (q.astype(float) + 32768) / 65535 * np.array(c["span"])
chunks, blob, hd, hides = {}, b"", {}, list(NEW if LATE else ORDER)
def put(k, a, t):
    global blob
    a = np.asarray(a).astype(t); blob += b"\0" * (-len(blob) % 4); chunks[k] = dict(t={"<i2": "i2", "<u2": "u2", "u1": "u1", "i1": "i1"}[t], n=int(a.size), off=len(blob)); blob += a.tobytes()
u8 = lambda a: np.clip(np.round(np.asarray(a) * 255), 0, 255)
pic = np.zeros((512 * len(ORDER), 2048, 3), np.float32); pic[..., 2] = 1
B0, B1 = body("body"), body("body@1"); hide = np.zeros(len(B0), int); near1 = np.concatenate([((B1[i:i + 400, None] - B0[None]) ** 2).sum(2).argmin(1) for i in range(0, len(B1), 400)])
for n_, name in enumerate(NAMES):
    g = ORDER.index(KIN[name]) if LATE else n_
    v = np.load(os.path.join(OUT, "v_%s.npz" % name)); L = v["L0"]; lo = np.minimum(v["L0"].min(0), v["L1"].min(0)); sp = np.maximum(v["L0"].max(0), v["L1"].max(0)) - lo; hd[name] = dict(lo=[round(float(x), 6) for x in lo], span=[float(x) for x in sp], tris=[len(v["tri0"]), len(v["tri1"])])
    if LATE: hide |= (np.load(os.path.join(OUT, "c_%s.npz" % name))["cut"] > .018).astype(int) << n_
    elif g < len(ORDER): p = np.load(os.path.join(OUT, "p_%s.npy" % name)); pic[g * 512:(g + 1) * 512, :1024] = p[:512]; pic[g * 512:(g + 1) * 512, 1024:] = p[512:]; hide |= (np.load(os.path.join(OUT, "c_%s.npz" % name))["cut"] > .018).astype(int) << g
    if "cut" in v: hide |= (v["cut"] > .004).astype(int) << len(hides); hides.append(name)
    for l in "01":
        X = lambda k: v[k + l]; W = X("W"); ix = np.argsort(-W, 1)[:, :4]; w4 = np.take_along_axis(W, ix, 1); w4 /= w4.sum(1, keepdims=True); q = np.round(w4 * 255); q[:, 0] += 255 - q.sum(1); K = name + "." + l + "."
        uv = X("uv"); on = uv[:, 0] >= 0; U = np.where(on[:, None], np.c_[uv[:, 0] * .5, (g + uv[:, 1]) / len(ORDER)], 0)
        put(K + "pos", np.round((X("L") - lo) / sp * 65535 - 32768), "<i2"); put(K + "d", np.round(np.clip(X("D") / DMAX, -1, 1) * 127), "i1"); put(K + "si", ix, "u1"); put(K + "sw", q, "u1"); put(K + "uv", np.round(np.clip(U, 0, 1) * 65535), "<u2")
        put(K + "slot", X("slot"), "u1"); put(K + "sub", X("sub"), "u1"); put(K + "edge", np.round(np.clip(X("edge"), 0, 1) * 65535), "<u2"); put(K + "bend", u8(X("bend")), "u1"); put(K + "ao", u8(v["ao" + l]) if "ao" + l in v else np.full(len(W), 255), "u1"); put(K + "rep", X("rep"), "<u2"); put(K + "inn", u8(X("inn") / .04), "u1"); put(K + "idx", X("tri"), "<u2")
put("hide", hide, "u1"); put("hide@1", hide[near1], "u1")
j = json.dumps(dict(v=1, dmax=DMAX, order=ORDER, kin=KIN if LATE else {}, hides=hides, garments=hd, chunks=chunks), separators=(",", ":")).encode(); j += b" " * (-(8 + len(j)) % 4); open(os.path.join(ROOT, "tenues.bin" if LATE else "vetements.bin"), "wb").write(b"VCV1" + struct.pack("<I", len(j)) + j + blob)
if LATE: print({k: v["tris"] for k, v in hd.items()}, "%.0f Ko" % (os.path.getsize(os.path.join(ROOT, "tenues.bin")) / 1024)); sys.exit()
a = pic.copy(); a[..., :2] = a[..., :2] * .5 + .5; im = Image.fromarray(np.clip(np.round(a * 255), 0, 255).astype(np.uint8)); Q = int(os.environ.get("Q", 88))
im.save(os.path.join(ROOT, "plis.webp"), quality=Q, method=6); im.resize((1024, 1024), Image.LANCZOS).save(os.path.join(ROOT, "plis-1k.webp"), quality=Q, method=6)
print({k: v["tris"] for k, v in hd.items()}, *["%s %.0f Ko" % (f, os.path.getsize(os.path.join(ROOT, f)) / 1024) for f in ("vetements.bin", "plis.webp", "plis-1k.webp")])
