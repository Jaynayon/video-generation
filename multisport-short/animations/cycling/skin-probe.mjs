import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import fs from 'node:fs/promises';
import {setupRig} from '../shared/mara-static-rig.js';
const d=await fs.readFile(new URL('../../characters/seamless-mara.glb',import.meta.url));
const g=await new GLTFLoader().parseAsync(d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength),'');
const r=setupRig(g.scene),bones=r.body.skeleton.bones,ready=new Map(bones.map(b=>[b,b.quaternion.clone()]));
const a=r.body.geometry.attributes,rows=[];
for(const [joint,angles] of [['Thigh1',[90,110,125,140]],['UpperArm1',[40,70,100]],['Forearm1',[60,90,120]],['Neck',[15,30,45]],['Chest',[-20,-40,-60]]]){
 const bone=r.get(joint),idx=bones.indexOf(bone);
 const axis=new T.Vector3(0,0,1).applyQuaternion(bone.getWorldQuaternion(new T.Quaternion()).invert());
 for(const angle of angles){
  for(const [b,q] of ready)b.quaternion.copy(q);
  bone.quaternion.multiply(new T.Quaternion().setFromAxisAngle(axis,angle*Math.PI/180));g.scene.updateMatrixWorld(true);
  const ratios=[];
  for(let i=0;i+2<a.position.count;i+=39){
   let weight=0;for(let k=0;k<4;k++)if(a.skinIndex.getComponent(i,k)===idx)weight+=a.skinWeight.getComponent(i,k);
   if(weight<.15||weight>.9)continue;
   const original=new T.Vector3().fromBufferAttribute(a.position,i).distanceTo(new T.Vector3().fromBufferAttribute(a.position,i+1));
   if(original<.001)continue;
   ratios.push(r.body.getVertexPosition(i,new T.Vector3()).distanceTo(r.body.getVertexPosition(i+1,new T.Vector3()))/original);
  }
  ratios.sort((a,b)=>a-b);
  rows.push({joint,angle,samples:ratios.length,p05:ratios[Math.floor(ratios.length*.05)],p95:ratios[Math.floor(ratios.length*.95)]});
 }
}
await fs.writeFile(new URL('./skin-probe.json',import.meta.url),JSON.stringify({rows,
 limitations:['Edge distortion is a screening metric. Visual pinching limits are unverified.','Chest is the sole trunk bone. Lumbar and thoracic motion cannot be isolated.']},null,2));
console.log('Skin probe saved');
