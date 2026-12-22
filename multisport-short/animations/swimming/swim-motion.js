import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {prepareSwim,V,rad,deg} from './swim-rig.js';
const scene=new T.Scene(),lie=new T.Group(),roll=new T.Group();scene.add(roll);roll.add(lie);
scene.background=new T.Color(0x608381);
const gltf=await new GLTFLoader().loadAsync('/characters/seamless-mara.glb');lie.add(gltf.scene);
const s=prepareSwim(gltf.scene),head=s.get('Head');
// Recolor the baked shoe region in this preview only.
s.body.geometry=s.body.geometry.clone();
const attr=s.body.geometry.attributes,skinColor=new T.Color(0xa96340);
for(let i=0;i<attr.position.count;i++)if(attr.position.getY(i)<-.95)
 attr.color.setXYZ(i,skinColor.r,skinColor.g,skinColor.b);
attr.color.needsUpdate=true;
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
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(960,540);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
const cam=new T.PerspectiveCamera(36,16/9,.05,50);
const foam=new T.MeshBasicMaterial({color:0xc5e4dc,transparent:true,opacity:.5,depthWrite:false});
const rings=[];
for(let i=0;i<5;i++){
 const ring=new T.Mesh(new T.RingGeometry(.97,1,64),foam);
 ring.rotation.x=-Math.PI/2;scene.add(ring);rings.push(ring);
}
window.swimFrame=t=>{
 const phi=(t/2)%1;
 lie.rotation.z=0;roll.position.y=0;scene.updateMatrixWorld(true);
 s.pose(phi);lie.rotation.z=-Math.PI/2;roll.position.y=-.045;
 scene.updateMatrixWorld(true);
 const parts=['Head','Hand1','Hand-1','Foot1','Foot-1'];
 rings.forEach((ring,i)=>{
  const p=s.pos(s.get(parts[i])),u=(t*1.5+i*.23)%1;
  ring.position.set(p.x,.003+i*.001,p.z);
  ring.scale.set((.04+.12*u)*1.4,.04+.12*u,1);
  ring.visible=Math.abs(p.y)<.13;
 });
 cam.position.set(1.35+.18*Math.sin(t*2*Math.PI/6),.4,3.5);
 cam.lookAt(0,-.03,0);renderer.render(scene,cam);
 return renderer.domElement.toDataURL('image/jpeg',.92);
};
function setAuditPose(phi,legacy=false){
 lie.rotation.z=0;roll.position.y=0;scene.updateMatrixWorld(true);
 const m=s.pose(phi,{legacy});lie.rotation.z=-Math.PI/2;roll.position.y=-.045;
 scene.updateMatrixWorld(true);return m;
}
window.recoveryAudit=()=>{
 const rows=[],H=2.1668,bones=s.bones;
 for(const legacy of [true,false])for(let j=0;j<20;j++){
  const phi=j/20,m=setAuditPose(phi,legacy);
  for(const side of [-1,1]){
   const at=n=>s.pos(s.get(n+side)),a=at('UpperArm'),e=at('Forearm'),w=at('Hand');
   const tip=w.clone().add(w.clone().sub(e).normalize().multiplyScalar(.12));
   const attr=s.body.geometry.attributes;let below=0,count=0;
   const ids=[bones.indexOf(s.get('Forearm'+side)),bones.indexOf(s.get('Hand'+side))];
   for(let i=0;i<attr.position.count;i+=40){
    let weight=0;for(let k=0;k<4;k++)if(ids.includes(attr.skinIndex.getComponent(i,k)))weight+=attr.skinWeight.getComponent(i,k);
    if(weight<.6)continue;
    const v=s.body.getVertexPosition(i,new T.Vector3());s.body.localToWorld(v);
    count++;if(v.y<0)below++;
   }
   rows.push({legacy,phi,side,shoulderH:a.y/H,elbowH:e.y/H,wristH:w.y/H,
    fingertipProxyH:tip.y/H,shoulderRoll:m.shoulderRoll,hipRoll:m.hipRoll,rootY:-.045,
    forearmHandBelow:count?below/count:null,samples:count});
  }
 }
 return rows;
};
window.recoverySheet=()=>{
 const c=document.createElement('canvas');c.width=1440;c.height=1560;const ctx=c.getContext('2d');
 const phases=[.716,.776,.85,.922,.966,0],H=2.1668;
 renderer.setSize(480,235);cam.aspect=480/235;cam.updateProjectionMatrix();
 for(let i=0;i<phases.length;i++){
  const phi=phases[i];setAuditPose(phi);
  const w=s.pos(s.get('Hand1')),e=s.pos(s.get('Forearm1')),a=s.pos(s.get('UpperArm1'));
  for(let v=0;v<3;v++){
   const off=[V(1,.65,3.5),V(3.8,.25,0),V(1,-1,3.5)][v];
   cam.position.copy(V(.15,0,0)).add(off);cam.lookAt(.15,0,0);renderer.render(scene,cam);
   const x=v*480,y=i*260;ctx.drawImage(renderer.domElement,x,y+25);
   ctx.fillStyle='#243444';ctx.fillRect(x,y,480,25);ctx.fillStyle='#fff';
   ctx.font='14px Arial';ctx.fillText('φ '+phi+' · '+['Waterline side','Front','Underwater side'][v]+
    ' · S/E/W '+[a.y/H,e.y/H,w.y/H].map(n=>n.toFixed(3)).join(' / ')+' H',x+6,y+17);
  }
 }
 renderer.setSize(960,540);cam.aspect=16/9;cam.updateProjectionMatrix();
 return c.toDataURL('image/png');
};
window.clayReady=true;
