// Contact sheet of the film characters in a wardrobe suit, dressed the same way
// render/runtime.js dresses them (own skin tone, stored shoes, ink outline).
// Default: the project default suit. ?suit=<name> applies the default first and
// then the named preset, which also checks that switching suits works.
// ?sheet=detail shows close-ups instead of full-body views.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {applyTrisuit,DEFAULT_TRISUIT,TRISUITS} from './wardrobe.js';
import {addCharacterOutline} from '../outlines.js';
import {upgradeShoulders} from '../shoulders.js';
import {setupRig} from '../../animations/shared/mara-static-rig.js';

const params=new URLSearchParams(location.search);
const suit=params.get('suit')||DEFAULT_TRISUIT;
const CELL_W=480,CELL_H=600,LABEL_H=44;
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(CELL_W*4,CELL_H*2);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
renderer.setScissorTest(true);

const loader=new GLTFLoader();
async function character(kind,file,skin){
  const root=(await loader.loadAsync(file)).scene;
  upgradeShoulders(root);   // as render/runtime.js does on load
  const mesh=root.getObjectByProperty('isSkinnedMesh',true);
  if(kind==='kai'){mesh.scale.set(1,1,1);root.scale.setScalar(1.05);}
  const dress={skin,keep:(x,y)=>y<-.95};
  applyTrisuit(root,DEFAULT_TRISUIT,dress);
  if(suit!==DEFAULT_TRISUIT)applyTrisuit(root,suit,dress);
  const scene=new T.Scene();scene.background=new T.Color(0x8f9a9c);
  scene.add(new T.HemisphereLight(0xfff1dc,0xe9b48a,1.2));
  const key=new T.DirectionalLight(0xffe2b8,3);key.position.set(3,5,5);scene.add(key);
  const rim=new T.DirectionalLight(0xcff3ff,1.6);rim.position.set(-3,2,-4);scene.add(rim);
  const fill=new T.DirectionalLight(0xfff4e0,.6);fill.position.set(-4,3,5);scene.add(fill);
  scene.add(root);
  const rig=setupRig(root);addCharacterOutline(root);
  return {label:`${kind==='kai'?'Kai':'Mara'}: ${TRISUITS[suit].label}`,scene,rig,mesh};
}
const rows=[
  await character('mara','../mara-gate2-v5.glb',0xa96340),
  await character('kai','../kai-gate2-v5.glb',0x7c4b35),
];

const SHEETS={
  overview:[
    {name:'Front',pos:[6.4,0,0],at:[0,-.07,0],fov:20},
    {name:'Right side',pos:[0,0,6.4],at:[0,-.07,0],fov:20},
    {name:'Back',pos:[-6.4,0,0],at:[0,-.07,0],fov:20},
    {name:'Running pose, three-quarter',pos:[4.6,.5,4.2],at:[0,-.07,0],fov:20,run:true},
  ],
  detail:[
    {name:'Chest',pos:[3,.3,0],at:[0,.3,0],fov:11},
    {name:'Right hip and thigh',pos:[0,-.2,3],at:[0,-.2,0],fov:15},
    {name:'Back',pos:[-3,.25,0],at:[0,.25,0],fov:13},
    {name:'Fade and leg hem, front',pos:[3,-.2,.5],at:[0,-.2,.08],fov:14},
  ],
};
const sheetName=params.get('sheet')==='detail'?'detail':'overview';
const views=SHEETS[sheetName];
const camera=new T.PerspectiveCamera(20,CELL_W/CELL_H,.1,50);
// Hanging-arm views render first; the running pose is applied last.
for(const view of [...views.filter(v=>!v.run),...views.filter(v=>v.run)]){
  const col=views.indexOf(view);
  rows.forEach((row,r)=>{
    if(view.run)row.rig.apply(2);
    camera.fov=view.fov;camera.position.set(...view.pos);camera.lookAt(...view.at);camera.updateProjectionMatrix();
    const x=col*CELL_W,y=(1-r)*CELL_H;
    renderer.setViewport(x,y,CELL_W,CELL_H);renderer.setScissor(x,y,CELL_W,CELL_H);renderer.render(row.scene,camera);
  });
}

// Labelled sheet, so a saved still explains itself.
const sheet=document.createElement('canvas');sheet.width=CELL_W*4;sheet.height=(CELL_H+LABEL_H)*2;
const g=sheet.getContext('2d');g.fillStyle='#1d2329';g.fillRect(0,0,sheet.width,sheet.height);
rows.forEach((row,r)=>{
  const top=r*(CELL_H+LABEL_H);
  g.drawImage(renderer.domElement,0,r*CELL_H,CELL_W*4,CELL_H,0,top+LABEL_H,CELL_W*4,CELL_H);
  g.fillStyle='#f4f1ea';g.font='600 20px "Segoe UI",Arial,sans-serif';g.textBaseline='middle';
  g.fillText(row.label,16,top+LABEL_H/2);
  g.fillStyle='#aab4bc';g.font='15px "Segoe UI",Arial,sans-serif';g.textAlign='right';
  views.forEach((v,c)=>g.fillText(v.name,(c+1)*CELL_W-14,top+LABEL_H/2));g.textAlign='left';
});
document.body.appendChild(sheet);

window.suitCheck={rows,suit,sheetName};
// Works with a review server that accepts POST /__save/<name>.png.
window.saveSheet=async name=>{
  const blob=await new Promise(done=>sheet.toBlob(done,'image/png'));
  return (await fetch('/__save/'+name,{method:'POST',body:blob})).status;
};
window.previewReady=true;
