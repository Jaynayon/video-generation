// Review comparison: which shoulder change removes the arms-down hollow and the
// arms-overhead edges? Uses character files that already exist; nothing is
// rewritten. Plain material, so only shape and skinning are judged.
//
// Columns: the approved body, the wider-shoulder candidate and the collarbone
// candidate, each with the weights stored in the file and with the arm's pull
// on the chest tightened (same rule as shoulder-weights-candidate-v1).
// For the collarbone body, the collarbone takes LIFT degrees of an overhead
// raise and DROP degrees of the arms-down pose; the upper arm does the rest.
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {addCharacterOutline} from '../../outlines.js';
import {setupRig} from '../../../animations/shared/mara-static-rig.js';

const params=new URLSearchParams(location.search);
const IN=.06,OUT=.05,LIFT=Number(params.get('lift')??35),DROP=Number(params.get('drop')??0);
// ?splay=10 hangs the arms that many degrees away from the body in the arms-down row.
const SPLAY=Number(params.get('splay')??0);
const CELL_W=330,CELL_H=400,LABEL_H=44;

function tighten(mesh){
  const g=mesh.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,bones=mesh.skeleton.bones;
  const index=name=>bones.findIndex(b=>b.name===name),chest=index('Chest');
  const jointOf=name=>new T.Vector3().setFromMatrixPosition(new T.Matrix4().copy(mesh.skeleton.boneInverses[index(name)]).invert().premultiply(mesh.bindMatrixInverse));
  const arm=bones.map(()=>null);
  for(const side of ['-1','1']){
    const shoulder=jointOf('UpperArm'+side),axis=jointOf('Forearm'+side).sub(shoulder).normalize();
    // Freed weight goes to the collarbone when the body has one, else to the chest.
    const to=index('Clavicle'+side)>=0?index('Clavicle'+side):chest;
    bones.forEach((b,i)=>{if(/^(UpperArm|Forearm|Hand)/.test(b.name)&&b.name.endsWith(side)&&(side==='-1'||!b.name.endsWith('-1')))arm[i]={shoulder,axis,to};});
  }
  const v=new T.Vector3();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);let freed=0,to=-1,low=0;
    for(let j=0;j<4;j++){
      const a=arm[si.array[i*4+j]],w=sw.array[i*4+j];
      if(a){const k=T.MathUtils.smoothstep(v.clone().sub(a.shoulder).dot(a.axis),-IN,OUT);freed+=w*(1-k);sw.array[i*4+j]=w*k;to=a.to;}
      if(sw.array[i*4+j]<sw.array[i*4+low])low=j;
    }
    if(freed<=1e-6)continue;
    let slot=-1;for(let j=0;j<4;j++)if(si.array[i*4+j]===to)slot=j;
    if(slot<0){slot=low;freed+=sw.array[i*4+low];sw.array[i*4+low]=0;si.array[i*4+low]=to;}
    sw.array[i*4+slot]+=freed;
  }
  si.needsUpdate=true;sw.needsUpdate=true;
}

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
renderer.setScissorTest(true);
const plain=new T.MeshStandardMaterial({color:0xb9bec2,roughness:.75});
const rad=d=>d*Math.PI/180,X=new T.Vector3(1,0,0);

async function build(label,file,tight){
  const root=(await new GLTFLoader().loadAsync(file)).scene;
  const mesh=root.getObjectByProperty('isSkinnedMesh',true);
  if(tight)tighten(mesh);
  mesh.material=plain;
  root.traverse(o=>{if(o.isMesh&&o!==mesh)o.visible=false;});   // hair and eyes off: shape only
  const scene=new T.Scene();scene.background=new T.Color(0x8f9a9c);
  scene.add(new T.HemisphereLight(0xfff1dc,0xe9b48a,1.2));
  const key=new T.DirectionalLight(0xffe2b8,3);key.position.set(3,5,5);scene.add(key);
  const rim=new T.DirectionalLight(0xcff3ff,1.6);rim.position.set(-3,2,-4);scene.add(rim);
  const fill=new T.DirectionalLight(0xfff4e0,.6);fill.position.set(-4,3,5);scene.add(fill);
  scene.add(root);
  const rig=setupRig(root),bones=mesh.skeleton.bones;addCharacterOutline(root);
  const hasClavicle=bones.some(b=>/^Clavicle/.test(b.name));
  // to: world direction for the upper arm. clavicleDeg: how far the collarbone tips up (+) or down (-).
  const arms=(to,clavicleDeg)=>{
    mesh.skeleton.pose();
    for(const s of rig.sides){
      const clav=bones.find(b=>b.name==='Clavicle'+s.s);
      if(clav)clav.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(X,-s.s*rad(clavicleDeg)));
      root.updateMatrixWorld(true);
      const aim=to.y<0?new T.Vector3(0,-Math.cos(rad(SPLAY)),s.s*Math.sin(rad(SPLAY))):to;
      const local=aim.clone().applyQuaternion(s.upper.parent.getWorldQuaternion(new T.Quaternion()).invert());
      s.upper.quaternion.setFromUnitVectors(s.fore.position.clone().normalize(),local);
    }
    root.updateMatrixWorld(true);
  };
  return {label,scene,mesh,root,hasClavicle,pose:{down:()=>arms(new T.Vector3(0,-1,0),-DROP),up:()=>arms(new T.Vector3(0,1,0),LIFT)}};
}

const C='../../';
const variants=[
  await build('Approved body',C+'seamless-mara.glb',false),
  await build('Approved, tighter weights',C+'seamless-mara.glb',true),
  await build('Wider shoulders',C+'review-candidates/mara-broader-shoulders-v1.glb',false),
  await build('Wider, tighter weights',C+'review-candidates/mara-broader-shoulders-v1.glb',true),
  await build(`Collarbone, lifts ${LIFT} deg`,C+'seamless-mara-clavicles.glb',false),
  await build('Collarbone, tighter weights',C+'seamless-mara-clavicles.glb',true),
];
const COLS=variants.length;
renderer.setSize(CELL_W*COLS,CELL_H*2);

// Front outline of the body at chest height with the arms down: the furthest-
// forward point in each 2 cm band from the centre line outward (right side).
function chestProfile(v){
  v.pose.down();v.mesh.skeleton.update();
  const p=v.mesh.geometry.attributes.position,w=new T.Vector3(),bands=new Array(18).fill(-9);
  for(let i=0;i<p.count;i++){
    v.mesh.getVertexPosition(i,w).applyMatrix4(v.mesh.matrixWorld);
    if(Math.abs(w.y-.36)>.012||w.z<0)continue;
    const b=Math.floor(w.z/.02);if(b<bands.length)bands[b]=Math.max(bands[b],w.x);
  }
  return bands.map(x=>x<-8?null:+x.toFixed(3));
}

const rowsDef=[
  {name:SPLAY?`Arms down, ${SPLAY} deg away from the body`:'Arms down',pose:'down',pos:[3.2,.42,0],at:[0,.36,0],fov:19},
  {name:'Arms overhead',pose:'up',pos:[4.2,.6,0],at:[0,.62,0],fov:21},
];
const camera=new T.PerspectiveCamera(19,CELL_W/CELL_H,.1,50);
const profiles={};
variants.forEach((v,col)=>{
  profiles[v.label]=chestProfile(v);
  rowsDef.forEach((row,r)=>{
    v.pose[row.pose]();
    camera.fov=row.fov;camera.position.set(...row.pos);camera.lookAt(...row.at);camera.updateProjectionMatrix();
    const x=col*CELL_W,y=(1-r)*CELL_H;
    renderer.setViewport(x,y,CELL_W,CELL_H);renderer.setScissor(x,y,CELL_W,CELL_H);renderer.render(v.scene,camera);
  });
});

const sheet=document.createElement('canvas');sheet.width=CELL_W*COLS;sheet.height=LABEL_H+CELL_H*2;
const g=sheet.getContext('2d');g.fillStyle='#1d2329';g.fillRect(0,0,sheet.width,sheet.height);
g.drawImage(renderer.domElement,0,LABEL_H);
g.textBaseline='middle';
variants.forEach((v,c)=>{g.fillStyle='#f4f1ea';g.font='600 17px "Segoe UI",Arial,sans-serif';g.fillText(v.label,c*CELL_W+12,LABEL_H/2);});
g.fillStyle='#e8ecef';g.font='14px "Segoe UI",Arial,sans-serif';
rowsDef.forEach((row,r)=>g.fillText(row.name,12,LABEL_H+r*CELL_H+16));
document.body.appendChild(sheet);
window.shoulderOptions={variants,profiles,LIFT,DROP};
// Works with a review server that accepts POST /__save/<name>.png.
window.saveSheet=async name=>{
  const blob=await new Promise(done=>sheet.toBlob(done,'image/png'));
  return (await fetch('/__save/'+name,{method:'POST',body:blob})).status;
};
window.previewReady=true;
