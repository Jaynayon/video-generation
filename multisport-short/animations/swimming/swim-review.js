import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {prepareSwim,V,rad,deg} from './swim-rig.js';
const scene=new T.Scene(),lie=new T.Group(),roll=new T.Group();scene.add(roll);roll.add(lie);
scene.background=new T.Color(0x608381);
const gltf=await new GLTFLoader().loadAsync('/characters/seamless-mara.glb');lie.add(gltf.scene);
const s=prepareSwim(gltf.scene),head=s.get('Head');
for(const child of head.children)if(child.isMesh)child.visible=false;
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.85});
function add(parent,geo,m,p,scale){
 const o=new T.Mesh(geo,m);parent.add(o);o.position.copy(p);if(scale)o.scale.set(...scale);return o;
}
const gold=mat(0xffc85a),ink=mat(0x2b394d),cream=mat(0xf8f2e4),lens=mat(0x548c94);
add(head,new T.SphereGeometry(1,48,32,0,Math.PI*2,0,Math.PI*.56),gold,V(0,.18,0),[.244,.256,.234]);
for(const side of [-1,1]){
 add(head,new T.SphereGeometry(1,32,20),ink,V(.218,.19,side*.088),[.039,.059,.057]);
 add(head,new T.SphereGeometry(1,32,20),lens,V(.246,.19,side*.088),[.021,.043,.044]);
}
const strap=new T.CatmullRomCurve3([V(.22,.19,-.14),V(.06,.23,-.235),V(-.20,.25,-.16),
 V(-.24,.25,0),V(-.20,.25,.16),V(.06,.23,.235),V(.22,.19,.14)]);
add(head,new T.TubeGeometry(strap,48,.014,12,false),cream,V(0,0,0));
scene.add(new T.HemisphereLight(0xffe6ca,0xa7cbd2,1.8));
for(const [c,int,x,y,z] of [[0xffd5a0,2.5,3,4,3],[0xa9e9ff,1.3,-3,2,-3]]){
 const l=new T.DirectionalLight(c,int);l.position.set(x,y,z);scene.add(l);
}
const water=new T.Mesh(new T.PlaneGeometry(20,12),new T.MeshStandardMaterial({
 color:0x167b87,transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}));
water.rotation.x=-Math.PI/2;scene.add(water);
const floor=new T.Mesh(new T.PlaneGeometry(20,12),mat(0x347680));floor.rotation.x=-Math.PI/2;floor.position.y=-1.3;scene.add(floor);
for(let z=-5;z<=5;z+=.5){
 const l=new T.Mesh(new T.PlaneGeometry(20,.015),cream);l.rotation.x=-Math.PI/2;l.position.set(0,-1.29,z);scene.add(l);
}
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(400,420);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
const cam=new T.PerspectiveCamera(36,400/420,.05,50);
const canvas=document.querySelector('#sheet'),ctx=canvas.getContext('2d');
const names=['Right entry','Right extension','Right early catch','Right mid-pull','Right finish','Right exit','Right mid-recovery','Right reach','Right breath','Kick top','Kick down','Kick bottom'];
const phases=[0,.144,.292,.44,.648,.716,.85,.956,.64,.5,.58,.76];
const views=['Waterline side','Underwater side','Front','Overhead'];
const measurements=[];
function set(i){
 lie.rotation.z=0;roll.position.y=0;scene.updateMatrixWorld(true);
 const phi=phases[i],m=s.pose(phi);
 // Rotate the standing anatomical frame into the prone frame.
 lie.rotation.z=-Math.PI/2;roll.rotation.x=0;
 roll.position.y=-.045;scene.updateMatrixWorld(true);
 const shoulder=s.pos(s.get('UpperArm1')),elbow=s.pos(s.get('Forearm1')),wrist=s.pos(s.get('Hand1'));
 const hip=s.pos(s.get('Thigh1')),ankle=s.pos(s.get('Foot1'));
 const across=part=>s.pos(s.get(part+'1')).sub(s.pos(s.get(part+'-1')));
 const angle=v=>Math.atan2(-v.y,v.z)*180/Math.PI;
 return {phi,roll:angle(across('UpperArm')),elbowAboveWristL:(elbow.y-wrist.y)/.6337,
  hipYH:hip.y/2.1668,ankleYH:ankle.y/2.1668,hipRoll:angle(across('Thigh')),
  shoulderX:shoulder.x,wristX:wrist.x,neckBreath:m.breath};
}
function draw(i,v,x,y,zoom=1,targetPart=null){
 const m=set(i),target=targetPart?s.pos(s.get(targetPart)):V(.05,0,0);
 const offsets=[V(1.1,1.05,4.2),V(1.1,-1.15,4.2),V(4.5,.35,0),V(.001,4.8,.001)];
 cam.position.copy(target).add(offsets[v].multiplyScalar(1/zoom));cam.lookAt(target);
 water.visible=v!==3;renderer.render(scene,cam);ctx.drawImage(renderer.domElement,x,y+28,400,420);
 ctx.fillStyle='#f8f2e4';ctx.font='bold 15px Arial';ctx.fillText(names[i]+' · '+views[v],x+8,y+19);
 ctx.font='13px Arial';ctx.fillText('φ '+m.phi.toFixed(3)+'   roll '+m.roll.toFixed(1)+'°   elbow Δy/L '+m.elbowAboveWristL.toFixed(2),x+8,y+454);
 return m;
}
ctx.fillStyle='#243444';ctx.fillRect(0,0,1600,5520);
for(let i=0;i<12;i++)for(let v=0;v<4;v++){const m=draw(i,v,v*400,i*460);if(v===0)measurements.push(m);}
window.reviewImage=()=>canvas.toDataURL('image/png');
window.swimMeasurements=measurements;
window.closeupImage=()=>{
 canvas.width=1600;canvas.height=1840;ctx.fillStyle='#243444';ctx.fillRect(0,0,1600,1840);
 for(const [row,i,part] of [[0,1,'UpperArm1'],[1,8,'Head'],[2,11,'Shin1'],[3,9,'Chest']]){
  for(let v=0;v<4;v++)draw(i,v,v*400,row*460,1.8,part);
 }
 return canvas.toDataURL('image/png');
};
window.stressImage=()=>{
 const cases=[['shoulder',150,'UpperArm1'],['shoulder',160,'UpperArm1'],
  ['shoulder',170,'UpperArm1'],['shoulder',180,'UpperArm1'],['neck',-70,'Neck'],
  ['spine',15,'Chest'],['hip',-15,'Thigh1'],['hip',30,'Thigh1'],
  ['ankle',-40,'Foot1'],['knee',-60,'Shin1']];
 canvas.width=1000;canvas.height=cases.length*300;renderer.setSize(500,265);cam.aspect=500/265;cam.updateProjectionMatrix();ctx.fillStyle='#243444';ctx.fillRect(0,0,1000,canvas.height);
 for(let i=0;i<cases.length;i++){
  const [type,angle,bone]=cases[i];lie.rotation.z=0;roll.position.y=0;water.visible=false;
  s.stressPose(type,angle);scene.updateMatrixWorld(true);const target=s.pos(s.get(bone));
  for(let v=0;v<2;v++){
   cam.position.copy(target).add(v?V(-1.4,.3,-1.8):V(1.4,.3,1.8));cam.lookAt(target);
   renderer.render(scene,cam);ctx.drawImage(renderer.domElement,v*500,i*300+24,500,265);
   ctx.fillStyle='#f8f2e4';ctx.font='bold 16px Arial';ctx.fillText(type+' '+angle+'° · '+(v?'reverse':'front'),v*500+8,i*300+17);
  }
 }
 return canvas.toDataURL('image/png');
};
for(let i=0;i<12;i++){const b=document.createElement('button');b.textContent=(i+1)+' '+names[i];
 b.onclick=()=>{canvas.width=1600;canvas.height=460;ctx.fillStyle='#243444';ctx.fillRect(0,0,1600,460);
  for(let v=0;v<4;v++)draw(i,v,v*400,0);};document.querySelector('#buttons').append(b);}
window.clayReady=true;
