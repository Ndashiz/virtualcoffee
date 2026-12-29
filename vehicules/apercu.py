"""  blender -b -P apercu.py -- OUT MODEL view ...     what is in ../vehicules.bin, in Cycles """
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voir import *
COL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'matieres.json')))
def load():
    b = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'vehicules.bin'), 'rb').read(); n = int.from_bytes(b[4:8], 'little'); h = json.loads(b[8:8 + n]); T = dict(u2='<u2', i1='i1', u1='u1'); return h, lambda k: np.frombuffer(b, T[h['chunks'][k]['t']], h['chunks'][k]['n'], 8 + n + h['chunks'][k]['off'])
def lin(c): c = int(c[1:], 16); v = np.array([c >> 16, c >> 8 & 255, c & 255]) / 255; return tuple(np.where(v < .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4))
def glass(n, c):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o, x, f, g, r = (t.nodes.new('ShaderNode' + k) for k in ('OutputMaterial', 'MixShader', 'Fresnel', 'BsdfGlossy', 'BsdfTransparent')); f.inputs[0].default_value = 1.5; g.inputs['Roughness'].default_value = .02; r.inputs[0].default_value = (*c, 1); t.links.new(f.outputs[0], x.inputs[0]); t.links.new(r.outputs[0], x.inputs[1]); t.links.new(g.outputs[0], x.inputs[2]); t.links.new(x.outputs[0], o.inputs[0]); return m
if __name__ == '__main__':
    A = sys.argv[sys.argv.index('--') + 1:]; out, name = A[:2]; h, get = load(); studio(); mats = {}
    for q in h['models'][name]:
        p = next(p for p in h['pieces'] if p['n'] == q[0]); lo, hi = np.array(p['lo']), np.array(p['hi']); V = get(q[0] + ':p').reshape(-1, 3) / 65535 * (hi - lo) + lo; N = get(q[0] + ':n').reshape(-1, 3) / 127.; T = get(q[0] + ':i').reshape(-1, 3).astype(int)
        for k, i, c, b, n in p['parts']:
            m = M(V[b:b + n], T[i // 3:(i + c) // 3] - b, N[b:b + n]); m = m.mirror() if q[5] else m; e = COL.get(k, ['#ff00ff', 0, .5, 0, 0, 0]); m = m.move(tuple(q[1:4]))
            if k not in mats: mats[k] = glass(k, (.6, .62, .61) if e[5] == 'v' else lin(e[0])) if isinstance(e[5], str) else bsdf(k, lin(e[0]), e[1], e[2], e[4], emit=0)
            put(m, mats[k])
    V_ = dict(VIEWS)
    if h['info'][name.rstrip('~')]['L'] > 5: V_.update(av=((7.6, 1.9, 5.2), (.6, 1.15, 0), 36), ar=((-7.6, 1.9, 4.6), (-.8, 1.2, 0), 36), dos=((-9.5, 1.5, .6), (0, 1.3, 0), 24), cote=((0, 1.5, 10), (0, 1.25, 0), 38))
    for w in A[2:]: shoot(out + '/' + w + '.jpg', *V_[w])
