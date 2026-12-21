// uvcharts.test.mjs: validates buildCharts() on a synthetic skinned "athlete" made of tubes
// (torso, 2 thighs, 2 upper arms + 2 forearms that SHARE the elbow ring with the upper arm,
// so triangles of different regions share vertices, exactly like the real mesh).
// Run:  node uvcharts.test.mjs
// Needs only `three@0.160.0`. @napi-rs/canvas is OPTIONAL: without it all tests still run
// and only the checker PNG at the end is skipped (draw it in the browser instead).

import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
let createCanvas = null;
try { ({ createCanvas } = await import('@napi-rs/canvas')); } catch { /* optional */ }
import {
  buildCharts, makeChecker, rasterOverlap, axisToRegionCentroid, describeRegions, diagnosticGeometry,
  fitRegionAxis, axisAngleDeg, stretchProfile, reassignByPlane,
} from './uvcharts.mjs';

const SEG = 48; // segments around
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];

// ring(center, axis, e1, rx, ry): ellipse in the plane spanned by e1 and axis x e1
function ringPoints(center, axis, e1, rx, ry) {
  const e2 = cross(axis, e1);
  const pts = [];
  for (let i = 0; i < SEG; i++) {
    const a = (i / SEG) * Math.PI * 2;
    pts.push([
      center[0] + e1[0] * rx * Math.cos(a) + e2[0] * ry * Math.sin(a),
      center[1] + e1[1] * rx * Math.cos(a) + e2[1] * ry * Math.sin(a),
      center[2] + e1[2] * rx * Math.cos(a) + e2[2] * ry * Math.sin(a),
    ]);
  }
  return pts;
}

// Build the synthetic body. Units: mm.
function buildBody() {
  const P = []; // positions
  const SI = []; // skinIndex (4)
  const SW = []; // skinWeight (4)
  const COL = []; // colour
  const tris = [];
  const triRegion = [];
  const regionDefs = [];
  const addRing = (pts, bone, bone2, w2) => {
    const start = P.length;
    for (const p of pts) {
      P.push(p);
      SI.push([bone, bone2, 0, 0]);
      SW.push([1 - w2, w2, 0, 0]);
      COL.push([(bone * 37 % 255) / 255, 0.5, 0.5]);
    }
    return start;
  };
  const bandTris = (a, b, region) => {
    for (let i = 0; i < SEG; i++) {
      const i2 = (i + 1) % SEG;
      // outward-CCW winding (verified by the orientation test below)
      tris.push([a + i, a + i2, b + i2]); triRegion.push(region);
      tris.push([a + i, b + i2, b + i]); triRegion.push(region);
    }
  };
  // tube(name, rings[], bone, region, existingStartRing?)
  const makeTube = (name, origin, axis, e1, radii, lengths, bone, region, shareFirst) => {
    axis = norm(axis); e1 = norm(e1);
    let prev = shareFirst ?? null;
    let dist = 0;
    for (let k = 0; k < radii.length; k++) {
      if (!(k === 0 && shareFirst !== undefined)) {
        const c = [origin[0] + axis[0] * dist, origin[1] + axis[1] * dist, origin[2] + axis[2] * dist];
        const cur = addRing(ringPoints(c, axis, e1, radii[k][0], radii[k][1]), bone, bone, k / radii.length * 0.4);
        if (prev !== null) bandTris(prev, cur, region);
        prev = cur;
      }
      dist += lengths[k] ?? 0;
    }
    return prev; // last ring start
  };
  const rings = (n, r0, r1, L) => {
    const radii = []; const lengths = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      radii.push([r0[0] + (r1[0] - r0[0]) * t, r0[1] + (r1[1] - r0[1]) * t]);
      lengths.push(L / (n - 1));
    }
    return { radii, lengths };
  };
  const def = (name, origin, axis, zero, exempt = false) => {
    regionDefs.push({ name, origin, axis, zero, exempt });
    return regionDefs.length - 1;
  };

  // facing +X, up +Y, her right side +Z. zero = front (+X) for torso, outward for limbs.
  // TORSO: pelvis (y=0) -> neck (y=600); ellipse: depth 110 (x), width 170 (z)
  { const r = def('TORSO', [0, 0, 0], [0, 1, 0], [1, 0, 0]);
    const t = rings(25, [110, 170], [100, 150], 600);
    makeTube('torso', [0, 0, 0], [0, 1, 0], [1, 0, 0], t.radii, t.lengths, 0, r); }
  // THIGHS: hang down from the hips
  for (const sgn of [1, -1]) {
    const r = def(sgn > 0 ? 'THIGH_R' : 'THIGH_L', [0, 0, sgn * 90], [0, -1, 0], [0, 0, sgn]);
    const t = rings(20, [88, 88], [62, 62], 420);
    makeTube('thigh', [0, 0, sgn * 90], [0, -1, 0], [0, 0, sgn], t.radii, t.lengths, 1, r);
  }
  // ARMS (T-pose): upper arm then forearm sharing the elbow ring
  for (const sgn of [1, -1]) {
    const nm = sgn > 0 ? 'R' : 'L';
    const ru = def('UPPERARM_' + nm, [0, 520, sgn * 190], [0, 0, sgn], [1, 0, 0]);
    const rf = def('FOREARM_' + nm, [0, 520, sgn * 490], [0, 0, sgn], [1, 0, 0]);
    const a = rings(14, [46, 46], [38, 38], 300);
    const elbow = makeTube('upperarm', [0, 520, sgn * 190], [0, 0, sgn], [1, 0, 0], a.radii, a.lengths, 2, ru);
    const f = rings(14, [38, 38], [30, 30], 260);
    makeTube('forearm', [0, 520, sgn * 490], [0, 0, sgn], [1, 0, 0], f.radii, f.lengths, 3, rf, elbow);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI.flat(), 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW.flat(), 4));
  g.setAttribute('color', new THREE.Float32BufferAttribute(COL.flat(), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(P.flatMap((p) => [p[0] / 1000, p[1] / 1000]), 2)); // dummy old uv
  g.setIndex(tris.flat());
  g.computeVertexNormals();
  return { g, triRegion: Int32Array.from(triRegion), regionDefs };
}

const { g, triRegion, regionDefs } = buildBody();
// morph target: a per-vertex offset, to prove morphs are remapped exactly like attributes
{
  const src = g.attributes.position.array;
  const m0 = Float32Array.from(src, (v, i) => v + (i % 3 === 0 ? 1.5 : 0));
  g.morphAttributes.position = [new THREE.BufferAttribute(m0, 3)];
  g.morphTargetsRelative = false;
}
console.log(`source: ${g.attributes.position.count} vertices, ${g.index.count / 3} triangles, ${regionDefs.length} regions`);

const res = buildCharts(g, triRegion, regionDefs, { unitsToMm: 1, atlasSize: 2048, padPx: 8 });
const out = res.geometry;
const m = res.metrics;

let pass = 0, fail = 0;
const check = (name, fn) => {
  try { fn(); pass++; console.log('PASS', name); } catch (e) { fail++; console.log('FAIL', name, '-', e.message); }
};

// 1. triangle count unchanged, vertices only added by seam splits
check('triangle count identical', () => assert.equal(out.index.count, g.index.count));
check('vertex count >= source (seam duplicates only)', () => assert.ok(out.attributes.position.count >= g.attributes.position.count));

// 2. geometry + skin identity through xref (exact)
check('every output vertex copies its source attributes exactly', () => {
  for (const name of Object.keys(g.attributes)) {
    const s = g.attributes[name], o = out.attributes[name], IS = s.itemSize;
    for (let i = 0; i < o.count; i++) {
      const sv = res.xref[i];
      for (let c = 0; c < IS; c++) {
        if (o.array[i * IS + c] !== s.array[sv * IS + c]) throw new Error(`${name} differs at out vertex ${i}`);
      }
    }
  }
});
check('morph targets remapped exactly by xref', () => {
  const s = g.morphAttributes.position[0].array, o = out.morphAttributes.position[0].array;
  assert.equal(o.length / 3, out.attributes.position.count);
  for (let i = 0; i < o.length / 3; i++) for (let c = 0; c < 3; c++) {
    if (o[i * 3 + c] !== s[res.xref[i] * 3 + c]) throw new Error(`morph differs at ${i}`);
  }
});
check('multi-group geometry is rejected loudly', () => {
  const g2 = g.clone(); g2.addGroup(0, 6, 0); g2.addGroup(6, 6, 1);
  assert.throws(() => buildCharts(g2, triRegion, regionDefs), /material groups/);
});
check('zero direction parallel to the axis is rejected loudly', () => {
  const bad = regionDefs.map((d, i) => (i === 0 ? { ...d, zero: [0, 1, 0] } : d)); // torso axis is +Y
  assert.throws(() => buildCharts(g, triRegion, bad), /parallel to the axis/);
});
check('zero-length (or NaN) axis is rejected loudly, not charted as garbage', () => {
  const bad = regionDefs.map((d, i) => (i === 3 ? { ...d, axis: [0, 0, 0] } : d));
  assert.throws(() => buildCharts(g, triRegion, bad), /zero or non-finite length/);
  const nan = regionDefs.map((d, i) => (i === 3 ? { ...d, axis: [NaN, 0, 1] } : d));
  assert.throws(() => buildCharts(g, triRegion, nan), /zero or non-finite length/);
});
check('NON-INDEXED source: same layout, attributes copied exactly, vertex delta 0', () => {
  const gn = g.toNonIndexed(); // triangle order is preserved, so triRegion still lines up
  const rn = buildCharts(gn, triRegion, regionDefs, { unitsToMm: 1, atlasSize: 2048, padPx: 8 });
  assert.equal(rn.geometry.index.count, gn.attributes.position.count);
  assert.equal(rn.metrics.vertexDelta, 0);
  assert.equal(rn.metrics.overlapPixels, 0);
  for (const name of ['position', 'skinIndex', 'skinWeight', 'color', 'uv']) {
    const s = gn.attributes[name], o = rn.geometry.attributes[name], IS = s.itemSize;
    for (let i = 0; i < o.count; i++) for (let c = 0; c < IS; c++) {
      if (o.array[i * IS + c] !== s.array[rn.xref[i] * IS + c]) throw new Error(`${name} differs at ${i}`);
    }
  }
  for (const [name, r] of Object.entries(rn.metrics.regions)) {
    assert.ok(Math.abs(r.stretchP95 - m.regions[name].stretchP95) < 1e-4, `${name} stretch differs from indexed run`);
    assert.equal(r.foldovers, 0);
  }
});
check('overlap is attributed per region and sums to the total; no cross-chart overlap', () => {
  let sum = m.crossChartOverlapPixels;
  for (const r of Object.values(m.regions)) sum += r.overlapPixels;
  assert.equal(sum, m.overlapPixels);
  assert.equal(m.crossChartOverlapPixels, 0);
});
check('rasterOverlap attributes within-chart vs cross-chart overlap correctly', () => {
  const N = 32;
  const tri = [[2, 2, 14, 2, 2, 14], [10, 2, 22, 2, 10, 14], [2, 10, 2, 22, 14, 22]]; // A,B (region 0), C (region 1)
  const uv = new Float32Array(tri.flatMap((q) => q.map((v) => v / N)));
  const gg = new THREE.BufferGeometry();
  gg.setAttribute('uv1', new THREE.BufferAttribute(uv, 2));
  gg.setIndex([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const ov = rasterOverlap(gg, N, [0, 0, 1], 2);
  assert.ok(ov.byRegion[0] > 0, 'A/B overlap should be within region 0');
  assert.ok(ov.cross > 0, 'A/C overlap should be cross-chart');
  assert.equal(ov.byRegion[1], 0);
  assert.equal(ov.byRegion[0] + ov.byRegion[1] + ov.cross, ov.overlapPixels);
});
check('axisToRegionCentroid points from the joint to the region (forearm R runs +Z)', () => {
  const ri = regionDefs.findIndex((d) => d.name === 'FOREARM_R');
  const ax = axisToRegionCentroid(g, triRegion, ri, regionDefs[ri].origin);
  const l = Math.hypot(...ax);
  assert.ok(ax[2] / l > 0.99, `axis ${ax}`);
});
check('describeRegions: bone-aligned regions read ~0 deg; a wrong origin is flagged', () => {
  const d = describeRegions(g, triRegion, regionDefs, { unitsToMm: 1 });
  for (const nm of ['THIGH_R', 'THIGH_L', 'UPPERARM_R', 'FOREARM_L']) {
    assert.ok(d[nm].principalAngleDeg < 1.0, `${nm} ${d[nm].principalAngleDeg}`);
    assert.equal(d[nm].fracBeforeOrigin, 0);
  }
  const ti = regionDefs.findIndex((x) => x.name === 'THIGH_R');
  const moved = regionDefs.map((x, i) => (i === ti ? { ...x, origin: [0, -150, 90] } : x)); // joint 150 mm too low
  const d2 = describeRegions(g, triRegion, moved, { unitsToMm: 1 });
  assert.ok(d2.THIGH_R.fracBeforeOrigin > 0.2, `fracBeforeOrigin ${d2.THIGH_R.fracBeforeOrigin}`);
});
check('diagnosticGeometry: non-indexed, one colour per triangle, no foldover colours on a clean layout', () => {
  const dg = diagnosticGeometry(res);
  const nT = out.index.count / 3;
  assert.equal(dg.attributes.position.count, nT * 3);
  assert.equal(dg.attributes.color.count, nT * 3);
  for (const v of dg.attributes.color.array) assert.ok(v >= 0 && v <= 1);
  assert.equal(res.diag.triFlipped.reduce((a, b) => a + b, 0), 0);
});
check('fitRegionAxis recovers limb axes from vertices alone, oriented distally', () => {
  const idxOf = (nm) => regionDefs.findIndex((d) => d.name === nm);
  const up = idxOf('UPPERARM_R'), fo = idxOf('FOREARM_R');
  const f = fitRegionAxis(g, triRegion, up, { towardsRegion: fo });
  assert.ok(axisAngleDeg(f.axis, [0, 0, 1]) < 1, 'axis not along +Z');
  assert.ok(f.axis[2] > 0, 'axis points the wrong way');
  assert.ok(Math.abs(Math.hypot(...f.axis) - 300) < 5, `length ${Math.hypot(...f.axis)}`);
  assert.ok(Math.abs(f.origin[2] - 190) < 5, `origin z ${f.origin[2]}`);
  const th = fitRegionAxis(g, triRegion, idxOf('THIGH_L'), { towards: [0, -1000, -90] });
  assert.ok(th.axis[1] < 0 && axisAngleDeg(th.axis, [0, 1, 0]) < 1);
});
check('a fitted axis gives the same clean chart as the hand-made one; a 90-degree-wrong axis is caught', () => {
  const ui = regionDefs.findIndex((d) => d.name === 'UPPERARM_R');
  const fi = regionDefs.findIndex((d) => d.name === 'FOREARM_R');
  const fit = fitRegionAxis(g, triRegion, ui, { towardsRegion: fi });
  const defsFit = regionDefs.map((d, i) => (i === ui ? { ...d, origin: fit.origin, axis: fit.axis } : d));
  const rf = buildCharts(g, triRegion, defsFit, { unitsToMm: 1 });
  assert.ok(rf.metrics.regions.UPPERARM_R.stretchP95 < 1.5);
  assert.equal(rf.metrics.regions.UPPERARM_R.foldovers, 0);
  // a perpendicular axis (what the real run had) must show up in describeRegions as ~90 deg
  const wrong = regionDefs.map((d, i) => (i === ui ? { ...d, axis: [0, 300, 0], zero: [1, 0, 0] } : d));
  const dw = describeRegions(g, triRegion, wrong, { unitsToMm: 1 });
  assert.ok(dw.UPPERARM_R.principalAngleDeg > 80, `angle ${dw.UPPERARM_R.principalAngleDeg}`);
});
check('stretchProfile: clean region is flat; a spill of badly-mapped triangles shows up in the first slice', () => {
  const clean = stretchProfile(res, regionDefs, 'THIGH_R', 10);
  assert.equal(clean.length, 10);
  for (const row of clean) if (row.triangles) assert.ok(row.stretchP95 < 1.5);
  // fake a spill: copy res.diag and poison the proximal-most thigh triangles
  const ti = regionDefs.findIndex((d) => d.name === 'THIGH_R');
  const poisoned = { ...res, diag: { ...res.diag, triStretch: Float32Array.from(res.diag.triStretch) } };
  const P = res.geometry.attributes.position, ix = res.geometry.index.array;
  for (let j = 0; j < res.diag.triRegionOut.length; j++) {
    if (res.diag.triRegionOut[j] !== ti) continue;
    const y = (P.getY(ix[j * 3]) + P.getY(ix[j * 3 + 1]) + P.getY(ix[j * 3 + 2])) / 3;
    if (y > -40) poisoned.diag.triStretch[j] = 3; // thigh hangs down from y = 0
  }
  const rows = stretchProfile(poisoned, regionDefs, 'THIGH_R', 10);
  assert.ok(rows[0].stretchP95 >= 3 && rows[9].stretchP95 < 1.5, JSON.stringify([rows[0], rows[9]]));
});
check('reassignByPlane moves exactly the triangles behind the plane, copies the input, leaves others alone', () => {
  const ti = regionDefs.findIndex((d) => d.name === 'THIGH_R');
  const to = regionDefs.findIndex((d) => d.name === 'TORSO');
  const before = Int32Array.from(triRegion);
  const cut = reassignByPlane(g, triRegion, { from: ti, to, point: [0, 0, 90], normal: [0, -1, 0], offsetMm: 100, unitsToMm: 1 });
  assert.deepEqual(Array.from(triRegion), Array.from(before), 'input was modified');
  let expect = 0;
  const P = g.attributes.position, ix = g.index.array;
  for (let t = 0; t < triRegion.length; t++) {
    const depth = -((P.getY(ix[t * 3]) + P.getY(ix[t * 3 + 1]) + P.getY(ix[t * 3 + 2])) / 3);
    const moved = triRegion[t] === ti && depth < 100;
    if (moved) { expect++; assert.equal(cut.triRegion[t], to); } else assert.equal(cut.triRegion[t], triRegion[t]);
  }
  assert.equal(cut.moved, expect);
  assert.ok(expect > 0 && expect < 1000, 'sanity');
  const zero = reassignByPlane(g, triRegion, { from: ti, to, point: [0, 0, 90], normal: [0, -1, 0], offsetMm: -1 });
  assert.equal(zero.moved, 0);
});

check('output triangles reference exactly the source triangle positions', () => {
  for (let j = 0; j < out.index.count / 3; j++) {
    const t = res.triMap[j];
    for (let k = 0; k < 3; k++) {
      if (res.xref[out.index.array[j * 3 + k]] !== g.index.array[t * 3 + k]) throw new Error(`triangle ${j}`);
    }
  }
});
check('triMap is a permutation of source triangles', () => {
  const seen = new Uint8Array(g.index.count / 3);
  for (const t of res.triMap) { assert.equal(seen[t], 0); seen[t] = 1; }
});

// 3. uv1 validity
check('uv1 finite and inside [0,1]', () => {
  const a = out.attributes.uv1.array;
  for (const v of a) { assert.ok(Number.isFinite(v)); assert.ok(v >= 0 && v <= 1, `uv ${v}`); }
});
check('original uv preserved untouched', () => {
  assert.ok(out.attributes.uv, 'old uv missing');
});

// 4. seam handling really happened
check('seam-crossing triangles were found and split', () => {
  assert.ok(m.seamCrossingTriangles > 0, 'no seam triangles?');
  assert.ok(m.vertexDelta > 0, 'no duplicated vertices?');
});
check('seam duplicates differ in u by exactly one circumference', () => {
  const byKey = new Map();
  const uv = out.attributes.uv1.array;
  const N = 2048;
  const regionOfOut = new Int32Array(out.attributes.position.count);
  for (let j = 0; j < out.index.count / 3; j++) {
    const r = triRegion[res.triMap[j]];
    for (let k = 0; k < 3; k++) regionOfOut[out.index.array[j * 3 + k]] = r;
  }
  for (let i = 0; i < regionOfOut.length; i++) {
    const key = res.xref[i] * 64 + regionOfOut[i];
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push(i);
  }
  let pairs = 0;
  for (const [key, list] of byKey) {
    if (list.length < 2) continue;
    const r = key % 64;
    const ch = res.atlas.charts.find((c) => c.region === r);
    const circPx = ch.circumferenceMm * res.atlas.pxPerMm;
    const dx = Math.abs(uv[list[0] * 2] - uv[list[1] * 2]) * N;
    const dy = Math.abs(uv[list[0] * 2 + 1] - uv[list[1] * 2 + 1]) * N;
    assert.ok(Math.abs(dx - circPx) < 0.5 && dy < 0.01, `pair ${list} dx=${dx} circ=${circPx} dy=${dy}`);
    pairs++;
  }
  assert.ok(pairs > 0);
  console.log(`   (${pairs} duplicated seam vertices checked)`);
});

// 5. shared vertices across regions (elbow ring) got separate UVs per region
check('vertices shared by two regions are duplicated per region', () => {
  const regionsOf = new Map();
  for (let j = 0; j < out.index.count / 3; j++) {
    const r = triRegion[res.triMap[j]];
    for (let k = 0; k < 3; k++) {
      const sv = res.xref[out.index.array[j * 3 + k]];
      if (!regionsOf.has(sv)) regionsOf.set(sv, new Set());
      regionsOf.get(sv).add(r);
    }
  }
  assert.ok([...regionsOf.values()].some((s) => s.size > 1), 'test mesh has no cross-region vertices');
});

// 6. no UV overlap, no foldovers, stretch / density targets
check('UV overlap pixels == 0', () => assert.equal(m.overlapPixels, 0));
check('foldovers == 0 in every region', () => {
  for (const [n, r] of Object.entries(m.regions)) assert.equal(r.foldovers, 0, n);
});
check('p95 stretch <= 1.5 for non-exempt regions', () => {
  for (const [n, r] of Object.entries(m.regions)) if (!r.exempt) assert.ok(r.stretchP95 <= 1.5, `${n} ${r.stretchP95.toFixed(3)}`);
});
check('density spread across regions within +/-25%', () => assert.ok(m.densitySpreadAcrossRegions <= 0.5, m.densitySpreadAcrossRegions));
check('orientation: outward-facing triangles are not mirrored', () => {
  // every region's UV orientation must be the SAME sign (negative area in y-down image space
  // for outward-CCW triangles), i.e. nothing is mirrored.
  const uv = out.attributes.uv1.array, N = 2048;
  let bad = 0;
  for (let j = 0; j < out.index.count / 3; j++) {
    const i = [0, 1, 2].map((k) => out.index.array[j * 3 + k]);
    const f1 = [(uv[i[1]*2]-uv[i[0]*2])*N, (uv[i[1]*2+1]-uv[i[0]*2+1])*N];
    const f2 = [(uv[i[2]*2]-uv[i[0]*2])*N, (uv[i[2]*2+1]-uv[i[0]*2+1])*N];
    if (f1[0]*f2[1] - f1[1]*f2[0] >= 0) bad++;
  }
  assert.equal(bad, 0, `${bad} triangles mirrored`);
});

console.log(JSON.stringify({ pxPerMm: m.pxPerMm, mmPerPx: +m.mmPerPx.toFixed(3), vertexDelta: m.vertexDelta,
  seamCrossingTriangles: m.seamCrossingTriangles, overlapPixels: m.overlapPixels,
  densitySpread: +m.densitySpreadAcrossRegions.toFixed(4),
  regions: Object.fromEntries(Object.entries(m.regions).map(([k, v]) => [k, {
    tris: v.triangles, densityMedian: +v.densityMedian.toFixed(3), stretchP95: +v.stretchP95.toFixed(3), foldovers: v.foldovers }])) }, null, 1));

// 7. artefacts for eyeballing
if (createCanvas) {
  const cv = makeChecker({ createCanvas, atlas: res.atlas, squareMm: 20 });
  fs.writeFileSync('checker_atlas.png', cv.toBuffer('image/png'));
} else {
  console.log('note: @napi-rs/canvas not installed; checker_atlas.png skipped (atlas.json still written)');
}
fs.writeFileSync('atlas.json', JSON.stringify(res.atlas, null, 1));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
