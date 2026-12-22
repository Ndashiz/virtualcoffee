# blender -b --python encode.py -- BAKE OUTDIR [REFDIR]
# Weighs bake.py's components into the day set (OUTDIR/*.jpg) and the closed
# café's (OUTDIR/nuit/*.jpg), and the light probes into sondes.png:
#     E = ks*sky + ke*emit + kl*lamp   ->   sqrt(E / RANGE[map])
# The ranges are PER MAP (they were all 6): a dim ceiling coded on a scale made
# for the cove's throat had 50 levels left and showed them as steps. They are
# printed at the end, and go into GI.max / GI.maxN / SONDE.max in index.html.
# REFDIR: a previous set, to compare the means with (its range: REF_EMAX=6).
import bpy, os, sys, json
import numpy as np
argv = sys.argv[sys.argv.index('--') + 1:]
D, OUTD = argv[0], argv[1]; REFD = argv[2] if len(argv) > 2 else None
W = dict(sky=5.0, emit=2.0, lamp=1.9, sat=.6, night=1.5, moon=.10)
W.update(json.loads(os.environ.get('GI_W', '{}')))
MOON = np.array([.55, .75, 1.25], np.float32)          # the sky pass, reused at night: the street's dim blue
KEYS = ['floor', 'ceiling', 'backWall', 'frontWall', 'leftWall', 'shopWall', 'counter']
os.makedirs(os.path.join(OUTD, 'nuit'), exist_ok=True)
sc = bpy.context.scene
def load(k, t): return np.load(os.path.join(D, k + '_' + t + '.npz'))['a'].astype(np.float32)
def sat(E, s):
    L = (E * np.array([.2126, .7152, .0722], np.float32)).sum(2, keepdims=True); return np.maximum(L + (E - L) * s, 0)
def soft(a):                                           # one binomial pass: what is left of the grain
    for ax in (0, 1):
        p = np.pad(a, [(1, 1) if i == ax else (0, 0) for i in range(3)], mode='edge'); n = p.shape[ax]
        a = .25 * np.take(p, range(n - 2), ax) + .5 * np.take(p, range(1, n - 1), ax) + .25 * np.take(p, range(2, n), ax)
    return a
def day(k): return W['sky'] * load(k, 'sky') + W['emit'] * load(k, 'emit') + W['lamp'] * load(k, 'lamp')
def night(k): return W['night'] * (W['moon'] * MOON * load(k, 'sky') * W['sky'] + W['emit'] * load(k, 'emitN') + W['lamp'] * load(k, 'lampN'))
def save(E, rng, path, fmt):
    c = np.sqrt(np.clip(E / rng, 0, 1)).astype(np.float32); h, w = c.shape[:2]
    im = bpy.data.images.new('o', w, h, alpha=False, float_buffer=False); im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(np.concatenate([c, np.ones((h, w, 1), np.float32)], axis=2).ravel())
    im.filepath_raw = path; im.file_format = fmt; sc.render.image_settings.quality = 92; im.save(); bpy.data.images.remove(im)
def rng_of(E):                                         # the outer rows hold the street, and the shader never reads them (uGiIn)
    h, w = E.shape[:2]; m = 0 if h < 100 else int(w * .025)
    return round(float(np.clip(np.percentile(E[m:h - m or h, m:w - m or w], 99.8) * 1.04, .12, 6)), 2)
RNG = {'day': {}, 'night': {}}; st = {}
for k in KEYS:
    for name, f, sub in (('day', day, ''), ('night', night, 'nuit/')):
        E = sat(soft(f(k)), W['sat'])
        if name == 'night' and k == 'floor': E = E[:E.shape[0] // 2 * 2, :E.shape[1] // 2 * 2]; E = .25 * (E[::2, ::2] + E[1::2, ::2] + E[::2, 1::2] + E[1::2, 1::2])
        r = RNG[name][k] = rng_of(E); save(E, r, os.path.join(OUTD, sub + k + '.jpg'), 'JPEG')
        st.setdefault(k, {})[name] = [round(float(v), 3) for v in E.mean((0, 1))]
        if name == 'day' and REFD and os.path.exists(os.path.join(REFD, k + '.jpg')):
            im = bpy.data.images.load(os.path.join(REFD, k + '.jpg')); im.colorspace_settings.name = 'Non-Color'
            a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(im.size[1], im.size[0], 4)[:, :, :3] ** 2 * 6
            st[k]['ref'] = [round(float(v), 3) for v in a.mean((0, 1))]
# probes: those that woke up inside a counter or a table top take their neighbours' light
v0 = np.load(os.path.join(D, 'probe_valid.npy')); NZ, NY, NX = v0.shape
def grid(E): return E.reshape(6, NY, NZ, NX, 3)        # rows iy + f*NY, columns ix + iz*NX
for name, f, sub in (('day', day, ''), ('night', night, 'nuit/')):
    G = grid(sat(f('probes'), W['sat'])).copy(); v = v0.transpose(1, 0, 2).copy()
    while not v.all():
        acc = np.zeros_like(G); cnt = np.zeros(v.shape, np.float32); g = np.where(v[None, ..., None], G, 0)
        for ax in range(3):
            for s in (1, -1):
                src = [slice(None)] * 3; dst = [slice(None)] * 3
                src[ax] = slice(1, None) if s > 0 else slice(None, -1); dst[ax] = slice(None, -1) if s > 0 else slice(1, None)
                acc[(slice(None), *dst)] += g[(slice(None), *src)]; cnt[tuple(dst)] += v[tuple(src)]
        n = (~v) & (cnt > 0); G[:, n] = acc[:, n] / cnt[n][None, :, None]; v |= n
    # a probe beside a lamp, inside the lit cabinet, would light the far side of
    # the wood: no probe holds more than 2.5 times the median of its neighbours
    L = G @ np.array([.2126, .7152, .0722], np.float32); P = np.pad(L, ((0, 0), (1, 1), (1, 1), (1, 1)), mode='edge')
    nb = np.stack([P[:, 1 + a:1 + a + NY, 1 + b:1 + b + NZ, 1 + c:1 + c + NX] for a in (-1, 0, 1) for b in (-1, 0, 1) for c in (-1, 0, 1) if a or b or c])
    G *= np.minimum(1, 2.5 * np.median(nb, 0) / np.maximum(L, 1e-5))[..., None]
    E = G.reshape(6 * NY, NZ * NX, 3); r = RNG[name]['sondes'] = rng_of(E); save(E, r, os.path.join(OUTD, sub + 'sondes.png'), 'PNG')
    st.setdefault('sondes', {})[name] = [round(float(x), 3) for x in E.mean((0, 1))]
for k in st: print('[enc]', k, st[k], flush=True)
print('[enc] RANGES', json.dumps(RNG), flush=True)
