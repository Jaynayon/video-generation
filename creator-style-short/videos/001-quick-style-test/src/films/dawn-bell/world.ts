// Original dawn greenhouse set for the 7-second test. All motion is driven by film.ts.
import * as THREE from 'three';
import { boxUVs, canvasTexture, paint, planeUVs } from '../../engine/paint';
import { rng } from '../../engine/util';

const R = rng(207);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const MARK = V(-1.25, 0, 1.75);
export const LAMP = V(-0.45, 1.25, 0.42);
export const SUN_DIR = V(-0.35, 0.78, 0.52).normalize();
export const MOON_DIR = V(0.25, 0.52, -0.8).normalize();
export const MOON_SKY = V(-0.2, 0.35, -0.91).normalize();

function mesh(g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], parent: THREE.Object3D, x = 0, y = 0, z = 0, shadow = true) {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = shadow;
  o.receiveShadow = true;
  parent.add(o);
  return o;
}

function box(w: number, h: number, d: number, m: THREE.Material | THREE.Material[], parent: THREE.Object3D, x: number, y: number, z: number) {
  const g = new THREE.BoxGeometry(w, h, d);
  boxUVs(g, w, h, d, R);
  return mesh(g, m, parent, x, y, z);
}

export interface World {
  lampLight: THREE.PointLight;
  lampGlass: THREE.MeshStandardMaterial;
  windowGlass: THREE.MeshStandardMaterial;
  bellPivot: THREE.Group;
  sun: THREE.Group;
  seed: THREE.Mesh;
  sprout: THREE.Group;
}

export function buildWorld(scene: THREE.Scene): World {
  const root = new THREE.Group();
  scene.add(root);

  // Dark plum timber floor and teal plaster walls set a cool stage for the warm dawn props.
  const floor = new THREE.PlaneGeometry(14, 14);
  planeUVs(floor, 14, 14);
  floor.rotateX(-Math.PI / 2);
  mesh(floor, paint('wood', { base: '#493548', seed: 71, rough: 0.9, bump: 0.7 }), root, 0, 0, 0, false);
  box(9, 5.4, 0.24, paint('plaster', { base: '#2c5b61', seed: 72, rough: 0.95, bump: 0.35 }), root, 0, 2.7, -3.45);

  // Three tall greenhouse panes and a light timber grid.
  const windowGlass = new THREE.MeshStandardMaterial({ color: '#72a9a3', emissive: '#39796f', emissiveIntensity: 0.28, roughness: 0.22, metalness: 0.08, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
  const frame = new THREE.MeshStandardMaterial({ color: '#d39b69', roughness: 0.72 });
  for (const x of [-2.75, 0, 2.75]) {
    mesh(new THREE.PlaneGeometry(2.45, 3.8), windowGlass, root, x, 2.75, -3.27, false);
    box(0.085, 3.95, 0.1, frame, root, x - 1.25, 2.75, -3.18);
    box(0.085, 3.95, 0.1, frame, root, x + 1.25, 2.75, -3.18);
    box(2.55, 0.085, 0.1, frame, root, x, 0.8, -3.18);
    box(2.55, 0.085, 0.1, frame, root, x, 4.7, -3.18);
  }
  for (const y of [1.85, 2.85, 3.85]) box(8.2, 0.045, 0.08, frame, root, 0, y, -3.16);

  // Curved greenhouse ribs give the travelling camera a strong parallax line.
  for (const z of [-2.5, -0.7, 1.1]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const a = (Math.PI * i) / 20;
      pts.push(V(Math.cos(a) * 4.1, 1.75 + Math.sin(a) * 3.15, z));
    }
    const rib = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.045, 6, false);
    mesh(rib, frame, root, 0, 0, 0, false);
  }

  // Work table and a tiny brass bell.
  const tableWood = paint('wood', { base: '#74533f', seed: 73, rough: 0.83, bump: 0.3 });
  box(2.2, 0.14, 1.25, tableWood, root, -0.45, 1.02, 0.45);
  for (const x of [-1.4, 0.5]) for (const z of [0.03, 0.87]) box(0.12, 1.0, 0.12, frame, root, x, 0.5, z);
  const bellPivot = new THREE.Group();
  bellPivot.position.copy(LAMP);
  bellPivot.scale.setScalar(0.7);
  root.add(bellPivot);
  const bellGlass = new THREE.MeshStandardMaterial({ color: '#dca44f', emissive: '#9d5b25', emissiveIntensity: 0.2, metalness: 0.55, roughness: 0.46 });
  const bellProfile = [
    new THREE.Vector2(0.045, 0.25), new THREE.Vector2(0.075, 0.22), new THREE.Vector2(0.085, 0.13),
    new THREE.Vector2(0.13, 0.02), new THREE.Vector2(0.19, -0.10), new THREE.Vector2(0.22, -0.16),
  ];
  mesh(new THREE.LatheGeometry(bellProfile, 16), bellGlass, bellPivot);
  const rim = mesh(new THREE.TorusGeometry(0.21, 0.018, 8, 24), bellGlass, bellPivot, 0, -0.16, 0);
  rim.rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 12), frame, bellPivot, 0, 0.31, 0);
  mesh(new THREE.SphereGeometry(0.06, 12, 8), frame, bellPivot, 0, 0.4, 0);
  mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.08, 8), frame, bellPivot, 0, -0.05, 0);
  mesh(new THREE.SphereGeometry(0.035, 10, 8), frame, bellPivot, 0, -0.1, 0);
  const lampLight = new THREE.PointLight('#ffc979', 0, 5, 2);
  lampLight.position.copy(LAMP).add(V(0, 0.05, 0));
  scene.add(lampLight);

  // A warm, simple sun disc with an original sleepy face.
  const sun = new THREE.Group();
  root.add(sun);
  const sunMat = new THREE.MeshStandardMaterial({ color: '#f3b561', emissive: '#f3a94d', emissiveIntensity: 1.0, roughness: 0.52 });
  mesh(new THREE.SphereGeometry(0.44, 24, 16), sunMat, sun);
  const faceTex = canvasTexture(256, 256, (c) => {
    c.clearRect(0, 0, 256, 256);
    c.strokeStyle = '#634653'; c.lineWidth = 11; c.lineCap = 'round';
    c.beginPath(); c.moveTo(74, 119); c.quadraticCurveTo(91, 103, 108, 119); c.stroke();
    c.beginPath(); c.moveTo(148, 119); c.quadraticCurveTo(165, 103, 182, 119); c.stroke();
    c.fillStyle = '#a95c50'; c.beginPath(); c.arc(128, 159, 15, 0, Math.PI * 2); c.fill();
  });
  const face = mesh(new THREE.CircleGeometry(0.29, 32), new THREE.MeshBasicMaterial({ map: faceTex, transparent: true, depthWrite: false }), sun, 0, 0, 0.425, false);
  face.position.z = 0.425;
  sun.visible = false;

  // Seed pot, seed and a sprout that scales up after the landing.
  const potMat = paint('plaster', { base: '#b86b55', seed: 74, rough: 0.82, bump: 0.25 });
  mesh(new THREE.CylinderGeometry(0.34, 0.25, 0.45, 12), potMat, root, 0.58, 0.28, 1.65);
  mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 12), new THREE.MeshStandardMaterial({ color: '#3c313c', roughness: 1 }), root, 0.58, 0.52, 1.65);
  const seed = mesh(new THREE.IcosahedronGeometry(0.12, 1), new THREE.MeshStandardMaterial({ color: '#f3c36f', emissive: '#bd7c37', emissiveIntensity: 0.55, roughness: 0.42 }), root, 0.58, 2.2, 1.65);
  seed.visible = false;
  const sprout = new THREE.Group();
  sprout.position.set(0.58, 0.54, 1.65);
  root.add(sprout);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.045, 0.72, 8), new THREE.MeshStandardMaterial({ color: '#68a177', roughness: 0.8 }));
  stem.position.y = 0.36; sprout.add(stem);
  const leafMat = new THREE.MeshStandardMaterial({ color: '#88ba79', roughness: 0.72 });
  const leafA = mesh(new THREE.SphereGeometry(0.18, 12, 8), leafMat, sprout, -0.13, 0.48, 0); leafA.scale.set(1.5, 0.56, 0.62); leafA.rotation.z = -0.4;
  const leafB = mesh(new THREE.SphereGeometry(0.18, 12, 8), leafMat, sprout, 0.14, 0.6, 0); leafB.scale.set(1.5, 0.56, 0.62); leafB.rotation.z = 0.4;
  sprout.scale.y = 0.02;

  // A daybed beside the warm window, sized for the sun disc.
  const bed = paint('wood', { base: '#536b68', seed: 75, rough: 0.82, bump: 0.2 });
  box(1.05, 0.14, 0.62, bed, root, 2.2, 0.42, -1.8);
  for (const x of [1.78, 2.62]) box(0.08, 0.72, 0.08, frame, root, x, 0.34, -1.8);
  box(0.3, 0.12, 0.42, new THREE.MeshStandardMaterial({ color: '#e7b96f', roughness: 0.9 }), root, 2.45, 0.55, -1.8);
  box(0.94, 0.08, 0.44, new THREE.MeshStandardMaterial({ color: '#765878', roughness: 0.9 }), root, 2.2, 0.54, -1.8);

  // A few seed jars and a brass clock face make the far wall readable on the pull.
  const jar = new THREE.MeshStandardMaterial({ color: '#76a8a1', roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.72 });
  for (const [x, color] of [[-2.5, '#e4b76d'], [-1.8, '#a6bd7c'], [0.2, '#d58a67']] as [number, string][]) {
    const jm = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
    mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.38, 12), jar, root, x, 0.98, -2.95);
    mesh(new THREE.SphereGeometry(0.09, 10, 8), jm, root, x, 1.17, -2.95);
  }
  const clock = mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshStandardMaterial({ color: '#dca86b', roughness: 0.7 }), root, 0, 3.78, -3.22, false);
  mesh(new THREE.BoxGeometry(0.025, 0.22, 0.025), frame, root, 0.08, 3.83, -3.18, false);
  mesh(new THREE.BoxGeometry(0.2, 0.025, 0.025), frame, root, -0.02, 3.72, -3.18, false);

  return { lampLight, lampGlass: bellGlass, windowGlass, bellPivot, sun, seed, sprout };
}
