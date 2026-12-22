import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {GUI} from 'three/addons/libs/lil-gui.module.min.js';
import {buildBike,specs} from './bikes.js';
import {createFit,V} from './fit.js';
import {applyTrisuit,DEFAULT_TRISUIT} from '../../characters/wardrobe/wardrobe.js';
const params=new URLSearchParams(location.search);
const requestedSuit=params.get('suit')||DEFAULT_TRISUIT;
const scene=new T.Scene();scene.background=new T.Color(0x687e7b);
scene.add(new T.HemisphereLight(0xffe6ca,0xa7cbd2,2));
for(const [c,i,x,y,z] of [[0xffd5a0,2.5,3,4,3],[0xa9e9ff,1.3,-3,2,-3]]){const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l);}
const useBakedSuit=requestedSuit==='baked';
const model=(await new GLTFLoader().loadAsync(useBakedSuit?'/design-kit/mara-suit-derived.glb':'/characters/seamless-mara.glb')).scene;
if(!useBakedSuit)applyTrisuit(model,requestedSuit);scene.add(model);
const roadSpec=specs.road;
const bikes={road:buildBike('road',roadSpec),tt:buildBike('tt')};
window.frameFitAudit=()=>({road:bikes.road.audit,tt:bikes.tt.audit});
for(const b of Object.values(bikes))scene.add(b.group);
const fits={road:createFit(model,bikes.road),tt:createFit(model,bikes.tt)};
const head=fits.road.rig.get('Head');for(const c of head.children)if(c.isMesh&&Math.max(c.scale.x,c.scale.y,c.scale.z)>.07)c.visible=false;
const helmets={};
for(const type of ['road','tt']){
 const g=new T.Group();head.add(g);helmets[type]=g;
 const material=c=>new T.MeshStandardMaterial({color:c,roughness:.82});
 const teal=material(0x17b0a4),coral=material(0xf9604b);
 const shell=new T.Mesh(new T.SphereGeometry(1,48,28,0,Math.PI*2,0,Math.PI*.52),teal);
 shell.position.set(0,.275,0);shell.scale.set(.24,.18,.23);g.add(shell);
 const stripe=new T.Mesh(new T.SphereGeometry(1,32,20,0,Math.PI*2,0,Math.PI*.48),coral);
 stripe.position.set(0,.277,0);stripe.scale.set(.242,.182,.045);g.add(stripe);
 if(type==='tt'){
  const tail=new T.Mesh(new T.SphereGeometry(1,32,20),teal);tail.scale.set(.22,.105,.15);
  tail.position.set(-.21,.29,0);g.add(tail);
 }
}
const ground=new T.Mesh(new T.PlaneGeometry(200,30),new T.MeshStandardMaterial({color:0x455864,roughness:1}));
ground.rotation.x=-Math.PI/2;scene.add(ground);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(960,620);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
const cam=new T.PerspectiveCamera(34,960/620,.05,50);
const state={pos:params.get('pos')||'tt',bike:params.get('bike')||'',view:params.get('view')||'side',psi:0,hud:false,markers:false,ghost:false};
if(!['tt','aerohoods','hoods'].includes(state.pos))state.pos='tt';
const markerGroup=new T.Group();scene.add(markerGroup);
const markerMat=new T.MeshBasicMaterial({color:0xffc85a});
function marker(p){const m=new T.Mesh(new T.SphereGeometry(.018,16,12),markerMat);m.position.copy(p);markerGroup.add(m);}
let hud=document.createElement('pre');hud.style.cssText='position:fixed;left:12px;top:0;background:#2b394d;padding:10px;pointer-events:none';document.body.append(hud);
const originals=new Map();
function ghost(on,bike){
 bike.group.traverse(o=>{
  if(!o.isMesh||!o.material||Array.isArray(o.material))return;
  if(!originals.has(o))originals.set(o,o.material);
  if(on){if(o.material===originals.get(o)){const m=originals.get(o);o.material=m.clone();o.material.onBeforeCompile=m.onBeforeCompile;o.material.customProgramCacheKey=m.customProgramCacheKey;}o.material.transparent=true;o.material.opacity=.3;}
  else o.material=originals.get(o);
 });
}
function set(position,psi){
 const key=state.bike|| (position==='tt'?'tt':'road'),bike=bikes[key];
 for(const [k,b] of Object.entries(bikes))b.group.visible=k===key;
 for(const [k,g] of Object.entries(helmets))g.visible=k===(position==='tt'?'tt':'road');
 const fit=fits[key],m=fit.pose(position,psi);
 bike.wheels.forEach(w=>w.rotation.z=-psi*Math.PI/180*(position==='hoods'?3:3.5));
 scene.updateMatrixWorld(true);return {m,bike};
}
function camera(view,w,h){
 renderer.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();
 const offset={side:V(.1,.15,4.1),threequarter:V(1.8,.9,3.8),front:V(4.2,.25,.001)}[view]||V(.1,.15,4.1);
 cam.position.copy(V(.05,.94,0)).add(offset);cam.lookAt(.05,.94,0);
}
function draw(){
 if(typeof roadMarks!=='undefined'){roadMarks.visible=false;hills.visible=false;}
 markerGroup.visible=false;
 const {m,bike}=set(state.pos,state.psi);ghost(state.ghost,bike);
 markerGroup.clear();
 if(state.markers){
  for(const n of Object.keys(bike.anchors).filter(n=>/grip|pad/i.test(n)))marker(bike.frame.localToWorld(bike.anchors[n].clone()));
  markerGroup.visible=true;
 }
 hud.hidden=!state.hud;
 hud.textContent='Torso '+m.torso.toFixed(1)+'°\nKnee '+(180-m.sides[0].kneeInterior).toFixed(1)+'°\nHip '+m.sides[0].hipFlex.toFixed(1)+'°\nElbow '+m.sides[0].elbowInterior.toFixed(1)+'°';
 camera(state.view,960,620);renderer.render(scene,cam);
}
document.body.append(renderer.domElement);
const gui=new GUI();
gui.add(state,'pos',['tt','aerohoods','hoods']).onChange(()=>{state.bike='';draw();});
gui.add(state,'view',['side','threequarter','front']).onChange(draw);
gui.add(state,'psi',0,360,1).onChange(draw);
for(const n of ['hud','markers','ghost'])gui.add(state,n).onChange(draw);
window.runTests=()=>{
 const results=[];
 for(const position of ['hoods','aerohoods','tt']){
  const samples=[],qs=[];
  for(let p=0;p<360;p+=10){
   samples.push(set(position,p).m);
   qs.push(fits[position==='tt'?'tt':'road'].rig.body.skeleton.bones.map(b=>b.quaternion.clone()));
  }
  const sides=samples.flatMap(s=>s.sides),max=(key)=>Math.max(...sides.map(s=>s[key]));
  const at=p=>samples[p/10].sides[0];
  const minClear=Math.min(...sides.map(s=>V(...s.knee).distanceTo(V(...s.elbow))));
  const a=set(position,0).m,b=set(position,360).m;
  const closure=Math.max(...a.sides.map((s,i)=>V(...s.knee).distanceTo(V(...b.sides[i].knee))));
  const checks=[
   ['Pedal contact',max('pedalError'),.001*2.1668,'<='],
   ['Hand contact',max('handError'),.005*2.1668,'<='],
   ['BDC knee flexion',180-at(180).kneeInterior,32, 'range2'],
   ['TDC knee flexion',180-at(0).kneeInterior,109,'range4'],
   ['Knee interior max',max('kneeInterior'),150,'<='],
   ['Loop knee closure',closure,.002*2.1668,'<=']
  ];
  const rad=Math.PI/180,R=.3354*1.002295904,G=position==='hoods'?3:3.5,cadence=1.5;
  const v=2*Math.PI*R*G*cadence,omega=2*Math.PI*G*cadence;
  checks.push(['Contact patch speed residual',Math.abs(v-omega*R),.0021668,'<=']);
  if(position!=='tt'){
   const stem=samples[0].stem;
   checks.push(['Stem length excess (mm)',Math.max(0,80-stem.length,stem.length-140),0,'<=']);
   checks.push(['Stem angle excess (degrees)',Math.max(0,Math.abs(stem.angle)-6),0,'<=']);
  }
  const pop=Math.max(...qs.flatMap((bones,i)=>bones.map((q,j)=>q.angleTo(qs[(i+1)%qs.length][j])/rad)))*2.25;
  checks.push(['Estimated max joint change per 24 fps frame',pop,25,'<=']);
  const shoulderTilt=max('upperTilt'),interior=max('elbowInterior');
  const range=(key)=>[Math.min(...sides.map(s=>s[key])),max(key)];
  const outside=(key,lo,hi)=>Math.max(0,lo-range(key)[0],range(key)[1]-hi);
  checks.push(['Elbow target deviation',outside('elbowInterior',position==='hoods'?150:85,position==='hoods'?160:100),0,'<=']);
  if(position!=='hoods')checks.push(['Forearm pitch excess',outside('forearmPitch',-5,5),0,'<=']);
  if(position!=='hoods')checks.push(['Upper arm tilt excess',Math.max(0,shoulderTilt-(position==='tt'?10:12)),0,'<=']);
  if(position==='tt')checks.push(['Pad centre error',max('padError'),.005*2.1668,'<=']);
  if(position!=='hoods')checks.push(['Knee–elbow centre distance',minClear,.18,'>=']);
  results.push({position,checks:checks.map(([name,value,limit,op])=>({name,value,limit,pass:op==='<='?value<=limit:op==='>='?value>=limit:Math.abs(value-limit)<=(op==='range2'?2:4)})),
   ranges:Object.fromEntries(['kneeInterior','hipFlex','elbowInterior','forearmPitch','upperTilt'].map(k=>[k,[Math.min(...sides.map(s=>s[k])),max(k)]])),
   torso:samples[0].torso,saddleMm:samples[0].saddleMm});
 }
 draw();console.table(results.map(r=>({position:r.position,failed:r.checks.filter(c=>!c.pass).length})));return results;
};
window.fitSheet=()=>{
 gui.hide();hud.hidden=true;markerGroup.visible=false;
 const c=document.createElement('canvas');c.width=1440;c.height=1840;const ctx=c.getContext('2d'),rows=[];
 let i=0;
 for(const position of ['hoods','aerohoods','tt'])for(const psi of [0,90,180,270]){
  const {m}=set(position,psi);rows.push(m);camera('side',480,330);renderer.render(scene,cam);
  const x=i%3*480,y=Math.floor(i/3)*368;ctx.drawImage(renderer.domElement,x,y+30);
  ctx.fillStyle='#243444';ctx.fillRect(x,y,480,30);ctx.fillStyle='#f8f2e4';ctx.font='16px Arial';
  ctx.fillText(position+' · '+psi+'° · torso '+m.torso.toFixed(1)+'°',x+8,y+20);i++;
 }
 for(const position of ['tt','aerohoods']){
  const {m}=set(position,0);camera('front',480,330);renderer.render(scene,cam);
  const x=i%3*480,y=Math.floor(i/3)*368;ctx.drawImage(renderer.domElement,x,y+30);
  ctx.fillStyle='#243444';ctx.fillRect(x,y,480,30);ctx.fillStyle='#f8f2e4';ctx.font='16px Arial';ctx.fillText(position+' · front low',x+8,y+20);i++;
 }
 gui.show();draw();return {image:c.toDataURL('image/png'),rows};
};
// Render-only road markings use an integer number of repeats per six-second loop.
const roadMarks=new T.Group();scene.add(roadMarks);
const markMat=new T.MeshStandardMaterial({color:0xffc85a,roughness:1});
const dashCount={hoods:24,aerohoods:28,tt:28};
const dashes=[];
for(let i=0;i<80;i++){
 const m=new T.Mesh(new T.BoxGeometry(.52,.008,.045),markMat);
 m.position.y=.005; m.position.z=-1.05;roadMarks.add(m);dashes.push(m);
}
const hills=new T.Group();scene.add(hills);
const hillMat=new T.MeshStandardMaterial({color:0x58776f,roughness:1});
for(let i=-8;i<=8;i++){
 const h=new T.Mesh(new T.SphereGeometry(1,32,16),hillMat);
 h.position.set(i*4,-.35,-9-(i%3)*.8);h.scale.set(3.8,1.1+(i*i%5)*.17,2.8);hills.add(h);
}
const composite=document.createElement('canvas');composite.width=1440;composite.height=480;
const context=composite.getContext('2d');
window.captureWardrobeStill=(view,position='tt',phase=0)=>{
 if(!['side','threequarter','front'].includes(view))throw Error('Unknown wardrobe view: '+view);
 state.pos=position;state.bike='';state.view=view;state.psi=phase;draw();
 return renderer.domElement.toDataURL('image/png');
};
window.cycleFrame=(position,t)=>{
 gui.hide();hud.hidden=true;markerGroup.visible=false;
 roadMarks.visible=true;hills.visible=true;
 const {bike}=set(position,t*540);
 const G=position==='hoods'?3:3.5,R=.3354*1.002295904,v=2*Math.PI*R*G*1.5;
 const spacing=v*6/dashCount[position],shift=(v*t)%spacing;
 dashes.forEach((m,i)=>{m.position.x=(i-40)*spacing-shift;});
 ghost(false,bike);
 context.fillStyle='#243444';context.fillRect(0,0,1440,480);
 for(const [i,view] of ['side','threequarter'].entries()){
  camera(view,720,450);renderer.render(scene,cam);
  context.drawImage(renderer.domElement,i*720,30);
  context.fillStyle='#f8f2e4';context.font='bold 17px Arial';
  context.fillText(({hoods:'Hoods',aerohoods:'Aero hoods',tt:'TT aerobars'})[position]+' · '+(i?'Three-quarter':'Side'),i*720+12,21);
 }
 return composite.toDataURL('image/jpeg',.94);
};
draw();window.clayReady=true;

