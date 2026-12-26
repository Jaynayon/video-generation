import {FONT_FAMILIES,TEXT_COLORS} from '../../render/text-style.js';

// Reusable race-event dressing: numbered bibs and a 10K benchmark board.
function eventTexture(T, { header, value, footer = '' }) {
  const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 512;
  const g = canvas.getContext('2d');
  g.fillStyle = TEXT_COLORS.cream; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = TEXT_COLORS.ink; g.fillRect(0, 0, 1024, 92);
  g.fillStyle = TEXT_COLORS.cream; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 46px ${FONT_FAMILIES.body}`; g.fillText(header, 512, 48, 960);
  g.fillStyle = TEXT_COLORS.coral; g.font = `700 168px ${FONT_FAMILIES.display}`; g.fillText(value, 512, 278, 930);
  g.fillStyle = TEXT_COLORS.ink; g.font = `700 42px ${FONT_FAMILIES.body}`; g.fillText(footer, 512, 452, 940);
  const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace; texture.anisotropy = 8; return texture;
}

export function attachRaceBib(character, R, { header = 'BGC 10K', value = '047', footer = 'RACE BIB' } = {}) {
  const T = R.THREE, chest = character.getObjectByName('Chest');
  if (!chest) throw new Error('Race bib needs the character Chest bone');
  const group = new T.Group(); group.name = 'Attached10KBib';
  character.updateMatrixWorld(true);
  const rootQ=character.getWorldQuaternion(new T.Quaternion()),forward=new T.Vector3(1,0,0).applyQuaternion(rootQ).normalize();
  const anchor=chest.getWorldPosition(new T.Vector3()).addScaledVector(forward,.23).add(new T.Vector3(0,.08,0));
  const chestQ=chest.getWorldQuaternion(new T.Quaternion());
  group.position.copy(chest.worldToLocal(anchor));
  group.quaternion.copy(chestQ.invert().multiply(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),forward)));
  chest.add(group);
  const backing = new T.Mesh(new T.PlaneGeometry(.30, .35), new T.MeshStandardMaterial({ color: 0xfff4e0, roughness: .92 }));
  backing.position.z = -.012; group.add(backing);
  const face = new T.Mesh(new T.PlaneGeometry(.278, .326), new T.MeshBasicMaterial({ map: eventTexture(T, { header, value, footer }) }));
  face.position.z = .002; face.renderOrder = 3; group.add(face);
  group.userData.boneAnchor = 'Chest'; group.userData.bibDimensions = [.30, .35];
  return group;
}

export function addRaceRecordBoard(scene, R, {
  position = [.2, 3.12, -2.3], scale = .78, header = '2012  •  10K PB', value = '47 MIN', footer = 'COACH RIO PACING',
} = {}) {
  const T = R.THREE, group = new T.Group(); group.name = '2012TenKPersonalBestBoard';
  group.position.set(...position); group.scale.setScalar(scale); scene.add(group);
  const frame = new T.MeshStandardMaterial({ color: 0x264653, roughness: .80 });
  const panel = new T.Mesh(new T.BoxGeometry(2.35, 1.08, .10), frame); panel.castShadow = true; panel.receiveShadow = true; group.add(panel);
  const face = new T.Mesh(new T.PlaneGeometry(2.22, .94), new T.MeshBasicMaterial({ map: eventTexture(T, { header, value, footer }) }));
  face.position.z = .056; group.add(face);
  for (const x of [-.92, .92]) {
    const foot = new T.Mesh(new T.BoxGeometry(.11, .78, .11), frame); foot.position.set(x, -.91, 0); foot.castShadow = true; group.add(foot);
  }
  group.userData.raceEventProp = '10k-personal-best-board';
  return group;
}
