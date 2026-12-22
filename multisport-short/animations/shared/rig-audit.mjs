import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import fs from 'node:fs/promises';
const data=await fs.readFile(new URL('./seamless-mara.glb',import.meta.url));
const gltf=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
const scene=gltf.scene;scene.updateMatrixWorld(true);
const meshes=[];scene.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o);});
if(meshes.length!==1)throw Error('Expected one skinned body');
const mesh=meshes[0],bones=mesh.skeleton.bones;
const round=x=>Math.round(x*10000)/10000;
const pos=b=>b.getWorldPosition(new T.Vector3());
const quat=b=>b.getWorldQuaternion(new T.Quaternion());
const tree=bones.map(b=>({name:b.name,parent:b.parent?.isBone?b.parent.name:null,
 position:pos(b).toArray().map(round),quaternion:quat(b).toArray().map(round),
 length:round(Math.max(0,...b.children.filter(c=>c.isBone).map(c=>pos(c).distanceTo(pos(b)))))}));
const p=mesh.geometry.attributes.position;
let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],ball=[];
for(let i=0;i<p.count;i++){
 const v=new T.Vector3().fromBufferAttribute(p,i);
 for(let j=0;j<3;j++){min[j]=Math.min(min[j],v.getComponent(j));max[j]=Math.max(max[j],v.getComponent(j));}
 if(v.y<-.95&&v.x>.09&&v.z>0)ball.push(v);
}
const bounds=new T.Box3().setFromObject(scene,true);
const find=n=>bones.find(b=>b.name===n);
const report={bodyBounds:{min:min.map(round),max:max.map(round),height:round(max[1]-min[1])},
 tree,measurements:{heightIncludingAccessories:round(bounds.max.y-bounds.min.y),ankleToSole:round(pos(find('Foot1')).y-min[1]),
 hipHalfWidth:round(Math.abs(pos(find('Thigh1')).z)),hipHeight:round(pos(find('Thigh1')).y-min[1]),
 sternumHeight:round(pos(find('Chest')).y-min[1]),
 approximateBallPoint:ball.length?[0,1,2].map(j=>round(ball.reduce((s,v)=>s+v.getComponent(j),0)/ball.length)):null},
 limitations:['No clavicle, toe or twist bones','Arms rest laterally in a T-like pose','Body bounds exclude hair and eyes; crown height needs accessory bounds']};
await fs.writeFile(new URL('./rig-audit.json',import.meta.url),JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
