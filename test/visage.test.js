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
 *   6. the eyes (lot 3): the cut round each eye is a closed rim standing in front of the ball's
 *      centre — which is what lets the page sew it shut with one fan of triangles — and it IS
 *      wider than the ball (the control: without that the floor guards nothing); the lid takes
 *      the eye's yaw back out; two eyes meet on a point a metre away; a blink closes faster than
 *      it opens; the iris is not drawn with Math.random().
 *   7. the neck (lot 4): a head that turns stays over its shoulders — the top of the neck does
 *      not travel sideways — and a head that bows goes forward, not up. Both fail with the
 *      file's own neck joint, which is the control.
 *   8. the paint (lot 5): the head is not the 10 cm cylinder the beard was laid out on; the
 *      beard has a soft edge, a mouth-shaped hole and a moustache the width of the lip; the
 *      shader paints nothing off the canvas.
 *   9. the scalp (lot 6): under each of the file's hairstyles the crown takes the hair's colour
 *      and the face none; hair that hangs down a cheek does not tint it (the control: without
 *      the hairline it would); the tint fades in; the skin's shine has no hard step. *  10. dark skin (lot 7): in the shade the darkest skins of the cast come back brown instead of
 *      maroon, keep their own colour in full light, and no light skin changes by one bit. *  11. expressions (lot 8): every regular has a rest expression of their own, none opens the
 *      jaw, the three who speak start at zero, and a walk-on keeps the face its id gives it.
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
const npv = /const NECK_PIVOT=\[([^\]]+)\]/.exec(html);
assert(npv, 'NECK_PIVOT not found');
const JN = npv[1].split(',').map(Number); // where the neck turns (lot 4) — not the file's joint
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

// ---- 6. the eyes (lot 3) ---------------------------------------------------------------------
// The head is cut with an almond for each eye and the skin is single-sided: wherever the rim of
// the cut stands clear of the ball, one looks through the head. socketFloor() closes it with a
// triangle from every rim edge to the ball's centre; that is watertight only if the rim is one
// closed loop, and its "front side faces out" winding only if the loop lies in front of the centre.
const EYE = hdr.face.eye;
function eyeRim(sfx, side) {
  const m = REAL.meshes['body' + sfx], P = m.pos, ix = chunk('body' + sfx + '.index').a;
  const near = (i) => Math.hypot(P[i * 3] - side * EYE.x, P[i * 3 + 1] - EYE.y, P[i * 3 + 2] - EYE.z) < 0.026;
  const key = (i) => Math.round(P[i * 3] * 2e4) + ',' + Math.round(P[i * 3 + 1] * 2e4) + ',' + Math.round(P[i * 3 + 2] * 2e4);
  const edges = new Map();
  for (let t = 0; t < ix.length; t += 3) {
    const tri = [ix[t], ix[t + 1], ix[t + 2]];
    if (!tri.some(near)) continue;
    for (let k = 0; k < 3; k++) {
      const u = tri[k], v = tri[(k + 1) % 3], ku = key(u), kv = key(v), id = ku < kv ? ku + '|' + kv : kv + '|' + ku;
      const o = edges.get(id);
      if (o) o.n++; else edges.set(id, { n: 1, u, v, ku, kv });
    }
  }
  const deg = new Map(), pts = new Map();
  edges.forEach((o) => {
    if (o.n !== 1 || !near(o.u) || !near(o.v)) return;
    for (const [k, i] of [[o.ku, o.u], [o.kv, o.v]]) { deg.set(k, (deg.get(k) || 0) + 1); pts.set(k, i); }
  });
  return { deg, pts: [...pts.values()].map((i) => [P[i * 3] - side * EYE.x, P[i * 3 + 1] - EYE.y, P[i * 3 + 2] - EYE.z]) };
}
for (const sfx of ['', '@1']) {
  if (!REAL.meshes['body' + sfx]) continue;
  for (const side of [-1, 1]) {
    const who = 'body' + sfx + ', ' + (side < 0 ? 'left' : 'right') + ' eye: ';
    const rim = eyeRim(sfx, side);
    check(who + 'the cut is a closed rim, in front of the ball\'s centre', () => {
      assert(rim.pts.length >= 12, 'only ' + rim.pts.length + ' rim vertices found: no opening where the eye is');
      // even, not "two": the rim has a vertex every quarter millimetre and a few pairs weld into
      // one at the 0.05 mm this compares at (degree 4). An ODD one is a loose end — an open rim.
      const open = [...rim.deg.values()].filter((d) => d % 2).length;
      assert.strictEqual(open, 0, open + ' rim vertices end an edge chain: the cut is not closed, a fan to the centre leaves a hole');
      const back = Math.min(...rim.pts.map((p) => p[2]));
      assert(back > 0.001, 'the rim comes within ' + (back * 1000).toFixed(1) + ' mm of the centre\'s depth: the floor\'s winding rule no longer holds');
    });
    check(who + 'control — the cut is wider than the ball, so there is something to close', () => {
      const clear = Math.max(...rim.pts.map((p) => Math.hypot(p[0], p[1], p[2]))) - EYE.r;
      assert(clear > 0.004, 'the rim clears the ball by ' + (clear * 1000).toFixed(1) + ' mm at most: the socket floor is no longer needed, or the measure is blind');
    });
  }
}
check('the page sews the socket shut for every real pair of eyes, and culls it with the lids', () => {
  assert(/\n  socketFloor\(rig\);\n\}/.test(html), 'realEyes() no longer ends with socketFloor(rig)');
  assert(/if\(a\.rig\.sock\)a\.rig\.sock\.visible=near;/.test(html), 'cullLids no longer hides the socket floor with the lids');
});
check('the lid takes the eye\'s yaw back out and keeps its pitch', () => {
  assert(/this\.rotation\.y=-this\.parent\.rotation\.y;/.test(html), 'lidMatrix no longer cancels the eye group\'s yaw');
  assert(/e\.lid\.rotation\.order="YXZ";e\.lid\.updateMatrix=lidMatrix;/.test(html), 'realEyes no longer gives the lid its own matrix');
  // eye group, Euler XYZ: Rx(-pitch)·Ry(yaw). Lid, Euler YXZ: Ry(-yaw)·Rx(lid). Together: Rx(lid - pitch).
  const mul = (A, B) => A.map((r, i) => r.map((_, j) => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]));
  const Rx = (t) => [[1, 0, 0], [0, Math.cos(t), -Math.sin(t)], [0, Math.sin(t), Math.cos(t)]];
  const Ry = (t) => [[Math.cos(t), 0, Math.sin(t)], [0, 1, 0], [-Math.sin(t), 0, Math.cos(t)]];
  for (const [yaw, pitch, lid] of [[0.3, 0.16, 0.93], [-0.39, -0.16, 0.2], [0.21, 0, 0.45]]) {
    const got = mul(mul(Rx(-pitch), Ry(yaw)), mul(Ry(-yaw), Rx(lid))), want = Rx(lid - pitch);
    let err = 0;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) err = Math.max(err, Math.abs(got[i][j] - want[i][j]));
    assert(err < 1e-12, 'yaw ' + yaw + ' still reaches the lid (' + err.toExponential(1) + ')');
  }
});
check('two eyes meet on what they look at: 3.7° between them at a metre, and never crossed', () => {
  const VERG = num(/const EYE_VERG=(\.\d+);/, 'EYE_VERG');
  assert(/function vergence\(dist\)\{return Math\.min\(EYE_VERG,Math\.atan2\(REAL\.hdr\.face\.eye\.x,Math\.max\(\.05,dist\)\)\);\}/.test(html), 'vergence() changed: update this test with it');
  const v = (d) => Math.min(VERG, Math.atan2(EYE.x, Math.max(0.05, d)));
  assert(Math.abs(2 * v(1) / DEG - 3.67) < 0.05, 'at 1 m the eyes meet at ' + (2 * v(1) / DEG).toFixed(2) + '°, not 3.67°');
  assert(2 * v(0.01) / DEG < 11, 'the cap lets the eyes cross by ' + (2 * v(0.01) / DEG).toFixed(1) + '°');
  assert(/rotation\.y=a\.eyeY\+\(i\?-a\.verg:a\.verg\);/.test(html), 'gazeLayer no longer turns each eye in');
  assert(/e\.eg\.rotation\.y=eyeY\+\(i\?-v:v\);/.test(html), 'applyEyes no longer turns each eye in');
});
check('a blink closes in 80 ms and opens in 150; the iris is drawn from its colour, not from chance', () => {
  const m = /const BLINK_DUR=(\.\d+),BLINK_DOWN=(\.\d+)\/(\.\d+);/.exec(html);
  assert(m, 'BLINK_DUR / BLINK_DOWN not found');
  const dur = Number(m[1]), down = Number(m[2]) / Number(m[3]) * dur;
  assert(Math.abs(down - 0.08) < 1e-9 && Math.abs(dur - down - 0.15) < 1e-9, 'blink is ' + (down * 1000) + ' ms down, ' + ((dur - down) * 1000) + ' ms up');
  const i0 = html.indexOf('function irisMaterial('), i1 = html.indexOf('let GEO_EYEBALL');
  assert(i0 > 0 && i1 > i0, 'irisMaterial not found');
  assert(!/Math\.random\(/.test(html.slice(i0, i1).replace(/\/\*[\s\S]*?\*\//g, '')), 'irisMaterial calls Math.random(): a different eye at every load');
});

// ---- 7. the neck turns on the spine (lot 4) --------------------------------------------------
// people.bin puts the `neck` joint 3.5 cm in front of the midline, at 1.55 m: the middle of a bone
// that leans forward. Turned about that point the skull swings round the throat. The page turns
// the neck about NECK_PIVOT instead (JN, above); these measure what that buys, and what the
// file's joint costs.
const FILE_NECK = hdr.joints.neck;
const topOfNeck = (c, yaw, bow) => about(rotYXZ(bow, yaw * NECK_YAW, 0), c, HEAD_PIVOT);
check('a head that turns 60° stays over its shoulders: the top of the neck moves less than 1 mm sideways', () => {
  for (const yaw of [30, 45, 60, -60]) {
    const x = topOfNeck(JN, yaw * DEG, 0)[0] * 1000;
    assert(Math.abs(x) < 1, 'at ' + yaw + '° the top of the neck is ' + x.toFixed(1) + ' mm off the midline');
  }
});
check('control — about the file\'s own joint it travels more than 10 mm, away from the look', () => {
  const x = topOfNeck(FILE_NECK, 45 * DEG, 0)[0] * 1000;
  assert(x < -10, 'the file\'s neck joint moves the top of the neck ' + x.toFixed(1) + ' mm at 45°: the pivot is no longer needed, or the measure is blind');
});
check('a head that bows goes forward and does not rise', () => {
  const p = topOfNeck(JN, 0, 0.154), dz = (p[2] - HEAD_PIVOT[2]) * 1000, dy = (p[1] - HEAD_PIVOT[1]) * 1000;
  assert(dz > 15 && dz < 25, 'a neck bowed .154 rad carries the head ' + dz.toFixed(1) + ' mm forward (a neck does 15 to 25)');
  assert(dy <= 0, 'and lifts it ' + dy.toFixed(1) + ' mm');
  const q = topOfNeck(FILE_NECK, 0, 0.154);
  assert((q[1] - HEAD_PIVOT[1]) * 1000 > 3, 'control: about the file\'s joint the head no longer rises — the measure is blind');
});
check('the page turns every real neck about NECK_PIVOT, and gives it the same share of a turn everywhere', () => {
  assert(/pivotJoint\(J\.neck,np\[0\]-P\.neck\[0\],np\[1\]-P\.neck\[1\],np\[2\]-P\.neck\[2\]\);/.test(html), 'applyRest no longer installs the neck pivot');
  assert.strictEqual(JN[2], HEAD_PIVOT[2], 'neck and head no longer share a vertical axis: a glance moves the skull sideways');
  const others = html.match(/(?:\(simonHead\.rotation\.y-op\)|fo\.headY|co\.headY)\*(\.\d+)/g) || [];
  assert.strictEqual(others.length, 6, 'expected Simon, the presenter and her guest to split a turn in six places, found ' + others.length);
  for (const o of others) {
    const v = Number(o.split('*')[1]);
    assert(Math.abs(v - NECK_YAW) < 1e-9 || Math.abs(v - (1 - NECK_YAW)) < 1e-9, o + ' is not the room\'s split (' + NECK_YAW + ' / ' + (1 - NECK_YAW) + ')');
  }
});

// ---- 8. the paint on the face (lot 5) --------------------------------------------------------
// The face is painted on a canvas wrapped round the head by angle and height. headRadius() and the
// beard's density are run here straight out of the page, on the real mesh.
const h0 = html.indexOf('let HEAD_R=null;'), h1 = html.indexOf('function paintFace(rig){');
assert(h0 > 0 && h1 > h0, 'headRadius block not found in index.html');
// Two beards since the characters audit (lot 5): everybody's, and the one of the old Simon, kept as it was.
const beards = html.match(/const beardAt=\(th,y\)=>\{[\s\S]*?\n    \};/g);
assert(beards && beards.length === 2, 'paintFace should hold two beardAt, everybody\'s and Simon\'s');
const fade = num(/BEARD_FADE=(\.\d+);/, 'BEARD_FADE');
const wob = /const wob=[^\n]*\n\s*const lerp=[^\n]*/.exec(html); assert(wob, 'the wander of the beard\'s line is gone');
const jaw = /const JAW_A=[^\n]*\nfunction jawOver\([^\n]*\n/.exec(html); assert(jaw, 'the ice man\'s jaw line is gone');
const paintBox = { REAL: { meshes: { body: { pos: FILE_POS() } } }, Math, Float32Array };
function FILE_POS() { return mesh('body').pos; }
vm.createContext(paintBox);
vm.runInContext('const smooth01=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};\n' + html.slice(h0, h1) + jaw[0] + '\nconst BEARD_FADE=' + fade +
  ';\nthis.headRadius=headRadius;{const ph=.7,out={};' + wob[0] + beards[0] + 'this.beardAt=beardAt;}{const ph=.7,out={beardCut:"jaw"};' + wob[0] + beards[0] + 'this.beardJaw=beardAt;}{' + beards[1] + 'this.beardSimon=beardAt;}', paintBox);
const { headRadius, beardAt, beardSimon, beardJaw } = paintBox;
check('control — the head is not a 10 cm cylinder: the jaw\'s angle and the chin differ by more than 3 cm', () => {
  const chin = headRadius(0, 1.55), jaw = headRadius(1.25, 1.585);
  assert(chin > 0.11 && jaw < 0.09, 'chin ' + (chin * 1000).toFixed(0) + ' mm, jaw angle ' + (jaw * 1000).toFixed(0) + ' mm: a fixed radius would do, or the grid is wrong');
  for (let th = -1.45; th <= 1.45; th += 0.05) for (let y = 1.535; y <= 1.64; y += 0.01) {
    const r = headRadius(th, y);
    assert(r > 0.05 && r < 0.16, 'no skin found at angle ' + th.toFixed(2) + ', height ' + y.toFixed(3) + ' (' + r + ')');
  }
});
check('everybody\'s beard thins over a centimetre or more on the cheek, along a line that wanders, and joins the sideburn', () => {
  const edge = (th) => { let hi = null, lo = null; for (let y = 1.578; y < 1.66; y += 0.0005) { const k = beardAt(th, y); if (k > 0.65) hi = y; if (lo === null && k < 0.05) lo = y; } return [hi, lo]; };
  const E = []; for (let th = 0.6; th <= 1; th += 0.05) { const e = edge(th); assert(e[1] - e[0] >= 0.009, 'at ' + th.toFixed(2) + ' the edge is ' + ((e[1] - e[0]) * 1000).toFixed(1) + ' mm wide'); E.push(e[1]); }
  let turns = 0; for (let i = 2; i < E.length; i++) if ((E[i] - E[i - 1]) * (E[i - 1] - E[i - 2]) < 0) turns++;
  assert(turns >= 1, 'the beard stops on a ruler\'s line');
  assert(beardAt(1.3, 1.65) > 0.4 && beardAt(-1.3, 1.65) > 0.4, 'the beard does not reach the sideburn');
  assert.strictEqual(beardAt(0.8, 1.66), 0, 'beard on the cheekbone'); assert.strictEqual(beardAt(1.6, 1.58), 0, 'beard behind the ear');
  assert.strictEqual(beardAt(0, 1.5745), 0, 'beard between the lips'); assert(beardAt(0, 1.594) > 0.6 && beardAt(0, 1.548) > 0.7, 'no moustache, or no beard on the chin');
});
check('the ice man\'s beard keeps to the jaw, up to the ear, and is never more than everybody\'s', () => {
  const most = (th) => { let k = 0; for (let y = 1.55; y < 1.60; y += .002) k = Math.max(k, beardJaw(th, y)); return k; };
  assert(most(0.75) > 0.6 && most(-0.75) > 0.6, 'nothing on the edge of the jaw: ' + most(0.75).toFixed(2));
  assert(beardJaw(1.3, 1.63) > 0.3, 'it does not reach the ear'); assert(beardJaw(0.55, 1.59) < 0.3 * beardAt(0.55, 1.585), 'a full beard on the cheek');
  assert(beardJaw(0, 1.594) < 0.6 * beardAt(0, 1.594), 'as much moustache as the others');
  for (let th = -1.5; th < 1.5; th += 0.05) for (let y = 1.53; y < 1.68; y += 0.004) assert(beardJaw(th, y) <= beardAt(th, y) + 1e-9);
});
check('Simon\'s old beard: whole on the cheek, gone above it, and its edge is soft', () => {
  assert(beardSimon(0.8, 1.57) > 0.99 && beardSimon(-0.8, 1.57) > 0.99, 'no beard in the middle of the cheek');
  assert.strictEqual(beardSimon(0.8, 1.66), 0, 'beard on the cheekbone');
  assert.strictEqual(beardSimon(1.6, 1.58), 0, 'beard behind the ear');
  // walk up the cheek across the outline: from more than .9 to less than .1 must take 4 mm or more
  // (the page's 8 mm smoothstep gives 5; a hard outline gives none)
  let hi = null, lo = null;
  for (let y = 1.58; y < 1.66; y += 0.0005) { const k = beardSimon(0.8, y); if (k > 0.9) hi = y; if (lo === null && k < 0.1) lo = y; }
  assert(lo - hi >= 0.004, 'the beard\'s edge is ' + ((lo - hi) * 1000).toFixed(1) + ' mm wide: a mask, not a beard');
});
check('Simon\'s old beard: the mouth is a hole the shape of a mouth, and the moustache runs the whole lip', () => {
  assert.strictEqual(beardSimon(0, 1.5745), 0, 'beard between the lips');
  assert.strictEqual(beardSimon(0.12, 1.5745), 0, 'beard on the lips');
  assert(beardSimon(0, 1.596) > 0.8, 'no moustache under the nose');
  assert(beardSimon(0.18, 1.596) > 0.8 && beardSimon(-0.18, 1.596) > 0.8, 'the moustache stops short of the lip\'s corners: a toothbrush');
  assert(beardSimon(0.33, 1.5745) > 0.8, 'the beard does not come round the corner of the mouth');
  assert(beardSimon(0, 1.545) > 0.8, 'no beard on the chin');
});
check('the page paints nothing off the canvas, keeps the fade to the crown and the jaw, and doubles the canvas off a phone', () => {
  assert(/float fe=smoothstep\(0\.,\.02,fu\.x\)\*\(1\.-smoothstep\(\.98,1\.,fu\.x\)\)\*smoothstep\(0\.,\.02,fu\.y\)\*\(1\.-smoothstep\(\.98,1\.,fu\.y\)\);/.test(html), 'the shader no longer masks the paint off the canvas');
  assert(/float fz=max\(smoothstep\(1\.69,1\.73,vRest\.y\),\(1\.-smoothstep\(1\.545,1\.56,vRest\.y\)\)\*step\(vRestN\.y,0\.\)\);/.test(html), 'the up/down fade is no longer limited to the crown and the underside of the jaw');
  assert(/fe\*=mix\(1\.,clamp\(1\.35-abs\(vRestN\.y\)\*1\.35,0\.,1\.\),fz\);/.test(html), 'the paint is no longer faded through fz');
  assert(/if\(uTone\.w>\.5\)diffuseColor\.rgb\*=mix\(vec3\(1\.\),fp\.rgb\*uTone\.xyz,fe\);\s*else diffuseColor\.rgb=mix\(diffuseColor\.rgb,fp\.rgb,fp\.a\*fe\);/.test(html), 'the paint is no longer mixed through fe, on a new head or on an old one');
  assert(/const k=rig\.id==="simon"\?3:TOUCH\?1:2;/.test(html), 'the face canvas is no longer 3x for Simon, 2x on a desktop, 1x on a phone');
});

// ---- 9. the scalp under the hair (lot 6) ------------------------------------------------------
// Skin under the hair takes the hair's colour, baked in the vertices. The page's own loop is run
// here on every hairstyle of the file, with white skin and black hair: tint = 1 - colour.
const s0 = html.indexOf('const HL_AZ=['), s1 = html.indexOf('function dressGeometry(');
assert(s0 > 0 && s1 > s0, 'the hairline helpers were not found in index.html');
const l0 = html.indexOf('      const deep=!locks'), l1 = html.indexOf('\n    }\n  }\n  /* HAIR SHADES THE SKIN');
assert(l0 > s1 && l1 > l0, 'the scalp loop was not found in dressGeometry');
const scalpBox = { Math };
vm.createContext(scalpBox);
vm.runInContext(html.slice(s0, s1) + '\nthis.scalpGrows=scalpGrows;this.hairlineEl=hairlineEl;this.HL_C=HL_C;' +
  'this.run=function(pos,si,sw,col,hs,he,bs,be,HAIR,REAL,all){const grows=scalpGrows,out={hair:""},locks=false,grain=null,base0=null;' +
  '{const HB=REAL.hdr.bones.indexOf("head"),scalpGrows=all?function(){return 1;}:grows;' + html.slice(l0, l1) + '}};', scalpBox);
function scalp(style, everywhere) {
  const b = REAL.meshes.body, h = REAL.meshes['hair_' + style], nb = b.pos.length / 3, nh = h.pos.length / 3;
  const pos = new Float32Array((nb + nh) * 3); pos.set(b.pos); pos.set(h.pos, nb * 3);
  const si = new Uint8Array((nb + nh) * 4), sw = new Uint8Array((nb + nh) * 4);
  si.set(b.si); sw.set(b.sw);
  const col = new Float32Array((nb + nh) * 3).fill(255);
  scalpBox.run(pos, si, sw, col, nb, nb + nh, 0, nb, [0, 0, 0], REAL, !!everywhere);
  const tint = new Float32Array(nb);
  for (let i = 0; i < nb; i++) tint[i] = 1 - col[i * 3] / 255;
  return { tint, pos: b.pos, n: nb };
}
// where a vertex stands against the hairline, in degrees (positive = inside, where hair grows)
function inside(P, i) {
  const C = scalpBox.HL_C, dx = P[i * 3] - C[0], dy = P[i * 3 + 1] - C[1], dz = P[i * 3 + 2] - C[2];
  return Math.asin(dy / Math.hypot(dx, dy, dz)) / DEG - scalpBox.hairlineEl(Math.atan2(dx, dz) / DEG);
}
const STYLES = Object.keys(hdr.meshes).filter((n) => !n.indexOf('hair_') && n.indexOf('@') < 0).map((n) => n.slice(5));
const cheek = (P, i) => P[i * 3 + 1] > 1.56 && P[i * 3 + 1] < 1.645 && inside(P, i) < -6.5;
check('under every hairstyle the crown is the hair\'s colour and the face is skin', () => {
  assert(STYLES.length >= 8, 'only ' + STYLES.length + ' hairstyles found in people.bin');
  for (const st of STYLES) {
    const s = scalp(st);
    let crown = 0, crownN = 0, face = 0;
    for (let i = 0; i < s.n; i++) {
      const y = s.pos[i * 3 + 1], z = s.pos[i * 3 + 2];
      if (y > 1.74 && z < 0.04) { crown += s.tint[i]; crownN++; }
      if (inside(s.pos, i) < -8 && s.tint[i] > face) face = s.tint[i];
    }
    assert(crownN > 20 && crown / crownN > 0.9, st + ': the crown is ' + (crown / crownN * 100).toFixed(0) + ' % tinted — skin shows through the shell');
    assert.strictEqual(face, 0, st + ': skin ' + (face * 100).toFixed(0) + ' % hair-coloured more than 8° outside the hairline');
  }
});
check('control — hair that hangs down the cheek would tint it: the hairline is what stops it', () => {
  for (const st of ['long', 'bob']) {
    let hung = 0, kept = 0;
    const a = scalp(st, true), b = scalp(st);
    for (let i = 0; i < a.n; i++) if (cheek(a.pos, i)) { if (a.tint[i] > 0.5) hung++; if (b.tint[i] > 0) kept++; }
    assert(hung >= 5, st + ': only ' + hung + ' cheek vertices stand under the hair — the control proves nothing');
    assert.strictEqual(kept, 0, st + ': ' + kept + ' cheek vertices take the hair\'s colour: a streak under each strand');
  }
});
check('the tint fades in across the hairline: no vertex jumps from skin to hair', () => {
  for (const st of STYLES) {
    const s = scalp(st);
    let part = 0, full = 0;
    for (let i = 0; i < s.n; i++) { if (s.tint[i] > 0.05 && s.tint[i] < 0.95) part++; if (s.tint[i] >= 0.95) full++; }
    assert(part >= 0.08 * full, st + ': ' + part + ' vertices in between for ' + full + ' fully tinted — an all-or-nothing edge');
  }
  // the temple, where the old rule cut the tint dead level at 1.675 m: it must fall with the hairline
  const s = scalp('short');
  for (let i = 0; i < s.n; i++) {
    const d = inside(s.pos, i);
    if (d > 3) continue;
    const k = Math.min(1, Math.max(0, (d + 6.5) / 7));
    assert(s.tint[i] <= k * k * (3 - 2 * k) + 0.01, 'short: a vertex ' + (-d).toFixed(1) + '° below the hairline is ' + (s.tint[i] * 100).toFixed(0) + ' % tinted');
  }
});
check('the page draws its hairline and stops its scalp on one table, and the skin\'s shine has no level line', () => {
  assert.strictEqual(html.split('HL_AZ=[').length - 1, 1, 'the hairline table is defined more than once');
  assert(/const el=\(hairlineEl\(az\)-1\.5-k\*2\.5\)\*DEG/.test(html), 'paintFace no longer draws the hairline from hairlineEl()');
  assert(/const g=scalpGrows\(x,y,z\);\s*if\(g<=0\)continue;/.test(html) && /const t=g\*scalpTint\(/.test(html), 'the scalp\'s tint is no longer bounded by the hairline');
  const sk = html.slice(html.indexOf('if(K(0)&&vRest.y>1.55){'), html.indexOf('roughnessFactor=mix(.68,.42,skG)') + 40).replace(/\/\*[\s\S]*?\*\//g, '');
  assert(/float tz=max\(1\.-smoothstep\(\.010,\.03,gx\),smoothstep\(1\.66,1\.695,vRest\.y\)\);/.test(sk), 'the shine\'s T zone has changed');
  assert(!/step\(/.test(sk.replace(/smoothstep\(/g, '')), 'a hard step is back in the skin\'s roughness: a line across the temple');
});

// ---- 10. dark skin keeps its colour in the shade (lot 7) --------------------------------------
// A dark brown is red-heavy in linear light (0x5b3a27 is 2.5 times more red than green), and the
// film curve's toe widens that gap: in the shade the face went maroon, then black. The page
// pulls the skin's FINAL colour toward a brown of the same luminance, the more the darker the
// skin and the dimmer the light. Its constants and its formula are read here and run on the cast.
const SK = {};
for (const k of ['DK0', 'DK1', 'SHADE', 'TOE', 'FLOOR']) SK[k] = num(new RegExp('#define SKIN_' + k + ' ([\\d.]+)'), 'SKIN_' + k);
const sbm = /#define SKIN_BROWN vec3\(([\d.]+),([\d.]+),([\d.]+)\)/.exec(html);
assert(sbm, 'SKIN_BROWN not found');
const BROWN = sbm.slice(1).map(Number), LUM = [0.3, 0.5, 0.2];
const lum = (c) => c[0] * LUM[0] + c[1] * LUM[1] + c[2] * LUM[2];
const s2l = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
const albedo = (hex) => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255].map((v) => s2l(v / 255));
const sstep = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// the page's line, as written in SKIN_TOE_FIX
function toeFix(alb, out) {
  const tdk = 1 - sstep(SK.DK0, SK.DK1, lum(alb)), tL = lum(out), k = tdk * SK.SHADE * SK.TOE / (SK.TOE + tL);
  return out.map((v, i) => v + (tL * BROWN[i] - v) * k);
}
const skm = /const REAL_SKIN=\{([^}]+)\}/.exec(html);
assert(skm, 'REAL_SKIN not found');
const CAST = {};
skm[1].replace(/(\w+):0x([0-9a-f]{6})/g, (_, n, h) => { CAST[n] = parseInt(h, 16); });
check('the page corrects the skin\'s final colour, with the formula this test runs', () => {
  assert(/float tdk=1\.-smoothstep\(SKIN_DK0,SKIN_DK1,dot\(diffuseColor\.rgb,vec3\(\.3,\.5,\.2\)\)\);/.test(html), 'the darkness of the skin is no longer read from its albedo');
  assert(/outgoingLight=mix\(outgoingLight,tL\*SKIN_BROWN,tdk\*SKIN_SHADE\*SKIN_TOE\/\(SKIN_TOE\+tL\)\);/.test(html), 'the correction of the final colour has changed: update toeFix() here');
  assert(/replace\("#include <output_fragment>",SKIN_TOE_FIX\+"#include <output_fragment>"\)/.test(html), 'the correction is no longer applied before the fragment is written');
  assert(/const SKIN_WRAP=SKIN_DARK\+THREE\.ShaderChunk\.lights_physical_pars_fragment/.test(html), 'the constants are no longer declared ahead of the lighting chunk');
  assert(/reflectedLight\.indirectDiffuse\+=sIrr\*max\(SKIN_FLOOR-sl,0\.\)\*SKIN_BROWN;/.test(html), 'the bounce light\'s top-up has changed');
  assert(/vec3 wr=mix\(vec3\(\.3,\.2,\.16\),vec3\(\.23,\.21,\.2\),wdk\);/.test(html), 'on dark skin red no longer wraps round the terminator as far as on light skin, or not by the same amount');
});
check('in the shade the darkest skins of the cast come back brown: red no more than 1.7 times green', () => {
  assert(CAST.waiter && CAST.standB, 'waiter and standB are no longer in REAL_SKIN');
  for (const n of ['waiter', 'standB']) {
    const a = albedo(CAST[n]), before = a.map((v) => v * 0.2), after = toeFix(a, before);
    assert(before[0] / before[1] > 2.3, 'control — ' + n + ' is not red-heavy in linear (' + (before[0] / before[1]).toFixed(2) + '): nothing to correct');
    assert(after[0] / after[1] < 1.7, n + ' in the shade: red is ' + (after[0] / after[1]).toFixed(2) + ' times green — maroon');
    assert(Math.abs(lum(after) / lum(before) - 1) < 0.04, n + ': the correction changes how light the skin is (' + (lum(after) / lum(before)).toFixed(2) + ')');
  }
});
check('in full light a dark skin keeps its own colour, and no light skin is touched at all', () => {
  const a = albedo(CAST.waiter), sun = toeFix(a, a.map((v) => v * 8));
  assert(sun[0] / sun[1] > 2.1, 'the waiter in the sun: red is ' + (sun[0] / sun[1]).toFixed(2) + ' times green — washed to grey-brown');
  let light = 0;
  for (const n in CAST) {
    const al = albedo(CAST[n]);
    if (lum(al) < SK.DK1) continue;
    light++;
    for (const e of [0.05, 0.5, 4]) {
      const o = al.map((v) => v * e), f = toeFix(al, o);
      assert(f.every((v, i) => v === o[i]), n + ' (a light skin) changes colour at exposure ' + e);
    }
  }
  assert(light >= 6, 'only ' + light + ' of the cast count as light skin: SKIN_DK1 reaches too far');
});
check('the bounce light is topped up in brown, to more than the .085 that left faces black', () => {
  assert(SK.FLOOR >= 0.12 && SK.FLOOR <= 0.18, 'SKIN_FLOOR is ' + SK.FLOOR);
  assert(BROWN[0] / BROWN[1] < 1.45 && BROWN[1] / BROWN[2] < 1.45, 'SKIN_BROWN is ' + BROWN.join(' / ') + ': the top-up pulls orange again (it was 1.5 / .86 / .6)');
  assert(Math.abs(lum(BROWN) - 1) < 0.04, 'SKIN_BROWN has a luminance of ' + lum(BROWN).toFixed(2) + ': it must not brighten or darken what it tints');
});

// ---- 11. a face at rest is not a blank face (lot 8) -------------------------------------------
// Each person's material starts on a rest expression. The page's own tables and restMood() are
// run here.
const m0 = html.indexOf('const MOOD0={'), m1 = html.indexOf('function parsePeople(buf){');
assert(m0 > 0 && m1 > m0, 'the rest expressions were not found in index.html');
const moodBox = { Math, Object };
vm.createContext(moodBox);
vm.runInContext(html.slice(m0, m1) + '\nthis.restMood=restMood;this.REAL_MOOD=REAL_MOOD;this.MOOD_POOL=MOOD_POOL;', moodBox);
const DIALS = ['round', 'wide', 'press', 'cornerL', 'cornerR', 'browL', 'browR', 'furrow', 'cheek', 'lowerUp', 'upperUp'];
const moodKey = (m) => DIALS.map((d) => m[d]).join(',');
check('every regular of the room has an expression of their own, and the three who speak have none', () => {
  const seen = {};
  for (const n in CAST) {
    const m = moodBox.restMood(n);
    if (n === 'simon') { assert(DIALS.every((d) => m[d] === 0), 'Simon starts on an expression: his Performer owns his face'); continue; }
    assert(moodBox.REAL_MOOD[n], n + ' is in the cast and has no rest expression');
    assert(DIALS.some((d) => Math.abs(m[d]) >= 0.15), n + ': an expression nobody can see');
    assert(!seen[moodKey(m)], n + ' has the same face as ' + seen[moodKey(m)]);
    seen[moodKey(m)] = n;
  }
  for (const n of ['anchor', 'ceo']) assert(DIALS.every((d) => moodBox.restMood(n)[d] === 0), n + ' (television) starts on an expression');
});
check('no rest expression opens the jaw or pulls a face: every dial known, and within .8', () => {
  const all = Object.values(moodBox.REAL_MOOD).concat(Array.from(moodBox.MOOD_POOL));
  assert(all.length >= 12, 'only ' + all.length + ' expressions');
  for (const m of all) for (const k in m) {
    assert(DIALS.indexOf(k) >= 0, 'a rest expression sets "' + k + '": the jaw must stay shut (no inside to the mouth), and nothing else exists');
    assert(Math.abs(m[k]) <= 0.8, k + ' at ' + m[k] + ': a grimace, not a face at rest');
  }
  assert(/m\.userData\.uFaceA=\{value:new THREE\.Vector4\(0,md\.round,md\.wide,md\.press\)\};/.test(html), 'the material no longer starts with the jaw at 0');
});
check('the page starts each face on its expression, and a walk-on keeps the same one', () => {
  assert(/const md=restMood\(String\(rig\.id\|\|""\)\);/.test(html), 'realMaterial no longer reads the person\'s rest expression');
  assert(/m\.userData\.uFaceB=\{value:new THREE\.Vector4\(md\.cornerL,md\.cornerR,md\.browL,md\.browR\)\};/.test(html) &&
    /m\.userData\.uFaceC=\{value:new THREE\.Vector4\(md\.furrow,md\.cheek,md\.lowerUp,md\.upperUp\)\};/.test(html), 'the dials are no longer filled in the order FACE.applyRig uses');
  const extras = ['passer0', 'passer1', 'passer2', 'sitter0', 'sitter1', 'visitor', 'guest'], kinds = {};
  for (const n of extras) {
    const a = moodKey(moodBox.restMood(n));
    assert.strictEqual(a, moodKey(moodBox.restMood(n)), n + ' changes face between two calls');
    kinds[a] = 1;
  }
  assert(Object.keys(kinds).length >= 3, 'the ' + extras.length + ' walk-ons share ' + Object.keys(kinds).length + ' faces');
});

console.log(failed ? '\n' + failed + ' failed' : '\nall green');
process.exit(failed ? 1 : 0);
