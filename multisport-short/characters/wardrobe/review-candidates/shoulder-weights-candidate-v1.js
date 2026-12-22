// Review candidate: tighter shoulder skin weights, applied in memory at load.
// No character file, generator, skeleton or animation is changed.
//
// Today each vertex is weighted by distance to the nearest bones, and the arm
// bone starts at the shoulder joint, close to the chest surface. So chest skin
// well inside the joint follows the arm and folds when the arm drops.
// The candidate scales the arm's weight by how far along the arm a vertex
// sits: none more than IN inside the joint, full weight OUT beyond it, a smooth
// blend between. What the arm gives up goes to the Chest bone.
//
// Top row: current weights. Bottom row: candidate.
// ?kind=kai shows Kai. ?in=0.06&out=0.05 changes the blend band.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {applyTrisuit} from '../wardrobe.js';
import {addCharacterOutline} from '../../outlines.js';
import {setupRig} from '../../../animations/shared/mara-static-rig.js';

const params=new URLSearchParams(location.search);
const kind=params.get('kind')==='kai'?'kai':'mara';
const IN=Number(params.get('in')??.06),OUT=Number(params.get('out')??.05);
const CELL_W=400,CELL_H=440,LABEL_H=44,COLS=5;

export function tightenShoulderWeights(mesh,{inside=IN,outside=OUT}={}){
  const g=mesh.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  const bones=mesh.skeleton.bones,chest=bones.findIndex(b=>b.name==='Chest');
  const jointOf=name=>{const i=bones.findIndex(b=>b.name===name);
    return new T.Vector3().setFromMatrixPosition(new T.Matrix4().copy(mesh.skeleton.boneInverses[i]).invert().premultiply(mesh.bindMatrixInverse));};
  const arm=bones.map(()=>null);
  for(const side of ['-1','1']){
    const shoulder=jointOf('UpperArm'+side),axis=jointOf('Forearm'+side).sub(shoulder).normalize();
    bones.forEach((b,i)=>{if(/^(UpperArm|Forearm|Hand)/.test(b.name)&&b.name.endsWith(side)&&(side==='-1'||!b.name.endsWith('-1')))arm[i]={shoulder,axis};});
  }
  const v=new T.Vector3();let changed=0,moved=0;
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);let freed=0,chestSlot=-1,low=0;
    for(let j=0;j<4;j++){
      const b=si.getX?si.array[i*4+j]:0,w=sw.array[i*4+j],a=arm[b];
      if(b===chest)chestSlot=j;
      if(a){
        const t=v.clone().sub(a.shoulder).dot(a.axis),k=T.MathUtils.smoothstep(t,-inside,outside);
        freed+=w*(1-k);sw.array[i*4+j]=w*k;
      }
      if(sw.array[i*4+j]<sw.array[i*4+low])low=j;
    }
    if(freed<=1e-6)continue;
    if(chestSlot<0){chestSlot=low;freed+=sw.array[i*4+low];sw.array[i*4+low]=0;si.array[i*4+low]=chest;}
    sw.array[i*4+chestSlot]+=freed;changed++;moved+=freed;
  }
  si.needsUpdate=true;sw.needsUpdate=true;
  return {changedVertices:changed,meanWeightMoved:changed?moved/changed:0};
}

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(CELL_W*COLS,CELL_H*2);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
renderer.setScissorTest(true);
const plain=new T.MeshStandardMaterial({color:0xb9bec2,roughness:.75});

async function build(label,tighten){
  const root=(await new GLTFLoader().loadAsync(`../../${kind}-gate2-v5.glb`)).scene;
  const mesh=root.getObjectByProperty('isSkinnedMesh',true);
  if(kind==='kai'){mesh.scale.set(1,1,1);root.scale.setScalar(1.05);}
  const report=tighten?tightenShoulderWeights(mesh):null;
  applyTrisuit(root,undefined,{skin:kind==='kai'?0x7c4b35:0xa96340,keep:(x,y)=>y<-.95});
  const scene=new T.Scene();scene.background=new T.Color(0x8f9a9c);
  scene.add(new T.HemisphereLight(0xfff1dc,0xe9b48a,1.2));
  const key=new T.DirectionalLight(0xffe2b8,3);key.position.set(3,5,5);scene.add(key);
  const rim=new T.DirectionalLight(0xcff3ff,1.6);rim.position.set(-3,2,-4);scene.add(rim);
  const fill=new T.DirectionalLight(0xfff4e0,.6);fill.position.set(-4,3,5);scene.add(fill);
  scene.add(root);
  const rig=setupRig(root);addCharacterOutline(root);
  const arms=to=>{mesh.skeleton.pose();for(const s of rig.sides)s.upper.quaternion.setFromUnitVectors(s.fore.position.clone().normalize(),to);root.updateMatrixWorld(true);};
  return {label,scene,rig,mesh,suit:mesh.material,report,
    pose:{down:()=>arms(new T.Vector3(0,-1,0)),up:()=>arms(new T.Vector3(0,1,0)),run:()=>rig.apply(2)}};
}
const name=kind==='kai'?'Kai':'Mara';
const rows=[await build(`${name}: current skin weights`,false),await build(`${name}: candidate, arm blend ${IN} in / ${OUT} out`,true)];

const views=[
  {name:'Arms down, plain',pose:'down',plain:true,pos:[3.2,.42,0],at:[0,.36,0],fov:17},
  {name:'Arms down, suit',pose:'down',pos:[3.2,.42,0],at:[0,.36,0],fov:17},
  {name:'Arms down, back',pose:'down',pos:[-3.2,.42,0],at:[0,.36,0],fov:17},
  {name:'Running pose',pose:'run',pos:[2.5,.5,2.3],at:[0,.3,0],fov:19},
  {name:'Arms overhead, plain',pose:'up',plain:true,pos:[4.2,.6,0],at:[0,.62,0],fov:21},
];
const camera=new T.PerspectiveCamera(17,CELL_W/CELL_H,.1,50);
views.forEach((view,col)=>rows.forEach((row,r)=>{
  row.pose[view.pose]();row.mesh.material=view.plain?plain:row.suit;
  camera.fov=view.fov;camera.position.set(...view.pos);camera.lookAt(...view.at);camera.updateProjectionMatrix();
  const x=col*CELL_W,y=(1-r)*CELL_H;
  renderer.setViewport(x,y,CELL_W,CELL_H);renderer.setScissor(x,y,CELL_W,CELL_H);renderer.render(row.scene,camera);
  row.mesh.material=row.suit;
}));

const sheet=document.createElement('canvas');sheet.width=CELL_W*COLS;sheet.height=(CELL_H+LABEL_H)*2;
const g=sheet.getContext('2d');g.fillStyle='#1d2329';g.fillRect(0,0,sheet.width,sheet.height);
rows.forEach((row,r)=>{
  const top=r*(CELL_H+LABEL_H);
  g.drawImage(renderer.domElement,0,r*CELL_H,CELL_W*COLS,CELL_H,0,top+LABEL_H,CELL_W*COLS,CELL_H);
  g.fillStyle='#f4f1ea';g.font='600 19px "Segoe UI",Arial,sans-serif';g.textBaseline='middle';g.fillText(row.label,14,top+14);
  g.fillStyle='#aab4bc';g.font='14px "Segoe UI",Arial,sans-serif';
  views.forEach((v,c)=>g.fillText(v.name,c*CELL_W+14,top+34));
});
document.body.appendChild(sheet);
window.weightCandidate={rows,report:rows[1].report,IN,OUT,kind};
// Works with a review server that accepts POST /__save/<name>.png.
window.saveSheet=async name=>{
  const blob=await new Promise(done=>sheet.toBlob(done,'image/png'));
  return (await fetch('/__save/'+name,{method:'POST',body:blob})).status;
};
window.previewReady=true;
