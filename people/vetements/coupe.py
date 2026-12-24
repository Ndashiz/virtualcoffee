"""1/3 — the cut and the fall. Each garment is a shell cut off the body with room in
it, evenly meshed; Blender's cloth then lets it fall twice, on somebody standing and
on somebody seated with the arms bent. Writes out/c_<name>.npz.
  blender -b -P coupe.py -- tee|sweater|shirt|trousers|polo|hoodie|over|coat|dress|wide|shorts [look]"""
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from etoffe import *
ARGS = sys.argv[sys.argv.index("--") + 1:]; NAME = ARGS[0]; LOOK = "look" in ARGS; NF = int(os.environ.get("NF", 40))
t0 = time.time(); log = lambda *a: print("[%s %.0fs]" % (NAME, time.time() - t0), *a, flush=True)
x, y, z = V.T; aw, lw = wb(W, *ARM), wb(W, *LEG); isA = aw > .5; isL = lw > .5; BASE = KIN.get(NAME, NAME); TOP = BASE != "trousers"; of = lambda d: d[NAME] if NAME in d else d[BASE]; OPEN = OPENS.get(NAME)
_t = open(os.path.join(ROOT, "tetes.bin"), "rb").read(); SEAM = np.array(json.loads(_t[8:8 + struct.unpack("<I", _t[4:8])[0]])["seam"]); NZ = -.006
# ---------------- what the cloth lies on: a form, not an anatomy ----------------
def block(P, sel, cz, y0, y1, drop=.10, dy=.01, na=72):
    """what a top hangs on: slices of the trunk made convex, none much narrower than those above"""
    ys = np.arange(y0, y1 + dy, dy); th = np.linspace(-np.pi, np.pi, na, endpoint=False); R = np.zeros((len(ys), na)); d = np.c_[np.sin(th), np.cos(th)]
    for i, yy in enumerate(ys):
        s = P[sel & (np.abs(P[:, 1] - yy) < dy * 1.2)][:, [0, 2]] - [0, cz]; sup = (s @ d.T).max(0) if len(s) else np.zeros(na); c = np.cos(th[None] - th[:, None]); R[i] = np.where(c > .05, sup[None] / np.maximum(c, .05), 9).min(1)
    for i in range(len(ys) - 2, -1, -1): R[i] = np.maximum(R[i], R[i + 1] - drop * dy)
    for _ in range(3): R[1:-1] = (R[:-2] + 2 * R[1:-1] + R[2:]) / 4; R = (np.roll(R, 1, 1) + 2 * R + np.roll(R, -1, 1)) / 4
    def out(Q, s, k):
        a = np.arctan2(Q[s, 0], Q[s, 2] - cz); r = np.hypot(Q[s, 0], Q[s, 2] - cz); u = (a + np.pi) / (2 * np.pi) * na; i = u.astype(int) % na; f = u - np.floor(u); v = np.clip((Q[s, 1] - y0) / dy, 0, len(ys) - 1.001); j = v.astype(int); g = v - j
        b = (R[j, i] * (1 - f) + R[j, (i + 1) % na] * f) * (1 - g) + (R[j + 1, i] * (1 - f) + R[j + 1, (i + 1) % na] * f) * g; q = np.maximum(1, 1 + (b / r - 1) * k[s]); Q = Q.copy(); Q[s, 0] *= q; Q[s, 2] = cz + (Q[s, 2] - cz) * q; return Q
    return out
Vd = G.taubin(V, T, 60)
SLIM = .90 if NAME not in ("tee", "polo", "dress") else .97                                                       # long sleeves hide the whole arm: it can be a leaner one
k = aw * sm(.93, .98, y); ax = np.sign(x) * J["shoulderR"][0]; Vd[:, 0] = ax + (Vd[:, 0] - ax) * (1 - (1 - SLIM) * k); Vd[:, 2] = J["shoulderR"][2] + (Vd[:, 2] - J["shoulderR"][2]) * (1 - (1 - SLIM) * k)
trunk = ~isA & (y > .86) & (y < 1.45) & (wb(W, "wrist") < .1); hang = block(Vd, trunk, .01, .87, 1.44, drop=of(dict(tee=.16, sweater=.14, shirt=.16, trousers=.3, hoodie=.10, over=.08, coat=.06, dress=.34))); Vr = hang(Vd, trunk, sm(1.445, 1.36, y) * sm(.5, .2, aw))
# ---------------- the cut ----------------
def neckline(rx, rz, dy):
    """dy(az): how far over the old collars' line the edge runs; that line hides where the heads are sewn on"""
    az = np.degrees(np.arctan2(np.abs(x), z - NZ)); yn = np.interp(az, np.arange(0, 181, 10), SEAM) + .014 + dy(az); e = np.sqrt((x / rx) ** 2 + ((z - NZ) / rz) ** 2) - 1; return np.minimum(np.maximum(e * .08, yn - y), 1.53 - y)
def top(hem, cuff, nk): return np.where(isA, np.minimum(nk, y - cuff), np.minimum(y - hem, nk))
WY, SY = J["wristR"][1], J["shoulderR"][1]
CUT = of(dict(
    tee=lambda: top(.895, SY - .215, neckline(.083, .080, lambda a: .002 + 0 * a)),
    sweater=lambda: top(.900, WY + .004, neckline(.084, .081, lambda a: .004 + 0 * a)),
    shirt=lambda: top(.945, WY + .030, neckline(.076, .073, lambda a: .006 + .006 * sm(60, 120, a))),
    polo=lambda: top(.880, SY - .225, neckline(.078, .075, lambda a: .006 + .004 * sm(60, 120, a))),
    dress=lambda: top(.862, SY - .200, neckline(.090, .084, lambda a: -.012 * sm(60, 0, a) + 0 * a)),
    hoodie=lambda: top(.880, WY + .000, neckline(.086, .083, lambda a: .002 + 0 * a)),
    over=lambda: top(.835, WY + .012, neckline(.083, .080, lambda a: .006 + .004 * sm(60, 120, a))),
    coat=lambda: top(.862, WY - .004, neckline(.086, .083, lambda a: .006 + .004 * sm(60, 120, a))),
    shorts=lambda: np.where(isA, -1., np.minimum(1.000 - y, y - .475)),
    trousers=lambda: np.where(isA, -1., np.minimum(1.000 - y, y - .045 - .060 * sm(-.06, .05, z)))))()
if OPEN: CUT = np.where(~isA & (z > 0), np.minimum(CUT, np.abs(x) - OPEN(y)), CUT)
EASE = of(dict(tee=(.020, .016), sweater=(.026, .015), shirt=(.022, .013), trousers=(.011, .011), polo=(.021, .017), dress=(.016, .016), hoodie=(.036, .023), over=(.038, .026), coat=(.044, .031), wide=(.015, .011), shorts=(.014, .011))); SIZE = float(os.environ.get("SIZE", of(dict(tee=.0185, sweater=.0195, shirt=.0185, trousers=.0200, coat=.0205, over=.0195))))
MA = mats({"shoulder": (0, 0, -40)} if TOP else {})                                      # cut with the arms away from the body, as a pattern is: hanging, sleeve and flank are one lump
VA = G.laplacian(pose(Vr if TOP else Vd, W, MA), T, 4, .5); fa = isA[T].all(1); tr = ~isA[T].any(1); near_arm, near_trunk = Near(VA, T[fa]), Near(VA, T[tr])
P, t, w, _ = G.clip(V, T, W, CUT); P, t, w = G.largest_component(P, t, w); PR = P; P = pose(P, w, MA)
armof = lambda w: wb(w, *ARM) > .5
def ease(PR, a):
    """how far off the form, by the height the point has at rest"""
    h = PR[:, 1]
    if not TOP: return .005 + EASE[0] * sm(.90, .74, h)
    o = np.where(a, EASE[1] * sm(1.46, 1.36, h) + .006, .005 + (EASE[0] - .005) * sm(1.44, 1.26, h)); return o + (.004 * sm(1.0, .93, h) * ~a if NAME != "shirt" else 0) + (.020 * sm(1.02, .86, h) * ~a if NAME in LONG else 0)
def push(P, PR, a): o = ease(PR, a); return out_of(out_of(P, near_arm, o, a), near_trunk, o, ~a)
def legs(P):
    """below the seat a leg is a tube, not a calf: its width at thigh, knee and hem"""
    Q = P.copy()
    for s in (1, -1):
        m = (P[:, 0] * s > 0) & (P[:, 1] < .80); yy = P[m, 1]; cx = s * np.interp(yy, [.06, .5, .8], [.094, .096, .094]); cz = np.interp(yy, [.06, .3, .5, .8], [-.018, -.020, .000, .024]); d = np.c_[P[m, 0] - cx, P[m, 2] - cz]; r = np.linalg.norm(d, axis=1) + 1e-9
        rt = np.interp(yy, [.05, .12, .5, .8], of(dict(trousers=[.0735, .0725, .0800, .098], wide=[.112, .110, .106, .110], shorts=[.0735, .0725, .102, .108]))); k = sm(.80, .60, yy) * .92; e = 1 + .10 * np.abs(d[:, 1] / r) ** 2 * sm(.35, .1, yy); inner = np.clip((np.abs(cx) - .007) / np.maximum(.05, -d[:, 0] * s / r), 0, 9); want = np.minimum(rt * e, np.where(d[:, 0] * s < 0, inner, 9)); q = r * (1 - k) + want * k
        Q[m, 0] = cx + d[:, 0] / r * q; Q[m, 2] = cz + d[:, 1] / r * q
    return Q
a = armof(w)
for r in range(6):
    P = push(G.laplacian(P, t, 6, .5), PR, a)
    if not TOP: P = legs(P)
near = Near(P, t); P2, t2 = even(P, t, SIZE, near); near.facing(P2, G.vnormals(P2, t2)); w = G.smooth_field(near.carry(w), t2, 4, .5); w /= w.sum(1, keepdims=True); P, t = P2, t2; a = armof(w)
P = push(G.laplacian(P, t, 2, .4), unpose(P, w, MA), a); P = legs(P) if not TOP else P; P = rim(P, t, 25)
if TOP:                                                                                   # at the armhole arm and trunk trade places over 6 cm, or a raised arm tears a step in it
    w = G.smooth_field(w, t, 5, .5); w /= w.sum(1, keepdims=True)
E_ = np.sort(np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); log("holes", len(loops(t)), "edges of more than two triangles", int((np.unique(E_, axis=0, return_counts=True)[1] > 2).sum()))
e = np.linalg.norm(P[t[:, 0]] - P[t[:, 1]], axis=1); log(len(P), "points", len(t), "triangles, edges mm", (np.percentile(e, [2, 50, 98]) * 1000).round(1))
# ---------------- lengths the cloth wants ----------------
if NAME in LONG:
    # ---- carried on down: rows of the same step, a little wider each, that follow the pelvis and then the thigh of their side
    L_ = [np.array(l) for l in loops(t)]; L_ = max(L_, key=lambda l: len(l) if P[l][:, 1].min() < 1.0 and np.abs(P[l][:, 0]).max() < .30 else 0); q0 = unpose(P, w, MA); low_ = q0[L_, 1] < .885
    if OPEN: k0 = int(np.nonzero(low_ & ~np.roll(low_, 1))[0][0]); L_ = np.roll(L_, -k0); L_ = L_[:int(np.roll(low_, -k0).sum())]
    y1 = LONG[NAME]; nr = int(round((.862 - y1) / SIZE)); hl_, hr_ = BI["hipL"], BI["hipR"]; right = np.sign(J["hipR"][0]); rows = [L_]; Pn, wn, tn = [P], [w], [t]; nL = len(L_); c0 = np.array([0, .01]); base = len(P); E0 = P[L_].copy(); y0 = E0[:, 1].copy()
    for r in range(1, nr + 1):
        yy = y0 + (y1 - y0) * r / nr; d = E0[:, [0, 2]] - c0; fl = 1 + (.20 if NAME == "dress" else .13) * (r / nr); Q = np.c_[c0[0] + d[:, 0] * fl, yy, c0[1] + d[:, 1] * (fl + .02 * r / nr)]
        k = sm(.93, .62, yy) * .92; s_ = sm(-.075, .075, Q[:, 0] * right); W_ = np.zeros((nL, len(BN))); W_[:, BI["pelvis"]] = 1 - k; W_[:, hr_] = k * s_; W_[:, hl_] = k * (1 - s_); m_ = sm(0, 5, r); W_ = w[L_] * (1 - m_) + W_ * m_; Pn.append(Q); wn.append(W_); rows.append(np.arange(nL) + base); base += nL
    for a_, b_ in zip(rows[:-1], rows[1:]):
        i_ = np.arange(nL - 1 if OPEN else nL); j_ = (i_ + 1) % nL; tn.append(np.r_[np.c_[a_[j_], a_[i_], b_[i_]], np.c_[a_[j_], b_[i_], b_[j_]]])
    P, w, t = np.vstack(Pn), np.vstack(wn), np.vstack(tn); w = w / w.sum(1, keepdims=True)
    fr_ = P[t].mean(1); nn = np.cross(P[t[:, 1]] - P[t[:, 0]], P[t[:, 2]] - P[t[:, 0]]); lo_ = fr_[:, 1] < .84; k_ = (nn[lo_] * (fr_[lo_] * [1, 0, 1])).sum(1).mean(); log("carried down", nr, "rows of", nL, "outward" if k_ > 0 else "INWARD")
    if k_ < 0: t[len(tn[0]):] = t[len(tn[0]):, ::-1]
    a = armof(w)
    CUT = np.where(isA, CUT, np.where(y < .90, y - y1 - .02, CUT)) if not OPEN else np.where(~isA & (y < .90), np.where((z > 0) & (np.abs(x) < .13), -1., y - y1 - .03), CUT)
ht, prs = halve(t, len(P)); HA, HW = finer(P, prs), finer(w, prs); P = unpose(P, w, MA); HP = unpose(HA, HW, MA); ha = armof(HW); R = HP.copy(); hy = HP[:, 1]
if NAME == "trousers": R[:, 1] -= .020 * sm(.46, .10, hy)
elif not TOP: pass
else:
    long_ = of(dict(tee=.0, sweater=.045, shirt=.022, over=.030, coat=.022, hoodie=.045)); R[ha, 1] -= long_ * sm(1.30, .97, hy[ha])
    if NAME == "shirt": R[~ha, 1] -= .040 * sm(1.10, .97, hy[~ha])
    if BASE == "sweater":                                                                 # ribs hold hem and cuffs in, the knit blouses over them
        hh_ = .965 if NAME == 'sweater' else .945; q = ~ha & (hy < hh_); k = 1 - .14 * sm(hh_, hh_ - .020, hy[q]); R[q, 0] *= k; R[q, 2] = .01 + (R[q, 2] - .01) * k
        q = ha & (hy < WY + .075); k = 1 - .32 * sm(WY + .075, WY + .055, hy[q]); R[q, 0] = np.sign(R[q, 0]) * .197 + (R[q, 0] - np.sign(R[q, 0]) * .197) * k; R[q, 2] = -.053 + (R[q, 2] + .053) * k
R = pose(R, HW, MA)
B = np.zeros(len(HP), bool); B[np.unique(G.boundary_edges(ht))] = True; pin = np.zeros(len(HP))
if TOP:
    pin = .95 * (B & (hy > 1.40)) ; pin = np.maximum(pin, .35 * sm(1.42, 1.47, hy) * sm(.16, .10, np.abs(HP[:, 0])))
    if NAME == "shirt": pin = np.maximum(pin, 1. * (~ha & (hy < .975)))
else: pin = 1. * (hy > .962)
FAB = of(dict(tee=dict(bend=.35, mass=.20, stiff=14), sweater=dict(bend=2.4, mass=.38, stiff=12), shirt=dict(bend=.8, mass=.16, stiff=30), trousers=dict(bend=1.8, mass=.34, stiff=28), over=dict(bend=1.6, mass=.28, stiff=26), coat=dict(bend=5., mass=.45, stiff=30), dress=dict(bend=.5, mass=.20, stiff=18), hoodie=dict(bend=3., mass=.42, stiff=14), wide=dict(bend=1.2, mass=.30, stiff=26)))
SH = part("shoes") if not TOP else None; TROU = os.path.join(OUT, "c_trousers.npz"); res = {}
for st, pz in (("stand", STAND), ("seat", SEAT)):
    M = mats(pz); Bd = Vr if TOP else Vd; Bs = pose(Bd, W, M); hot = np.ones(len(Bs), bool); Bs = G.laplacian(Bs, T, 3, .5); pa, pt = Near(Bs, T[fa]), Near(Bs, T[tr])
    fc = Bs[T].mean(1); sq = np.zeros(len(T), bool)                                       # no room between arm and flank, belly and thigh: the form gives way there
    for grp, other in ((np.nonzero(fa)[0], pt), (np.nonzero(tr)[0], pa)): L, _, _ = other(fc[grp]); sq[grp] = np.linalg.norm(fc[grp] - L, axis=1) < .026
    keep = (fa | tr) & ~sq & (wb(W, "wrist", "head")[T] < .6).all(1); 
    if TOP: keep &= (V[T][:, :, 1] > (.60 if NAME not in LONG else .30)).all(1)
    else: keep = (~isA[T]).all(1) & (V[T][:, :, 1] < 1.08).all(1) & (V[T][:, :, 1] > .10).all(1)
    dum = [(Bs, T[keep])]
    if not TOP: dum.append((pose(SH[0], SH[2], M), SH[1]))
    Q = pose(P, w, M); o = np.where(a, .008, .009) if TOP else np.full(len(P), .007)
    fix = P[:, 1] > 1.425 if TOP else P[:, 1] > .97; fix[np.unique(G.boundary_edges(t))] = True
    for r in range(8): Q = G.laplacian(Q, t, 4 if r < 5 else 2, .5, pin=fix) if TOP or st == "seat" else Q; Q = out_of(out_of(Q, pa, o, a), pt, o, ~a) if TOP else out_of(Q, pt, o); Q = rim(Q, t, 4)
    S0 = G.laplacian(finer(Q, prs), ht, 2, .4); thin = lambda X: np.linalg.norm(np.cross(X[ht[:, 1]] - X[ht[:, 0]], X[ht[:, 2]] - X[ht[:, 0]]), axis=1) / np.linalg.norm(X[ht] - X[np.roll(ht, 1, 1)], axis=2).max(1)
    for _ in range(30):                                                                   # slivers: their corners slide to the middle of their neighbours
        bad = np.unique(ht[thin(S0) < .0018])
        if not len(bad): break
        k = np.ones(len(S0), bool); k[bad] = False; S0 = G.laplacian(S0, ht, 1, .5, pin=k)
    log(st, "thinnest mm: start", (thin(S0).min() * 1000).round(2), "rest", (thin(R).min() * 1000).round(2))
    F = fall(S0, R, ht, pin, dum, frames=NF, hem=(hy < .085 + .06 * sm(-.06, .05, HP[:, 2])) if NAME in ("trousers", "wide") else (hy < .51) if NAME == "shorts" else (hy < LONG[NAME] + .02) & ~ha if NAME in LONG else (hy < (.915 if BASE != "shirt" else .855)) & ~ha if NAME != "shirt" else None, **FAB); ok = np.isfinite(F).all() and np.abs(F - S0).max() < .5; mv = np.linalg.norm(F - S0, axis=1); log(st, "fell" if ok else "EXPLODED", "moved mm", (np.percentile(mv, [50, 90, 99, 100]) * 1000).round(1)); res[st] = F; res[st + "0"] = S0
    if LOOK:
        bare = ~keep if TOP and NAME not in LONG else ~keep if TOP else (V[T][:, :, 1] > 1.0).all(1); it = [(pose(V, W, M), T[bare], (.8, .62, .52)), (Bs, T[~bare], (.7, .55, .5)), (F, ht, of(dict(tee=(.45, .65, .5), sweater=(.75, .5, .52), shirt=(.75, .78, .8), trousers=(.42, .48, .58))))] + ([(pose(SH[0], SH[2], M), SH[1], (.3, .2, .15))] if not TOP else []); c = (0, 1.18 if NAME not in LONG else .98, .05) if TOP else (0, .52 if st == "stand" else .68, .1); D = 1.9
        look(os.path.join(OUT, "%s_%s_%%s.png" % (NAME, st)), it, {"f": ((c[0] + .55, c[1] + .12, D), c, 60), "b": ((-.9, c[1] + .2, -D + .1), c, 60), "s": ((D, c[1] + .1, .5), c, 60)})
np.savez(os.path.join(OUT, "c_%s.npz" % NAME), P=P, t=t, w=w, cut=CUT, ht=ht, prs=prs, HP=HP, HW=HW, R=R, **res); log("done")
