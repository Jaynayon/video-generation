import fs from 'node:fs/promises';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DEFAULT_TRISUIT, TRISUITS, applyTrisuit} from './wardrobe.js';

const suit=process.argv[2]||DEFAULT_TRISUIT;
if(!TRISUITS[suit])throw Error(`Unknown trisuit: ${suit}`);
const data=await fs.readFile(new URL('../seamless-mara.glb',import.meta.url));
const gltf=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
applyTrisuit(gltf.scene,suit);
let mesh;
gltf.scene.traverse(object=>{if(object.isSkinnedMesh&&object.name==='MaraContinuous')mesh=object;});
if(!mesh)throw Error('No MaraContinuous mesh found');

const p=mesh.geometry.attributes.position,color=mesh.geometry.attributes.color;
const skinIndex=mesh.geometry.attributes.skinIndex,skinWeight=mesh.geometry.attributes.skinWeight;
const boneGroups=mesh.skeleton.bones.map(bone=>({
  torso:bone.name==='Pelvis'||bone.name==='Chest',
  upperArm:/^UpperArm/.test(bone.name),
  thigh:/^Thigh/.test(bone.name),
}));
const skin=new T.Color(0xa96340),covered={torso:0,upperArm:0,thigh:0};
const gate3Suit=suit==='video-003-mara'||suit==='video-003-kai';
let coveredVertices=0,skinColorLeaks=0;
for(let i=0;i<p.count;i++){
  const weights={torso:0,upperArm:0,thigh:0};
  for(let j=0;j<skinIndex.itemSize;j++){
    const group=boneGroups[skinIndex.array[i*skinIndex.itemSize+j]];
    const weight=skinWeight.array[i*skinWeight.itemSize+j];
    if(group?.torso)weights.torso+=weight;
    if(group?.upperArm)weights.upperArm+=weight;
    if(group?.thigh)weights.thigh+=weight;
  }
  const y=p.getY(i);
  const regions={
    torso:weights.torso>.18&&y<=.57,
    upperArm:weights.upperArm>.2&&(!gate3Suit||(y>-.055&&y<.48&&Math.abs(p.getZ(i))>.17&&Math.abs(p.getZ(i))<.32)),
    thigh:weights.thigh>.2&&y>=-.54,
  };
  const coveredHere=Object.values(regions).some(Boolean);
  for(const [region,isCovered] of Object.entries(regions))if(isCovered)covered[region]++;
  if(!coveredHere)continue;
  coveredVertices++;
  // A per-pixel suit paints fabric in the shader; its vertex colours are skin by design.
  if(!TRISUITS[suit].perPixel&&Math.abs(color.getX(i)-skin.r)<1e-4&&Math.abs(color.getY(i)-skin.g)<1e-4&&Math.abs(color.getZ(i)-skin.b)<1e-4)skinColorLeaks++;
}
const result={suit,perPixel:Boolean(TRISUITS[suit].perPixel),covered,coveredVertices,skinColorLeaks};
console.log(JSON.stringify(result,null,2));
if(skinColorLeaks)process.exitCode=1;
