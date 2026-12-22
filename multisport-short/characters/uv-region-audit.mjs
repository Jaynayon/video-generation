import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import fs from 'node:fs/promises';
import path from 'node:path';
const file=new URL('./seamless-mara.glb',import.meta.url),buf=await fs.readFile(file);
const gltf=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
let mesh;gltf.scene.traverse(o=>{if(o.isSkinnedMesh)mesh=o;});
const boneNames=mesh.skeleton.bones.map(b=>b.name);
const regionFor=n=>{if(/Pelvis|Chest/.test(n))return 'TORSO';if(/Neck|Head/.test(n))return 'NECK_HEAD';if(/UpperArm/.test(n))return `UPPERARM_${n.endsWith('-1')?'L':'R'}`;if(/Forearm/.test(n))return `FOREARM_${n.endsWith('-1')?'L':'R'}`;if(/Hand/.test(n))return `HAND_${n.endsWith('-1')?'L':'R'}`;if(/Thigh/.test(n))return `THIGH_${n.endsWith('-1')?'L':'R'}`;if(/Shin/.test(n))return `CALF_${n.endsWith('-1')?'L':'R'}`;if(/Foot/.test(n))return `FOOT_${n.endsWith('-1')?'L':'R'}`;return 'TORSO';};
const map=boneNames.map(regionFor),weights=mesh.geometry.attributes.skinWeight,indices=mesh.geometry.attributes.skinIndex,pos=mesh.geometry.attributes.position,index=mesh.geometry.index?.array;
const tris=index?index.length/3:pos.count/3,ids=[],counts={};
for(let t=0;t<tris;t++){const sums={};for(let q=0;q<3;q++){const vi=index?index[t*3+q]:t*3+q;for(let k=0;k<4;k++){const r=map[indices.getComponent(vi,k)];sums[r]=(sums[r]||0)+weights.getComponent(vi,k);}}const id=Object.entries(sums).sort((a,b)=>b[1]-a[1])[0][0];ids.push(id);counts[id]=(counts[id]||0)+1;}
const colors={TORSO:'#e74c3c',NECK_HEAD:'#f4d03f',UPPERARM_L:'#8e44ad',UPPERARM_R:'#3498db',FOREARM_L:'#16a085',FOREARM_R:'#2ecc71',HAND_L:'#e67e22',HAND_R:'#f39c12',THIGH_L:'#34495e',THIGH_R:'#9b59b6',CALF_L:'#1abc9c',CALF_R:'#d35400',FOOT_L:'#7f8c8d',FOOT_R:'#ecf0f1'};
const views=[['FRONT','+x'],['BACK','-x'],['RIGHT','+z'],['LEFT','-z']];let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="620" viewBox="0 0 1600 620"><rect width="1200" height="620" fill="#172431"/>`;
for(let v=0;v<3;v++){const [title,axis]=views[v],ox=v*400+200,oy=320,s=240;svg+=`<text x="${ox}" y="32" text-anchor="middle" fill="white" font-family="Arial" font-size="22">${title}</text>`;
 const project=vi=>{const x=pos.getX(vi),y=pos.getY(vi),z=pos.getZ(vi);return axis.endsWith('x')?[ox+(axis==='+x'?-z:z)*s,oy-y*s]:[ox+(axis==='-z'?-x:x)*s,oy-y*s];};
 for(let t=0;t<tris;t++){const pts=[];for(let q=0;q<3;q++){const vi=index?index[t*3+q]:t*3+q;pts.push(project(vi).join(','));}svg+=`<polygon points="${pts.join(' ')}" fill="${colors[ids[t]]}"/>`;}}
svg+='<g font-family="Arial" font-size="13">';let n=0;for(const [r,c] of Object.entries(colors)){const x=12+(n%4)*295,y=525+Math.floor(n/4)*22;svg+=`<rect x="${x}" y="${y-11}" width="13" height="13" fill="${c}"/><text x="${x+20}" y="${y}" fill="white">${r}: ${counts[r]||0} tris</text>`;n++;}svg+='</g></svg>';
const out=new URL('./uv-region-ids.svg',import.meta.url);await fs.writeFile(out,svg);await fs.writeFile(new URL('./uv-region-ids.json',import.meta.url),JSON.stringify({mesh:mesh.name,vertices:pos.count,triangles:tris,boneToRegion:Object.fromEntries(boneNames.map(n=>[n,regionFor(n)])),counts,triRegion:ids},null,2));console.log(JSON.stringify({out:out.pathname,counts}));



