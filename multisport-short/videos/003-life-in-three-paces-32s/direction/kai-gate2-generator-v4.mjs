// Gate 2 derived copy of characters/seamless-athlete.mjs. Do not edit the approved source.
import * as T from 'three';
import {MarchingCubes} from 'three/addons/objects/MarchingCubes.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import fs from 'node:fs/promises';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const addClavicles=process.argv.includes('--clavicles');
const bones=[];
function joint(name,parent,point,end,kind){
 const b=new T.Bone();b.name=name;
 const p=V(...point),e=V(...end),i=bones.length;
 b.position.copy(p);if(parent>=0){b.position.sub(bones[parent].p);bones[parent].b.add(b);}
 bones.push({b,p,e,parent,kind});return i;
}
const pelvis=joint('Pelvis',-1,[0,-.08,0],[.02,.22,0],'suit');
const chest=joint('Chest',pelvis,[.02,.22,0],[.04,.53,0],'suit');
const neck=joint('Neck',chest,[.04,.53,0],[.05,.66,0],'skin');
const head=joint('Head',neck,[.05,.66,0],[.05,1.02,0],'head');
const sides=[];
for(const s of [-1,1]){
 const clav=addClavicles?joint('Clavicle'+s,chest,[.04,.46,s*.045],[.04,.46,s*.19],'suit'):chest;
 const upper=joint('UpperArm'+s,clav,[.04,.46,s*.21],[.05,.43,s*.52],'skin');
 const lower=joint('Forearm'+s,upper,[.05,.43,s*.52],[.07,.40,s*.82],'skin');
 const hand=joint('Hand'+s,lower,[.07,.40,s*.82],[.08,.39,s*.96],'skin');
 const thigh=joint('Thigh'+s,pelvis,[0,-.12,s*.105],[.015,-.55,s*.13],'suit');
 const shin=joint('Shin'+s,thigh,[.015,-.55,s*.13],[0,-.96,s*.13],'skin');
 const foot=joint('Foot'+s,shin,[0,-.96,s*.13],[.18,-1.02,s*.13],'shoe');
 sides.push({s,upper,lower,hand,thigh,shin,foot});
}
const capsules=[];
function cap(a,b,r1,r2){capsules.push({a:V(...a),b:V(...b),r1,r2});}
cap([0,-.10,0],[.02,.18,0],.155,.145);
cap([.02,.18,0],[.04,.43,0],.15,.17);
cap([.04,.45,0],[.05,.64,0],.079,.082);
for(const {s} of sides){
 cap([.04,.46,s*.17],[.05,.43,s*.52],.091,.069);
 cap([.05,.43,s*.52],[.07,.40,s*.82],.072,.053);
 cap([.07,.40,s*.82],[.08,.39,s*.96],.057,.048);
 cap([0,-.12,s*.105],[.015,-.55,s*.13],.111,.075);
 cap([.015,-.55,s*.13],[0,-.96,s*.13],.077,.048);
 cap([0,-.98,s*.13],[.17,-1.01,s*.13],.068,.055);
}
function segment(x,y,z,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
 const t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy+(z-a.z)*dz)/(dx*dx+dy*dy+dz*dz)));
 return [Math.hypot(x-a.x-t*dx,y-a.y-t*dy,z-a.z-t*dz),t];
}
function smoothMin(a,b,k){const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;}
function field(x,y,z){
 // Ellipsoids define the pelvis, rib cage and head; smooth union joins them.
 const ell=(cx,cy,cz,rx,ry,rz)=>(Math.hypot((x-cx)/rx,(y-cy)/ry,(z-cz)/rz)-1)*Math.min(rx,ry,rz);
 let d=ell(0,-.105,0,.16,.18,.218);
 d=smoothMin(d,ell(.025,.25,0,.153,.32,.214),.075);
 d=smoothMin(d,ell(.05,.84,0,.235,.245,.225),.055);
 for(const c of capsules){
  const [dist,t]=segment(x,y,z,c.a,c.b);
  d=smoothMin(d,dist-(c.r1+(c.r2-c.r1)*t),.035);
 }
 return d;
}
const n=90,extent=1.30;
const mc=new MarchingCubes(n,new T.MeshStandardMaterial(),false,false,120000);
mc.isolation=0;
for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 mc.field[x+y*n+z*n*n]=-field((x/n*2-1)*extent,(y/n*2-1)*extent,(z/n*2-1)*extent);
}
mc.update();
const count=mc.geometry.drawRange.count;
if(!count||count>=360000)throw Error('Surface extraction exceeded capacity');
const src=mc.geometry.attributes,positions=new Float32Array(count*3),normals=new Float32Array(count*3);
const indices=new Uint16Array(count*4),weights=new Float32Array(count*4),colors=new Float32Array(count*3),uvs=new Float32Array(count*2);
const teal=new T.Color(0x17b0a4),ink=new T.Color(0x2b394d),skin=new T.Color(0x7c4b35);
for(let i=0;i<count;i++){
 const x=src.position.getX(i)*extent,y=src.position.getY(i)*extent,z=src.position.getZ(i)*extent;
 positions.set([x,y,z],i*3);normals.set([src.normal.getX(i),src.normal.getY(i),src.normal.getZ(i)],i*3);
 uvs.set([Math.atan2(z,x)/(Math.PI*2)+.5,(y+1.12)/2.18],i*2);
 const candidates=bones.map((b,j)=>{const [d]=segment(x,y,z,b.p,b.e);return [j,d];}).sort((a,b)=>a[1]-b[1]);
 const scores=candidates.slice(0,4).map(([j,d])=>[j,1/Math.pow(.025+d,9)]);
 const sum=scores.reduce((v,s)=>v+s[1],0);
 for(let j=0;j<4;j++){indices[i*4+j]=scores[j][0];weights[i*4+j]=scores[j][1]/sum;}
 // Default is the new white and ink race trisuit; other wardrobe presets are
 // applied at runtime by characters/wardrobe/wardrobe.js.
 let c=y<-.95?new T.Color(0xf8f2e4):y>.62||Math.abs(z)>.245?skin:y<-.57?skin:y<-.035?new T.Color(0x182536):new T.Color(0xf8f2e4);
 // Restore the latest approved white race suit with ink chest bands and restrained team accents.
 const torso=y>-.035&&y<.53;
 if(torso&&Math.abs(z)<.19&&((y>.285&&y<.315)||(y>.355&&y<.385)))c.set(0x182536);
 if(torso&&Math.abs(Math.abs(z)-.19)<.012)c.set(0x17b0a4);
 if(torso&&y>.43&&Math.abs(z)>.12&&Math.abs(z)<.20)c.set(0xf9604b);
 colors.set([c.r,c.g,c.b],i*3);
}

// Gate 2 short-term suit fix: one opaque color per triangle, so no zone-border interpolation.
const suitTeal=new T.Color(0x2a9d8f),suitCoral=new T.Color(0xe76f51),suitInk=new T.Color(0x264653),suitCream=new T.Color(0xfff4e0),suitGold=new T.Color(0xe9c46a);
for(let tri=0;tri<count;tri+=3){
 let x=0,y=0,z=0;
 for(let q=0;q<3;q++){
  const vi=tri+q;x+=positions[vi*3]/3;y+=positions[vi*3+1]/3;z+=positions[vi*3+2]/3;
 }
 let c;
 // Bind-pose masks make garment coverage independent of changing joint weights.
 // The horizontal hem and short leg bands follow the continuous body surface.
 if(y>-.055&&y<.61&&Math.abs(z)<.32){
  c=suitInk;
  if(Math.abs(z)>.17&&y<.48)c=suitCoral;
  if(x>.125&&y>.285&&y<.345&&Math.abs(z)<.16)c=suitTeal;
 }else if(y<=-.055&&y>-.58&&Math.abs(z)<.22)c=suitInk;
 else if(y<-.95&&x>-.04){
  c=suitCream;
  if(x>.105&&Math.abs(z)<.065)c=suitCoral;
 }
 if(c)for(let q=0;q<3;q++)colors.set([c.r,c.g,c.b],(tri+q)*3);
}

const geo=new T.BufferGeometry();
geo.setAttribute('position',new T.BufferAttribute(positions,3));
geo.setAttribute('normal',new T.BufferAttribute(normals,3));geo.normalizeNormals();
geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
geo.setAttribute('uv',new T.BufferAttribute(uvs,2));
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.85});
const mesh=new T.SkinnedMesh(geo,mat);mesh.name='KaiContinuousGate2V4';mesh.scale.y=1.05;
const scene=new T.Scene();scene.add(mesh);mesh.add(bones[0].b);scene.updateMatrixWorld(true);
mesh.bind(new T.Skeleton(bones.map(b=>b.b)));
// Small accessories attach to the head bone.
function oval(color,pos,scale){
 const m=new T.Mesh(new T.SphereGeometry(1,32,24),new T.MeshStandardMaterial({color,roughness:.84}));
 m.position.copy(V(...pos).sub(bones[head].p));m.scale.set(...scale);bones[head].b.add(m);
}
oval(0x253443,[.018,.956,0],[.231,.148,.226]);
oval(0x253443,[-.186,.93,0],[.105,.12,.15]);
for(const s of [-1,1])oval(0x2b394d,[.255,.85,s*.087],[.022,.033,.027]);
const poses={
 run:{upper:[V(.7,.5,-.1),V(-.7,-.55,.1)],lower:[V(.8,.5,0),V(.1,.9,0)],thigh:[V(-.8,-.6,0),V(.8,-.6,0)],shin:[V(-.4,.9,0),V(-.3,-1,0)]},
 swim:{upper:[V(-.8,.3,-.2),V(.9,.1,.1)],lower:[V(-.3,.9,0),V(1,0,0)],thigh:[V(-.5,-1,0),V(-.5,-1,0)],shin:[V(-.2,-1,0),V(-.3,-1,0)]},
 cycle:{upper:[V(.6,-.8,0),V(.6,-.8,0)],lower:[V(1,-.2,0),V(1,-.2,0)],thigh:[V(.8,-.55,0),V(.4,-1,0)],shin:[V(-.7,-.7,0),V(-.5,-1,0)]}
};
function pose(name,phase=0){
 for(const b of bones)b.b.quaternion.identity();
 const p=poses[name];
 if(name==='run')bones[chest].b.rotation.z=-.28;
 if(name==='swim')bones[0].b.rotation.z=-Math.PI/2;
 if(name==='cycle')bones[chest].b.rotation.z=-.8;
 scene.updateMatrixWorld(true);
 for(let k=0;k<2;k++)for(const type of ['upper','lower','thigh','shin']){
  const b=bones[sides[k][type]],rest=b.e.clone().sub(b.p).normalize();
  // Targets are expressed in the unrotated body frame.
  const target=p[type][k].clone();
  const a=phase*2*Math.PI,sign=k===0?1:-1;
  if(name==='run'){
   if(type==='thigh')target.set(sign*.85*Math.cos(a),-1,0);
   if(type==='shin')target.set(-.2-sign*.55*Math.sin(a),-1,0);
   if(type==='upper')target.set(-sign*.85*Math.cos(a),-1,0);
   if(type==='lower')target.set(.8-sign*.35*Math.cos(a),.35,0);
  }else if(name==='swim'){
   if(type==='upper'||type==='lower'){
    const t=a+(k?Math.PI:0)+(type==='lower'?-.35:0);
    target.set(Math.cos(t),-Math.sin(t),k?.18:-.18);
   }
   if(type==='thigh'||type==='shin')target.set(-.2-sign*.18*Math.sin(a),-1,0);
  }else{
   const t=a+(k?Math.PI:0);
   if(type==='thigh')target.set(.65+.40*Math.cos(t),-.75+.32*Math.sin(t),0);
   if(type==='shin')target.set(-.55+.40*Math.cos(t),-.85-.25*Math.sin(t),0);
  }
  target.normalize();
  if(name==='swim')target.applyQuaternion(bones[0].b.quaternion);
  const parentQ=b.b.parent.getWorldQuaternion(new T.Quaternion()).invert();
  target.applyQuaternion(parentQ);
  b.b.quaternion.setFromUnitVectors(rest,target);
  scene.updateMatrixWorld(true);
 }
}
const clips=[];
for(const name of Object.keys(poses)){
 const samples=bones.map(()=>[]),times=[];
 for(let f=0;f<=48;f++){
  pose(name,f/48);times.push(f/24);
  bones.forEach(({b},j)=>{
   const q=b.quaternion.toArray(),prev=samples[j].slice(-4);
   if(prev.length&&q.reduce((s,v,k)=>s+v*prev[k],0)<0)for(let k=0;k<4;k++)q[k]*=-1;
   samples[j].push(...q);
  });
 }
 clips.push(new T.AnimationClip(name,2,bones.map(({b},j)=>new T.QuaternionKeyframeTrack(b.name+'.quaternion',times,samples[j]))));
}
for(const b of bones)b.b.quaternion.identity();scene.updateMatrixWorld(true);
globalThis.FileReader=class{
 readAsArrayBuffer(blob){blob.arrayBuffer().then(x=>{this.result=x;this.onloadend?.();});}
 readAsDataURL(blob){blob.arrayBuffer().then(x=>{this.result='data:'+blob.type+';base64,'+Buffer.from(x).toString('base64');this.onloadend?.();});}
};
const glb=await new GLTFExporter().parseAsync(scene,{binary:true,animations:clips});
const out=new URL('./kai-gate2-v4.glb',import.meta.url);
await fs.writeFile(out,Buffer.from(glb));
console.log('Saved seamless-mara.glb',count,'vertices');




