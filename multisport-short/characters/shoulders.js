// Shoulder upgrade for the film characters, applied when a character file is
// loaded. The stored files are not rewritten.
//
// The body is built arms-out with no collarbone, and skin on the upper chest
// partly follows the arm bone. That folds the chest when the arms hang and
// leaves hard edges at the armpit when they go overhead. The upgrade:
//   1. adds a collarbone (Clavicle-1 / Clavicle1) between the chest and each
//      upper arm, with skin weights worked out the same way the character
//      generator does (characters/seamless-athlete.mjs --clavicles);
//   2. hands the arm's hold on chest skin back to the collarbone;
//   3. moves each shoulder joint outward by SHOULDER_WIDEN.
// Poses that raise the arms call liftCollarbone() so the shoulder rises with
// the arm.
import * as T from 'three';

export const SHOULDER_WIDEN = .04;   // bind units each side; chosen from shoulder-width-sweep-v1
export const SHOULDER_LIFT = 35;     // degrees the collarbone tips up with the arm straight overhead
const CLAVICLE_ROOT_Z = .045, WEIGHT_INSIDE = .06, WEIGHT_OUTSIDE = .05;
const X = new T.Vector3(1, 0, 0), DOWN = new T.Vector3(0, -1, 0);
const sideOf = name => name.endsWith('-1') ? '-1' : '1';

function distanceToSegment(v, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((v.x - a.x) * dx + (v.y - a.y) * dy + (v.z - a.z) * dz) / (dx * dx + dy * dy + dz * dz)));
  return Math.hypot(v.x - a.x - t * dx, v.y - a.y - t * dy, v.z - a.z - t * dz);
}

export function upgradeShoulders(root, { widen = SHOULDER_WIDEN } = {}) {
  const mesh = root.getObjectByProperty('isSkinnedMesh', true);
  if (!mesh) throw new Error('Shoulder upgrade needs a skinned body');
  if (mesh.userData.shoulders) return mesh.userData.shoulders;
  const old = mesh.skeleton, bones = [...old.bones], inverses = old.boneInverses.map(m => m.clone());
  const find = name => { const i = bones.findIndex(b => b.name === name); if (i < 0) throw new Error(`Shoulder upgrade needs the ${name} bone`); return i; };
  const joint = i => new T.Vector3().setFromMatrixPosition(new T.Matrix4().copy(inverses[i]).invert());
  const chest = find('Chest');

  // 1. Collarbones. Existing bone numbers stay valid: the new bones go last.
  let added = 0;
  for (const side of ['-1', '1']) {
    if (bones.some(b => b.name === 'Clavicle' + side)) continue;
    const upper = bones[find('UpperArm' + side)], shoulder = joint(find('UpperArm' + side));
    const at = new T.Vector3(shoulder.x, shoulder.y, Number(side) * CLAVICLE_ROOT_Z);
    const clavicle = new T.Bone(); clavicle.name = 'Clavicle' + side;
    clavicle.position.copy(at).sub(joint(chest));
    bones[chest].add(clavicle); clavicle.add(upper); upper.position.copy(shoulder).sub(at);
    bones.push(clavicle); inverses.push(new T.Matrix4().makeTranslation(-at.x, -at.y, -at.z));
    added++;
  }
  if (added) {
    mesh.bind(new T.Skeleton(bones, inverses), mesh.bindMatrix);
    old.dispose();
    // Weights the generator's way: the four nearest bone lines, 1/(0.025+d)^9.
    const J = bones.map((_, i) => joint(i)), tip = (i, x, y, z) => J[i].clone().add(new T.Vector3(x, y, z));
    const lines = bones.map((b, i) => {
      const n = b.name, side = sideOf(n), s = Number(side);
      if (n === 'Pelvis') return [J[i], J[find('Chest')]];
      if (n === 'Chest') return [J[i], J[find('Neck')]];
      if (n === 'Neck') return [J[i], J[find('Head')]];
      if (n === 'Head') return [J[i], tip(i, 0, .36, 0)];
      if (n.startsWith('Clavicle')) return [J[i], J[find('UpperArm' + side)]];
      if (n.startsWith('UpperArm')) return [J[i], J[find('Forearm' + side)]];
      if (n.startsWith('Forearm')) return [J[i], J[find('Hand' + side)]];
      if (n.startsWith('Hand')) return [J[i], tip(i, .01, -.01, s * .14)];
      if (n.startsWith('Thigh')) return [J[i], J[find('Shin' + side)]];
      if (n.startsWith('Shin')) return [J[i], J[find('Foot' + side)]];
      if (n.startsWith('Foot')) return [J[i], tip(i, .18, -.06, 0)];
      throw new Error(`Shoulder upgrade does not know the ${n} bone`);
    });
    const g = mesh.geometry, p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const near = lines.map(([a, b], j) => [j, distanceToSegment(v, a, b)]).sort((a, b) => a[1] - b[1]).slice(0, 4)
        .map(([j, d]) => [j, 1 / Math.pow(.025 + d, 9)]);
      const sum = near.reduce((t, s) => t + s[1], 0);
      for (let j = 0; j < 4; j++) { si.array[i * 4 + j] = near[j][0]; sw.array[i * 4 + j] = near[j][1] / sum; }
    }
    si.needsUpdate = true; sw.needsUpdate = true;
  }

  // 2. Arm weight fades out from just outside the shoulder joint to just
  //    inside it; what the arm gives up goes to that side's collarbone.
  const g = mesh.geometry, p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  const arm = bones.map(() => null);
  for (const side of ['-1', '1']) {
    const shoulder = joint(find('UpperArm' + side)), axis = joint(find('Forearm' + side)).sub(shoulder).normalize(), to = find('Clavicle' + side);
    bones.forEach((b, i) => { if (/^(UpperArm|Forearm|Hand)/.test(b.name) && sideOf(b.name) === side) arm[i] = { shoulder, axis, to }; });
  }
  const v = new T.Vector3(); let changed = 0;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); let freed = 0, to = -1;
    for (let j = 0; j < 4; j++) {
      const a = arm[si.array[i * 4 + j]], w = sw.array[i * 4 + j];
      if (!a) continue;
      const keep = T.MathUtils.smoothstep(v.clone().sub(a.shoulder).dot(a.axis), -WEIGHT_INSIDE, WEIGHT_OUTSIDE);
      freed += w * (1 - keep); sw.array[i * 4 + j] = w * keep; to = a.to;
    }
    if (freed <= 1e-6) continue;
    let slot = -1, low = 0;
    for (let j = 0; j < 4; j++) { if (si.array[i * 4 + j] === to) slot = j; if (sw.array[i * 4 + j] < sw.array[i * 4 + low]) low = j; }
    if (slot < 0) { slot = low; freed += sw.array[i * 4 + low]; sw.array[i * 4 + low] = 0; si.array[i * 4 + low] = to; }
    sw.array[i * 4 + slot] += freed; changed++;
  }
  si.needsUpdate = true; sw.needsUpdate = true;

  // 3. Wider shoulders: a longer collarbone. The bind pose is left alone, so
  //    the existing skin stretches across the extra width.
  for (const side of ['-1', '1']) bones[find('UpperArm' + side)].position.z += Number(side) * widen;
  root.updateMatrixWorld(true);
  mesh.userData.shoulders = { widen, lift: SHOULDER_LIFT, collarbonesAdded: added, verticesReweighted: changed };
  return mesh.userData.shoulders;
}

// Tips one collarbone up to follow a raised arm. Call it after the arm is
// posed; the arm keeps its direction and the shoulder joint moves, so a pose
// that reaches for a target should solve the arm again afterwards.
// side is -1 or 1. Returns the lift in degrees (0 below shoulder height), or
// null when the body has no collarbone.
export function liftCollarbone(root, side, { max = SHOULDER_LIFT } = {}) {
  let clavicle = null, upper = null, fore = null;
  root.traverse(o => {
    if (o.name === 'Clavicle' + side) clavicle = o;
    else if (o.name === 'UpperArm' + side) upper = o;
    else if (o.name === 'Forearm' + side) fore = o;
  });
  if (!clavicle || !upper || !fore) return null;
  root.updateMatrixWorld(true);
  const chestQ = clavicle.parent.getWorldQuaternion(new T.Quaternion());
  const upperQ = upper.getWorldQuaternion(new T.Quaternion());
  const along = fore.getWorldPosition(new T.Vector3()).sub(upper.getWorldPosition(new T.Vector3())).normalize()
    .applyQuaternion(chestQ.clone().invert());
  const elevation = T.MathUtils.radToDeg(DOWN.angleTo(along));
  const lift = max * T.MathUtils.smoothstep(elevation, 90, 170);
  clavicle.quaternion.setFromAxisAngle(X, -Number(side) * T.MathUtils.degToRad(lift));
  upper.quaternion.copy(chestQ.multiply(clavicle.quaternion).invert().multiply(upperQ));
  root.updateMatrixWorld(true);
  return lift;
}
export function liftCollarbones(root, options) { return [-1, 1].map(side => liftCollarbone(root, side, options)); }
