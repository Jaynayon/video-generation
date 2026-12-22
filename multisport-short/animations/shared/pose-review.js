import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {setupRig,keys} from './mara-static-rig.js';
const g=await new GLTFLoader().loadAsync('/characters/seamless-mara.glb');
const model=g.scene,wrap=new T.Group(),scene=new T.Scene();wrap.add(model);scene.add(wrap);
scene.background=new T.Color(0x687e7b);
scene.add(new T.HemisphereLight(0xffe6ca,0xa7cbd2,1.8));
const key=new T.DirectionalLight(0xffd5a0,2.5);key.position.set(3,4,3);scene.add(key);
const rim=new T.DirectionalLight(0xa9e9ff,1.3);rim.position.set(-3,2,-3);scene.add(rim);
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(480,520);
const camera=new T.PerspectiveCamera(34,480/520,.1,50);
const rig=setupRig(model),sheet=document.querySelector('#sheet'),ctx=sheet.getContext('2d');
const names=['Contact','Midstance','Toe-off','Early swing','Mid swing','Late swing'];
function draw(i,view,g,ox,oy){
 wrap.position.y=0;rig.apply(i);scene.updateMatrixWorld(true);
 const body=rig.body,p=body.geometry.attributes.position,v=new T.Vector3();
 let bottom=Infinity;
 for(let j=0;j<p.count;j++)if(p.getY(j)<-.89){
  body.getVertexPosition(j,v);body.localToWorld(v);bottom=Math.min(bottom,v.y);
 }
 wrap.position.y=-bottom;scene.updateMatrixWorld(true);
 camera.position.set(view?2.8:0,1.3,view?4.1:4.8);camera.lookAt(0,1.04,0);
 r.render(scene,camera);g.drawImage(r.domElement,ox,oy+42,480,520);
 g.fillStyle='#243444';g.fillRect(ox,oy,480,42);g.fillRect(ox,oy+562,480,38);
 g.fillStyle='#f8f2e4';g.font='bold 18px Arial';
 const k=keys[i];g.fillText(names[i]+'  φ '+k.phi.toFixed(2)+' · '+(view?'¾':'Side'),ox+12,oy+28);
 g.font='14px Arial';g.fillText('Hip '+k.hip+'°  Knee '+k.knee+'°  Ankle '+k.ankle+'°  Arm '+k.shoulder+'° / '+k.elbow+'°  (pre-E)',ox+12,oy+586);
 // Ground and ankle plumb guides projected into the panel.
 const project=v=>{v.project(camera);return [ox+(v.x+1)*240,oy+42+(1-v.y)*260];};
 const line=(a,b,color)=>{g.strokeStyle=color;g.lineWidth=1.5;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();};
 line(project(new T.Vector3(-1.05,0,0)),project(new T.Vector3(1.05,0,0)),'#ffc85a');
 const ankle=rig.get('Foot1').getWorldPosition(new T.Vector3());
 line(project(ankle.clone()),project(new T.Vector3(ankle.x,0,ankle.z)),'#f8f2e4');
}
function contactSheet(){
 sheet.width=2880;sheet.height=1200;
 for(let view=0;view<2;view++)for(let i=0;i<6;i++)draw(i,view,ctx,i*480,view*600);
}
const phase=new URLSearchParams(location.search).get('phase');
if(phase!==null&&keys.some(k=>k.phi===Number(phase))){
 const i=keys.findIndex(k=>k.phi===Number(phase));sheet.width=960;sheet.height=600;
 draw(i,0,ctx,0,0);draw(i,1,ctx,480,0);
}else contactSheet();
for(let i=0;i<6;i++){const b=document.createElement('button');b.textContent=(i+1)+' '+names[i];
 b.onclick=()=>{sheet.width=960;sheet.height=600;draw(i,0,ctx,0,0);draw(i,1,ctx,480,0);};document.querySelector('#buttons').append(b);}
addEventListener('keydown',e=>{if(+e.key>=1&&+e.key<=6)document.querySelectorAll('button')[+e.key-1].click();});
window.reviewImage=()=>sheet.toDataURL('image/png');window.probes=rig.probes;
window.rigChecks=rig.stress();window.clayReady=true;
