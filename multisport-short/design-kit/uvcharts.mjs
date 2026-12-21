// uvcharts.mjs: region-based cylindrical UV charts for skinned meshes (bind pose).
//
// What it does
//   * Takes an (indexed or non-indexed) BufferGeometry in its BIND pose, a region id per
//     triangle, and one cylinder definition per region.
//   * Builds one cylindrical chart per region in millimetres: u = angle * meanRadius,
//     v = distance along the axis. Triangles that cross the seam are unwrapped around their
//     own centroid, so the seam is split by DUPLICATING vertices (never by moving them).
//   * Every output vertex copies ALL attributes of its source vertex (position, normal,
//     skinIndex, skinWeight, color, uv, ...). xref[outVertex] = sourceVertex.
//   * Packs all charts into one square atlas with a single px-per-mm scale, so texel
//     density is uniform by construction. Writes the result to attribute `uv1`.
//   * Reports stretch / density / foldovers / overlap so nothing is "assumed fine".
//
// Conventions
//   * UVs follow glTF: (0,0) is the TOP-LEFT of the image, so use texture.flipY = false.
//   * Looking at a surface from outside, u runs to the right and v (up the body) runs up, so
//     nothing is mirrored. Zero angle (u = 0) is the direction `zero` of the region.
//   * Geometry units are arbitrary; pass opts.unitsToMm (mesh units -> millimetres).

import * as THREE from 'three';

const TAU = Math.PI * 2;

function norm3(v) {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/**
 * regionDefs[i] = {
 *   name: 'TORSO',
 *   origin: [x,y,z],   // proximal end of the region axis (mesh units, bind pose)
 *   axis:   [x,y,z],   // direction proximal -> distal (any length)
 *   zero:   [x,y,z],   // direction of u = 0 (made perpendicular to the axis).
 *                      // The SEAM is opposite to it, so point `zero` away from the side
 *                      // you want to hide the seam on (e.g. front for torso, outer side
 *                      // for limbs: the seam then runs along the back / inner side).
 *   exempt: false      // true for HEAD / HANDS / FEET: still charted, but excluded from
 *                      // the pass/fail stretch targets (cylinders pinch at poles).
 * }
 */
export function buildCharts(geometry, triRegion, regionDefs, opts = {}) {
  const {
    unitsToMm = 1,
    atlasSize = 2048,
    padPx = 8,
    uvAttrName = 'uv1',
  } = opts;

  if (geometry.groups && geometry.groups.length > 1 && !opts.ignoreGroups) {
    throw new Error('geometry has multiple material groups; triangles are re-ordered by region, '
      + 'so groups would break. Remap them yourself or pass { ignoreGroups: true }.');
  }
  const A = geometry.attributes;
  const pos = A.position;
  const srcIndex = geometry.index ? geometry.index.array : null;
  const triCount = (srcIndex ? srcIndex.length : pos.count) / 3;
  if (triRegion.length !== triCount) {
    throw new Error(`triRegion length ${triRegion.length} != triangle count ${triCount}`);
  }
  const cornerOf = (t, k) => (srcIndex ? srcIndex[t * 3 + k] : t * 3 + k);

  // ---- per-region frames -------------------------------------------------------------
  const R = regionDefs.length;
  const frames = regionDefs.map((d) => {
    const axLen = Math.hypot(d.axis[0], d.axis[1], d.axis[2]);
    if (!(axLen > 1e-9)) {
      throw new Error(`region ${d.name}: axis has zero or non-finite length (bone end-points coincide?). `
        + 'Derive it from the region vertices with axisToRegionCentroid().');
    }
    const a = norm3(d.axis);
    const zr = d.zero;
    const zd = dot3(zr, a);
    const zp = [zr[0] - a[0] * zd, zr[1] - a[1] * zd, zr[2] - a[2] * zd];
    if (!(Math.hypot(...zp) > 1e-6 * Math.hypot(...zr))) {
      throw new Error(`region ${d.name}: 'zero' direction is parallel to the axis; pick another (e.g. +Y for feet)`);
    }
    const z0 = norm3(zp);
    const s = cross3(a, z0); // direction of increasing angle
    return { a, z0, s, o: d.origin };
  });

  // cylindrical coordinates of one source vertex for region r
  const cyl = (vi, r) => {
    const f = frames[r];
    const p = [
      pos.getX(vi) - f.o[0],
      pos.getY(vi) - f.o[1],
      pos.getZ(vi) - f.o[2],
    ];
    const v = dot3(p, f.a);
    const rad = [p[0] - f.a[0] * v, p[1] - f.a[1] * v, p[2] - f.a[2] * v];
    const th = Math.atan2(dot3(rad, f.s), dot3(rad, f.z0));
    return { th, v: v * unitsToMm, r: Math.hypot(rad[0], rad[1], rad[2]) * unitsToMm };
  };

  // ---- mean radius per region (for u scaling) ----------------------------------------
  const radSum = new Float64Array(R);
  const radCnt = new Float64Array(R);
  for (let t = 0; t < triCount; t++) {
    const r = triRegion[t];
    for (let k = 0; k < 3; k++) {
      radSum[r] += cyl(cornerOf(t, k), r).r;
      radCnt[r] += 1;
    }
  }
  const meanR = Array.from(radSum, (s, i) => (radCnt[i] ? s / radCnt[i] : 1));

  // ---- unwrap each triangle around its own centroid; create output vertices ---------
  const outKey = new Map(); // key -> out index
  const outSrc = []; // out index -> source vertex
  const outRegion = [];
  const outU = []; // mm
  const outV = []; // mm
  const outIdx = new Uint32Array(triCount * 3);
  const triMap = new Uint32Array(triCount); // out triangle -> source triangle
  const order = [];
  for (let t = 0; t < triCount; t++) order.push(t);
  order.sort((x, y) => triRegion[x] - triRegion[y] || x - y); // group by region

  let seamTris = 0;
  let poleTris = 0;
  for (let j = 0; j < triCount; j++) {
    const t = order[j];
    const r = triRegion[t];
    const c = [0, 1, 2].map((k) => cyl(cornerOf(t, k), r));
    // circular mean angle = triangle centroid direction
    let sx = 0;
    let sy = 0;
    for (const q of c) { sx += Math.cos(q.th); sy += Math.sin(q.th); }
    const thc = Math.atan2(sy, sx);
    let minT = Infinity;
    let maxT = -Infinity;
    const adj = c.map((q) => {
      let d = q.th - thc;
      d -= Math.round(d / TAU) * TAU; // wrap to [-pi, pi]
      const a = thc + d;
      minT = Math.min(minT, a);
      maxT = Math.max(maxT, a);
      return a;
    });
    if (maxT > Math.PI || minT < -Math.PI) seamTris++;
    if (maxT - minT > 2.0) poleTris++;
    for (let k = 0; k < 3; k++) {
      const vi = cornerOf(t, k);
      const shift = Math.round((adj[k] - c[k].th) / TAU); // -1, 0 or +1
      const key = (vi * 64 + r) * 4 + (shift + 1);
      let o = outKey.get(key);
      if (o === undefined) {
        o = outSrc.length;
        outKey.set(key, o);
        outSrc.push(vi);
        outRegion.push(r);
        outU.push(adj[k] * meanR[r]);
        outV.push(c[k].v);
      }
      outIdx[j * 3 + k] = o;
    }
    triMap[j] = t;
  }
  const outCount = outSrc.length;
  const xref = Uint32Array.from(outSrc);

  // ---- chart bounds (mm) --------------------------------------------------------------
  const uMin = new Float64Array(R).fill(Infinity);
  const uMax = new Float64Array(R).fill(-Infinity);
  const vMin = new Float64Array(R).fill(Infinity);
  const vMax = new Float64Array(R).fill(-Infinity);
  for (let i = 0; i < outCount; i++) {
    const r = outRegion[i];
    uMin[r] = Math.min(uMin[r], outU[i]);
    uMax[r] = Math.max(uMax[r], outU[i]);
    vMin[r] = Math.min(vMin[r], outV[i]);
    vMax[r] = Math.max(vMax[r], outV[i]);
  }
  const used = [];
  for (let r = 0; r < R; r++) if (radCnt[r] > 0) used.push(r);

  // ---- pack: one px/mm scale for ALL charts, shelf packer, binary search ---------------
  const rectSize = (r, s) => ({
    w: Math.ceil((uMax[r] - uMin[r]) * s) + 2 * padPx,
    h: Math.ceil((vMax[r] - vMin[r]) * s) + 2 * padPx,
  });
  const tryPack = (s) => {
    const rects = used.map((r) => ({ r, ...rectSize(r, s) }));
    rects.sort((a, b) => b.h - a.h);
    let x = 0;
    let y = 0;
    let shelfH = 0;
    for (const q of rects) {
      if (q.w > atlasSize) return null;
      if (x + q.w > atlasSize) { x = 0; y += shelfH; shelfH = 0; }
      if (y + q.h > atlasSize) return null;
      q.x = x; q.y = y;
      x += q.w;
      shelfH = Math.max(shelfH, q.h);
    }
    return rects;
  };
  let lo = 0.01;
  let hi = 50;
  let best = null;
  for (let it = 0; it < 40; it++) {
    const mid = (lo + hi) / 2;
    const res = tryPack(mid);
    if (res) { best = { s: mid, rects: res }; lo = mid; } else hi = mid;
  }
  if (!best) throw new Error('could not pack charts into the atlas');
  const s = best.s;
  const rectOf = new Map(best.rects.map((q) => [q.r, q]));

  // ---- uv1 ------------------------------------------------------------------------------
  const uv1 = new Float32Array(outCount * 2);
  const px = new Float64Array(outCount * 2); // atlas pixel coords, for metrics
  for (let i = 0; i < outCount; i++) {
    const r = outRegion[i];
    const q = rectOf.get(r);
    const x = q.x + padPx + (outU[i] - uMin[r]) * s;
    const y = q.y + padPx + (vMax[r] - outV[i]) * s; // y down: top of image = distal end
    px[i * 2] = x;
    px[i * 2 + 1] = y;
    uv1[i * 2] = x / atlasSize;
    uv1[i * 2 + 1] = y / atlasSize;
  }

  // ---- output geometry: copy EVERY attribute by xref -----------------------------------
  const out = new THREE.BufferGeometry();
  const remap = (src) => {
    const IS = src.itemSize;
    const arr = new src.array.constructor(outCount * IS);
    for (let i = 0; i < outCount; i++) {
      const sv = xref[i];
      for (let c = 0; c < IS; c++) arr[i * IS + c] = src.array[sv * IS + c];
    }
    return new THREE.BufferAttribute(arr, IS, src.normalized);
  };
  for (const name of Object.keys(A)) out.setAttribute(name, remap(A[name]));
  // morph targets (if any) are per-vertex too: remap them with the same xref
  for (const name of Object.keys(geometry.morphAttributes || {})) {
    out.morphAttributes[name] = geometry.morphAttributes[name].map(remap);
  }
  out.morphTargetsRelative = geometry.morphTargetsRelative;
  out.name = geometry.name;
  out.setAttribute(uvAttrName, new THREE.BufferAttribute(uv1, 2));
  out.setIndex(new THREE.BufferAttribute(outIdx, 1));
  out.userData.xref = xref;

  // ---- metrics --------------------------------------------------------------------------
  const metrics = computeMetrics({
    out, pos, srcIndex, triCount, triRegion, triMap, px, s, regionDefs, used,
    unitsToMm, atlasSize, outRegion,
  });
  const diag = metrics.diag;
  delete metrics.diag;
  metrics.seamCrossingTriangles = seamTris;
  metrics.poleLikeTriangles = poleTris;
  metrics.sourceVertices = pos.count;
  metrics.outputVertices = outCount;
  metrics.vertexDelta = outCount - pos.count;
  metrics.pxPerMm = s;
  metrics.mmPerPx = 1 / s;
  metrics.padPx = padPx;

  const atlas = {
    size: atlasSize,
    pxPerMm: s,
    padPx,
    charts: used.map((r) => {
      const q = rectOf.get(r);
      return {
        region: r,
        name: regionDefs[r].name,
        rect: { x: q.x, y: q.y, w: q.w, h: q.h },
        uMinMm: uMin[r], uMaxMm: uMax[r], vMinMm: vMin[r], vMaxMm: vMax[r],
        meanRadiusMm: meanR[r],
        circumferenceMm: TAU * meanR[r],
      };
    }),
  };

  return { geometry: out, xref, triMap, atlas, metrics, diag };
}

// ---------------------------------------------------------------------------------------
function computeMetrics({
  out, pos, srcIndex, triCount, triRegion, triMap, px, s, regionDefs, used, unitsToMm,
  atlasSize, outRegion,
}) {
  const idx = out.index.array;
  const triStretch = new Float32Array(triCount).fill(-1); // -1 = skipped (degenerate 3D triangle)
  const triSign = new Int8Array(triCount);
  const perRegion = new Map(used.map((r) => [r, { dens: [], stretch: [], neg: 0, pos: 0 }]));
  const v3 = (vi) => [pos.getX(vi) * unitsToMm, pos.getY(vi) * unitsToMm, pos.getZ(vi) * unitsToMm];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

  for (let j = 0; j < triCount; j++) {
    const t = triMap[j];
    const r = triRegion[t];
    const bucket = perRegion.get(r);
    const ids = [0, 1, 2].map((k) => (srcIndex ? srcIndex[t * 3 + k] : t * 3 + k));
    const P = ids.map(v3);
    const e1 = sub(P[1], P[0]);
    const e2 = sub(P[2], P[0]);
    const L1 = Math.hypot(...e1);
    const area3 = 0.5 * Math.hypot(...cross3(e1, e2));
    const o = [0, 1, 2].map((k) => idx[j * 3 + k]);
    const U = o.map((i) => [px[i * 2], px[i * 2 + 1]]);
    const f1 = [(U[1][0] - U[0][0]) / s, (U[1][1] - U[0][1]) / s]; // in mm-equivalents
    const f2 = [(U[2][0] - U[0][0]) / s, (U[2][1] - U[0][1]) / s];
    const signed = 0.5 * (f1[0] * f2[1] - f1[1] * f2[0]); // image coords (y down)
    if (signed < 0) bucket.neg++; else bucket.pos++;
    triSign[j] = signed < 0 ? -1 : 1;
    if (area3 < 1e-9 || L1 < 1e-9) continue;
    // 2D coords of the 3D triangle in its own plane
    const x2 = (e1[0] * e2[0] + e1[1] * e2[1] + e1[2] * e2[2]) / L1;
    const y2 = (2 * area3) / L1;
    // J maps 3D-plane edges to uv edges: J * [e1 e2] = [f1 f2]
    const det = L1 * y2;
    const inv = [[y2 / det, -x2 / det], [0, L1 / det]]; // inverse of [[L1,x2],[0,y2]]
    const a = f1[0] * inv[0][0] + f2[0] * inv[1][0];
    const b = f1[0] * inv[0][1] + f2[0] * inv[1][1];
    const c = f1[1] * inv[0][0] + f2[1] * inv[1][0];
    const d = f1[1] * inv[0][1] + f2[1] * inv[1][1];
    const s1 = (a + d) / 2, s2 = (a - d) / 2, t1 = (c + b) / 2, t2 = (c - b) / 2;
    const q1 = Math.hypot(s1, t2), q2 = Math.hypot(s2, t1);
    const smax = q1 + q2;
    const smin = Math.abs(q1 - q2);
    bucket.dens.push(Math.abs(signed) / area3); // uv area / 3d area (ideal 1)
    const st = Math.max(smax, smin > 1e-9 ? 1 / smin : 1e9);
    bucket.stretch.push(st);
    triStretch[j] = st;
  }
  const triFlipped = new Uint8Array(triCount);
  const triRegionOut = new Uint8Array(triCount);
  for (let j = 0; j < triCount; j++) {
    const r = triRegion[triMap[j]];
    const b = perRegion.get(r);
    triRegionOut[j] = r;
    triFlipped[j] = ((triSign[j] < 0) !== (b.neg > b.pos)) ? 1 : 0;
  }

  const pct = (arr, p) => {
    if (!arr.length) return NaN;
    const a = Float64Array.from(arr).sort();
    return a[Math.min(a.length - 1, Math.floor(p * (a.length - 1)))];
  };
  const regions = {};
  const allMedians = [];
  for (const r of used) {
    const b = perRegion.get(r);
    const med = pct(b.dens, 0.5);
    const exempt = !!regionDefs[r].exempt;
    if (!exempt) allMedians.push(med);
    const majority = Math.max(b.neg, b.pos);
    regions[regionDefs[r].name] = {
      triangles: b.neg + b.pos,
      exempt,
      densityMedian: med, // 1.0 = exactly 1 texel-mm per mm
      stretchP50: pct(b.stretch, 0.5),
      stretchP95: pct(b.stretch, 0.95),
      stretchMax: pct(b.stretch, 1),
      foldovers: b.neg + b.pos - majority, // triangles whose UV orientation is flipped
    };
  }
  const gMed = pct(allMedians, 0.5);
  const spread = allMedians.length
    ? (Math.max(...allMedians) - Math.min(...allMedians)) / gMed
    : NaN;

  const overlap = rasterOverlap(out, atlasSize, triRegionOut, regionDefs.length);
  for (const r of used) regions[regionDefs[r].name].overlapPixels = overlap.byRegion[r];

  return {
    regions,
    densitySpreadAcrossRegions: spread, // (max-min)/median of non-exempt region medians
    overlapPixels: overlap.overlapPixels, // total; = sum of regions[*].overlapPixels + crossChartOverlapPixels
    crossChartOverlapPixels: overlap.cross, // two DIFFERENT charts sharing a pixel (must be 0)
    coveredPixels: overlap.covered,
    diag: { triStretch, triFlipped, triRegionOut }, // per OUTPUT triangle (see diagnosticGeometry)
  };
}

// Rasterise every UV triangle at pixel centres; count pixels hit by more than one triangle.
// A pixel is attributed to the region of the triangle that hit it SECOND: if that is the same
// region as the first hitter it counts as within-chart overlap (byRegion), otherwise as cross.
export function rasterOverlap(geometry, N, regionOfTri, R) {
  const uv = geometry.attributes.uv1.array;
  const idx = geometry.index.array;
  const hits = new Uint8Array(N * N);
  const owner = new Uint8Array(N * N); // region + 1 of the first hitter
  const byRegion = new Array(R).fill(0);
  let cross = 0;
  let over = 0;
  let covered = 0;
  for (let t = 0; t < idx.length; t += 3) {
    const reg = regionOfTri[t / 3];
    const ax = uv[idx[t] * 2] * N, ay = uv[idx[t] * 2 + 1] * N;
    const bx = uv[idx[t + 1] * 2] * N, by = uv[idx[t + 1] * 2 + 1] * N;
    const cx = uv[idx[t + 2] * 2] * N, cy = uv[idx[t + 2] * 2 + 1] * N;
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (Math.abs(den) < 1e-12) continue;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx)));
    const x1 = Math.min(N - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy)));
    const y1 = Math.min(N - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5, py = y + 0.5;
        const l1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / den;
        const l2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / den;
        const l3 = 1 - l1 - l2;
        // top-left style tie-break: strict on two edges, inclusive on one
        if (l1 > 1e-9 && l2 > 1e-9 && l3 >= -1e-9) {
          const k = y * N + x;
          if (hits[k] === 0) { covered++; owner[k] = reg + 1; } else if (hits[k] === 1) {
            over++;
            if (owner[k] === reg + 1) byRegion[reg]++; else cross++;
          }
          if (hits[k] < 255) hits[k]++;
        }
      }
    }
  }
  return { overlapPixels: over, covered, byRegion, cross };
}

// ---------------------------------------------------------------------------------------
/**
 * Checker for Gate A. Pass a canvas factory so this file has no canvas dependency:
 *   makeChecker({ createCanvas: (w,h)=>..., atlas, squareMm: 20 })
 * Draws, per chart: tinted background, 20 mm checker squares, region name, rulers every
 * 100 mm, and the u = 0 line plus +/-90 deg lines (body-space reference).
 */
export function makeChecker({ createCanvas, atlas, squareMm = 20 }) {
  const N = atlas.size;
  const cv = createCanvas(N, N);
  const g = cv.getContext('2d');
  g.fillStyle = '#ff00ff'; // magenta = padding / unused (bleed shows immediately)
  g.fillRect(0, 0, N, N);
  const s = atlas.pxPerMm;
  atlas.charts.forEach((ch, i) => {
    const hue = (i * 47) % 360;
    const { x, y, w, h } = ch.rect;
    const pad = atlas.padPx;
    const ox = x + pad; // chart origin (u = uMin)
    const oy = y + pad; // chart top (v = vMax)
    const cw = w - 2 * pad;
    const chh = h - 2 * pad;
    g.fillStyle = `hsl(${hue},35%,30%)`;
    g.fillRect(x, y, w, h);
    g.save();
    g.beginPath(); g.rect(ox, oy, cw, chh); g.clip();
    for (let mu = Math.floor(ch.uMinMm / squareMm); mu * squareMm < ch.uMaxMm; mu++) {
      for (let mv = Math.floor(ch.vMinMm / squareMm); mv * squareMm < ch.vMaxMm; mv++) {
        if ((mu + mv) & 1) continue;
        g.fillStyle = `hsl(${hue},45%,72%)`;
        g.fillRect(ox + (mu * squareMm - ch.uMinMm) * s, oy + (ch.vMaxMm - (mv + 1) * squareMm) * s,
          squareMm * s, squareMm * s);
      }
    }
    // angle lines: u = 0 (centre), +/-90 deg
    const line = (uMm, col, label) => {
      const lx = ox + (uMm - ch.uMinMm) * s;
      if (lx < ox || lx > ox + cw) return;
      g.fillStyle = col; g.fillRect(lx - 1.5, oy, 3, chh);
      g.font = `${Math.max(10, 14)}px sans-serif`;
      g.fillStyle = '#fff'; g.fillText(label, lx + 4, oy + 14);
    };
    const qr = ch.meanRadiusMm;
    line(0, '#ffffff', '0 deg');
    line(Math.PI / 2 * qr, '#ffd400', '+90');
    line(-Math.PI / 2 * qr, '#ffd400', '-90');
    line(Math.PI * qr, '#ff3030', 'SEAM +180');
    line(-Math.PI * qr, '#ff3030', 'SEAM -180');
    // rulers (v every 100 mm from chart top)
    g.font = '13px sans-serif';
    for (let m = Math.ceil(ch.vMinMm / 100) * 100; m <= ch.vMaxMm; m += 100) {
      const ly = oy + (ch.vMaxMm - m) * s;
      g.fillStyle = '#000'; g.fillRect(ox, ly - 1, 16, 2);
      g.fillStyle = '#fff'; g.fillText(`${m}mm`, ox + 20, ly + 4);
    }
    g.restore();
    g.font = 'bold 22px sans-serif';
    g.fillStyle = '#000'; g.fillText(ch.name, ox + 8, oy + chh - 8);
    g.fillStyle = '#fff'; g.fillText(ch.name, ox + 6, oy + chh - 10);
    g.strokeStyle = '#000'; g.lineWidth = 2; g.strokeRect(ox, oy, cw, chh);
  });
  return cv;
}

// ---------------------------------------------------------------------------------------
// Helpers for building and debugging regionDefs on a real mesh.

/**
 * Axis for end segments whose bone has no length (hands, feet, head): the vector from
 * `origin` (the proximal joint) to the centroid of the region's vertices, in mesh units.
 * Pass the result as regionDefs[r].axis.
 */
export function axisToRegionCentroid(geometry, triRegion, region, origin) {
  const pos = geometry.attributes.position;
  const idx = geometry.index ? geometry.index.array : null;
  let n = 0;
  const c = [0, 0, 0];
  for (let t = 0; t < triRegion.length; t++) {
    if (triRegion[t] !== region) continue;
    for (let k = 0; k < 3; k++) {
      const vi = idx ? idx[t * 3 + k] : t * 3 + k;
      c[0] += pos.getX(vi); c[1] += pos.getY(vi); c[2] += pos.getZ(vi);
      n++;
    }
  }
  if (!n) throw new Error(`region ${region} has no triangles`);
  return [c[0] / n - origin[0], c[1] / n - origin[1], c[2] / n - origin[2]];
}

/**
 * Per-region sanity report BEFORE (or after) charting. For each region with triangles:
 *   triangles, centroid (mm), principalAngleDeg  = angle between regionDefs axis and the
 *   vertex cloud's principal axis (large = the bone axis does not run along the surface),
 *   lengthMm  = extent of the vertices along the axis, boneLengthMm = |axis|,
 *   fracBeforeOrigin / fracBeyondEnd = share of vertices behind the proximal joint / past the
 *   distal joint (flared hips, shoulders: those are what fold a cylinder chart),
 *   radiusMm {min, median, max} and radiusSpread = max / median.
 */
export function describeRegions(geometry, triRegion, regionDefs, { unitsToMm = 1 } = {}) {
  const pos = geometry.attributes.position;
  const idx = geometry.index ? geometry.index.array : null;
  const out = {};
  regionDefs.forEach((d, r) => {
    const verts = [];
    for (let t = 0; t < triRegion.length; t++) {
      if (triRegion[t] !== r) continue;
      for (let k = 0; k < 3; k++) {
        const vi = idx ? idx[t * 3 + k] : t * 3 + k;
        verts.push([pos.getX(vi), pos.getY(vi), pos.getZ(vi)]);
      }
    }
    if (!verts.length) return;
    const n = verts.length;
    const c = [0, 0, 0];
    for (const p of verts) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }
    c[0] /= n; c[1] /= n; c[2] /= n;
    // covariance + power iteration for the principal axis
    const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (const p of verts) {
      const q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] += q[i] * q[j];
    }
    let e = [1, 0.7, 0.3];
    for (let it = 0; it < 60; it++) {
      const m = [0, 1, 2].map((i) => C[i][0] * e[0] + C[i][1] * e[1] + C[i][2] * e[2]);
      e = norm3(m);
    }
    const a = norm3(d.axis);
    const boneLen = Math.hypot(d.axis[0], d.axis[1], d.axis[2]);
    const vs = [];
    const rs = [];
    for (const p of verts) {
      const q = [p[0] - d.origin[0], p[1] - d.origin[1], p[2] - d.origin[2]];
      const v = dot3(q, a);
      vs.push(v);
      rs.push(Math.hypot(q[0] - a[0] * v, q[1] - a[1] * v, q[2] - a[2] * v));
    }
    const sorted = (arr) => Float64Array.from(arr).sort();
    const rS = sorted(rs);
    const vS = sorted(vs);
    const med = rS[Math.floor(rS.length / 2)];
    out[d.name] = {
      triangles: n / 3,
      centroidMm: c.map((x) => +(x * unitsToMm).toFixed(1)),
      principalAngleDeg: +(Math.acos(Math.min(1, Math.abs(dot3(e, a)))) * 180 / Math.PI).toFixed(1),
      lengthMm: +((vS[vS.length - 1] - vS[0]) * unitsToMm).toFixed(1),
      boneLengthMm: +(boneLen * unitsToMm).toFixed(1),
      fracBeforeOrigin: +(vs.filter((v) => v < 0).length / n).toFixed(3),
      fracBeyondEnd: +(vs.filter((v) => v > boneLen).length / n).toFixed(3),
      radiusMm: {
        min: +(rS[0] * unitsToMm).toFixed(1),
        median: +(med * unitsToMm).toFixed(1),
        max: +(rS[rS.length - 1] * unitsToMm).toFixed(1),
      },
      radiusSpread: +(rS[rS.length - 1] / (med || 1)).toFixed(2),
    };
  });
  return out;
}

/**
 * Debug mesh for the failing regions: a NON-indexed copy of the chart geometry (bind pose,
 * render it with a plain Mesh + MeshBasicMaterial({vertexColors:true})) coloured per triangle:
 *   blue (stretch 1.0) -> green (1.5 = the pass limit) -> red (2.5 or worse),
 *   magenta = UV foldover, white = degenerate in UV, grey = degenerate in 3D.
 * Triangle j of this mesh is triangle j of res.geometry; res.triMap[j] is the source triangle.
 */
export function diagnosticGeometry(res) {
  const g = res.geometry;
  const idx = g.index.array;
  const P = g.attributes.position;
  const { triStretch, triFlipped } = res.diag;
  const nT = idx.length / 3;
  const pos = new Float32Array(nT * 9);
  const col = new Float32Array(nT * 9);
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const BLUE = [0.1, 0.3, 1], GREEN = [0.1, 0.8, 0.25], RED = [1, 0.1, 0.1];
  for (let j = 0; j < nT; j++) {
    const st = triStretch[j];
    let c;
    if (triFlipped[j]) c = [1, 0, 1];
    else if (st < 0) c = [0.5, 0.5, 0.5];
    else if (st >= 1e8) c = [1, 1, 1];
    else if (st <= 1.5) c = lerp(BLUE, GREEN, Math.max(0, (st - 1) / 0.5));
    else c = lerp(GREEN, RED, Math.min(1, (st - 1.5) / 1.0));
    for (let k = 0; k < 3; k++) {
      const vi = idx[j * 3 + k];
      pos.set([P.getX(vi), P.getY(vi), P.getZ(vi)], j * 9 + k * 3);
      col.set(c, j * 9 + k * 3);
    }
  }
  const d = new THREE.BufferGeometry();
  d.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  d.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return d;
}

// ---------------------------------------------------------------------------------------
// Axis fitting and stretch profiling (added after the first real-mesh run).

/**
 * Fit a cylinder axis to a region's own vertices instead of trusting bone data.
 * Returns { origin, axis, principalVsCentroidDeg } in mesh units, where
 *   axis   = unit principal direction of the vertex cloud, oriented to point TOWARDS the
 *            distal side, scaled to the vertex extent along it (so |axis| = region length),
 *   origin = the proximal end of the cloud, ON the fitted line.
 * Give the distal side as opts.towards ([x,y,z]) or opts.towardsRegion (a region index whose
 * vertex centroid is used, e.g. FOREARM for the upper arm, CALF for the thigh).
 * Good for long limb segments. Do NOT use it for short or wide regions (hands, feet, head).
 */
export function fitRegionAxis(geometry, triRegion, region, opts = {}) {
  const pos = geometry.attributes.position;
  const idx = geometry.index ? geometry.index.array : null;
  const collect = (reg) => {
    const out = [];
    for (let t = 0; t < triRegion.length; t++) {
      if (triRegion[t] !== reg) continue;
      for (let k = 0; k < 3; k++) {
        const vi = idx ? idx[t * 3 + k] : t * 3 + k;
        out.push([pos.getX(vi), pos.getY(vi), pos.getZ(vi)]);
      }
    }
    return out;
  };
  const centroidOf = (vs) => {
    const c = [0, 0, 0];
    for (const p of vs) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; }
    return c.map((x) => x / vs.length);
  };
  const verts = collect(region);
  if (!verts.length) throw new Error(`region ${region} has no triangles`);
  const c = centroidOf(verts);
  let towards = opts.towards;
  if (!towards && opts.towardsRegion !== undefined) towards = centroidOf(collect(opts.towardsRegion));
  if (!towards) throw new Error('fitRegionAxis needs opts.towards or opts.towardsRegion');
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of verts) {
    const q = [p[0] - c[0], p[1] - c[1], p[2] - c[2]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] += q[i] * q[j];
  }
  let e = [1, 0.7, 0.3];
  for (let it = 0; it < 80; it++) {
    e = norm3([0, 1, 2].map((i) => C[i][0] * e[0] + C[i][1] * e[1] + C[i][2] * e[2]));
  }
  const toward = [towards[0] - c[0], towards[1] - c[1], towards[2] - c[2]];
  if (dot3(e, toward) < 0) e = [-e[0], -e[1], -e[2]];
  let lo = Infinity;
  let hi = -Infinity;
  for (const p of verts) {
    const d = dot3([p[0] - c[0], p[1] - c[1], p[2] - c[2]], e);
    lo = Math.min(lo, d); hi = Math.max(hi, d);
  }
  const origin = [c[0] + e[0] * lo, c[1] + e[1] * lo, c[2] + e[2] * lo];
  const axis = [e[0] * (hi - lo), e[1] * (hi - lo), e[2] * (hi - lo)];
  const tn = norm3(toward);
  return { origin, axis, principalVsCentroidDeg: +(Math.acos(Math.min(1, dot3(e, tn))) * 180 / Math.PI).toFixed(1) };
}

/** Angle in degrees between two axes (sign ignored). */
export function axisAngleDeg(a, b) {
  const c = Math.abs(dot3(norm3(a), norm3(b)));
  return Math.acos(Math.min(1, c)) * 180 / Math.PI;
}

/**
 * Where along a region's axis does the stretch live? Splits the region's triangles into
 * `bins` slices by position along regionDefs[...].axis (0 = proximal end, 1 = distal end) and
 * reports triangles, stretch p50/p95/max and foldovers per slice. Use it to tell
 *   "bad only in the first slice or two"  -> spill from the neighbouring region (reclassify), from
 *   "bad everywhere / growing smoothly"   -> taper or a wrong axis.
 */
export function stretchProfile(res, regionDefs, name, bins = 10) {
  const r = regionDefs.findIndex((d) => d.name === name);
  if (r < 0) throw new Error(`no region ${name}`);
  const d = regionDefs[r];
  const a = norm3(d.axis);
  const g = res.geometry;
  const idx = g.index.array;
  const P = g.attributes.position;
  const { triStretch, triFlipped, triRegionOut } = res.diag;
  const rows = [];
  const vOf = [];
  let lo = Infinity;
  let hi = -Infinity;
  for (let j = 0; j < triRegionOut.length; j++) {
    if (triRegionOut[j] !== r) continue;
    let v = 0;
    for (let k = 0; k < 3; k++) {
      const vi = idx[j * 3 + k];
      v += dot3([P.getX(vi) - d.origin[0], P.getY(vi) - d.origin[1], P.getZ(vi) - d.origin[2]], a) / 3;
    }
    vOf.push([j, v]);
    lo = Math.min(lo, v); hi = Math.max(hi, v);
  }
  const buckets = Array.from({ length: bins }, () => ({ st: [], flip: 0 }));
  for (const [j, v] of vOf) {
    const b = Math.min(bins - 1, Math.floor(((v - lo) / (hi - lo || 1)) * bins));
    if (triStretch[j] >= 0) buckets[b].st.push(triStretch[j]);
    buckets[b].flip += triFlipped[j];
  }
  const pct = (arr, p) => (arr.length ? Float64Array.from(arr).sort()[Math.min(arr.length - 1, Math.floor(p * (arr.length - 1)))] : NaN);
  buckets.forEach((b, i) => rows.push({
    slice: i, from: +(i / bins).toFixed(2), to: +((i + 1) / bins).toFixed(2), triangles: b.st.length,
    stretchP50: +pct(b.st, 0.5).toFixed(3), stretchP95: +pct(b.st, 0.95).toFixed(3),
    stretchMax: +pct(b.st, 1).toFixed(3), foldovers: b.flip,
  }));
  return rows;
}

/**
 * Move triangles from region from to region to when their centroid lies behind a cut plane.
 * The plane passes through point (usually the region's proximal joint, mesh units) with
 * normal (usually the distal axis). A triangle moves when
 *     dot(centroid - point, normal) * unitsToMm  <  offsetMm.
 * offsetMm = 0 cuts exactly at the joint; +40 also hands the first 40 mm of the limb to to;
 * a NEGATIVE offset trims less (only triangles more than |offset| mm behind the joint).
 * Returns { triRegion: Int32Array (a COPY; the input is not modified), moved }.
 * Pass the SOURCE geometry and SOURCE-order triRegion, never res.geometry.
 */
export function reassignByPlane(geometry, triRegion, { from, to, point, normal, offsetMm = 0, unitsToMm = 1 }) {
  const pos = geometry.attributes.position;
  const idx = geometry.index ? geometry.index.array : null;
  const n = norm3(normal);
  const out = Int32Array.from(triRegion);
  let moved = 0;
  for (let t = 0; t < triRegion.length; t++) {
    if (triRegion[t] !== from) continue;
    const c = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const vi = idx ? idx[t * 3 + k] : t * 3 + k;
      c[0] += pos.getX(vi) / 3; c[1] += pos.getY(vi) / 3; c[2] += pos.getZ(vi) / 3;
    }
    const s = dot3([c[0] - point[0], c[1] - point[1], c[2] - point[2]], n) * unitsToMm;
    if (s < offsetMm) { out[t] = to; moved++; }
  }
  return { triRegion: out, moved };
}
