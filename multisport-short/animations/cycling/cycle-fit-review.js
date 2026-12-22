import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {setupRig} from '../shared/mara-static-rig.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
const scene=new T.Scene();scene.background=new T.Color(0x687e7b);
const model=(await new GLTFLoader().loadAsync('/characters/seamless-mara.glb')).scene;scene.add(model);
const rig=setupRig(model),b=rig.get,H=2.1668;
const pos=n=>b(n).getWorldPosition(V(0,0,0));
const Lt=pos('Thigh1').distanceTo(pos('Shin1')),Ls=pos('Shin1').distanceTo(pos('Foot1'));
const La=pos('UpperArm1').distanceTo(pos('Forearm1')),Lf=pos('Forearm1').distanceTo(pos('Hand1'));
const ready=new Map(rig.body.skeleton.bones.map(x=>[x,x.quaternion.clone()]));
const hipMid=()=>pos('Thigh1').add(pos('Thigh-1')).multiplyScalar(.5);
const shoulderMid=()=>pos('UpperArm1').add(pos('UpperArm-1')).multiplyScalar(.5);
const torso=shoulderMid().sub(hipMid());
const restAngle=Math.atan2(torso.y,torso.x);
function worldQ(bone,q){bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));model.updateMatrixWorld(true);}
function aim(n,child,target){
 model.updateMatrixWorld(true);const bone=b(n),a=pos(n),d=pos(child).sub(a).normalize(),w=target.clone().sub(a).normalize();
 worldQ(bone,bone.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromUnitVectors(d,w)));
}
function ik(n,mid,end,target,pole,l1,l2){
 const a=pos(n),dir=target.clone().sub(a),dist=dir.length(),u=dir.normalize();
 const d=Math.min(l1+l2-.00001,Math.max(Math.abs(l1-l2)+.00001,dist));
 const v=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();
 const along=(l1*l1-l2*l2+d*d)/(2*d);
 const joint=a.clone().addScaledVector(u,along).addScaledVector(v,Math.sqrt(Math.max(0,l1*l1-along*along)));
 aim(n,mid,joint);aim(mid,end,target);return dist;
}
scene.add(new T.HemisphereLight(0xffe6ca,0xa7cbd2,1.8));
for(const [c,i,x,y,z] of [[0xffd5a0,2.5,3,4,3],[0xa9e9ff,1.3,-3,2,-3]]){
 const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l);
}
const bike=new T.Group();scene.add(bike);
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.85});
const ink=mat(0x2b394d),teal=mat(0x17b0a4),coral=mat(0xf9604b),gold=mat(0xffc85a),cream=mat(0xf8f2e4);
function mesh(g,m,p,parent=bike){const o=new T.Mesh(g,m);parent.add(o);o.position.copy(p);return o;}
function tube(a,c,r,m,parent=bike){const o=mesh(new T.CylinderGeometry(r,r,a.distanceTo(c),24),m,a.clone().add(c).multiplyScalar(.5),parent);o.quaternion.setFromUnitVectors(V(0,1,0),c.clone().sub(a).normalize());return o;}
const R=.78*Lt,bb=V(0,R-.16*Lt,0),rear=V(-.93*Lt,R,0),front=V(1.35*Lt,R,0),C=.4*Lt;
const wheelGroups=[];
for(const p of [rear,front]){
 const g=new T.Group();bike.add(g);g.position.copy(p);wheelGroups.push(g);
 mesh(new T.TorusGeometry(R-.022,.022,16,64),ink,V(0,0,0),g);
 const disc=mesh(new T.CylinderGeometry(R-.035,R-.035,.035,64),teal,V(0,0,0),g);disc.rotation.x=Math.PI/2;
 for(const angle of [0,Math.PI]){
  const shape=new T.Shape();shape.moveTo(0,0);shape.lineTo((R-.05)*Math.cos(angle),(R-.05)*Math.sin(angle));
  shape.absarc(0,0,R-.05,angle,angle+.45,false);shape.lineTo(0,0);
  for(const z of [-.019,.019])mesh(new T.ShapeGeometry(shape),coral,V(0,0,z),g);
 }
}
const seat=bb.clone().add(V(-Math.cos(rad(75)),Math.sin(rad(75)),0).multiplyScalar(1.9*Lt));
const fork=front.clone().add(V(-.10,.22,0));
for(const [a,c] of [[rear,bb],[rear,seat],[bb,seat],[seat,fork],[bb,fork],[fork,front]])tube(a,c,.012*H,ink);
const saddle=mesh(new T.SphereGeometry(1,32,16),coral,seat);saddle.scale.set(.18,.04,.095);
const cranks=[-1,1].map(side=>{
 const g=new T.Group();bike.add(g);g.position.copy(bb);tube(V(0,0,side*.055*H),V(0,C,side*.055*H),.018,gold,g);
 const pedal=mesh(new T.BoxGeometry(.16,.026,.10),ink,V(0,C,side*.055*H),g);return g;
});
const cockpit=new T.Group();bike.add(cockpit);
const ground=mesh(new T.PlaneGeometry(200,30),mat(0x455864),V(0,0,0),scene);ground.rotation.x=-Math.PI/2;
for(let x=-8;x<=8;x+=.8)mesh(new T.BoxGeometry(.35,.008,.025),gold,V(x,.005,0),scene);
const cam=new T.PerspectiveCamera(35,480/310,.05,50);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(480,310);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
let fit;
function solve(posn,psi){
 model.position.set(0,0,0);model.quaternion.identity();
 for(const [bone,q] of ready)bone.quaternion.copy(q);model.updateMatrixWorld(true);
 const angle=posn==='hoods'?42:posn==='aerohoods'?32:25;
 const rot=rad(angle)-restAngle;model.rotation.z=rot;model.updateMatrixWorld(true);
 const ball=V(.16,-.06,0),pitch=p=>rad(-2+11*Math.cos(rad(p-20)));
 const ankleAt=(p,side)=>bb.clone().add(V(C*Math.sin(rad(p)),C*Math.cos(rad(p)),side*.055*H))
  .sub(ball.clone().applyAxisAngle(V(0,0,1),pitch(p)));
 const bdc=ankleAt(180,1),desired=Math.sqrt(Lt*Lt+Ls*Ls+2*Lt*Ls*Math.cos(rad(32)));
 let lo=1.2*Lt,hi=2.3*Lt;
 for(let i=0;i<40;i++){
  const h=(lo+hi)/2,hip=bb.clone().add(V(-Math.cos(rad(75))*h,Math.sin(rad(75))*h,.105));
  if(hip.distanceTo(bdc)>desired)hi=h;else lo=h;
 }
 const h=(lo+hi)/2,hip=bb.clone().add(V(-Math.cos(rad(75))*h,Math.sin(rad(75))*h,0));
 model.position.add(hip.clone().sub(hipMid()));model.updateMatrixWorld(true);
 for(const side of [-1,1]){
  const p=psi+(side<0?180:0),target=ankleAt(p,side);
  ik('Thigh'+side,'Shin'+side,'Foot'+side,target,V(1,.2,side*.15),Lt,Ls);
  worldQ(b('Foot'+side),new T.Quaternion().setFromAxisAngle(V(0,0,1),pitch(p)));
 }
 // Derive a road grip from the 42-degree posture and a TT grip from the lower posture.
 const grips=[];
 for(const side of [-1,1]){
  const sh=pos('UpperArm'+side);
  const grip=posn==='hoods'||posn==='aerohoods'
   ? V(0,0,side*.19).add(hip).add(V(.56,.08,0))
   : sh.clone().add(V(.30,-.32,-side*.08));
  grips.push(grip);
  ik('UpperArm'+side,'Forearm'+side,'Hand'+side,grip,V(.1,-1,side*.35),La,Lf);
 }
 cranks.forEach((g,i)=>g.rotation.z=-rad(psi+(i===0?180:0)));
 wheelGroups.forEach(g=>g.rotation.z=-rad(psi)*(posn==='hoods'?3:3.5));
 cockpit.clear();
 tube(fork,grips[0],.025,ink,cockpit);tube(grips[0],grips[1],.025,ink,cockpit);
 const knee=deg(pos('Thigh1').sub(pos('Shin1')).angleTo(pos('Foot1').sub(pos('Shin1'))));
 return {position:posn,psi,torso:angle,kneeInterior:knee,saddleHeight:h,hip:hip.toArray(),grips:grips.map(v=>v.toArray())};
}
window.cycleSheet=()=>{
 const c=document.createElement('canvas');c.width=1440;c.height=1860;const ctx=c.getContext('2d'),rows=[];
 let n=0;
 for(const name of ['hoods','aerohoods','tt'])for(const psi of [0,90,180,270]){
  rows.push(solve(name,psi));const x=(n%3)*480,y=Math.floor(n/3)*360;
  cam.position.set(.3,1.05,3.7);cam.lookAt(.02,.85,0);renderer.render(scene,cam);
  ctx.drawImage(renderer.domElement,x,y+30);ctx.fillStyle='#243444';ctx.fillRect(x,y,480,30);ctx.fillStyle='#fff';ctx.font='16px Arial';ctx.fillText(name+' · '+psi+'° · knee '+rows.at(-1).kneeInterior.toFixed(1),x+8,y+20);n++;
 }
 for(const name of ['tt','aerohoods']){
  rows.push(solve(name,0));const x=(n%3)*480,y=Math.floor(n/3)*360;
  cam.position.set(2,.65,3);cam.lookAt(.12,.9,0);renderer.render(scene,cam);ctx.drawImage(renderer.domElement,x,y+30);
  ctx.fillStyle='#fff';ctx.fillText(name+' · front low',x+8,y+20);n++;
 }
 return {image:c.toDataURL('image/png'),rows,measure:{Lt,Ls,La,Lf,H,R,C}};
};
window.clayReady=true;
