// Stylized city 10K route inspired by BGC race coverage. The venue keeps a
// clear +X race axis and owns facades, curbs, route marks and finish structure.
export function buildBGCInspiredRoute(scene, R, { finishArch = true } = {}) {
  const T = R.THREE, root = new T.Group();
  root.name = 'BGCInspiredUrban10KRoute';
  scene.add(root);
  const mat = (color, roughness = .86, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const roadMat = mat(0x687d80, .96), curbMat = mat(0xd9c8a8), markMat = mat(0xf6eedc), ink = mat(0x264653);
  const add = (geometry, material, position, parent = root, name = '') => {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(...position); mesh.castShadow = true; mesh.receiveShadow = true;
    if (name) mesh.name = name;
    parent.add(mesh); return mesh;
  };
  const box = (size, material, position, parent = root, name = '') => add(new T.BoxGeometry(...size), material, position, parent, name);
  const ground = add(new T.PlaneGeometry(52, 24), mat(0xe7d6b7, .98), [0, -.10, 0]);
  ground.rotation.x = -Math.PI / 2; ground.userData.scenerySurface = 'stone'; ground.name = 'UrbanRouteGround';
  box([48, .10, 8.0], roadMat, [0, -.01, 0], root, '10K road');
  for (const side of [-1, 1]) {
    box([48, .14, .44], curbMat, [0, .06, side * 4.20], root, `curb ${side}`);
    box([48, .08, 1.75], mat(side < 0 ? 0xd6c8ae : 0xe1ceb0, .96), [0, .05, side * 5.20], root, `sidewalk ${side}`);
    box([48, .035, .08], markMat, [0, .055, side * 3.45], root, `road edge ${side}`);
  }
  for (let x = -22; x <= 22; x += 1.65) box([.82, .018, .085], markMat, [x, .055, 0], root, 'dashed lane mark');
  for (let x = -21; x <= 21; x += 5.5) {
    const dash = box([2.1, .018, .055], mat(0xb4c6c1), [x, .055, 1.65], root, 'subtle lane guide');
    dash.material = dash.material.clone(); dash.material.opacity = .62; dash.material.transparent = true;
  }

  const buildings = [
    { x: -17, w: 6.0, h: 6.4, d: 1.6, c: 0xd8b797, glass: 0x88aaa9 },
    { x: -9.7, w: 5.6, h: 4.8, d: 1.4, c: 0xe9d7b9, glass: 0x6f9c9d },
    { x: -2.8, w: 6.1, h: 7.2, d: 1.7, c: 0xc5b9a2, glass: 0x719295 },
    { x: 4.5, w: 6.0, h: 5.6, d: 1.5, c: 0xddc9a7, glass: 0x78a0a0 },
    { x: 12.0, w: 7.2, h: 8.2, d: 1.9, c: 0xb8bcae, glass: 0x64898d },
    { x: 21.0, w: 7.0, h: 5.0, d: 1.5, c: 0xe7c9a8, glass: 0x81a5a2 },
  ];
  for (const [index, b] of buildings.entries()) {
    const group = new T.Group(); group.position.set(b.x, 0, -12.4 - (index % 2) * .35); root.add(group);
    const facade = box([b.w, b.h, b.d], mat(b.c), [0, b.h / 2, 0], group, `painted facade ${index + 1}`);
    facade.userData.scenerySurface = index % 2 ? 'plaster' : 'stone';
    box([b.w + .18, .16, b.d + .12], mat(index % 2 ? 0x264653 : 0xe76f51), [0, b.h + .08, 0], group, 'roof cap');
    const cols = Math.max(2, Math.floor(b.w / 1.08)), rows = Math.max(2, Math.floor((b.h - .65) / 1.18));
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
      const x = -b.w * .39 + col * (b.w * .78 / Math.max(1, cols - 1));
      const y = .65 + row * 1.12;
      box([.55, .70, .035], mat(b.glass, .42, .05), [x, y, b.d / 2 + .023], group, 'city window');
      box([.60, .055, .045], mat(0xf2e5c9), [x, y - .39, b.d / 2 + .025], group, 'window sill');
    }
  }

  // A restrained planted median gives the city route a foreground layer without
  // blocking the athletes. Leaves and soil keep their own unoutlined materials.
  for (const x of [-14, -5, 5, 14, 22]) {
    const planter = new T.Group(); planter.position.set(x, 0, 5.8); root.add(planter);
    box([1.15, .44, .74], mat(0x988e79), [0, .22, 0], planter, 'concrete planter');
    box([.92, .10, .52], mat(0x766e5d), [0, .47, 0], planter, 'planter soil');
    const trunk = new T.Mesh(new T.CylinderGeometry(.055, .08, .75, 10), mat(0x8e725a)); trunk.position.set(0, .86, 0); trunk.castShadow = true; planter.add(trunk);
    const leaves = new T.Mesh(new T.SphereGeometry(.46, 16, 12), mat(x % 2 ? 0x829b7c : 0x71947d));
    leaves.position.set(0, 1.42, 0); leaves.scale.set(.90, 1.16, .88); leaves.castShadow = true; planter.add(leaves);
  }

  let arch = null;
  if (finishArch) {
    arch = new T.Group(); arch.name = 'Urban10KFinishArch'; arch.position.set(16, 0, 0); root.add(arch);
    const coral = mat(0xe76f51), cream = mat(0xfff4e0), dark = mat(0x264653);
    box([.34, 4.1, .38], coral, [0, 2.05, -3.55], arch, 'finish upright far');
    box([.34, 4.1, .38], coral, [0, 2.05, 3.55], arch, 'finish upright near');
    box([.40, .38, 7.35], dark, [0, 4.10, 0], arch, 'finish beam');
    box([.43, .15, 7.40], cream, [0, 3.85, 0], arch, 'finish trim');
    const face = new T.Mesh(new T.PlaneGeometry(4.4, .72), new T.MeshBasicMaterial({
      map: R.labelTexture('10K FINISH', { fg: '#FFF4E0', bg: '#264653', font: '900 92px Arial' }),
      side: T.DoubleSide,
    }));
    face.position.set(.22, 4.12, 0); face.rotation.y = Math.PI / 2; arch.add(face);
    for (let z = -2.7; z <= 2.7; z += 1.8) {
      const flag = box([.05, .35, .58], mat(z < 0 ? 0xe9c46a : 0x2a9d8f), [-.04, 3.50, z], arch, 'finish bunting');
      flag.rotation.x = -.20;
    }
  }
  return { root, road: root.getObjectByName('10K road'), finishArch: arch, buildings };
}
