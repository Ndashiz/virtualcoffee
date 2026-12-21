/* Faces stay straight when heads turn.
 *
 *     node test/visage.test.js
 *
 * It runs the REAL rigidSkull() block straight out of index.html on the real people.bin, then
 * skins the head on the CPU the way the page does (neck, then head about HEAD_PIVOT, Euler YXZ)
 * and measures what a screenshot only suggests:
 *
 *   1. the face turns as ONE piece — brows, eyes, nose, mouth, chin, jaw and ears all by the
 *      same angle. With the file's own weights they did not: 22° between brows and chin on a
 *      45° glance ("les visages ne sont pas droits", 2026-12-21). That old figure is asserted
 *      too, as the control: a test that cannot see the defect cannot guard against it;
 *   2. the eyeballs stay in their sockets (they are children of the head joint, the rim is skin);
 *   3. every haircut stays on its scalp;
 *   4. the rewritten weights are still weights: four bytes adding up to 255, the same left and
 *      right.
 *   5. a bowed head stops short of the chest: at FLEX_MAX, the most neck + head pitch the page
 *      lets a real body take, the chin keeps its distance from the chest and from every top
 *      (lot 2 — a rigid skull brings the chin down fifteen times further than the old weights).
 *
 * Why it is worth a test: the rest pose is perfect, so nothing looks wrong until somebody turns
 * their head, and a rebuild of people.bin brings Blender's heat weights straight back.
 *
 * No dependencies, no runner. Exit code 0 means green.
 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const assert = require('assert');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(process.env.VC_INDEX || path.join(root, 'index.html'), 'utf8');

// ---- the page's own code and constants -------------------------------------------------------
const a = html.indexOf('const SKULL_Y=');
const b = html.indexOf('/* CLOTH DOES NOT SHOW THE MUSCLE');
assert(a > 0 && b > a, 'rigidSkull block not found in index.html');
const block = html.slice(a, b);
const pivot = /const HEAD_PIVOT=\[([^\]]+)\]/.exec(html);
assert(pivot, 'HEAD_PIVOT not found');
const HEAD_PIVOT = pivot[1].split(',').map(Number);
assert(/if\(name==="neck"\|\|name==="head"\)g\.rotation\.order="YXZ"/.test(html), 'neck and head must be Euler YXZ');
const share = /const nk=RE\?(\.\d+):/.exec(html);
assert(share, 'the neck share of the gaze not found');
const NECK_YAW = Number(share[1]);

// ---- people.bin, read the way parsePeople() reads it ------------------------------------------
const buf = fs.readFileSync(path.join(root, 'people.bin'));
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
const dv = new DataView(ab);
assert.strictEqual(dv.getUint32(0, true), 0x31504356, 'people.bin: bad magic');
const hl = dv.getUint32(4, true);
const base = 8 + hl;
const hdr = JSON.parse(Buffer.from(ab, 8, hl).toString());
const TYPES = { i2: Int16Array, u2: Uint16Array, u1: Uint8Array, f4: Float32Array };
const chunk = (n) => {
  const c = hdr.chunks[n];
  return { a: new TYPES[c.t](ab.slice(base + c.off, base + c.off + c.n * TYPES[c.t].BYTES_PER_ELEMENT)), c };
};
function mesh(name) {
  const P = chunk(name + '.pos');
  const pos = new Float32Array(P.a.length);
  for (let i = 0; i < pos.length; i++) pos[i] = P.c.lo[i % 3] + ((P.a[i] + 32768) / 65535) * P.c.span[i % 3];
  return { pos, si: chunk(name + '.skinIndex').a, sw: chunk(name + '.skinWeight').a };
}
const REAL = { hdr, meshes: {} };
for (const n in hdr.meshes) REAL.meshes[n] = mesh(n);
const FILE = {}; // the weights as shipped, for the control
for (const n in REAL.meshes) FILE[n] = { si: REAL.meshes[n].si.slice(), sw: REAL.meshes[n].sw.slice() };

const sandbox = { REAL, Math, Map };
vm.createContext(sandbox);
vm.runInContext(block + '\nrigidSkull();this.skullT=skullT;', sandbox);
const skullT = sandbox.skullT;

// ---- CPU skinning: chest still, neck about its joint, head about HEAD_PIVOT, both YXZ ---------
const HB = hdr.bones.indexOf('head');
const NB = hdr.bones.indexOf('neck');
const JN = hdr.joints.neck;
const DEG = Math.PI / 180;
function rotYXZ(x, y, z) {
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
  return [
    [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx],
    [cx * sz, cx * cz, -sx],
    [-sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx],
  ];
}
const about = (R, c, v) => {
  const d = [v[0] - c[0], v[1] - c[1], v[2] - c[2]];
  return [0, 1, 2].map((k) => R[k][0] * d[0] + R[k][1] * d[1] + R[k][2] * d[2] + c[k]);
};
// the page's gazeLayer split: yaw NECK_YAW / rest, pitch .35/.65; roll as the poses write it
function pose(yaw, down, roll) {
  const RN = rotYXZ(down * 0.35, yaw * NECK_YAW, roll * 0.4);
  const RH = rotYXZ(down * 0.65, yaw * (1 - NECK_YAW), roll * 0.6);
  const neck = (v) => about(RN, JN, v);
  const head = (v) => neck(about(RH, HEAD_PIVOT, v));
  return { neck, head };
}
function skin(m, W, i, P) {
  const v = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]];
  const pn = P.neck(v), ph = P.head(v);
  let wh = 0, wn = 0;
  for (let k = 0; k < 4; k++) {
    const w = W.sw[i * 4 + k] / 255;
    if (W.si[i * 4 + k] === HB) wh += w;
    else if (W.si[i * 4 + k] === NB) wn += w;
  }
  return [0, 1, 2].map((k) => (1 - wh - wn) * v[k] + wn * pn[k] + wh * ph[k]);
}
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

const POSES = {
  'glance 45°': pose(45 * DEG, 0, 0),
  'glance 60° (LIM.headYaw)': pose(1.05, 0, 0),
  'down 25° (LIM.headPitch)': pose(0, 0.44, 0),
  'up 25°': pose(0, -0.44, 0),
  '45° and 15° down': pose(45 * DEG, 0.26, 0),
  'tilt 25°': pose(0, 0, 25 * DEG),
  'everything at once': pose(-1.05, 0.44, -0.3),
};

let failed = 0;
function check(name, fn) {
  try {
    fn();
    console.log('  ok  ' + name);
  } catch (e) {
    failed++;
    console.log('FAIL  ' + name + '\n      ' + e.message.split('\n')[0]);
  }
}

// ---- 1. the face turns as one piece -----------------------------------------------------------
const LANDMARKS = {
  brow: [0.05, 1.664, 0.094],
  'eye corner': [0.047, 1.647, 0.086],
  nostril: [0.018, 1.603, 0.118],
  'mouth corner': [0.027, 1.5745, 0.115],
  chin: [0.02, 1.545, 0.1],
  'jaw angle': [0.062, 1.575, 0.02],
  ear: [0.075, 1.63, -0.005],
};
for (const lod of ['body', 'body@1']) {
  const m = REAL.meshes[lod];
  const n = m.pos.length / 3;
  const nearest = (t) => {
    let best = 1e9, bi = -1;
    for (let i = 0; i < n; i++) {
      const d = (m.pos[i * 3] - t[0]) ** 2 + (m.pos[i * 3 + 1] - t[1]) ** 2 + (m.pos[i * 3 + 2] - t[2]) ** 2;
      if (d < best) { best = d; bi = i; }
    }
    return bi;
  };
  // how far each left-right pair of landmarks has turned, about the vertical
  const spread = (W, P) => {
    let lo = 1e9, hi = -1e9;
    for (const k in LANDMARKS) {
      const t = LANDMARKS[k];
      const R = skin(m, W, nearest(t), P), L = skin(m, W, nearest([-t[0], t[1], t[2]]), P);
      const yaw = Math.atan2(-(R[2] - L[2]), R[0] - L[0]) / DEG;
      lo = Math.min(lo, yaw); hi = Math.max(hi, yaw);
    }
    return hi - lo;
  };
  check(lod + ': control — the file\'s own weights wring the face (the defect is measurable)', () => {
    const s = spread(FILE[lod], POSES['glance 45°']);
    assert(s > 15, 'expected the shipped weights to spread the features by more than 15°, got ' + s.toFixed(1) + '°');
  });
  for (const p in POSES) {
    check(lod + ': the features turn together — ' + p, () => {
      const s = spread(m, POSES[p]);
      assert(s < 1, 'brows, eyes, nose, mouth, chin, jaw and ears differ by ' + s.toFixed(2) + '° (limit 1°)');
    });
  }
  check(lod + ': everything above the jaw-to-nape plane moves with the head bone alone', () => {
    let worst = 0;
    for (let i = 0; i < n; i++) {
      const y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2];
      if (skullT(y, z) < 1) continue;
      const v = [m.pos[i * 3], y, z];
      for (const p in POSES) worst = Math.max(worst, dist(skin(m, m, i, POSES[p]), POSES[p].head(v)));
    }
    assert(worst < 1e-4, 'a skull vertex strays ' + (worst * 1000).toFixed(2) + ' mm from the head bone');
  });

  // ---- 2. the eyeballs stay in their sockets --------------------------------------------------
  check(lod + ': the eyeballs stay in their sockets (0.5 mm)', () => {
    const F = hdr.face.eye;
    let worst = 0, rim = 0;
    for (const s of [-1, 1]) {
      for (let i = 0; i < n; i++) {
        const v = [m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2]];
        if (dist(v, [s * F.x, F.y, F.z + F.r]) > 0.016) continue;
        rim++;
        // the ball is rigid on the head joint: the rim must be exactly as rigid
        for (const p in POSES) worst = Math.max(worst, dist(skin(m, m, i, POSES[p]), POSES[p].head(v)));
      }
    }
    assert(rim > 50, 'no socket found round the eye centre');
    assert(worst < 5e-4, 'a socket rim slides ' + (worst * 1000).toFixed(2) + ' mm past its eyeball');
  });

  // ---- 3. the hair stays on the scalp ---------------------------------------------------------
  const sfx = lod === 'body' ? '' : '@1';
  for (const name in REAL.meshes) {
    if (name.indexOf('hair_') !== 0 || name.endsWith('@1') !== (sfx === '@1')) continue;
    check(name + ': the hair stays on the scalp (0.5 mm on the skull, 3 mm on the neck)', () => {
      const h = REAL.meshes[name];
      const hn = h.pos.length / 3;
      let skull = 0, neck = 0;
      for (let i = 0; i < hn; i++) {
        const v = [h.pos[i * 3], h.pos[i * 3 + 1], h.pos[i * 3 + 2]];
        let best = 1e9, j = -1;
        for (let q = 0; q < n; q++) {
          if (m.pos[q * 3 + 1] < 1.42) continue;
          const d = (m.pos[q * 3] - v[0]) ** 2 + (m.pos[q * 3 + 1] - v[1]) ** 2 + (m.pos[q * 3 + 2] - v[2]) ** 2;
          if (d < best) { best = d; j = q; }
        }
        const gap = Math.sqrt(best);
        if (gap > 0.02) continue; // hangs clear of the skin: a ponytail, a bun
        const onSkull = skullT(m.pos[j * 3 + 1], m.pos[j * 3 + 2]) >= 1;
        const w = [m.pos[j * 3], m.pos[j * 3 + 1], m.pos[j * 3 + 2]];
        for (const p in POSES) {
          const d = Math.abs(dist(skin(h, h, i, POSES[p]), skin(m, m, j, POSES[p])) - gap);
          if (onSkull) skull = Math.max(skull, d); else neck = Math.max(neck, d);
        }
      }
      assert(skull < 5e-4, 'the hair rides ' + (skull * 1000).toFixed(2) + ' mm over the skull');
      assert(neck < 3e-3, 'the hair rides ' + (neck * 1000).toFixed(2) + ' mm over the nape');
    });
  }

  // ---- 4. the weights are still weights -------------------------------------------------------
  check(lod + ': four bytes that add up to 255, the same left and right', () => {
    for (const name in REAL.meshes) {
      if (!(name === lod || (name.indexOf('hair_') === 0 && name.endsWith('@1') === (sfx === '@1')))) continue;
      const x = REAL.meshes[name];
      for (let i = 0; i < x.pos.length / 3; i++) {
        const s = x.sw[i * 4] + x.sw[i * 4 + 1] + x.sw[i * 4 + 2] + x.sw[i * 4 + 3];
        assert.strictEqual(s, 255, name + ' vertex ' + i + ' sums to ' + s);
      }
    }
    // the head share is a function of (y, z) alone, so a mirrored vertex must carry the same
    let asym = 0;
    const share = (i) => { let w = 0; for (let k = 0; k < 4; k++) if (m.si[i * 4 + k] === HB) w += m.sw[i * 4 + k]; return w; };
    for (let i = 0; i < n; i++) {
      if (m.pos[i * 3 + 1] < 1.42) continue;
      const t = Math.round(skullT(m.pos[i * 3 + 1], m.pos[i * 3 + 2]) * 255);
      asym = Math.max(asym, Math.abs(share(i) - t));
    }
    assert(asym <= 1, 'a head share is ' + asym + '/255 off its own formula');
  });
}

// ---- 5. a bowed head stops short of the chest (lot 2) -----------------------------------------
// With a rigid skull the chin really comes down: the same angles that used to move it 1 mm now
// move it 15. The page answers with two numbers, FLEX_MAX (applyPose) and GAZE_DOWN (gazeLayer);
// this measures the first on the mesh and checks the second leaves room under it.
const num = (re, what) => { const m = re.exec(html); assert(m, what + ' not found in index.html'); return Number(m[1]); };
const FLEX_MAX = num(/const FLEX_MAX=(\.\d+);/, 'FLEX_MAX');
const GAZE_DOWN = num(/const GAZE_DOWN=(\.\d+);/, 'GAZE_DOWN');
const TYPING = num(/chest:\{x:\.09\},head:\{x:(\.\d+)-\(1-amp\)/, "the typing layer's head pitch");
function bow(neckX, headX, yaw) {
  const RN = rotYXZ(neckX, yaw * NECK_YAW, 0), RH = rotYXZ(headX, yaw * (1 - NECK_YAW), 0);
  const neck = (v) => about(RN, JN, v);
  return { neck, head: (v) => neck(about(RH, HEAD_PIVOT, v)) };
}
const TOPS = ['tee', 'shirt', 'sweater', 'blazer', 'apron'];
// How many chin vertices have chest skin or cloth IN FRONT of them. A nearest-vertex distance
// cannot answer this: it shrinks as the chin arrives, then grows again once the chin is inside.
// A ray forward can: in front of a chin there is nothing; in front of a chin sunk into the
// throat or the chest, or slipped under a collar, there is the surface it went through.
function chinBuried(sfx, P) {
  const body = REAL.meshes['body' + sfx];
  const jaw = [];
  for (let i = 0; i < body.pos.length / 3; i++) {
    const x = body.pos[i * 3], y = body.pos[i * 3 + 1], z = body.pos[i * 3 + 2];
    if (y > 1.512 && y < 1.566 && z > 0.085 && Math.abs(x) < 0.04) jaw.push(skin(body, body, i, P));
  }
  assert(jaw.length > 20, 'the chin was not found on body' + sfx);
  const hit = new Uint8Array(jaw.length);
  for (const name of ['body'].concat(TOPS)) {
    const m = REAL.meshes[name + sfx], idx = chunk(name + sfx + '.index').a, n = m.pos.length / 3;
    // what a chin can sink into: the throat, the chest and the cloth on them — everything
    // below it that the head does not lead — skinned once
    const q = new Array(n);
    for (let i = 0; i < n; i++) {
      const y = m.pos[i * 3 + 1];
      if (y < 1.25 || y > 1.53) continue;
      let wh = 0;
      for (let k = 0; k < 4; k++) if (m.si[i * 4 + k] === HB) wh += m.sw[i * 4 + k];
      if (wh <= 64) q[i] = skin(m, m, i, P);
    }
    for (let t = 0; t < idx.length; t += 3) {
      const A = q[idx[t]], B = q[idx[t + 1]], C = q[idx[t + 2]];
      if (!A || !B || !C) continue;
      const d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
      if (Math.abs(d) < 1e-12) continue;
      for (let j = 0; j < jaw.length; j++) {
        if (hit[j]) continue;
        const p = jaw[j];
        const u = ((B[1] - C[1]) * (p[0] - C[0]) + (C[0] - B[0]) * (p[1] - C[1])) / d;
        const v = ((C[1] - A[1]) * (p[0] - C[0]) + (A[0] - C[0]) * (p[1] - C[1])) / d;
        if (u < 0 || v < 0 || u + v > 1) continue;
        if (u * A[2] + v * B[2] + (1 - u - v) * C[2] > p[2] + 0.002) hit[j] = 1;
      }
    }
  }
  return hit.reduce((s2, x) => s2 + x, 0);
}
for (const sfx of ['', '@1']) {
  check('body' + sfx + ': at FLEX_MAX no part of the chin is in the throat, the chest or a collar', () => {
    for (const neckX of [0.11, 0.154, 0.21]) for (const yaw of [0, 0.5, -0.5]) {
      const nb = chinBuried(sfx, bow(neckX, FLEX_MAX - neckX, yaw));
      assert.strictEqual(nb, 0, nb + ' chin vertices buried at neck ' + neckX + ', head ' + (FLEX_MAX - neckX).toFixed(2) + ', yaw ' + yaw);
    }
  });
  check('body' + sfx + ': control, the joints\' own limits do bury the chin', () => {
    const nb = chinBuried(sfx, bow(35 * DEG, 45 * DEG, 0));
    assert(nb > 10, 'only ' + nb + ' chin vertices buried at 80° of flexion: the measure guards nothing');
  });
}
check('the page caps neck + head pitch on real bodies, and the gaze bows less than the cap', () => {
  assert(/if\(fx>FLEX_MAX\)buf\.head\.x-=fx-FLEX_MAX;/.test(html), 'applyPose no longer takes the excess off the head');
  assert(/headP=sp\*Math\.min\(sp<0\?GAZE_DOWN:LIM\.headPitch,/.test(html), 'gazeLayer no longer limits a look down to GAZE_DOWN');
  assert(GAZE_DOWN + TYPING < FLEX_MAX - 0.05,
    'a man typing (' + (GAZE_DOWN + TYPING).toFixed(2) + ' rad) lives at the cap (' + FLEX_MAX + '): the cap is a guard, not a pose');
});

console.log(failed ? '\n' + failed + ' failed' : '\nall green');
process.exit(failed ? 1 : 0);
