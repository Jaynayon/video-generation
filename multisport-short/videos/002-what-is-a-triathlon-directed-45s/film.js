import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {applyTrisuit} from '../../characters/wardrobe/wardrobe.js';
import {prepareRun} from './run-pose.js';
import {prepareSwim,V} from '../../animations/swimming/swim-rig.js';
import {buildBike} from '../../animations/cycling/bikes.js';
import {createFit} from '../../animations/cycling/fit.js';
import {addBikeOutline,addCharacterOutline} from '../../characters/outlines.js';

const scene=new T.Scene(),loader=new GLTFLoader();
const load=async()=>{
 const model=(await loader.loadAsync('/characters/seamless-mara.glb')).scene;
 applyTrisuit(model,'race-white-ink');addCharacterOutline(model);return model;
};
const run=prepareRun(await load(),scene);
const lie=new T.Group(),roll=new T.Group();scene.add(roll);roll.add(lie);
const swimModel=await load();lie.add(swimModel);const swim=prepareSwim(swimModel);
swim.body.geometry=swim.body.geometry.clone();
{
 const a=swim.body.geometry.attributes,c=new T.Color(0xa96340);
 for(let i=0;i<a.position.count;i++)if(a.position.getY(i)<-.95)a.color.setXYZ(i,c.r,c.g,c.b);
 a.color.needsUpdate=true;
}
for(const c of swim.get('Head').children)if(c.isMesh)c.visible=false;
const bikeModel=await load();scene.add(bikeModel);
const bike=buildBike('road');addBikeOutline(bike.group);scene.add(bike.group);const fit=createFit(bikeModel,bike);

const mat=(color,roughness=.88)=>new T.MeshStandardMaterial({color,roughness});
const gold=mat(0xffc85a),ink=mat(0x26384a),cream=mat(0xf8f2e4),teal=mat(0x198e91),coral=mat(0xf1604d);
function mesh(parent,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);parent.add(o);o.position.set(x,y,z);return o;}
function ball(parent,m,x,y,z,a,b,c){const o=mesh(parent,new T.SphereGeometry(1,24,16),m,x,y,z);o.scale.set(a,b,c);return o;}
function box(parent,m,x,y,z,a,b,c){return mesh(parent,new T.BoxGeometry(a,b,c),m,x,y,z);}

// Simple swim cap, goggles and a cream strap read cleanly against the pool water.
const swimHead=swim.get('Head');
mesh(swimHead,new T.SphereGeometry(1,40,28,0,Math.PI*2,0,Math.PI*.56),gold,0,.18,0).scale.set(.244,.256,.234);
for(const side of [-1,1]){
 ball(swimHead,ink,.218,.19,side*.088,.039,.059,.057);
 ball(swimHead,mat(0x6fb5b6),.246,.19,side*.088,.021,.043,.044);
}
const strap=new T.CatmullRomCurve3([V(.22,.19,-.14),V(.06,.23,-.235),V(-.24,.25,0),V(.06,.23,.235),V(.22,.19,.14)]);
mesh(swimHead,new T.TubeGeometry(strap,48,.014,10,false),cream);
const helmetHead=fit.rig.get('Head');
for(const c of helmetHead.children)if(c.isMesh&&Math.max(c.scale.x,c.scale.y,c.scale.z)>.07)c.visible=false;
const helmet=mesh(helmetHead,new T.SphereGeometry(1,40,28,0,Math.PI*2,0,Math.PI*.52),teal,0,.275,0);
helmet.scale.set(.24,.18,.23);

scene.add(new T.HemisphereLight(0xffe6ca,0xa7cbd2,1.8));
for(const [color,intensity,x,y,z] of [[0xffd5a0,2.5,3,4,3],[0xa9e9ff,1.3,-3,2,-3]]){
 const light=new T.DirectionalLight(color,intensity);light.position.set(x,y,z);scene.add(light);
}
const sets={run:new T.Group(),swim:new T.Group(),bike:new T.Group()};
Object.values(sets).forEach(g=>scene.add(g));
const R=sets.run,S=sets.swim,B=sets.bike;

// Running course, low trees and a finish gate that travels toward Mara as she runs.
box(R,mat(0xb5634c),0,-.08,0,100,.16,35);
for(let z=-8;z<=8;z+=1.22)box(R,cream,0,.002,z,100,.004,.035);
box(R,mat(0x517261),0,-.015,-10,100,.07,8);
box(R,cream,0,.72,-4,100,.045,.045);
for(let x=-48;x<49;x+=1.8)box(R,cream,x,.35,-4,.045,.7,.045);
for(let x=-48;x<49;x+=2.5){
 box(R,mat(0x654b3b),x,.65,-8,.2,1.3,.2);
 ball(R,mat(0x426f58),x,1.9,-8,.85,1.3,.85);
}
const finishGate=new T.Group();R.add(finishGate);
for(const z of [-1.62,1.62]){
 box(finishGate,ink,0,1.14,z,.22,2.28,.22);
 box(finishGate,gold,0,2.3,z,.28,.3,.28);
}
box(finishGate,coral,0,2.25,0,.27,.34,3.5);
box(finishGate,cream,0,2.0,0,.28,.13,3.5);
const finishStripe=box(R,cream,0,.012,0,.09,.018,3.25);
const confetti=[];
for(let i=0;i<22;i++){
 const m=[gold,coral,teal,cream][i%4];
 const f=mesh(finishGate,new T.BoxGeometry(.055,.16,.025),m,0,0,0);
 confetti.push(f);
}

// Swim lane with repeating floats and hand-driven ripples.
box(S,mat(0x318e99),0,-1.33,0,100,.16,35);
for(let z=-8;z<9;z+=1.8){
 box(S,cream,0,-1.24,z,100,.008,.025);
 if(z< -1&&Math.round((z+8)/1.8)%2===0)for(let x=-48;x<49;x+=.48)ball(S,gold,x,-.015,z,.18,.07,.09);
}
const water=mesh(S,new T.PlaneGeometry(100,25),new T.MeshStandardMaterial({color:0x16848e,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide}));
water.rotation.x=-Math.PI/2;
box(S,mat(0x548184),0,.1,-10,100,2,.5);box(S,cream,0,-.04,-9.5,100,.1,1);
const rings=[];
for(let i=0;i<5;i++){
 const m=new T.MeshBasicMaterial({color:0xc5e4dc,transparent:true,opacity:.45,depthWrite:false});
 const ring=mesh(S,new T.RingGeometry(.96,1,48),m);ring.rotation.x=-Math.PI/2;rings.push(ring);
}

// Cycling road markings slide under the rider to make cadence and speed visible.
box(B,mat(0x455864),0,-.08,0,100,.16,35);
for(let x=-48;x<49;x+=1.7)box(B,gold,x,.003,0,.8,.005,.04);
for(const z of [-3,3])box(B,cream,0,.002,z,100,.004,.035);
for(let x=-48;x<49;x+=3){ball(B,mat(0x496b60),x,.1,-10,2,1.6,2);box(B,mat(0x62747b),x,.25,-6,.1,.5,.1);}

const sun=ball(scene,gold,-2.5,4.5,-14,1.8,1.8,1.8);
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;
const shadowCtx=shadowCanvas.getContext('2d'),gradient=shadowCtx.createRadialGradient(64,64,3,64,64,62);
gradient.addColorStop(0,'rgba(30,39,45,.45)');gradient.addColorStop(.55,'rgba(30,39,45,.22)');gradient.addColorStop(1,'rgba(30,39,45,0)');
shadowCtx.fillStyle=gradient;shadowCtx.fillRect(0,0,128,128);
const shadowTex=new T.CanvasTexture(shadowCanvas);shadowTex.colorSpace=T.SRGBColorSpace;
const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
const runShadow=mesh(scene,new T.PlaneGeometry(1.35,.65),shadowMat,0,.012,0);runShadow.rotation.x=-Math.PI/2;
const bikeShadow=mesh(scene,new T.PlaneGeometry(2.4,.65),shadowMat,0,.012,0);bikeShadow.rotation.x=-Math.PI/2;
scene.fog=new T.FogExp2(0x819693,.025);scene.background=new T.Color(0x819693);

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(540,960);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
const cam=new T.PerspectiveCamera(38,540/960,.05,100);
const canvas=document.createElement('canvas');canvas.width=540;canvas.height=960;
const ctx=canvas.getContext('2d');
const shots=[
 {a:0,b:1.1,k:'swim',mode:'ripple',title:'THREE SPORTS',caption:'ONE CONTINUOUS RACE'},
 {a:1.1,b:2.2,k:'bike',mode:'wheel',title:'THREE SPORTS',caption:'ONE CONTINUOUS RACE'},
 {a:2.2,b:3.25,k:'run',mode:'foot',title:'THREE SPORTS',caption:'ONE CONTINUOUS RACE'},
 {a:3.25,b:5.2,k:'run',mode:'wide',title:'A TRIATHLON',caption:'THREE SPORTS. ONE RACE.'},
 {a:5.2,b:7.2,k:'swim',mode:'waterline',title:'01  SWIM',caption:'REACH • PULL'},
 {a:7.2,b:9.3,k:'swim',mode:'pull',title:'01  SWIM',caption:'BREATHE • DRIVE'},
 {a:9.3,b:11.2,k:'swim',mode:'overhead',title:'01  SWIM',caption:'TURN TOWARD SHORE'},
 {a:11.2,b:13.4,k:'bike',mode:'side',title:'TRANSITION',caption:'SETTLE ON THE BIKE'},
 {a:13.4,b:15.4,k:'bike',mode:'crank',title:'02  BIKE',caption:'KEEP TURNING • STEADY DRIVE'},
 {a:15.4,b:17.4,k:'bike',mode:'track',title:'02  BIKE',caption:'STEADY PRESSURE'},
 {a:17.4,b:19.4,k:'run',mode:'foot',title:'TRANSITION',caption:'SHIFT TO THE ROAD'},
 {a:19.4,b:21.4,k:'run',mode:'side',title:'03  RUN',caption:'LAND SOFTLY'},
 {a:21.4,b:23.5,k:'run',mode:'track',title:'03  RUN',caption:'CARRY YOUR RHYTHM'},
 {a:23.5,b:26.6,k:'swim',mode:'waterline',title:'SMOOTH STROKE',caption:'SAVE EFFORT'},
 {a:26.6,b:29.8,k:'bike',mode:'crank',title:'STEADY PRESSURE',caption:'DRIVE THE WHEELS'},
 {a:29.8,b:33.7,k:'run',mode:'track',title:'RELAXED FORM',caption:'KEEP MOVING'},
 {a:33.7,b:38.2,k:'run',mode:'map',title:'YOUR DISTANCE',caption:'PACE IT FROM THE START'},
 {a:38.2,b:39,k:'swim',mode:'pull',title:'THREE SPORTS',caption:''},
 {a:39,b:39.8,k:'bike',mode:'wheel',title:'ONE RACE',caption:''},
 {a:39.8,b:40.6,k:'run',mode:'foot',title:'ONE FINISH LINE',caption:''},
 {a:40.6,b:43.2,k:'run',mode:'approach',title:'ONE FINISH LINE',caption:'KEEP GOING'},
 {a:43.2,b:45,k:'run',mode:'finish',title:'FINISH',caption:'THREE SPORTS. ONE FINISH LINE.'}
];
const clamp=T.MathUtils.clamp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
function actionOverlay(title,caption,t,d,kind){
 const fade=Math.min(1,Math.max(0,t/.16),Math.max(0,(d-t)/.16));
 ctx.save();ctx.globalAlpha=fade;
 const top=ctx.createLinearGradient(0,0,0,265);top.addColorStop(0,'rgba(24,42,53,.82)');top.addColorStop(1,'rgba(24,42,53,0)');
 ctx.fillStyle=top;ctx.fillRect(0,0,540,265);
 ctx.fillStyle='#ffc85a';ctx.fillRect(30,68,34,4);
 ctx.font='bold 27px Arial';ctx.fillStyle='#f8f2e4';ctx.fillText(title,30,111,480);
 const labels=['SWIM','BIKE','RUN'],active={swim:0,bike:1,run:2}[kind];
 for(let i=0;i<3;i++){
  const x=424+i*30;ctx.fillStyle=i===active?'#ffc85a':'rgba(248,242,228,.48)';
  ctx.beginPath();ctx.arc(x,81,5,0,Math.PI*2);ctx.fill();
 }
 if(caption){
  const bot=ctx.createLinearGradient(0,690,0,960);bot.addColorStop(0,'rgba(24,42,53,0)');bot.addColorStop(1,'rgba(24,42,53,.86)');
  ctx.fillStyle=bot;ctx.fillRect(0,690,540,270);
  ctx.fillStyle='#ffc85a';ctx.fillRect(30,831,34,4);
  ctx.font='bold 24px Arial';ctx.fillStyle='#f8f2e4';ctx.fillText(caption,30,874,480);
 }
 ctx.restore();
}
function routeGraphic(t){
 const q=clamp((t-33.7)/(38.2-33.7),0,1);
 ctx.save();ctx.globalAlpha=.96;
 ctx.fillStyle='rgba(25,42,51,.9)';ctx.beginPath();ctx.roundRect(38,300,464,354,26);ctx.fill();
 ctx.fillStyle='#f8f2e4';ctx.font='bold 24px Arial';ctx.fillText('PICK YOUR COURSE',66,346);
 ctx.font='bold 17px Arial';ctx.fillStyle='#ffc85a';ctx.fillText('SHORT',68,395);ctx.fillText('LONG',412,395);
 ctx.strokeStyle='rgba(248,242,228,.35)';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(72,424);ctx.lineTo(468,424);ctx.stroke();
 const segments=[
  [[94,552],[136,470],[190,610],[232,514]],
  [[232,514],[286,420],[336,600],[390,506]],
  [[390,506],[416,462],[434,464],[450,482]]
 ];
 const point=(p0,p1,p2,p3,u)=>{
  const v=1-u;return [v*v*v*p0[0]+3*v*v*u*p1[0]+3*v*u*u*p2[0]+u*u*u*p3[0],
   v*v*v*p0[1]+3*v*v*u*p1[1]+3*v*u*u*p2[1]+u*u*u*p3[1]];
 };
 const progress=q*segments.length;ctx.strokeStyle='#ffc85a';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();
 ctx.moveTo(...segments[0][0]);
 for(let seg=0;seg<segments.length;seg++){
  const amount=clamp(progress-seg,0,1);if(amount<=0)break;
  for(let j=1;j<=24*amount;j++)ctx.lineTo(...point(...segments[seg],j/24));
 }
 ctx.stroke();
 ctx.fillStyle='#f8f2e4';ctx.beginPath();ctx.arc(94,552,9,0,Math.PI*2);ctx.fill();
 const segIndex=Math.min(segments.length-1,Math.floor(progress));
 const end=point(...segments[segIndex],progress>=segments.length?1:progress-segIndex);
 ctx.fillStyle='#f1604d';ctx.beginPath();ctx.arc(end[0],end[1],12,0,Math.PI*2);ctx.fill();
 ctx.globalAlpha=.18+.25*Math.sin(q*Math.PI);ctx.fillStyle='#f8f2e4';ctx.font='bold 14px Arial';ctx.fillText('SWIM',97,603);ctx.fillText('BIKE',243,603);ctx.fillText('RUN',392,603);
 ctx.restore();
}
function configureCamera(s,q){
 let target,offset,fov=38,push=0,lift=0;
 switch(s.mode){
  case 'ripple': target=V(.05,.02,0);offset=V(.28,.48,3.15);fov=43;push=-.45;break;
  case 'wheel': target=V(.22,.47,.1);offset=V(.95,.28,2.85);fov=38;push=-.22;break;
  case 'foot': target=V(.12,.25,.05);offset=V(-.65,.55,2.85);fov=39;push=-.15;break;
  case 'wide': target=V(0,1.02,0);offset=V(1.9,1.65,7.7);fov=38;lift=.15;break;
  case 'waterline': target=V(.35,-.04,0);offset=V(4.5,.72,2.35);fov=42;push=-.2;break;
  case 'pull': target=V(.42,-.04,.06);offset=V(4.8,.28,1.9);fov=44;push=-.24;break;
  case 'overhead': target=V(0,-.1,0);offset=V(.15,7.5,.05);fov=40;break;
  case 'side': target=V(0,.98,0);offset=V(1.05,.35,5.45);fov=38;push=-.18;break;
  case 'crank': target=V(-.12,.6,.08);offset=V(.25,.15,3.25);fov=42;push=-.30;break;
  case 'track': target=V(-.04,.96,0);offset=V(1.45,.75,5.6);fov=38;push=-.32;break;
  case 'map': target=V(0,0,0);offset=V(.1,8,.1);fov=48;break;
  case 'approach': target=V(0,.94,0);offset=V(2.35,.48,4.25);fov=40;push=.12;break;
  default: target=V(0,.94,0);offset=V(1.6,.8,7.2);fov=39;push=1.3;lift=.55;
 }
 const drift=Math.sin(q*Math.PI);
 target.x+=s.mode==='approach'?-.18*q:.12*drift;
 if(s.mode==='finish')target.y+=lift*smooth(q);
 offset.x+=.18*drift;offset.y+=lift*drift;offset.z+=push*q;
 cam.up.set(0,1,0);
 if(s.mode==='overhead'||s.mode==='map')cam.up.set(0,0,-1);
 cam.fov=fov;cam.updateProjectionMatrix();
 cam.position.copy(target).add(offset);cam.lookAt(target);
}

window.filmFrame=t=>{
 const s=shots.find(x=>t>=x.a&&t<x.b)||shots.at(-1),local=t-s.a,d=s.b-s.a,q=local/d;
 for(const key of ['run','swim','bike'])sets[key].visible=s.k===key;
 run.wrap.visible=s.k==='run';roll.visible=s.k==='swim';bikeModel.visible=bike.group.visible=s.k==='bike';
 runShadow.visible=s.k==='run';bikeShadow.visible=s.k==='bike';finishGate.visible=s.k==='run'&&(s.mode==='approach'||s.mode==='finish');
 if(s.k==='run'){
  run.pose((t/run.Tcycle)%1);
  sets.run.position.x=s.mode==='approach'||s.mode==='finish'?0:-(t*2.44%24);
  if(s.mode==='approach')finishGate.position.x=7.0-(t-s.a)*2.1;
  else if(s.mode==='finish')finishGate.position.x=7.0-(43.2-40.6)*2.1-(t-43.2)*2.0;
  finishStripe.visible=s.mode==='approach'||s.mode==='finish';
  if(finishStripe.visible)finishStripe.position.x=finishGate.position.x;
  const crossed=t>=44.0;
  for(let i=0;i<confetti.length;i++){
   const p=confetti[i],seed=i*.618;
   p.visible=crossed;
   p.position.set(0,
    .35+((t-44)*(.8+(i%5)*.12)+seed)%1.8,
    Math.sin(seed*12)*1.7);
   p.rotation.set(seed*4+t,seed*7,-t*2+seed);
  }
 }else if(s.k==='swim'){
  lie.rotation.z=0;roll.rotation.y=0;roll.position.y=0;scene.updateMatrixWorld(true);
  swim.pose((t/2)%1);lie.rotation.z=-Math.PI/2;roll.position.y=-.045;
  roll.rotation.y=s.mode==='overhead'?smooth(q)*Math.PI/2:0;scene.updateMatrixWorld(true);
  sets.swim.position.x=-(t*1.4%24);
  ['Head','Hand1','Hand-1','Foot1','Foot-1'].forEach((name,i)=>{
   const p=swim.pos(swim.get(name)),phase=(t*1.45+i*.23)%1;
   rings[i].position.set(p.x,.003+i*.001,p.z);rings[i].scale.set((.04+.12*phase)*1.4,.04+.12*phase,1);
   rings[i].visible=Math.abs(p.y)<.13;
  });
 }else{
  fit.pose('hoods',(t*540)%360);bike.wheels.forEach(w=>w.rotation.z=-t*9*Math.PI);
  scene.updateMatrixWorld(true);sets.bike.position.x=-(t*9.48%24);
 }
 if(s.mode==='map'){run.wrap.visible=false;runShadow.visible=false;}
 runShadow.position.set(0,.012,0);bikeShadow.position.set(0,.012,0);
 configureCamera(s,q);renderer.render(scene,cam);ctx.drawImage(renderer.domElement,0,0);
 if(s.mode==='map')routeGraphic(t);
 actionOverlay(s.title,s.caption,local,d,s.k);
 return canvas.toDataURL('image/jpeg',.93);
};
window.filmAudit=()=>({duration:45,shotCount:shots.length,shotSeconds:shots.map(s=>[s.a,s.b,s.k,s.mode]),trisuit:'race-white-ink',finishCrossingAt:44});
window.clayReady=true;
