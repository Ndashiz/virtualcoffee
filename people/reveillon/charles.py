"""Charles, for New Year's Eve only (2026-12-30, from a photo that is not in the repository).

His head (charles.json, the sliders of ../tetes) and his curls (charles() in
../coiffures/coiffures.py) go into ../../charles.bin, which reveillon.js alone asks
for: nobody who visits the café on another day carries him.

  python3 -I people/reveillon/charles.py        needs blender in the path, about 30 s
Neither tetes.bin nor coiffures.bin is written."""
import json, os, struct, subprocess, tempfile
from array import array
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "..", ".."); TMP = tempfile.mkdtemp()
def blender(script, out, **env):
    out = os.path.join(TMP, out); r = subprocess.run(["blender", "-b", "-P", os.path.join(HERE, "..", script)], env={**os.environ, "OUT_BIN": out, **env}, capture_output=True, text=True)
    if not os.path.exists(out): raise SystemExit(r.stdout[-3000:] + r.stderr[-3000:])
    print("\n".join(l for l in r.stdout.splitlines() if "charles" in l)[:900]); return out
def read(path):
    raw = open(path, "rb").read(); n = struct.unpack("<I", raw[4:8])[0]; return json.loads(raw[8:8 + n]), raw, 8 + n
def get(f, k):
    h, raw, base = f; c = h["chunks"][k]; a = array({"i2": "h", "u2": "H", "u1": "B", "i1": "b"}[c["t"]]); a.frombytes(raw[base + c["off"]:base + c["off"] + c["n"] * a.itemsize]); return a
site = read(os.path.join(ROOT, "tetes.bin")); his = read(blender("tetes/tetes.py", "t.bin", PLUS=os.path.join(HERE, "charles.json"))); hair = read(blender("coiffures/coiffures.py", "c.bin", ONLY="charles"))
assert site[0]["n"] == his[0]["n"] and get(site, "index") == get(his, "index") and get(site, "pos") == get(his, "pos"), "tetes.bin was made by another tetes.py: build it again first"
# the page keeps, for everybody, the list of the points that move in the site's own file: his are told in that order
def onto(name, key, w):
    at = {v: i for i, v in enumerate(get(his, key))}; src = get(his, name); out = array("h"); used = set()
    for v in get(site, key):
        i = at.get(v); used.add(v); out.extend(src[i * w:i * w + w] if i is not None else [0] * w)
    lost = max([abs(c) for v, i in at.items() if v not in used for c in src[i * w:i * w + w]] or [0]); return out, lost
d, l1 = onto("d.charles", "mov", 3); lid, l2 = onto("lid.charles", "lidv", 2); print("left out: %.2f mm, %.3f rad" % (l1 / 32767 * his[0]["dspan"] * 1e3, l2 / 32767 * his[0]["lid"]))
C, blob = {}, b""
def put(k, t, a):
    global blob; blob += b"\0" * (-len(blob) % 4); C[k] = dict(t=t, off=len(blob), n=len(a)); blob += a.tobytes()
put("d.charles", "i2", d); put("lid.charles", "i2", lid); put("ao.charles", "u1", get(his, "ao.charles"))
for k, c in hair[0]["chunks"].items(): put(k, c["t"], get(hair, k))
h = dict(v=1, hw=hair[0]["hw"], who=his[0]["who"]["charles"], styles=hair[0]["styles"], chunks=C)
j = json.dumps(h, separators=(",", ":")).encode(); j += b" " * (-(8 + len(j)) % 4)
# the magic is the hair's: parseHair reads this file as it is
open(os.path.join(ROOT, "charles.bin"), "wb").write(b"VCH1" + struct.pack("<I", len(j)) + j + blob); print("charles.bin", 8 + len(j) + len(blob), "bytes")
