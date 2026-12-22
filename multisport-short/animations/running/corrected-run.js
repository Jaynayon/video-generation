import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {setupRig,keys} from '../shared/mara-static-rig.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
const clamp=T.MathUtils.clamp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const scene=new T.Scene(),wrap=new T.Group();scene.add(wrap);scene.background=new T.Color(0x687e7b);
const gltf=await new GLTFLoader().loadAsync('/characters/seamless-mara-clavicles.glb');wrap.add(gltf.scene);
const rig=setupRig(gltf.scene),pelvis=rig.get('Pelvis'),base=pelvis.position.clone();
// Preserve the approved surface. Assign a single color per triangle at
// garment boundaries so skin and fabric colors cannot interpolate there.
// A hard rest-space panel mask keeps the boundary independent of triangle
// density. Geometry and skin weights remain unchanged.
const panelColor=hex=>{const c=new T.Color(hex);return `vec3(${c.r.toFixed(6)},${c.g.toFixed(6)},${c.b.toFixed(6)})`;};
rig.body.material=rig.body.material.clone();
rig.body.material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 restPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrestPoint = position;');
 shader.fragmentShader='varying vec3 restPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 panel = restPoint.y < -.95 ? ${panelColor(0xf8f2e4)} :
  (restPoint.y > .62 || abs(restPoint.z) > .245) ? ${panelColor(0xa96340)} :
  (restPoint.y < -.035 && restPoint.y > -.57) ? ${panelColor(0x2b394d)} :
  restPoint.y < -.57 ? ${panelColor(0xa96340)} : ${panelColor(0x17b0a4)};
 diffuseColor.rgb = panel;`);
};
scene.add(new T.HemisphereLight(0xffe6ca,0xa7cbd2,1.8));
for(const [color,intensity,x,y,z] of [[0xffd5a0,2.5,3,4,3],[0xa9e9ff,1.3,-3,2,-3]]){
 const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l);
}
const floor=new T.Mesh(new T.PlaneGeometry(50,20),new T.MeshStandardMaterial({color:0xb5634c,roughness:.9}));
floor.rotation.x=-Math.PI/2;scene.add(floor);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(400,430);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
const camera=new T.PerspectiveCamera(34,400/400,.1,50);
const H=2.1668,Tcycle=120/172,Leff=.9428*.95;
const speed=Leff*(Math.sin(rad(24))+Math.sin(rad(16)))/(.36*Tcycle);
const legKeys=[
 [0,24,14,5],[.08,14,30,12],[.15,4,38,18],[.25,-8,30,8],
 [.36,-16,26,-22],[.43,-10,62,-15],[.52,2,95,-8],[.62,22,92,-3],
 [.70,34,78,0],[.80,34,50,3],[.90,28,28,5]
];
// Periodic, shape-preserving cubic Hermite interpolation.
function sample(table,phi){
 const n=table.length,i=table.findLastIndex(k=>k[0]<=phi),j=(i+1)%n;
 const at=k=>table[(k+n)%n],dt=(a,b)=>((b[0]-a[0]+1)%1);
 const slope=(a,b,c,col)=>{
  const h0=dt(a,b),h1=dt(b,c),d0=(b[col]-a[col])/h0,d1=(c[col]-b[col])/h1;
  return d0*d1<=0?0:(3*(h0+h1))/((2*h1+h0)/d0+(h1+2*h0)/d1);
 };
 const a=at(i),b=at(j),h=dt(a,b),u=(phi-a[0])/h;
 return [1,2,3].map(c=>(2*u**3-3*u*u+1)*a[c]+(u**3-2*u*u+u)*h*slope(at(i-1),a,b,c)
  +(-2*u**3+3*u*u)*b[c]+(u**3-u*u)*h*slope(a,b,at(j+1),c));
}
const pos=b=>b.getWorldPosition(new T.Vector3());
function orient(b,child,target){
 const a=pos(b),dir=pos(child).sub(a).normalize(),want=target.clone().sub(a).normalize();
 const q=b.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromUnitVectors(dir,want));
 b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
 scene.updateMatrixWorld(true);
}
function pose(phi){
 pelvis.position.copy(base);wrap.position.y=1.0628;
 rig.apply(rig.sample(phi),1.15);scene.updateMatrixWorld(true);
 pelvis.position.y=base.y-.025-.0275*H*Math.cos(4*Math.PI*(phi-.15));
 scene.updateMatrixWorld(true);
 // Keep the stance target reachable with at least a small knee bend.
 let drop=0;
 for(const {s,thigh} of rig.sides){
  const p=(phi+(s<0?.5:0))%1;
  if(p>.36)continue;
  const pitch=p<.08?6*(1-smooth(p/.08)):p<.22?0:-40*smooth((p-.22)/.14);
  const off=V(.16,-.1028,0).applyAxisAngle(V(0,0,1),rad(pitch));
  const hip=pos(thigh),ballY=.21*Math.sin(rad(Math.max(0,pitch)));
  const ankle=V(pos(pelvis).x+.075*H+.16-speed*Tcycle*p,ballY,hip.z+.025*s).sub(off);
  const l1=.431,l2=.4103,reach=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(rad(10)));
  const dy=Math.sqrt(Math.max(0,reach*reach-(ankle.x-hip.x)**2-(ankle.z-hip.z)**2));
  drop=Math.max(drop,hip.y-(ankle.y+dy));
 }
 pelvis.position.y-=Math.max(0,drop);scene.updateMatrixWorld(true);
 const results=[];
 for(const {s,thigh,shin,foot} of rig.sides){
  const p=(phi+(s<0?.5:0))%1,[rawHip,rawKnee,rawAnkle]=sample(legKeys,p);
  const hipAngle=clamp(rawHip*1.10,-20,p<.05||p>.95?28:40);
  const kneeAngle=clamp(rawKnee*1.10,3,p>=.05&&p<=.30?45:100);
  const hip=pos(thigh),l1=.431,l2=.4103;
  const dir=a=>V(Math.sin(rad(a)),-Math.cos(rad(a)),0);
  orient(thigh,shin,hip.clone().add(dir(hipAngle)));
  orient(shin,foot,pos(shin).add(dir(hipAngle-kneeAngle)));
  const fkT=thigh.quaternion.clone(),fkS=shin.quaternion.clone();
  const fkPitch=hipAngle-kneeAngle+clamp(rawAnkle,-30,25);
  const stancePitch=p<.08?6*(1-smooth(p/.08)):p<.22?0:-40*smooth((p-.22)/.14);
  const pitch=p<=.36?stancePitch:fkPitch+( -40-fkPitch)*(1-smooth((p-.36)/.06));
  const footQ=new T.Quaternion().setFromAxisAngle(V(0,0,1),rad(pitch));
  const offset=V(.16,-.1028,0).applyQuaternion(footQ);
  const contact=pos(pelvis).x+.075*H+.16;
  let ballX,ballY=0;
  if(p<=.36){ballX=contact-speed*Tcycle*p;ballY=.21*Math.sin(rad(Math.max(0,pitch)));}
  else {const u=(p-.36)/.64;ballX=contact-speed*Tcycle*.36*(1-smooth(u));ballY=.24*H*Math.sin(Math.PI*u);}
  const ankle=V(ballX,ballY,hip.z+.025*s).sub(offset);
  const d=ankle.clone().sub(hip),len=d.length();d.normalize();
  const maxReach=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(rad(3)));
  const reach=clamp(len,Math.abs(l1-l2)+.0001,maxReach);
  const along=(l1*l1-l2*l2+reach*reach)/(2*reach);
  const pole=V(1,0,0).addScaledVector(d,-d.x).normalize();
  const knee=hip.clone().addScaledVector(d,along).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-along*along)));
  const w=p<=.30?1:p<.42?1-smooth((p-.30)/.12):p<.88?0:smooth((p-.88)/.12);
  orient(thigh,shin,knee);orient(shin,foot,ankle);
  const ikT=thigh.quaternion.clone(),ikS=shin.quaternion.clone();
  thigh.quaternion.copy(fkT).slerp(ikT,w);shin.quaternion.copy(fkS).slerp(ikS,w);
  scene.updateMatrixWorld(true);
  foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(footQ));
  scene.updateMatrixWorld(true);
  const angle=v=>deg(Math.atan2(v.x,-v.y)),a=pos(thigh),k=pos(shin),f=pos(foot);
  const th=angle(k.clone().sub(a)),sh=angle(f.clone().sub(k));
  const ball=V(.16,-.1028,0).applyQuaternion(footQ).add(f);
  const heel=V(-.05,-.1028,0).applyQuaternion(footQ).add(f);
  const neck=pos(rig.get('Neck'));
  results.push({s,thigh:th,knee:((th-sh+540)%360)-180,shin:sh,ankle:pitch-sh,footPitch:pitch,
   footXH:(f.x-pos(pelvis).x)/H,ballXH:(ball.x-pos(pelvis).x)/H,heelYH:heel.y/H,
   ballWorldX:ball.x,soleMinH:Math.min(heel.y,ball.y)/H,
   lean:deg(Math.atan2(neck.x-f.x,neck.y-f.y)),ikWeight:w});
 }
 const right=results.find(r=>r.s===1);
 const support=results.reduce((a,b)=>a.soleMinH<b.soleMinH?a:b);
 return {phi,...right,supportLean:support.lean};
}
const sheet=document.querySelector('#sheet'),ctx=sheet.getContext('2d');
ctx.fillStyle='#243444';ctx.fillRect(0,0,1600,4500);
for(let view=0;view<2;view++)for(let i=0;i<17;i++){
 const phi=i/(24*Tcycle),r=pose(phi),slot=view*20+i,x=(slot%4)*400,y=Math.floor(slot/4)*450;
 camera.position.set(view?2.8:0,1.35,view?4.3:4.9);camera.lookAt(0,1.02,0);
 renderer.render(scene,camera);ctx.drawImage(renderer.domElement,x,y+26,400,400);
 ctx.fillStyle='#f8f2e4';ctx.font='bold 13px Arial';ctx.fillText((view?'¾':'Side')+'  φ '+phi.toFixed(3),x+8,y+18);
 ctx.font='12px Arial';ctx.fillText('Hip '+r.thigh.toFixed(1)+'  Knee '+r.knee.toFixed(1)+'  Ankle '+r.ankle.toFixed(1)+'  IK '+r.ikWeight.toFixed(2),x+8,y+442);
 camera.updateMatrixWorld(true);
 const project=v=>{v.project(camera);return [x+(v.x+1)*200,y+26+(1-v.y)*200];};
 const foot=pos(rig.get('Foot1')),a=project(foot.clone()),b=project(V(foot.x,0,foot.z));
 ctx.strokeStyle='#f8f2e4';ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
 const l=project(V(-1,0,0)),rgt=project(V(1,0,0));ctx.strokeStyle='#ffc85a';ctx.beginPath();ctx.moveTo(...l);ctx.lineTo(...rgt);ctx.stroke();
}
window.reviewImage=()=>sheet.toDataURL('image/png');
const videoCanvas=document.createElement('canvas');videoCanvas.width=1200;videoCanvas.height=720;
const videoCtx=videoCanvas.getContext('2d');
window.correctedFrame=t=>{
 const phi=(t/Tcycle)%1,r=pose(phi);
 videoCtx.fillStyle='#243444';videoCtx.fillRect(0,0,1200,720);
 for(let i=0;i<2;i++){
  camera.position.set(i?2.8:0,1.35,i?4.3:4.9);camera.lookAt(0,1.02,0);
  renderer.render(scene,camera);videoCtx.drawImage(renderer.domElement,i*600,36,600,640);
  videoCtx.fillStyle='#f8f2e4';videoCtx.font='bold 18px Arial';
  videoCtx.fillText(i?'Three-quarter':'Side view',i*600+14,25);
  videoCtx.font='16px Arial';videoCtx.fillText('φ '+phi.toFixed(3)+'   Hip '+r.thigh.toFixed(1)+'°   Knee '+r.knee.toFixed(1)+'°',i*600+14,704);
 }
 return videoCanvas.toDataURL('image/jpeg',.95);
};
window.afterAudit=()=>[0,.08,.15,.25,.36,.43,.52,.62,.70,.80,.90].map(p=>pose(p));
window.runTests=()=>{
 const rows=[];for(let i=0;i<720;i++)rows.push(pose(i/720));
 const max=f=>Math.max(...rows.map(f)),min=f=>Math.min(...rows.map(f));
 let slip=0,pop=0;
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  if(b.phi>=.03&&b.phi<=.30)slip=Math.max(slip,Math.abs((b.ballWorldX-a.ballWorldX)/(Tcycle/720)+speed)/speed);
  pop=Math.max(pop,Math.abs(b.knee-a.knee),Math.abs(b.thigh-a.thigh));
 }
 const table=[0,.08,.15,.25,.36,.43,.52,.62,.70,.80,.90].map(phi=>{
  const r=pose(phi),[h,k,a]=sample(legKeys,phi);
  return {phi,hipTarget:clamp(h*1.1,-20,phi===0?28:40),kneeTarget:clamp(k*1.1,3,108),ankleTarget:a,
   hip:r.thigh,knee:r.knee,ankle:r.ankle,lean:r.lean,footXH:r.footXH,ikWeight:r.ikWeight};
 });
 return {samples:720,speed,stepLength:speed*60/172,stepLengthH:speed*60/172/H,
  maxThigh:max(r=>r.thigh),minThigh:min(r=>r.thigh),maxKnee:max(r=>r.knee),minKnee:min(r=>r.knee),
  minAnkle:min(r=>r.ankle),maxStanceKnee:max(r=>r.phi>=.05&&r.phi<=.30?r.knee:0),
  maxSlipFraction:slip,maxSampleDeltaDegrees:pop,minSoleH:min(r=>r.soleMinH),
  leanRange:[min(r=>r.supportLean),max(r=>r.supportLean)],toeOff:rows[Math.round(.36*720)],contact:rows[0],
  trailingKneeAt043:rows[Math.round(.43*720)].knee,table};
};
window.clayReady=true;
