import * as T from 'three';

// Garments are vertex-color presets on the approved continuous skinned mesh.
// No geometry or skin weights change when switching a suit.
export const DEFAULT_TRISUIT = 'white-ink-gradient';
export const TRISUITS = Object.freeze({
  'race-white-ink': Object.freeze({
    label: 'White and ink race trisuit',
    colors: Object.freeze({ white: 0xf8f2e4, ink: 0x182536, seam: 0x586778 }),
  }),
  'white-ink-gradient': Object.freeze({
    label: 'White and ink gradient race trisuit',
    colors: Object.freeze({ white: 0xf8f2e4, ink: 0x182536, lightGray: 0xd5dbe0, seam: 0x586778 }),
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

function sampleWhiteInkGradientSuit(x, y, z, coverage) {
  const skin = hexColor(0xa96340), white = hexColor(0xf8f2e4);
  const ink = hexColor(0x182536), lightGray = hexColor(0xd5dbe0), seam = hexColor(0x586778);
  const az = Math.abs(z);
  if (y < -.95) return hexColor(0xf8f2e4);

  const torso = coverage.torso > .18 && y <= .57;
  const shorts = coverage.thigh > .2 && y >= -.54;
  const sleeve = coverage.upperArm > .2;
  if (!torso && !shorts && !sleeve) return skin;

  // Flat mask pass: establish the major garment regions before adding graphics.
  const torsoSide = torso && y > -.08 && y < .53 && Math.abs(az - .188) < .04;
  const legSide = shorts && y <= .04 && Math.abs(az - .137) < .038;
  const sidePanel = torsoSide || legSide;
  const sideCenter = torsoSide ? .188 : .137;
  const sidePipe = sidePanel && Math.abs(az - (sideCenter - .044)) < .0055;

  let c = skin.clone();
  if (torso) c = y < .105 ? ink.clone() : white.clone();
  if (shorts) c = ink.clone();
  if (sleeve) c = white.clone();
  if (sidePanel) c = white.clone();
  if (sidePipe) c = seam.clone();

  // Nuance pass: a white-to-ink fade and perforation field across the torso.
  if (torso && !sidePanel) c = mix(ink, white, smooth(.045, .325, y));
  const frontBack = smooth(.105, .15, Math.abs(x));
  const chestFade = torso && !sidePanel
    ? smooth(.045, .105, y) * (1 - smooth(.285, .365, y)) * frontBack
    : 0;
  const dotX = Math.abs(Math.sin(az * 118) * Math.cos(y * 87));
  const dotZ = Math.abs(Math.sin(x * 132 + y * 19));
  const dots = smooth(.75, .93, dotX * dotZ) * chestFade;
  c = mix(c, y < .17 ? white : ink, dots * .68);

  // Reflective shoulder slashes echo the reference's panel direction without its branding.
  const shoulderOne = Math.exp(-Math.pow((y - (.492 - .30 * az)) / .012, 2));
  const shoulderTwo = Math.exp(-Math.pow((y - (.454 - .30 * az)) / .012, 2));
  const shoulderBands = torso * frontBack * Math.max(shoulderOne, shoulderTwo) * (sidePanel ? .2 : 1);
  c = mix(c, lightGray, shoulderBands * .82);

  // Short sleeve cuff and short-leg hem are narrow fabric accents.
  const cuff = sleeve * Math.exp(-Math.pow((az - .492) / .014, 2));
  c = mix(c, lightGray, cuff * .72);
  const hem = shorts * Math.exp(-Math.pow((y + .505) / .012, 2));
  c = mix(c, lightGray, hem * .65);

  // Keep a fine front zipper and understated rear pocket seam in the color pass.
  const front = smooth(.105, .15, x);
  const zipper = torso * front * Math.exp(-Math.pow(z / .007, 2)) * smooth(.18, .22, y);
  c = mix(c, seam, zipper * .78);
  const back = smooth(.105, .15, -x);
  const pocketTop = torso * back * (1 - smooth(.13, .16, az)) * Math.exp(-Math.pow((y - .035) / .008, 2));
  const pocketSides = torso * back * (1 - smooth(.13, .16, az))
    * smooth(-.035, -.015, y) * (1 - smooth(.045, .065, y))
    * Math.exp(-Math.pow((az - .064) / .005, 2));
  c = mix(c, seam, Math.max(pocketTop, pocketSides) * .72);

  return c;
}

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

  if (suit === 'white-ink-gradient') return sampleWhiteInkGradientSuit(x, y, z, coverage);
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

// options.skin: hex colour for uncovered skin (default is Mara's tone).
// options.keep(x, y, z): return true for bind-pose vertices that keep the
// colour already stored in the mesh, such as shoes.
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


