import * as T from 'three';

// Garments are looks applied to the approved continuous skinned mesh.
// No geometry or skin weights change when switching a suit.
// Most presets store one colour per vertex. A preset marked perPixel is drawn
// by the fragment shader from each pixel's bind-pose position instead, so it
// can carry dots, panels and lettering finer than the mesh triangles.
export const DEFAULT_TRISUIT = 'triscript-uniform';
export const TRISUITS = Object.freeze({
  'triscript-uniform': Object.freeze({
    label: 'TriScript uniform trisuit',
    perPixel: true,
    colors: Object.freeze({ white: 0xf7f5f0, ink: 0x121417, lightGray: 0xa9afb6 }),
  }),
  'race-white-ink': Object.freeze({
    label: 'White and ink race trisuit',
    colors: Object.freeze({ white: 0xf8f2e4, ink: 0x182536, seam: 0x586778 }),
  }),
  'video-003-mara': Object.freeze({
    label: 'Video 003 Mara teal and coral trisuit',
    colors: Object.freeze({ teal: 0x2a9d8f, coral: 0xe76f51, ink: 0x264653, cream: 0xfff4e0 }),
  }),
  'video-003-kai': Object.freeze({
    label: 'Video 003 Kai ink and coral trisuit',
    colors: Object.freeze({ teal: 0x2a9d8f, coral: 0xe76f51, ink: 0x264653, cream: 0xfff4e0 }),
  }),
  'teal-coral': Object.freeze({
    label: 'Teal and coral trisuit',
    colors: Object.freeze({ teal: 0x17b0a4, coral: 0xf9604b, ink: 0x2b394d }),
  }),
  'road-race-runner': Object.freeze({
    label: 'Road race coral singlet and ink shorts',
    colors: Object.freeze({ coral: 0xe76f51, ink: 0x264653, gold: 0xe9c46a, cream: 0xfff4e0 }),
  }),
  'road-race-coach': Object.freeze({
    label: 'Road race neutral pacing vest and ink shorts',
    colors: Object.freeze({ cream: 0xf2e5c9, ink: 0x264653, teal: 0x2a9d8f, coral: 0xe76f51 }),
  }),
});

export const SWIM_CAP_COLORS = Object.freeze({
  mara: 0xe9c46a,
  kai: 0xe76f51,
});
export const SWIM_GOGGLE_COLORS = Object.freeze({
  lens: 0x60d4d5,
  frame: 0x264653,
  strap: 0x264653,
});

let sharedSwimCapGeometry;

// Reusable fitted shell for the approved athlete head proportions. The raised
// forehead opening leaves the face clear; the deeper side and rear edge cover
// the scalp all the way around the crown, temples and nape.
export function createSwimCapGeometry() {
  if (sharedSwimCapGeometry) return sharedSwimCapGeometry;
  const phiSegments = 72, thetaSegments = 36;
  const rx = .245, ry = .27, rz = .231;
  const positions = [], indices = [];
  const smooth = x => {
    const t = T.MathUtils.clamp(x, 0, 1);
    return t * t * (3 - 2 * t);
  };
  for (let j = 0; j <= thetaSegments; j++) for (let i = 0; i <= phiSegments; i++) {
    const phi = i / phiSegments * Math.PI * 2;
    const frontAngle = Math.acos(Math.max(-1, Math.min(1, Math.cos(phi))));
    const sideRamp = smooth((frontAngle - .50) / .80);
    const thetaMax = 1.15 + .65 * sideRamp + .35 * Math.max(0, -Math.cos(phi));
    const theta = j / thetaSegments * thetaMax, sin = Math.sin(theta);
    positions.push(rx * sin * Math.cos(phi), ry * Math.cos(theta), rz * sin * Math.sin(phi));
  }
  for (let j = 0; j < thetaSegments; j++) for (let i = 0; i < phiSegments; i++) {
    const a = j * (phiSegments + 1) + i, b = a + phiSegments + 1, d = a + 1, c = b + 1;
    indices.push(a, d, b, b, d, c);
  }
  sharedSwimCapGeometry = new T.BufferGeometry();
  sharedSwimCapGeometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  sharedSwimCapGeometry.setIndex(indices);
  sharedSwimCapGeometry.computeVertexNormals();
  return sharedSwimCapGeometry;
}

export function attachSwimCap(head, {
  color = SWIM_CAP_COLORS.mara,
  position = [-.01, .19, 0],
  roughness = .58,
} = {}) {
  if (!head?.isObject3D) throw new Error('attachSwimCap needs the athlete Head bone or group');
  const cap = new T.Mesh(
    createSwimCapGeometry(),
    new T.MeshStandardMaterial({ color, roughness, side: T.DoubleSide }),
  );
  cap.name = 'SwimCap';
  cap.position.fromArray(position);
  cap.castShadow = true;
  cap.receiveShadow = true;
  cap.userData.headwear = 'swim';
  cap.userData.scalpCoverage = 'forehead-hairline-crown-temples-back';
  cap.userData.earless = true;
  head.add(cap);
  return cap;
}

export function attachSwimGoggles(head, {
  lensColor = SWIM_GOGGLE_COLORS.lens,
  frameColor = SWIM_GOGGLE_COLORS.frame,
  strapColor = SWIM_GOGGLE_COLORS.strap,
} = {}) {
  if (!head?.isObject3D) throw new Error('attachSwimGoggles needs the athlete Head bone or group');
  const goggles = new T.Group();
  goggles.name = 'SwimGoggles';
  goggles.userData.headwear = 'swim-goggles';
  head.add(goggles);

  const frameMaterial = new T.MeshStandardMaterial({ color: frameColor, roughness: .58 });
  const lensMaterial = new T.MeshStandardMaterial({
    color: lensColor, roughness: .22, metalness: .12, transparent: true, opacity: .62, depthWrite: false,
  });
  const strapMaterial = new T.MeshStandardMaterial({ color: strapColor, roughness: .65 });
  const addTube = (name, points, radius, material, tubularSegments = 48, closed = false) => {
    const curve = new T.CatmullRomCurve3(points, closed, 'centripetal');
    const mesh = new T.Mesh(new T.TubeGeometry(curve, tubularSegments, radius, 8, closed), material);
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    goggles.add(mesh);
    return mesh;
  };

  for (const z of [-.078, .078]) {
    const rim = [];
    for (let i = 0; i < 40; i++) {
      const a = i / 40 * Math.PI * 2;
      rim.push(new T.Vector3(.246, .198 + .032 * Math.cos(a), z + .044 * Math.sin(a)));
    }
    addTube('SwimGoggleFrame', rim, .0045, frameMaterial, 64, true);
    const lens = new T.Mesh(new T.SphereGeometry(1, 28, 20), lensMaterial);
    lens.name = 'SwimGoggleLens';
    lens.position.set(.254, .198, z);
    lens.scale.set(.012, .024, .035);
    lens.renderOrder = 2;
    goggles.add(lens);
  }

  addTube('SwimGoggleBridge', [
    new T.Vector3(.256, .198, -.042), new T.Vector3(.261, .204, 0), new T.Vector3(.256, .198, .042),
  ], .005, frameMaterial, 18);

  const strap = [new T.Vector3(.246, .198, .122)];
  for (let i = 0; i <= 40; i++) {
    const a = .50 + (Math.PI * 2 - 1.0) * i / 40;
    strap.push(new T.Vector3(-.01 + .265 * Math.cos(a), .198, .25 * Math.sin(a)));
  }
  strap.push(new T.Vector3(.246, .198, -.122));
  addTube('SwimGoggleStrap', strap, .006, strapMaterial, 96);
  return goggles;
}

const hexColor = n => new T.Color(n);
const smooth = (a, b, x) => {
  const t = T.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a.clone().lerp(b, t);

function sampleVideo003Suit(suit, x, y, z, coverage) {
  const skin = hexColor(0xa96340), teal = hexColor(0x2a9d8f);
  const coral = hexColor(0xe76f51), ink = hexColor(0x264653), cream = hexColor(0xfff4e0);
  const az = Math.abs(z), mara = suit === 'video-003-mara';
  if (y < -.95) return x > .105 && az < .065 ? coral : cream;

  const torso = coverage.torso > .18 && y <= .57;
  const shorts = coverage.thigh > .2 && y >= -.54;
  const capSleeve = coverage.upperArm > .2 && y > -.055 && y < .48 && az > .17 && az < .32;
  let c = skin.clone();

  // Flat mask pass follows the 003 bind-pose zones; skin remains where the
  // original sleeveless cut leaves the outer arms and lower legs uncovered.
  if (torso) c = y > -.055 && y < .61 && az < .32 ? (mara ? teal : ink).clone() : ink.clone();
  if (shorts) c = ink.clone();
  if (capSleeve) c = coral.clone();
  if (torso && y > -.055 && y < .61 && az > .17 && az < .32 && y < .48) c = coral.clone();
  if (torso && x > .125 && y > .285 && y < .345 && az < .16) c = mara ? coral.clone() : teal.clone();
  return c;
}

function sampleSuit(suit, x, y, z, coverage) {
  const skin = hexColor(0xa96340);
  const shoe = hexColor(0xf8f2e4);
  const az = Math.abs(z);
  if (y < -.95) {
    if (suit === 'video-003-mara' || suit === 'video-003-kai') {
      return x > .105 && az < .065 ? hexColor(0xe76f51) : hexColor(0xfff4e0);
    }
    return shoe;
  }

  // Coverage follows the rig so fabric stays opaque across joints and seams.
  // Only the upper arm is clothed; forearms and hands remain exposed.
  const torsoT = coverage.torso > .18 && y <= .57 ? 1 : 0;
  const legT = coverage.thigh > .2 && y >= -.54 ? 1 : 0;
  const sleeveT = coverage.upperArm > .2 ? 1 : 0;
  if (!torsoT && !legT && !sleeveT) return skin;

  if (suit === 'video-003-mara' || suit === 'video-003-kai') {
    return sampleVideo003Suit(suit, x, y, z, coverage);
  }

  if (suit === 'teal-coral') {
    const teal = hexColor(0x17b0a4), coral = hexColor(0xf9604b), ink = hexColor(0x2b394d);
    // Garment regions start with fabric colors; the skin base never shows through.
    let c = skin.clone();
    if (torsoT || sleeveT) c = teal.clone();
    if (sleeveT) c = mix(c, coral, smooth(.36, .48, y));
    if (legT) c = ink.clone();
    return c;
  }

  if (suit === 'road-race-runner' || suit === 'road-race-coach') {
    const runner = suit === 'road-race-runner';
    const coral = hexColor(0xe76f51), ink = hexColor(0x264653), cream = hexColor(0xf2e5c9), teal = hexColor(0x2a9d8f);
    let c = skin.clone();
    if (torsoT) c = runner ? coral.clone() : cream.clone();
    if (legT) c = ink.clone();
    // Both looks are sleeveless; upper-arm skin stays clear of the torso garment.
    if (sleeveT && !torsoT && !legT) c = skin.clone();
    const side = Math.exp(-Math.pow((az - .205) / .018, 2));
    const piping = Math.exp(-Math.pow((az - .184) / .005, 2));
    const garment = torsoT || legT;
    if (runner) {
      c = mix(c, cream, side * garment * .78);
      c = mix(c, hexColor(0xe9c46a), piping * garment * .9);
    } else {
      // A restrained teal panel and coral reflective bar distinguish the pacer vest.
      const panel = smooth(.12, .18, az) * torsoT;
      const front = smooth(.08, .13, x) * torsoT;
      const bar = front * Math.exp(-Math.pow((z - .105) / .016, 2));
      c = mix(c, teal, panel * .42);
      c = mix(c, coral, bar * .9);
      c = mix(c, cream, piping * legT * .8);
    }
    return c;
  }

  const white = hexColor(0xf8f2e4), ink = hexColor(0x182536), seam = hexColor(0x586778);
  // The upper chest and short sleeves are white; the lower torso and shorts are ink.
  const chestWhite = smooth(.13, .29, y);
  let c = skin.clone();
  if (torsoT) c = mix(ink, white, chestWhite);
  if (sleeveT) c = white.clone();
  if (legT) c = ink.clone();
  // Side inserts: crisp white outer strip beside the dark body and thigh.
  const sideInsert = Math.exp(-Math.pow((az - .205) / .021, 2));
  c = mix(c, white, Math.max(torsoT * sideInsert, legT * sideInsert) * .9);
  // Strong black side gusset with a fine white outer piping line.
  const gusset = Math.exp(-Math.pow((az - .164) / .018, 2));
  c = mix(c, ink, Math.max(torsoT, legT) * gusset * .94);
  const piping = Math.exp(-Math.pow((az - .188) / .005, 2));
  c = mix(c, white, Math.max(torsoT, legT) * piping * .9);
  // Reflective chest bands and the wordmark belong on the +X front surface.
  const front = smooth(.10, .14, x);
  const chestStripe = front * torsoT * Math.exp(-Math.pow((y - (.31 + .72 * az)) / .018, 2));
  const thighStripe = legT * Math.exp(-Math.pow((y - (-.25 + .55 * az)) / .016, 2));
  c = mix(c, hexColor(0xd5dbe0), Math.max(chestStripe, thighStripe) * .82);
  // Dense perforation fades at lower chest and both outer thigh panels.
  const chestFade = torsoT * smooth(.06, .13, y) * (1 - smooth(.27, .35, y));
  const thighFade = legT * smooth(.10, .18, az);
  const fade = Math.max(chestFade, thighFade);
  const dotX = Math.abs(Math.sin(az * 118) * Math.cos(y * 87));
  const dotZ = Math.abs(Math.sin(x * 132 + y * 19));
  const dots = smooth(.76, .93, dotX * dotZ) * fade;
  c = mix(c, y < -.2 ? white : ink, dots * .72);
  // Fine front zipper and panel seams.
  const zipper = torsoT * front * Math.exp(-Math.pow(z / .009, 2));
  c = mix(c, hexColor(0x7b8793), zipper * .65);
  // Wordmark runs across the chest along the athlete's left-right (+/-Z) axis.
  const word = 'TRISCRIPT';
  // Front camera screen-left is +Z, so reverse the coordinate to keep text readable.
  const lx = (.105 - z) / .21;
  const li = Math.floor(lx * word.length);
  const u = lx * word.length - li;
  const glyph = word[Math.max(0, Math.min(word.length - 1, li))];
  const gy = (y - .305) / .034;
  const stroke = (a,b,c0,d) => Math.max(0, 1 - Math.hypot((u-a)*10, (gy-b)*8)) * (u>=c0&&u<=d?1:0);
  const letterMark = glyph==='I' ? stroke(.48,.2,.48,.52) : Math.max(stroke(.2,.2,.2,.8),stroke(.2,.2,.5,.5),stroke(.2,.5,.8,.8),stroke(.2,.8,.8,.8),stroke(.8,.2,.8,.8));
  const logo = torsoT * front * smooth(-.11,-.08,z) * (1-smooth(.11,.14,z))
    * smooth(.26,.28,y) * (1-smooth(.34,.36,y)) * letterMark;
  c = mix(c, ink, logo * .9);
  // Narrow cool seam running down either side of the torso.
  const seamT = torsoT * Math.exp(-Math.pow((Math.abs(z) - .145) / .012, 2)) * .72;
  c = mix(c, seam, seamT);
  return c;
}

// --- Per-pixel suit ----------------------------------------------------------
// The TriScript uniform is drawn in the fragment shader. Each pixel reads its
// bind-pose position (the mesh's own position attribute, before skinning), so
// the artwork is as sharp as the screen and stays attached to the body in any
// pose. Vertex colours only carry skin and shoes. No UV atlas is involved.
const SUIT_NECK_Y = .57, SUIT_HEM_Y = -.54, SUIT_SLEEVE_Z = .43; // garment cut lines, bind-pose units
const PROFILE_BINS = 48, PROFILE_Y0 = -.62, PROFILE_Y1 = .60;    // height range of the body profile

let suitMasks = null;
// White artwork on black, read by the shader as a mask. Built on first render,
// so importing this module needs no canvas (Node audits stay usable).
function suitMaskTextures(renderer) {
  if (suitMasks) return suitMasks;
  const finish = canvas => {
    const t = new T.CanvasTexture(canvas);
    t.colorSpace = T.NoColorSpace;
    t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
    t.minFilter = T.LinearMipmapLinearFilter;
    t.anisotropy = renderer?.capabilities?.getMaxAnisotropy?.() || 1;
    return t;
  };
  const word = document.createElement('canvas'); word.width = 1024; word.height = 200;
  let g = word.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 200);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = 'italic 800 168px "Segoe UI","Arial",sans-serif';
  g.fillText('TriScript', 512, 152, 960);
  const mark = document.createElement('canvas'); mark.width = 128; mark.height = 128;
  g = mark.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff';
  for (const x of [22, 62]) {
    g.beginPath(); g.moveTo(x + 26, 14); g.lineTo(x + 48, 14); g.lineTo(x + 18, 114); g.lineTo(x - 4, 114);
    g.closePath(); g.fill();
  }
  suitMasks = { word: finish(word), mark: finish(mark) };
  return suitMasks;
}

// Where each bind-pose vertex sits once both arms hang at the sides, worked
// out from the skin weights alone (no bone is moved). The body is built arms
// out, and skin on the upper chest partly follows the arm bone, so artwork
// placed on the arms-out shape shears when the arms drop. Placing it on this
// arms-down shape keeps it straight in standing and candid poses.
function armsDownPositions(mesh) {
  const p = mesh.geometry.attributes.position;
  const si = mesh.geometry.attributes.skinIndex, sw = mesh.geometry.attributes.skinWeight;
  const bones = mesh.skeleton.bones, toLocal = mesh.bindMatrixInverse;
  const jointOf = name => {
    const i = bones.findIndex(b => b.name === name);
    if (i < 0) throw new Error(`Suit artwork needs the ${name} bone`);
    return new T.Vector3().setFromMatrixPosition(
      new T.Matrix4().copy(mesh.skeleton.boneInverses[i]).invert().premultiply(toLocal));
  };
  const swing = bones.map(() => null);
  for (const side of ['-1', '1']) {
    const shoulder = jointOf('UpperArm' + side), elbow = jointOf('Forearm' + side);
    const turn = new T.Quaternion().setFromUnitVectors(elbow.clone().sub(shoulder).normalize(), new T.Vector3(0, -1, 0));
    bones.forEach((b, i) => { if (/^(UpperArm|Forearm|Hand)/.test(b.name) && b.name.endsWith(side) && (side === '-1' || !b.name.endsWith('-1'))) swing[i] = { shoulder, turn }; });
  }
  const out = new Float32Array(p.count * 3), v = new T.Vector3(), moved = new T.Vector3(), sum = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); sum.copy(v);
    for (let j = 0; j < si.itemSize; j++) {
      const arm = swing[si.array[i * si.itemSize + j]];
      if (!arm) continue;
      moved.copy(v).sub(arm.shoulder).applyQuaternion(arm.turn).add(arm.shoulder).sub(v);
      sum.addScaledVector(moved, sw.array[i * sw.itemSize + j]);
    }
    out.set([sum.x, sum.y, sum.z], i * 3);
  }
  return out;
}

// Garment coverage per vertex (torso, upper arm, thigh skin weight) and three
// body measurements per height band: half-width, depth centre, leg centre.
function measureSuitBody(mesh) {
  const g = mesh.geometry, p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  const groups = mesh.skeleton.bones.map(b => b.name === 'Pelvis' || b.name === 'Chest' || /^Clavicle/.test(b.name) ? 0
    : /^UpperArm/.test(b.name) ? 1 : /^Thigh/.test(b.name) ? 2 : -1);
  const N = PROFILE_BINS, cov = new Float32Array(p.count * 3);
  const sil = new Float32Array(N).fill(-1), xmin = new Float32Array(N).fill(9), xmax = new Float32Array(N).fill(-9);
  const legIn = new Float32Array(N).fill(9), legOut = new Float32Array(N).fill(-1);
  for (let i = 0; i < p.count; i++) {
    for (let j = 0; j < si.itemSize; j++) {
      const k = groups[si.array[i * si.itemSize + j]];
      if (k >= 0) cov[i * 3 + k] += sw.array[i * sw.itemSize + j];
    }
    const torso = cov[i * 3], arm = cov[i * 3 + 1], thigh = cov[i * 3 + 2];
    if (torso < .18 && thigh < .2) continue;
    const b = Math.round((p.getY(i) - PROFILE_Y0) / (PROFILE_Y1 - PROFILE_Y0) * (N - 1));
    if (b < 0 || b >= N) continue;
    const x = p.getX(i), az = Math.abs(p.getZ(i));
    // Depth centre comes from the middle of the body, so the arms cannot skew it.
    if (az < .12) { xmin[b] = Math.min(xmin[b], x); xmax[b] = Math.max(xmax[b], x); }
    if (arm > .05) continue;
    sil[b] = Math.max(sil[b], az);
    if (thigh > torso) { legIn[b] = Math.min(legIn[b], az); legOut[b] = Math.max(legOut[b], az); }
  }
  const fill = (a, ok) => {
    let last = null;
    for (let i = 0; i < N; i++) { if (ok(a[i])) last = a[i]; else if (last !== null) a[i] = last; }
    last = null;
    for (let i = N - 1; i >= 0; i--) { if (ok(a[i])) last = a[i]; else if (last !== null) a[i] = last; }
    return a;
  };
  const blur = a => Float32Array.from(a, (v, i) => (a[Math.max(0, i - 1)] + 2 * v + a[Math.min(N - 1, i + 1)]) / 4);
  const xc = new Float32Array(N), legZ = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    xc[i] = xmax[i] >= xmin[i] ? (xmin[i] + xmax[i]) / 2 : NaN;
    legZ[i] = legOut[i] >= legIn[i] ? (legIn[i] + legOut[i]) / 2 : NaN;
  }
  g.setAttribute('suitCov', new T.BufferAttribute(cov, 3));
  g.setAttribute('suitRef', new T.BufferAttribute(armsDownPositions(mesh), 3));
  return {
    sil: blur(fill(sil, v => v >= 0)),
    xc: blur(fill(xc, v => !Number.isNaN(v))),
    legZ: blur(fill(legZ, v => !Number.isNaN(v))),
  };
}

const TRISCRIPT_SUIT_GLSL = /* glsl */`
uniform sampler2D uSuitWord,uSuitMark;
uniform vec3 uSuitWhite,uSuitInk,uSuitGray;
uniform vec3 uSuitCut;                   // neck y, leg hem y, sleeve end |z|
uniform float uSuitSil[${PROFILE_BINS}],uSuitXc[${PROFILE_BINS}],uSuitLegZ[${PROFILE_BINS}];
varying vec3 vSuitRest;varying vec3 vSuitRef;varying vec3 vSuitRestN;varying vec3 vSuitCov;
const float SUIT_CELL=.007;              // halftone dot pitch in bind-pose units
const float SUIT_TORSO_R=.14023;         // 89 dot columns wrap the torso with no seam
float suitBox(vec2 uv){return step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);}
float suitWord(vec2 uv){return texture2D(uSuitWord,uv).r*suitBox(uv);}
float suitMark(vec2 uv){return texture2D(uSuitMark,uv).r*suitBox(uv);}
// p: bind-pose position (arms out). r: the same point with the arms hanging.
// Artwork near the shoulders is placed with r, so it sits straight in standing
// and candid poses; it stretches only when the arms are raised.
vec4 triscriptSuit(vec3 p,vec3 r,vec3 n,vec3 cov){
  float az=abs(p.z),sgn=p.z<0.?-1.:1.;
  bool torsoM=cov.x>.18&&p.y<=uSuitCut.x;
  bool thighM=cov.z>.2&&p.y>=uSuitCut.y;
  bool sleeveM=cov.y>.2&&az<uSuitCut.z;
  if(!(torsoM||thighM||sleeveM))return vec4(0.);
  float t=clamp((p.y-(${PROFILE_Y0.toFixed(3)}))/(${(PROFILE_Y1 - PROFILE_Y0).toFixed(3)}),0.,1.)*${(PROFILE_BINS - 1).toFixed(1)};
  int i=int(min(floor(t),${(PROFILE_BINS - 2).toFixed(1)}));float f=t-float(i);
  float sil=mix(uSuitSil[i],uSuitSil[i+1],f),xc=mix(uSuitXc[i],uSuitXc[i+1],f),legZ=mix(uSuitLegZ[i],uSuitLegZ[i+1],f);
  bool arm=cov.y>max(cov.x,cov.z);
  bool leg=!arm&&cov.z>cov.x;
  bool body=!arm&&!leg;
  float px=max(length(dFdx(p)),length(dFdy(p)));   // size of one pixel on the body

  // 1. Tone: how much ink the fabric carries here, before it is screened into dots.
  float tone=0.;vec2 st=vec2(0.);
  if(leg){tone=smoothstep(uSuitCut.y-.05,uSuitCut.y+.14,p.y);st=vec2(atan(az-legZ,p.x-xc)*.09,p.y);}
  else if(body){float side=min(az/max(sil,.12),1.);tone=1.-smoothstep(.02,.24,p.y-.035*side*side);st=vec2(atan(p.z,p.x-xc)*SUIT_TORSO_R,p.y);}

  // 2. Halftone screen: dots grow until they merge. Where dots would be smaller
  //    than a pixel, fall back to the plain tone so distant shots do not shimmer.
  vec2 q=mat2(.7071,-.7071,.7071,.7071)*st/SUIT_CELL;
  float h=(cos(6.2832*q.x)+cos(6.2832*q.y))*.25+.5;
  float fine=px/SUIT_CELL;
  float k=smoothstep(-1.6*fine,1.6*fine,tone-h);
  k=mix(k,tone,smoothstep(.3,.65,fine));
  k=tone<=.002?0.:tone>=.998?1.:k;

  // 3. White side panel from under the arm to the leg hem.
  float hw=mix(.044,.032,smoothstep(-.18,.05,p.y))*(1.-smoothstep(.24,.40,p.y));
  float pc=xc+mix(.012,0.,smoothstep(-.18,.05,p.y));
  bool outer=leg?az>legZ:az>.55*sil;
  float panel=(!arm&&outer)?1.-smoothstep(hw-px,hw+px,abs(p.x-pc)):0.;
  k=mix(k,0.,panel);
  vec3 col=mix(uSuitWhite,uSuitInk,k);

  // 4. Three tapered reflective slashes on each shoulder, front and back.
  if(body){
    float raz=abs(r.z);
    float taper=smoothstep(.025,.10,raz)*(1.-smoothstep(.125,.14,raz));
    float s=r.y+raz,th=.014*taper;
    float d=min(min(abs(s-.590),abs(s-.545)),abs(s-.500));
    // Front and back only: fade the bars out where the chest turns to the side.
    float facing=smoothstep(.03,.07,abs(p.x-xc));
    float bars=taper>0.?(1.-smoothstep(th-px,th+px,d))*(1.-panel)*facing:0.;
    col=mix(col,uSuitGray,bars*.9*(1.-k));
  }

  bool front=p.x>xc;
  if(body&&front){
    // 5. Front zip and chest wordmark. Seen from the front, screen right is -Z.
    float zip=(1.-smoothstep(.0032-px,.0032+px,az))*step(-.12,p.y);
    col=mix(col,uSuitInk,zip);
    const float W=.16;float H=W*200./1024.;
    col=mix(col,uSuitInk,suitWord(vec2((.5*W-r.z)/W,(r.y-.355)/H)));
  }
  if(body&&!front){
    // 6. Back: small white wordmark on the pocket, dark mark between the shoulders.
    const float W=.09;float H=W*200./1024.;
    col=mix(col,uSuitWhite,suitWord(vec2((p.z+.5*W)/W,(p.y-.015)/H)));
    col=mix(col,uSuitInk,suitMark(vec2((r.z+.02)/.04,(r.y-.46)/.04)));
  }
  if(!arm&&panel>0.){
    // 7. Vertical wordmark on each side panel, reading upward from outside.
    const float L=.30;float H=L*200./1024.;
    col=mix(col,uSuitInk,panel*suitWord(vec2((p.y+.45)/L,.5-sgn*(p.x-pc)/H)));
  }
  if(arm&&p.z<0.&&r.z<-.2){
    // 8. Mark on the outside of the left sleeve, placed on the hanging arm.
    col=mix(col,uSuitInk,suitMark(vec2(.5-(r.x-.05)/.04,.5+(r.y-.315)/.04)));
  }
  if(leg&&front&&p.z>0.){
    // 9. White mark on the front of the right thigh, above the fade.
    col=mix(col,uSuitWhite,suitMark(vec2(.5-(p.z-legZ-.012)/.04,.5+(p.y-uSuitCut.y-.19)/.04)));
  }
  return vec4(col,1.);
}`;

const plainCompile = T.Material.prototype.onBeforeCompile;
const plainCacheKey = T.Material.prototype.customProgramCacheKey;
function clearPerPixelSuit(material) {
  if (!material.userData.perPixelSuit) return;
  material.onBeforeCompile = plainCompile;
  material.customProgramCacheKey = plainCacheKey;
  delete material.userData.perPixelSuit;
  material.needsUpdate = true;
}

function applyPerPixelSuit(mesh, suit, { skin, keep }) {
  const palette = TRISUITS[suit].colors, profile = measureSuitBody(mesh);
  const p = mesh.geometry.attributes.position;
  let color = mesh.geometry.attributes.color;
  const stored = keep && color && color.count === p.count ? color.array.slice() : null;
  if (!color || color.count !== p.count) {
    color = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
    mesh.geometry.setAttribute('color', color);
  }
  // Skin everywhere above the shoes, so no fabric colour bleeds across a hem.
  const skinColor = hexColor(skin === null ? 0xa96340 : skin), shoe = hexColor(0xf8f2e4);
  for (let i = 0; i < p.count; i++) {
    if (stored && keep(p.getX(i), p.getY(i), p.getZ(i))) {
      color.setXYZ(i, stored[i * 3], stored[i * 3 + 1], stored[i * 3 + 2]);
    } else {
      const c = p.getY(i) < -.95 ? shoe : skinColor;
      color.setXYZ(i, c.r, c.g, c.b);
    }
  }
  color.needsUpdate = true;
  const material = mesh.material;
  material.vertexColors = true;
  material.onBeforeCompile = (shader, renderer) => {
    const masks = suitMaskTextures(renderer);
    Object.assign(shader.uniforms, {
      uSuitWord: { value: masks.word }, uSuitMark: { value: masks.mark },
      uSuitWhite: { value: hexColor(palette.white) }, uSuitInk: { value: hexColor(palette.ink) },
      uSuitGray: { value: hexColor(palette.lightGray) },
      uSuitCut: { value: new T.Vector3(SUIT_NECK_Y, SUIT_HEM_Y, SUIT_SLEEVE_Z) },
      uSuitSil: { value: profile.sil }, uSuitXc: { value: profile.xc }, uSuitLegZ: { value: profile.legZ },
    });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 suitCov;attribute vec3 suitRef;varying vec3 vSuitRest;varying vec3 vSuitRef;varying vec3 vSuitRestN;varying vec3 vSuitCov;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSuitRest=position;vSuitRef=suitRef;vSuitRestN=normal;vSuitCov=suitCov;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + TRISCRIPT_SUIT_GLSL)
      .replace('#include <color_fragment>', '#include <color_fragment>\n{vec4 suitPaint=triscriptSuit(vSuitRest,vSuitRef,normalize(vSuitRestN),vSuitCov);diffuseColor.rgb=mix(diffuseColor.rgb,suitPaint.rgb,suitPaint.a);}');
  };
  material.customProgramCacheKey = () => `per-pixel-suit:${suit}:v2`;
  material.userData.perPixelSuit = suit;
  material.needsUpdate = true;
}

// options.skin: hex colour for uncovered skin (default is Mara's tone).
// options.keep(x, y, z): return true for bind-pose vertices that keep the
// colour already stored in the mesh, such as shoes.
// A per-pixel suit lives on the mesh material. Code that clones that material
// must copy onBeforeCompile and customProgramCacheKey to the clone.
export function applyTrisuit(root, suit = DEFAULT_TRISUIT, { skin = null, keep = null } = {}) {
  if (!TRISUITS[suit]) throw new Error(`Unknown trisuit: ${suit}`);
  let updated = 0;
  root.traverse(object => {
    if (!object.isSkinnedMesh || !/^(Mara|Kai)Continuous/.test(object.name)) return;
    const p = object.geometry.attributes.position;
    const skinIndex = object.geometry.attributes.skinIndex;
    const skinWeight = object.geometry.attributes.skinWeight;
    if (!skinIndex || !skinWeight || !object.skeleton) {
      throw new Error('MaraContinuous needs skin weights to place trisuit coverage');
    }
    if (TRISUITS[suit].perPixel) {
      applyPerPixelSuit(object, suit, { skin, keep });
      updated++;
      return;
    }
    clearPerPixelSuit(object.material);
    const boneGroups = object.skeleton.bones.map(bone => ({
      torso: bone.name === 'Pelvis' || bone.name === 'Chest',
      upperArm: /^UpperArm/.test(bone.name),
      thigh: /^Thigh/.test(bone.name),
    }));
    let color = object.geometry.attributes.color;
    const stored = keep && color && color.count === p.count ? color.array.slice() : null;
    if (!color || color.count !== p.count) {
      color = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
      object.geometry.setAttribute('color', color);
    }
    const coverageAt = new Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const coverage = { torso: 0, upperArm: 0, thigh: 0 };
      for (let j = 0; j < skinIndex.itemSize; j++) {
        const bone = boneGroups[skinIndex.array[i * skinIndex.itemSize + j]];
        const weight = skinWeight.array[i * skinWeight.itemSize + j];
        if (bone?.torso) coverage.torso += weight;
        if (bone?.upperArm) coverage.upperArm += weight;
        if (bone?.thigh) coverage.thigh += weight;
      }
      coverageAt[i] = coverage;
      const c = sampleSuit(suit, p.getX(i), p.getY(i), p.getZ(i), coverage);
      color.setXYZ(i, c.r, c.g, c.b);
    }
    if (suit === 'video-003-mara' || suit === 'video-003-kai') {
      if (object.geometry.index || p.count % 3 !== 0) {
        throw new Error('Video 003 trisuit masks need the approved non-indexed triangle mesh');
      }
      const baseSkin = hexColor(0xa96340);
      const isSkin = c => Math.abs(c.r - baseSkin.r) < 1e-5
        && Math.abs(c.g - baseSkin.g) < 1e-5 && Math.abs(c.b - baseSkin.b) < 1e-5;
      for (let i = 0; i < p.count; i += 3) {
        const triCoverage = { torso: 0, upperArm: 0, thigh: 0 };
        let x = 0, y = 0, z = 0;
        for (let q = 0; q < 3; q++) {
          const at = i + q, coverage = coverageAt[at];
          x += p.getX(at) / 3; y += p.getY(at) / 3; z += p.getZ(at) / 3;
          triCoverage.torso += coverage.torso / 3;
          triCoverage.upperArm += coverage.upperArm / 3;
          triCoverage.thigh += coverage.thigh / 3;
        }
        let c = sampleSuit(suit, x, y, z, triCoverage);
        if (isSkin(c)) {
          for (let q = 0; q < 3; q++) {
            const at = i + q;
            const candidate = new T.Color().setRGB(color.getX(at), color.getY(at), color.getZ(at));
            if (!isSkin(candidate)) { c = candidate; break; }
          }
        }
        for (let q = 0; q < 3; q++) color.setXYZ(i + q, c.r, c.g, c.b);
      }
    }
    if (skin !== null || stored) {
      const baseSkin = hexColor(0xa96340), ownSkin = skin === null ? baseSkin : hexColor(skin);
      for (let i = 0; i < p.count; i++) {
        if (stored && keep(p.getX(i), p.getY(i), p.getZ(i))) {
          color.setXYZ(i, stored[i * 3], stored[i * 3 + 1], stored[i * 3 + 2]);
        } else if (Math.abs(color.getX(i) - baseSkin.r) < 1e-5 && Math.abs(color.getY(i) - baseSkin.g) < 1e-5
          && Math.abs(color.getZ(i) - baseSkin.b) < 1e-5) {
          color.setXYZ(i, ownSkin.r, ownSkin.g, ownSkin.b);
        }
      }
    }
    color.needsUpdate = true;
    object.material.vertexColors = true;
    object.material.needsUpdate = true;
    updated++;
  });
  if (!updated) throw new Error('No MaraContinuous mesh found for wardrobe change');
  return root;
}


