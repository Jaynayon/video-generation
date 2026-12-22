// Review comparison: ways to fill the step left at armpit height when the arms
// go overhead, all on the collarbone body with tightened shoulder weights.
// Nothing is rewritten; the "wider" columns move the shoulder joint outward at
// pose time, which stretches the existing skin. That approximates a wider
// build but is not a regenerated mesh.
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

// Each option: lift = degrees the collarbone tips up overhead; tilt = degrees
// the raised arms lean outward; wideUp / wideDown = how far the shoulder joint
// moves outward (bind units) overhead and with the arms down.
// ?wide=0,0.04,0.06 replaces the options with a width sweep: the joint sits that
// far out in every pose (collarbone lift 35), and a running row is added.
const SWEEP=params.get('wide')?.split(',').map(Number);
const OPTIONS=SWEEP?SWEEP.map(w=>({label:w?`Joint ${w} out, always`:'Baseline width',lift:35,tilt:0,wideUp:w,wideDown:w})):[
  {label:'Baseline: lift 35',lift:35,tilt:0,wideUp:0,wideDown:0},
  {label:'Less collarbone lift: 15',lift:15,tilt:0,wideUp:0,wideDown:0},
  {label:'Arms lean 12 deg out',lift:35,tilt:12,wideUp:0,wideDown:0},
  {label:'Joint 0.04 out, overhead only',lift:35,tilt:0,wideUp:.04,wideDown:0},
  {label:'Joint 0.04 out, always',lift:35,tilt:0,wideUp:.04,wideDown:.04},
  {label:'Lift 20 + lean 8 + 0.02 out',lift:20,tilt:8,wideUp:.02,wideDown:0},
];
const CELL_W2=330,CELL_H2=400,LABEL_H2=44;
async function build(option){
  const root=(await new GLTFLoader().loadAsync('../../seamless-mara-clavicles.glb')).scene;
  const mesh=root.getObjectByProperty('isSkinnedMesh',true);
  tighten(mesh);mesh.material=plain;
  root.traverse(o=>{if(o.isMesh&&o!==mesh)o.visible=false;});
  const scene=new T.Scene();scene.background=new T.Color(0x8f9a9c);
  scene.add(new T.HemisphereLight(0xfff1dc,0xe9b48a,1.2));
  const key=new T.DirectionalLight(0xffe2b8,3);key.position.set(3,5,5);scene.add(key);
  const rim=new T.DirectionalLight(0xcff3ff,1.6);rim.position.set(-3,2,-4);scene.add(rim);
  const fill=new T.DirectionalLight(0xfff4e0,.6);fill.position.set(-4,3,5);scene.add(fill);
  scene.add(root);
  const rig=setupRig(root),bones=mesh.skeleton.bones;addCharacterOutline(root);
  const home=new Map(rig.sides.map(s=>[s.upper,s.upper.position.clone()]));
  const arms=(up,liftDeg,tiltDeg,wide)=>{
    mesh.skeleton.pose();
    for(const s of rig.sides){
      const clav=bones.find(b=>b.name==='Clavicle'+s.s);
      s.upper.position.copy(home.get(s.upper));s.upper.position.z+=s.s*wide;   // longer collarbone
      clav.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(X,-s.s*rad(liftDeg)));
      root.updateMatrixWorld(true);
      const y=up?1:-1,aim=new T.Vector3(0,y*Math.cos(rad(tiltDeg)),s.s*Math.sin(rad(tiltDeg)));
      s.upper.quaternion.setFromUnitVectors(s.fore.position.clone().normalize(),aim.applyQuaternion(clav.getWorldQuaternion(new T.Quaternion()).invert()));
    }
    root.updateMatrixWorld(true);
  };
  const run=()=>{arms(false,0,0,option.wideDown);rig.apply(2);};
  return {option,scene,pose:{down:()=>arms(false,0,0,option.wideDown),up:()=>arms(true,option.lift,option.tilt,option.wideUp),run}};
}
const variants=[];for(const o of OPTIONS)variants.push(await build(o));
const COLS=variants.length;renderer.setSize(CELL_W2*COLS,CELL_H2*(SWEEP?3:2));
const rowsDef=[
  {name:'Arms down',pose:'down',pos:[3.2,.42,0],at:[0,.36,0],fov:19},
  {name:'Arms overhead',pose:'up',pos:[4.2,.6,0],at:[0,.62,0],fov:21},
  ...(SWEEP?[{name:'Running pose',pose:'run',pos:[2.9,.5,2.6],at:[0,.2,0],fov:24}]:[]),
];
const camera=new T.PerspectiveCamera(19,CELL_W2/CELL_H2,.1,50);
variants.forEach((v,col)=>rowsDef.forEach((row,r)=>{
  v.pose[row.pose]();
  camera.fov=row.fov;camera.position.set(...row.pos);camera.lookAt(...row.at);camera.updateProjectionMatrix();
  const x=col*CELL_W2,y=(rowsDef.length-1-r)*CELL_H2;
  renderer.setViewport(x,y,CELL_W2,CELL_H2);renderer.setScissor(x,y,CELL_W2,CELL_H2);renderer.render(v.scene,camera);
}));
const sheet=document.createElement('canvas');sheet.width=CELL_W2*COLS;sheet.height=LABEL_H2+CELL_H2*rowsDef.length;
const g=sheet.getContext('2d');g.fillStyle='#1d2329';g.fillRect(0,0,sheet.width,sheet.height);
g.drawImage(renderer.domElement,0,LABEL_H2);g.textBaseline='middle';
variants.forEach((v,c)=>{g.fillStyle='#f4f1ea';g.font='600 16px "Segoe UI",Arial,sans-serif';g.fillText(v.option.label,c*CELL_W2+12,LABEL_H2/2);});
g.fillStyle='#e8ecef';g.font='14px "Segoe UI",Arial,sans-serif';
rowsDef.forEach((row,r)=>g.fillText(row.name,12,LABEL_H2+r*CELL_H2+16));
document.body.appendChild(sheet);
window.saveSheet=async name=>{
  const blob=await new Promise(done=>sheet.toBlob(done,'image/png'));
  return (await fetch('/__save/'+name,{method:'POST',body:blob})).status;
};
window.previewReady=true;
