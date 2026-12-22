import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {setupRig} from '../shared/mara-static-rig.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),rad=d=>d*Math.PI/180;
const scene=new T.Scene(),wrap=new T.Group();scene.add(wrap);scene.background=new T.Color(0x687e7b);
const g=await new GLTFLoader().loadAsync('/characters/seamless-mara-clavicles.glb');wrap.add(g.scene);
const rig=setupRig(g.scene),pelvis=rig.get('Pelvis'),base=pelvis.position.clone();
scene.add(new T.HemisphereLight(0xffe6ca,0xa7cbd2,1.8));
const key=new T.DirectionalLight(0xffd5a0,2.5);key.position.set(3,4,3);scene.add(key);
const rim=new T.DirectionalLight(0xa9e9ff,1.3);rim.position.set(-3,2,-3);scene.add(rim);
const floor=new T.Mesh(new T.PlaneGeometry(50,20),new T.MeshStandardMaterial({color:0xb5634c,roughness:.9}));
floor.rotation.x=-Math.PI/2;scene.add(floor);
const marks=new T.Group();scene.add(marks);
for(let i=-30;i<=30;i++){
 const m=new T.Mesh(new T.PlaneGeometry(.32,.035),new T.MeshStandardMaterial({color:0xf8f2e4}));
 m.rotation.x=-Math.PI/2;m.position.set(i*1.2,.002,-.7);marks.add(m);
}
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(600,680);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
const camera=new T.PerspectiveCamera(34,600/680,.1,50);
const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=720;document.body.append(canvas);
const ctx=canvas.getContext('2d');
const H=2.1668,Tcycle=120/172,speed=.52*H*172/60;
const smooth=x=>x*x*(3-2*x);
const position=b=>b.getWorldPosition(new T.Vector3());
function orient(b,child,target){
 const a=position(b),dir=position(child).sub(a).normalize(),want=target.clone().sub(a).normalize();
 const q=b.getWorldQuaternion(new T.Quaternion());
 q.premultiply(new T.Quaternion().setFromUnitVectors(dir,want));
 b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
 scene.updateMatrixWorld(true);
}
function pose(phi){
 pelvis.position.copy(base);wrap.position.y=1.0628;
 rig.apply(rig.sample(phi));scene.updateMatrixWorld(true);
 pelvis.position.y=base.y-.14-.03*H*Math.cos(4*Math.PI*(phi-.15));
 scene.updateMatrixWorld(true);
 for(const {s,thigh,shin,foot} of rig.sides){
  const p=(phi+(s<0?.5:0))%1;
  const hip=position(thigh),contactX=hip.x+.10*H+.16;
  let ballX,ballY=0,pitch;
  if(p<=.36){
   ballX=contactX-speed*Tcycle*p;
   pitch=p<.08?6*(1-smooth(p/.08)):p<.24?0:-40*smooth(Math.min(1,(p-.24)/.12));
  }else{
   const u=(p-.36)/.64;
   ballX=contactX-speed*Tcycle*.36*(1-smooth(u));
   ballY=.28*H*Math.sin(Math.PI*u);
   pitch=-40+46*smooth(u);
  }
  const ballOffset=V(.16,-.1028,0).applyAxisAngle(V(0,0,1),rad(pitch));
  const ankle=V(ballX,ballY,hip.z+.025*s).sub(ballOffset);
  const d=ankle.clone().sub(hip),len=d.length();d.normalize();
  const l1=.431,l2=.4103,reach=Math.min(l1+l2-.0001,Math.max(Math.abs(l1-l2)+.0001,len));
  const along=(l1*l1-l2*l2+reach*reach)/(2*reach);
  const pole=V(1,0,0).addScaledVector(d,-d.x).normalize();
  const knee=hip.clone().addScaledVector(d,along).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-along*along)));
  orient(thigh,shin,knee);orient(shin,foot,ankle);
  const desired=new T.Quaternion().setFromAxisAngle(V(0,0,1),rad(pitch));
  foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(desired));
  scene.updateMatrixWorld(true);
 }
}
window.runFrame=t=>{
 const phi=(t/Tcycle)%1;pose(phi);
 marks.position.x=-(t*speed)%1.2;
 ctx.fillStyle='#243444';ctx.fillRect(0,0,1200,720);
 for(let i=0;i<2;i++){
  camera.position.set(i?2.8:0,1.35,i?4.3:4.9);camera.lookAt(0,1.02,0);
  renderer.render(scene,camera);ctx.drawImage(renderer.domElement,i*600,35);
  ctx.fillStyle='#f8f2e4';ctx.font='bold 18px Arial';ctx.fillText(i?'Three-quarter':'Side view',i*600+15,25);
 }
 return canvas.toDataURL('image/jpeg',.95);
};
window.auditRun=()=>{
 const H=2.1668,angle=v=>Math.atan2(v.x,-v.y)*180/Math.PI;
 const out=[];
 for(const phi of [0,.08,.15,.25,.36,.43,.52,.62,.70,.80,.90]){
  pose(phi);scene.updateMatrixWorld(true);
  const {thigh,shin,foot}=rig.sides.find(s=>s.s===1);
  const h=position(thigh),k=position(shin),a=position(foot);
  const th=angle(k.clone().sub(h)),sh=angle(a.clone().sub(k));
  const fq=foot.getWorldQuaternion(new T.Quaternion());
  const fwd=V(1,0,0).applyQuaternion(fq),pitch=Math.atan2(fwd.y,fwd.x)*180/Math.PI;
  const heel=V(-.05,-.1028,0).applyQuaternion(fq).add(a);
  const ball=V(.16,-.1028,0).applyQuaternion(fq).add(a);
  const neck=position(rig.get('Neck'));
  out.push({phi,thigh:th,knee:((th-sh+540)%360)-180,shin:sh,
   ankle:pitch-sh,footPitch:pitch,footXH:(ball.x-h.x)/H,heelYH:heel.y/H,
   ikWeight:1,lean:Math.atan2(neck.x-a.x,neck.y-a.y)*180/Math.PI});
 }
 return out;
};
window.clayReady=true;
