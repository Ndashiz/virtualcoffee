"""texture tools: triangles into texels, sampling, blur (numpy only)"""
import numpy as np
def raster(uv, tri, attrs, w, h, pad=6):
    """uv in texels (x right, y down). attrs: per-vertex arrays (n,k), interpolated.
    Returns coverage and one image per attr; edges are bled outward by `pad`."""
    ims = [np.zeros((h, w, a.shape[1]), np.float32) for a in attrs]; cov = np.zeros((h, w), bool)
    P = uv[tri]
    for t in range(len(tri)):
        a, b, c = P[t]; x0, y0 = np.floor(P[t].min(0) - .5).astype(int); x1, y1 = np.ceil(P[t].max(0) + .5).astype(int)
        x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, w - 1), min(y1, h - 1)
        if x1 < x0 or y1 < y0: continue
        d = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(d) < 1e-9: continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        u = ((gx - a[0]) * (c[1] - a[1]) - (gy - a[1]) * (c[0] - a[0])) / d
        v = ((b[0] - a[0]) * (gy - a[1]) - (b[1] - a[1]) * (gx - a[0])) / d
        m = (u >= -.02) & (v >= -.02) & (u + v <= 1.02)
        if not m.any(): continue
        yy, xx = gy[m].astype(int), gx[m].astype(int); W = np.c_[1 - u[m] - v[m], u[m], v[m]].astype(np.float32)
        cov[yy, xx] = True
        for im, A in zip(ims, attrs): im[yy, xx] = W @ A[tri[t]]
    known = cov.copy()
    for _ in range(pad):
        n = np.zeros((h, w), np.float32); acc = [np.zeros_like(i) for i in ims]
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            k = np.roll(known, (dy, dx), (0, 1)); n += k
            for q, i in zip(acc, ims): q += np.roll(i, (dy, dx), (0, 1)) * k[..., None]
        new = (~known) & (n > 0)
        for q, i in zip(acc, ims): i[new] = q[new] / n[new][:, None]
        known |= new
    return cov, known, ims
def sample(im, x, y):
    """bilinear, texel centres at .5"""
    h, w = im.shape[:2]; x = np.clip(x - .5, 0, w - 1.001); y = np.clip(y - .5, 0, h - 1.001)
    i, j = x.astype(int), y.astype(int); fx, fy = (x - i)[..., None], (y - j)[..., None]
    if im.ndim == 2: im = im[..., None]
    return (im[j, i] * (1 - fx) + im[j, i + 1] * fx) * (1 - fy) + (im[j + 1, i] * (1 - fx) + im[j + 1, i + 1] * fx) * fy
def blur(a, r, n=3):
    a = a.astype(np.float32)
    for _ in range(n):
        for ax in (0, 1):
            p = [(0, 0)] * a.ndim; p[ax] = (r + 1, r); c = np.cumsum(np.pad(a, p, mode="edge"), ax, dtype=np.float64)
            k = 2 * r + 1; n0 = a.shape[ax]
            a = ((np.take(c, np.arange(k, k + n0), ax) - np.take(c, np.arange(0, n0), ax)) / k).astype(np.float32)
    return a
def lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
