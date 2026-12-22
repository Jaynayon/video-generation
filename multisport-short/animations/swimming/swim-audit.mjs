import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import fs from 'node:fs/promises';
import {prepareSwim,V} from './swim-rig.js';
const data=await fs.readFile(new URL('./seamless-mara.glb',import.meta.url));
const gltf=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
const s=prepareSwim(gltf.scene),p=s.body.geometry.attributes.position;
const probes=[];
for(const [meaning,bone,axis,angle,child,component,expected] of [
 ['Down-kick','Thigh1','z',1,'Shin1','x',1],
 ['Heel up','Shin1','z',-1,'Foot1','x',-1],
 ['Head right','Neck','y',-1,null,'z',1],
 ['Right side down','Chest','y',1,'UpperArm1','x',1]
]){
 s.reset();const point=()=>child?s.pos(s.get(child)):
  new T.Vector3(1,0,0).applyQuaternion(s.get(bone).getWorldQuaternion(new T.Quaternion()));
 const before=point();s.turn(s.get(bone),axis,angle);gltf.scene.updateMatrixWorld(true);
 const delta=point().sub(before)[component];probes.push({meaning,bone,axis,angle,component,delta,pass:Math.sign(delta)===expected});
}
s.reset();
const results=[];
for(const [type,angle] of [['shoulder',150],['shoulder',160],['shoulder',170],['shoulder',180],
 ['neck',-70],['spine',15],['hip',-15],['hip',30],['ankle',-40],['knee',-60]]){
 s.stressPose(type,angle);let min=Infinity,max=0;
 for(let i=0;i+1<p.count;i+=33){
  const a=new T.Vector3().fromBufferAttribute(p,i),b=new T.Vector3().fromBufferAttribute(p,i+1);
  const d=a.distanceTo(b);if(d<.002)continue;
  const ratio=s.body.getVertexPosition(i,V(0,0,0)).distanceTo(s.body.getVertexPosition(i+1,V(0,0,0)))/d;
  min=Math.min(min,ratio);max=Math.max(max,ratio);
 }
 results.push({type,angle,minEdgeRatio:min,maxEdgeRatio:max});
}
const report={source:'seamless-mara.glb',probes,limbProbes:s.rig.probes,results,
 bones:s.bones.map(b=>b.name),limitations:['No clavicles, toes, twist bones or separate spine chain in this GLB.',
 'Edge ratios are a whole-body sample, not a visual certification of skin quality.',
 'Ankle uses a foot bone only. Shoulder cap requires visual review.']};
await fs.writeFile(new URL('./swim-rig-audit.json',import.meta.url),JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
