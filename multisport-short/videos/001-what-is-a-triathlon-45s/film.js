import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {prepareRun} from './run-pose.js';
import {prepareSwim,V,rad} from '../../animations/swimming/swim-rig.js';
import {buildBike} from '../../animations/cycling/bikes.js';
import {createFit} from '../../animations/cycling/fit.js';
import {addBikeOutline,addCharacterOutline} from '../../characters/outlines.js';
const scene=new T.Scene(), loader=new GLTFLoader();
const load=async()=>{
 const model=(await loader.loadAsync('/characters/seamless-mara.glb')).scene;
 addCharacterOutline(model);return model;
};
const run=prepareRun(await load(),scene);
const lie=new T.Group(),roll=new T.Group();scene.add(roll);roll.add(lie);
const sm=await load();lie.add(sm);const swim=prepareSwim(sm);
swim.body.geometry=swim.body.geometry.clone();
{
 const a=swim.body.geometry.attributes,c=new T.Color(0xa96340);
 for(let i=0;i<a.position.count;i++)if(a.position.getY(i)<-.95)a.color.setXYZ(i,c.r,c.g,c.b);
 a.color.needsUpdate=true;
}
for(const c of swim.get('Head').children)if(c.isMesh)c.visible=false;
const cm=await load();scene.add(cm);
const bike=buildBike('road');addBikeOutline(bike.group);scene.add(bike.group);
const fit=createFit(cm,bike);
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.88});
const gold=mat(0xffc85a),ink=mat(0x2b394d),cream=mat(0xf8f2e4),teal=mat(0x17b0a4),coral=mat(0xf9604b);
function mesh(parent,geo,m,x,y,z){
 const o=new T.Mesh(geo,m);parent.add(o);o.position.set(x,y,z);return o;
}
function ball(p,m,x,y,z,a,b,c){
 const o=mesh(p,new T.SphereGeometry(1,32,20),m,x,y,z);o.scale.set(a,b,c);return o;
}
function box(p,m,x,y,z,a,b,c){return mesh(p,new T.BoxGeometry(a,b,c),m,x,y,z);}
const sh=swim.get('Head');
mesh(sh,new T.SphereGeometry(1,40,28,0,Math.PI*2,0,Math.PI*.56),gold,0,.18,0).scale.set(.244,.256,.234);
for(const s of [-1,1]){
 ball(sh,ink,.218,.19,s*.088,.039,.059,.057);
 ball(sh,mat(0x548c94),.246,.19,s*.088,.021,.043,.044);
}
const strap=new T.CatmullRomCurve3([V(.22,.19,-.14),V(.06,.23,-.235),V(-.24,.25,0),V(.06,.23,.235),V(.22,.19,.14)]);
mesh(sh,new T.TubeGeometry(strap,48,.014,12,false),cream,0,0,0);
const ch=fit.rig.get('Head');
for(const c of ch.children)if(c.isMesh&&Math.max(c.scale.x,c.scale.y,c.scale.z)>.07)c.visible=false;
const helmet=mesh(ch,new T.SphereGeometry(1,40,28,0,Math.PI*2,0,Math.PI*.52),teal,0,.275,0);
helmet.scale.set(.24,.18,.23);
scene.add(new T.HemisphereLight(0xffe6ca,0xa7cbd2,1.8));
for(const [c,i,x,y,z] of [[0xffd5a0,2.5,3,4,3],[0xa9e9ff,1.3,-3,2,-3]]){
 const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l);
}
const sets={run:new T.Group(),swim:new T.Group(),bike:new T.Group()};
Object.values(sets).forEach(g=>scene.add(g));
const R=sets.run,S=sets.swim,B=sets.bike;
const ground=(p,m,y)=>box(p,m,0,y-.08,0,100,.16,35);
ground(R,mat(0xb5634c),0);
for(let z=-8;z<=8;z+=1.22)box(R,cream,0,.002,z,100,.004,.035);
box(R,mat(0x517261),0,-.015,-10,100,.07,8);
box(R,cream,0,.72,-4,100,.045,.045);
for(let x=-48;x<49;x+=1.8)box(R,cream,x,.35,-4,.045,.7,.045);
for(let x=-48;x<49;x+=2.5){
 box(R,mat(0x654b3b),x,.65,-8,.2,1.3,.2);
 ball(R,mat(0x426f58),x,1.9,-8,.85,1.3,.85);
}
ground(S,mat(0x318e99),-1.25);
for(let z=-8;z<9;z+=1.8){
 box(S,cream,0,-1.244,z,100,.008,.025);
 if(z< -1 && Math.round((z+8)/1.8)%2===0)for(let x=-48;x<49;x+=.48)
  ball(S,gold,x,-.015,z,.18,.07,.09);
}
const water=mesh(S,new T.PlaneGeometry(100,25),new T.MeshStandardMaterial({color:0x16848e,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide}),0,0,0);
water.rotation.x=-Math.PI/2;
box(S,mat(0x548184),0,.1,-10,100,2,.5);
box(S,cream,0,-.04,-9.5,100,.1,1);
const rings=[];
for(let i=0;i<5;i++){
 const m=new T.MeshBasicMaterial({color:0xc5e4dc,transparent:true,opacity:.45,depthWrite:false});
 const o=mesh(S,new T.RingGeometry(.96,1,48),m,0,.003,0);o.rotation.x=-Math.PI/2;rings.push(o);
}
ground(B,mat(0x455864),0);
for(let x=-48;x<49;x+=1.7)box(B,gold,x,.003,0, .8,.005,.04);
for(let z of [-3,3])box(B,cream,0,.002,z,100,.004,.035);
for(let x=-48;x<49;x+=3){
 ball(B,mat(0x496b60),x,.1,-10,2,1.6,2);
 box(B,mat(0x62747b),x,.25,-6,.1,.5,.1);
}
const sun=ball(scene,gold,-2.5,4.5,-14,1.8,1.8,1.8);
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;
const sc=shadowCanvas.getContext('2d'),sg=sc.createRadialGradient(64,64,3,64,64,62);
sg.addColorStop(0,'rgba(30,39,45,.45)');sg.addColorStop(.55,'rgba(30,39,45,.22)');sg.addColorStop(1,'rgba(30,39,45,0)');
sc.fillStyle=sg;sc.fillRect(0,0,128,128);
const shadowTex=new T.CanvasTexture(shadowCanvas);shadowTex.colorSpace=T.SRGBColorSpace;
const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});
const runShadow=mesh(scene,new T.PlaneGeometry(1.35,.65),shadowMat,0,.012,0);
runShadow.rotation.x=-Math.PI/2;
const bikeShadow=mesh(scene,new T.PlaneGeometry(2.4,.65),shadowMat,0,.012,0);
bikeShadow.rotation.x=-Math.PI/2;
scene.fog=new T.FogExp2(0x819693,.025);
scene.background=new T.Color(0x819693);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(540,960);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
const cam=new T.PerspectiveCamera(38,540/960,.05,100);
const canvas=document.createElement('canvas');canvas.width=540;canvas.height=960;
const ctx=canvas.getContext('2d');
const chapters=[
 [0,5.8,'run','WHAT IS A TRIATHLON?',''],
 [5.8,11.4,'swim','01  SWIM','Find your rhythm'],
 [11.4,16.8,'bike','02  BIKE','Steady on the pedals'],
 [16.8,23.8,'run','03  RUN','One step at a time'],
 [23.8,27,'swim','SWIM','Rhythm'],
 [27,30,'bike','BIKE','Steady effort'],
 [30,33.2,'run','RUN','Endurance'],
 [33.2,38.2,'run','RUN','Endurance'],
 [38.2,41.5,'bike','THREE DISCIPLINES',''],
 [41.5,45,'run','ONE FINISH LINE','Life in Three Paces']
];
function label(title,sub,t,d){
 const a=Math.min(1,Math.max(0,t/.22),Math.max(0,(d-t)/.22));
 ctx.save();ctx.globalAlpha=a;
 const g=ctx.createLinearGradient(0,0,0,320);g.addColorStop(0,'rgba(27,43,57,.85)');g.addColorStop(1,'rgba(27,43,57,0)');
 ctx.fillStyle=g;ctx.fillRect(0,0,540,320);
 ctx.fillStyle='#ffc85a';ctx.fillRect(30,68,36,4);
 ctx.font='bold 29px Arial';ctx.fillStyle='#f8f2e4';ctx.fillText(title,30,115,480);
 if(sub){ctx.font='20px Arial';ctx.fillStyle='#f8f2e4';ctx.fillText(sub,30,149,480);}
 ctx.restore();
}
window.filmFrame=t=>{
 const chp=chapters.find(c=>t>=c[0]&&t<c[1])||chapters.at(-1);
 const [start,end,kind,title,sub]=chp,u=t-start;
 run.wrap.visible=kind==='run';roll.visible=kind==='swim';cm.visible=bike.group.visible=kind==='bike';
 runShadow.visible=kind==='run';bikeShadow.visible=kind==='bike';
 R.visible=kind==='run';S.visible=kind==='swim';B.visible=kind==='bike';
 if(kind==='run')run.pose((t/run.Tcycle)%1);
 if(kind==='swim'){
  lie.rotation.z=0;roll.position.y=0;scene.updateMatrixWorld(true);
  swim.pose((t/2)%1);lie.rotation.z=-Math.PI/2;roll.position.y=-.045;scene.updateMatrixWorld(true);
  ['Head','Hand1','Hand-1','Foot1','Foot-1'].forEach((n,i)=>{
   const p=swim.pos(swim.get(n)),v=(t*1.5+i*.23)%1;
   rings[i].position.set(p.x,.003+i*.001,p.z);rings[i].scale.set((.04+.12*v)*1.4,.04+.12*v,1);rings[i].visible=Math.abs(p.y)<.13;
  });
 }
 if(kind==='bike'){
  fit.pose('hoods',t*540%360);
  bike.wheels.forEach(w=>w.rotation.z=-t*9*Math.PI);
  scene.updateMatrixWorld(true);
 }
 sets[kind].position.x=-(t*(kind==='run'?2.44:kind==='bike'?9.48:1.4)%24);
 const q=u/(end-start),swing=Math.sin(q*Math.PI*2);
 const target=V(kind==='swim'?.12:0,kind==='swim'?-.03:kind==='bike'?.95:1.02,0);
 const dist=kind==='swim'?6.7:kind==='bike'?5.6:4.4;
 cam.position.copy(target).add(V(1.0+1.25*Math.sin(q*Math.PI),kind==='swim'?1.1:.35+.35*Math.cos(q*Math.PI*2),dist*(1-.08*q)));
 cam.lookAt(target);renderer.render(scene,cam);
 ctx.drawImage(renderer.domElement,0,0);label(title,sub,u,end-start);
 return canvas.toDataURL('image/jpeg',.93);
};
window.clayReady=true;
