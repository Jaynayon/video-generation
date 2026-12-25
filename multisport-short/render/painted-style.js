import * as THREE from 'three';

export const PAINTED_SCENERY = Object.freeze({
  id: 'painted-scenery-study-v1',
  textureRepeat: 1,
  bumpScale: 0.025,
  ink: 0x264653,
  outlineThickness: 0.008,
  outlineOpacity: 0.72,
});

const textureCache = new Map();

function makeTexture(surface, colorSpace) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, 256, 256);
  const random = (() => {
    let state = surface.split('').reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
    return () => ((state = (Math.imul(state ^ (state >>> 15), 2246822519) + 3266489917) >>> 0) / 4294967296);
  })();

  if (surface === 'bark' || surface === 'wood') {
    context.strokeStyle = 'rgba(95,67,43,.48)';
    context.lineWidth = 2;
    for (const y of [0, 64, 128, 192, 255]) {
      context.beginPath(); context.moveTo(0, y); context.lineTo(256, y); context.stroke();
    }
    for (let i = 0; i < 28; i++) {
      const y = random() * 256, phase = random() * Math.PI * 2;
      context.strokeStyle = `rgba(105,76,51,${0.12 + random() * 0.2})`;
      context.lineWidth = 1 + random() * 2;
      context.beginPath();
      for (let x = 0; x <= 256; x += 8) {
        const py = y + Math.sin(x * 0.035 + phase) * 2 + Math.sin(x * 0.011 + phase) * 2;
        if (x === 0) context.moveTo(x, py); else context.lineTo(x, py);
      }
      context.stroke();
    }
  } else if (surface === 'roof') {
    for (let row = 0; row < 8; row++) {
      const y = row * 32;
      const offset = row % 2 ? -16 : 0;
      context.strokeStyle = 'rgba(91,62,54,.42)'; context.lineWidth = 2;
      context.beginPath(); context.moveTo(0, y); context.lineTo(256, y); context.stroke();
      for (let x = offset; x < 288; x += 32) {
        context.beginPath(); context.moveTo(x, y); context.quadraticCurveTo(x + 16, y + 5, x + 32, y);
        context.stroke();
      }
    }
  } else if (surface === 'plaster' || surface === 'stone' || surface === 'clay') {
    for (let i = 0; i < 240; i++) {
      const x = random() * 256, y = random() * 256, r = 1 + random() * 6;
      context.fillStyle = `rgba(104,83,63,${0.035 + random() * 0.08})`;
      context.beginPath(); context.ellipse(x, y, r * 1.4, r, random() * Math.PI, 0, Math.PI * 2); context.fill();
    }
    if (surface === 'stone') {
      context.strokeStyle = 'rgba(94,77,62,.25)'; context.lineWidth = 2;
      for (const y of [0, 64, 128, 192, 255]) {
        const offset = y % 128 ? 0 : 32;
        context.beginPath(); context.moveTo(0, y); context.lineTo(256, y); context.stroke();
        for (let x = offset; x < 256; x += 64) { context.beginPath(); context.moveTo(x, y - 32); context.lineTo(x, y); context.stroke(); }
      }
    }
  } else if (surface === 'foliage') {
    for (let i = 0; i < 110; i++) {
      const x = random() * 256, y = random() * 256;
      context.fillStyle = `rgba(47,91,61,${0.04 + random() * 0.12})`;
      context.beginPath(); context.ellipse(x, y, 2 + random() * 5, 1.5 + random() * 3, random() * Math.PI, 0, Math.PI * 2); context.fill();
    }
  } else if (surface === 'fabric') {
    context.strokeStyle = 'rgba(95,77,59,.13)'; context.lineWidth = 1;
    for (let p = -256; p < 512; p += 10) { context.beginPath(); context.moveTo(p, 0); context.lineTo(p + 256, 256); context.stroke(); }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(PAINTED_SCENERY.textureRepeat, PAINTED_SCENERY.textureRepeat);
  texture.colorSpace = colorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function getTexture(surface, colorSpace) {
  const key = `${surface}:${colorSpace}`;
  if (!textureCache.has(key)) textureCache.set(key, makeTexture(surface, colorSpace));
  return textureCache.get(key);
}

function makeOutlineMaterial() {
  const material = new THREE.MeshBasicMaterial({
    color: PAINTED_SCENERY.ink,
    side: THREE.BackSide,
    transparent: true,
    opacity: PAINTED_SCENERY.outlineOpacity,
    depthWrite: false,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSceneryOutline = { value: PAINTED_SCENERY.outlineThickness };
    shader.vertexShader = `uniform float uSceneryOutline;\n${shader.vertexShader}`.replace(
      '#include <skinning_vertex>',
      `#include <skinning_vertex>
#ifdef USE_INSTANCING
float sceneryScale = length(mat3(instanceMatrix) * normal);
transformed += normalize(normal) * uSceneryOutline / max(sceneryScale, 0.001);
#else
transformed += normalize(normal) * uSceneryOutline;
#endif`,
    );
  };
  material.customProgramCacheKey = () => 'painted-scenery-outline-v2';
  return material;
}

function makeOutlineShell(source, material) {
  const shell = source.isInstancedMesh
    ? new THREE.InstancedMesh(source.geometry, material, source.count)
    : new THREE.Mesh(source.geometry, material);
  shell.position.copy(source.position);
  shell.quaternion.copy(source.quaternion);
  shell.scale.copy(source.scale);
  if (source.isInstancedMesh) {
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < source.count; i++) {
      source.getMatrixAt(i, matrix);
      shell.setMatrixAt(i, matrix);
    }
    shell.instanceMatrix.needsUpdate = true;
  }
  shell.frustumCulled = false;
  shell.userData.isSceneryOutline = true;
  return shell;
}

export function applyPaintedScenery(root) {
  const entries = [];
  root.traverse((object) => {
    if (!object.isMesh || !object.userData.scenerySurface) return;
    entries.push(object);
  });
  const outlined = [];
  const outlineMaterial = makeOutlineMaterial();
  for (const object of entries) {
    const surface = object.userData.scenerySurface;
    const source = Array.isArray(object.material) ? object.material[0] : object.material;
    if (source && !source.transparent) {
      const material = source.clone();
      material.map = getTexture(surface, THREE.SRGBColorSpace);
      material.bumpMap = getTexture(surface, THREE.NoColorSpace);
      material.bumpScale = PAINTED_SCENERY.bumpScale;
      material.roughness = Math.max(0.78, material.roughness || 0.85);
      material.needsUpdate = true;
      object.material = material;
      outlined.push(object);
      object.parent.add(makeOutlineShell(object, outlineMaterial));
    }
  }
  return { meshes: outlined.length, objects: outlined, preset: PAINTED_SCENERY.id };
}
