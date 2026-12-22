// Video 004 transition-sequence test (x-sequence-test-shotlist-v1.md).
// One connected transition-area set and one still per beat, T1 to T12. Stills only.
// ?beat=T6 shows one beat; window.xTest.sheet([...ids]) builds a contact sheet.
import * as R from '../../../render/runtime.js';
import {buildBike} from '../../../animations/cycling/bikes.js';
import {drawCaption as drawSharedCaption} from '../../../render/captions.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const T=R.THREE,{W,H,C}=R;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rad=d=>d*Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const css=hex=>'#'+new T.Color(hex).getHexString();
const params=new URLSearchParams(location.search);
const num=(key,fallback)=>params.has(key)?Number(params.get(key)):fallback;

// --- Set -------------------------------------------------------------------
// Aisles run along X. Rack bars sit at z = ±RACK_Z (near rows), ±FAR_Z and ±OUTER_Z;
// bikes hang across them, alternating direction, so wheels reach into the aisles.
// The swim entry and TRANSITION banner are at the -X end; the mount line is toward +X.
const RACK_Z=1.75,FAR_Z=RACK_Z*3.1,OUTER_Z=RACK_Z*5.2,RACK_Y=1.0,BIKE_PITCH=.62,ROW_X0=-9.3,ROW_COUNT=22;
const slotX=i=>ROW_X0+i*BIKE_PITCH,SIGN_Y=2.95; // row signs sit clear above head height
// Bike landmarks in the template's own frame (front is +x, origin under the bottom bracket).
const BIKE={saddleX:-.17,barsX:.47,hubX:.585,barsY:.93,saddleY:.99};
function worldBox(object){object.updateMatrixWorld(true);return new T.Box3().setFromObject(object);}
let bikeTemplate=null;
function getBikeTemplate(){
  if(bikeTemplate)return bikeTemplate;
  const bike=buildBike('road');R.addBikeOutline(bike.group);
  const holder=new T.Group();holder.add(bike.group);
  const box=worldBox(holder);bike.group.position.y-=box.min.y; // tyres on the ground
  holder.userData.box=worldBox(holder);
  holder.traverse(o=>{if(o.isMesh&&!o.userData.isOutlineHull&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true;}});
  return bikeTemplate=holder;
}
function addRack(ctx,z){
  const metal=R.material(0xcdd8d4,.5,.3),x0=ROW_X0-.5,x1=ROW_X0+ROW_COUNT*BIKE_PITCH;
  R.rod(ctx.scene,[x0,RACK_Y,z],[x1,RACK_Y,z],.028,metal);
  for(let x=x0;x<=x1+.01;x+=(x1-x0)/5)for(const s of [-1,1])R.rod(ctx.scene,[x,0,z+s*.42],[x,RACK_Y,z],.024,metal);
}
// Slot direction: +1 means the front wheel points toward +z.
function addRackRow(ctx,z,{skip=[]}={}){
  addRack(ctx,z);const placed=[],template=getBikeTemplate();
  for(let i=0;i<ROW_COUNT;i++){
    const dir=(i%2?1:-1)*(z>0?1:-1)*-1,slot={dir,x:slotX(i),z,bike:null};placed.push(slot);
    if(skip.includes(i))continue;
    const bike=template.clone();bike.position.set(slot.x,0,z+dir*BIKE.saddleX*-1);bike.rotation.y=dir>0?-Math.PI/2:Math.PI/2;
    ctx.scene.add(bike);slot.bike=bike;
  }
  return placed;
}
// World positions of a racked bike's landmarks.
const slotPoint=(slot,along,y,across=0)=>V(slot.x+across,y,slot.z+slot.dir*(-BIKE.saddleX+along));
function addSign(ctx,text,pos,{w=1.3,h=.5,bg=C.ink,fg=C.cream,rotationY=Math.PI/2}={}){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:R.labelTexture(text,{fg:css(fg),bg:css(bg)}),roughness:.8,side:T.DoubleSide}));
  m.position.set(...pos);m.rotation.y=rotationY;ctx.scene.add(m);return m;
}
function addTransitionSet(ctx,{rows=4,sun=true,skip={}}={}){
  const s=ctx.scene;
  R.ground(s,{color:0x8fae7c,size:60});
  // Aisle carpets and the cross lane at the swim-entry end.
  const aisles=rows>4?[0,(RACK_Z+FAR_Z)/2,-(RACK_Z+FAR_Z)/2,(FAR_Z+OUTER_Z)/2,-(FAR_Z+OUTER_Z)/2]:[0,(RACK_Z+FAR_Z)/2,-(RACK_Z+FAR_Z)/2];
  for(const z of aisles)R.addMesh(s,new T.PlaneGeometry(16,z?1.5:2.1),R.material(0xdd8a68,.95),[-2.4,-.052,z],[1,1,1],[-Math.PI/2,0,0]);
  R.addMesh(s,new T.PlaneGeometry(2.4,rows>4?22:14),R.material(0xe9d3a4,.95),[-11.2,-.054,0],[1,1,1],[-Math.PI/2,0,0]);
  ctx.rows={left:addRackRow(ctx,RACK_Z,{skip:skip.left}),right:addRackRow(ctx,-RACK_Z,{skip:skip.right}),farLeft:addRackRow(ctx,FAR_Z),farRight:addRackRow(ctx,-FAR_Z)};
  if(rows>4){ctx.rows.outerLeft=addRackRow(ctx,OUTER_Z);ctx.rows.outerRight=addRackRow(ctx,-OUTER_Z);}
  // Row signs on poles at the entry end of each near rack.
  for(const [z,label] of [[RACK_Z,'ROW C'],[-RACK_Z,'ROW D']]){
    R.rod(s,[-9.9,0,z],[-9.9,SIGN_Y+.2,z],.035,R.material(C.ink,.6));
    addSign(ctx,label,[-9.85,SIGN_Y,z],{w:1.15,h:.44});
  }
  // Entry banner across the far end of the centre aisle.
  for(const z of [-3.2,3.2])R.rod(s,[-12.6,0,z],[-12.6,3.5,z],.07,R.material(C.teal,.6));
  addSign(ctx,'TRANSITION',[-12.58,3.1,0],{w:6.4,h:.8,bg:C.teal,fg:C.cream});
  // Loose kit: towels and bags by the wheels in the centre aisle.
  const kit=[C.gold,C.coral,C.teal,0xfff4e0];
  for(const row of [ctx.rows.left,ctx.rows.right])row.forEach((slot,i)=>{
    const side=slot.z>0?-1:1;
    if(i%3===0)R.addMesh(s,new T.BoxGeometry(.34,.02,.5),R.material(kit[i%4],.95),[slot.x+.3,-.045,slot.z+side*.95]);
    if(i%4===1)R.ellipse(s,kit[(i+1)%4],[slot.x-.28,.11,slot.z+side*.7],[.17,.13,.2]);
  });
  // Distance: hills and trees face the camera, which mostly looks down -X.
  const far=new T.Group();far.rotation.y=Math.PI/2;far.position.x=-17;s.add(far);
  R.hillLayer(far,-4,1.9,0xa8c9a4,.55,1.2);R.hillLayer(far,0,1.1,0x8fb894,.4,0);
  for(let i=0;i<9;i++)R.addTree(s,-13.8-(i%3)*.5,-7+i*1.75,i,2.6+(i%3)*.4);
  if(sun){
    const disc=new T.Mesh(new T.SphereGeometry(1,32,24),new T.MeshBasicMaterial({color:0xfff1c4}));disc.position.set(-24,19.2,3.4);disc.scale.set(.3,1.35,1.35);s.add(disc);
    for(const [k,o] of [[1.9,.22],[3.0,.12]]){const halo=new T.Mesh(disc.geometry,new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:o,depthWrite:false}));halo.position.set(-23.9,19.2,3.4);halo.scale.set(.3,1.35*k,1.35*k);s.add(halo);}
  }
  for(const [z,y,k] of [[5.2,15.6,1.5],[-6.4,13.4,1.3],[-8.6,19.6,1.6],[1.6,10.6,1.1]])for(const [dz,dy,r] of [[0,0,.8],[.62,.08,.66],[-.62,.04,.58]])R.ellipse(s,sun?0xffe6c8:0xe9d9e4,[-23,y+dy*k,z+dz*k],[.3,r*.42*k,r*k]);
  // Bunting: one string across the centre aisle near x = 1.25, and one along each near rack.
  for(const [x,y] of [[1.25,.1]]){const g=new T.Group();g.rotation.y=Math.PI/2;g.position.set(x,y,0);s.add(g);R.addBunting(g,0);}
  for(const z of [-RACK_Z,RACK_Z]){
    for(let x=ROW_X0;x<=4.2;x+=4.5)R.rod(s,[x,0,z],[x,2.25,z],.02,R.material(0xcdd8d4,.5,.3));
    for(let i=0;i<40;i++){
      const x=ROW_X0+i*.34,sag=.16*Math.sin(Math.PI*((x-ROW_X0)%4.5)/4.5),tri=new T.Shape();tri.moveTo(0,0);tri.lineTo(.2,0);tri.lineTo(.1,-.26);tri.closePath();
      const flag=new T.Mesh(new T.ShapeGeometry(tri),new T.MeshStandardMaterial({color:kit[i%3],roughness:.9,side:T.DoubleSide}));flag.position.set(x,2.22-sag,z);s.add(flag);
    }
  }
}

// --- Light -------------------------------------------------------------------
// The shared backdrop's sky colours are fixed, so each scene swaps in its own gradient.
// Values are linear and pass through the same tone mapping as the scene.
const SKY={
  race:['1.0,0.56,0.24','1.0,0.72,0.38','0.34,0.64,0.70'],
  dawn:['0.95,0.50,0.44','0.56,0.54,0.74','0.14,0.27,0.44'],
};
function applyLight(ctx,mode,focus,{shadowSpan=8}={}){
  const hemi=ctx.scene.children.find(o=>o.isHemisphereLight),[key,rim,fill]=ctx.scene.children.filter(o=>o.isDirectionalLight);
  if(mode==='dawn'){
    // Before sunrise: soft, cooler and dimmer, with a pink glow low in the sky.
    hemi.color.set(0xcfc8e6);hemi.groundColor.set(0xb98f86);hemi.intensity=.95;
    key.color.set(0xffb9a0);key.intensity=1.7;rim.color.set(0xa9c4ff);rim.intensity=1.5;fill.color.set(0xb7c7ee);fill.intensity=.55;
    ctx.scene.userData.exposure=.98;
  }else{
    // Early gold: a low warm key from camera-left, a golden rim from the sun's side behind,
    // and a cool low fill from the right for colour contrast.
    hemi.color.set(0xffdcae);hemi.groundColor.set(0xe39a66);hemi.intensity=1.05;
    key.color.set(0xffb469);key.intensity=3.5;rim.color.set(0xffd08a);rim.intensity=2.6;fill.color.set(0xbfe3ea);fill.intensity=.5;
  }
  // Lights keep their direction and follow the beat's subject, so shadows cover it.
  for(const [light,offset] of [[key,V(5.5,2.9,6.5)],[rim,V(-7,3.2,3.2)],[fill,V(5,1.8,-5)]]){light.position.copy(focus).add(offset);light.target.position.copy(focus);ctx.scene.add(light.target);}
  const cam=key.shadow.camera;cam.left=-shadowSpan*1.5;cam.right=shadowSpan;cam.top=shadowSpan;cam.bottom=-shadowSpan;cam.far=60;cam.updateProjectionMatrix();key.shadow.mapSize.set(4096,4096);
  const [low,mid,high]=SKY[mode];
  ctx.scene.userData.background.material=new T.ShaderMaterial({depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.999,1.0);}',
    fragmentShader:`varying vec2 uv0;void main(){
      vec3 low=vec3(${low}),mid=vec3(${mid}),high=vec3(${high});
      vec3 c=mix(low,mid,smoothstep(0.10,0.42,uv0.y));c=mix(c,high,smoothstep(0.44,1.0,uv0.y));
      gl_FragColor=vec4(c,1.0);}`});
}
function baseScene(id,{camera,target,fov,light='race',focus=[0,1,0],rows=4,skip,shadowSpan,up}={}){
  const ctx=R.setupScene({cameraPosition:camera,target,fov,exposure:1.08});
  if(up){ctx.camera.up.set(...up);ctx.camera.lookAt(...target);}
  ctx.id=id;ctx.metrics={};applyLight(ctx,light,V(...focus),{shadowSpan});addTransitionSet(ctx,{rows,sun:light==='race',skip});return ctx;
}

// --- Characters --------------------------------------------------------------
function meshWorld(o){o.updateWorldMatrix(true,false);return o.getWorldPosition(V());}
function orientBone(root,bone,child,target){
  root.updateMatrixWorld(true);const a=meshWorld(bone),from=meshWorld(child).sub(a).normalize(),to=target.clone().sub(a).normalize();
  const q=bone.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromUnitVectors(from,to));
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));root.updateMatrixWorld(true);
}
// Two-bone reach, as in gate3-film.js; pole chooses where the elbow goes. Returns the wrist's miss distance.
function reach(root,side,target,pole){
  const {upper,fore,hand}=side;root.updateMatrixWorld(true);
  const shoulder=meshWorld(upper),l1=shoulder.distanceTo(meshWorld(fore)),l2=meshWorld(fore).distanceTo(meshWorld(hand));
  const delta=target.clone().sub(shoulder),d=delta.length(),dist=clamp(d,Math.abs(l1-l2)+.002,l1+l2-.002),axis=delta.clone().normalize();
  const p=pole.clone().addScaledVector(axis,-axis.dot(pole)).normalize(),along=(l1*l1-l2*l2+dist*dist)/(2*dist),h=Math.sqrt(Math.max(0,l1*l1-along*along));
  orientBone(root,upper,fore,shoulder.clone().addScaledVector(axis,along).addScaledVector(p,h));orientBone(root,fore,hand,shoulder.clone().addScaledVector(axis,dist));
  return +meshWorld(hand).distanceTo(target).toFixed(4);
}
// World-space rotation of a bone whose parents are themselves rotated.
function rotateWorld(root,bone,q){
  root.updateMatrixWorld(true);const world=bone.getWorldQuaternion(new T.Quaternion()).premultiply(q);
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world));root.updateMatrixWorld(true);
}
const axisAngle=(axis,degrees)=>new T.Quaternion().setFromAxisAngle(axis,rad(degrees));
function aimHand(root,side,point){
  const from=meshWorld(side.hand).sub(meshWorld(side.fore)).normalize(),to=point.clone().sub(meshWorld(side.hand)).normalize();
  rotateWorld(root,side.hand,new T.Quaternion().setFromUnitVectors(from,to));
}
function standOnGround(root){
  root.updateMatrixWorld(true);const mesh=root.getObjectByProperty('isSkinnedMesh',true);mesh.computeBoundingBox();
  const box=mesh.boundingBox.clone().applyMatrix4(mesh.matrixWorld);root.position.y-=box.min.y;root.updateMatrixWorld(true);
  return {height:+(box.max.y-box.min.y).toFixed(3),lift:+(-box.min.y).toFixed(3)};
}
function addActor(ctx,kind,options){
  const root=R.addPerson(ctx,kind,{pose:'rest',outlined:true,...options});root.userData.rig=R.setupRig(root);return root;
}
// A runner. The approved run pose places the feet itself, so the root is not re-grounded.
function addRunner(ctx,kind,{position,phase,heading=0,expression='determined',gear='run'}){
  const root=R.addPerson(ctx,kind,{pose:'run',phase,position:[position[0],1.0628,position[1]],expression,gear,outlined:true});
  root.rotation.y=rad(heading);root.userData.rig=R.setupRig(root);root.updateMatrixWorld(true);return root;
}
function addHelmetStrap(root){
  const head=root.getObjectByName('Head');
  // The film's strap path lies 2 to 5 cm inside the head surface (measured by ray cast), so it cannot be seen.
  // This path sits 1 cm outside the surface.
  const strap=R.tube(head,[[.092,.28,-.195],[.174,.16,-.16],[.223,.081,0],[.174,.16,.16],[.092,.28,.195]],.013,R.material(C.ink),24);strap.name='BuckledHelmetStrap';
  R.addMesh(head,new T.BoxGeometry(.03,.035,.05),R.material(C.ink,.5),[.236,.081,0]);return strap;
}
const sideOf=(root,s)=>root.userData.rig.sides.find(side=>side.s===s);
const headOf=root=>root.getObjectByName('Head');
// Mara's own bike: right row (ROW D), slot 2, front wheel pointing into the right-hand aisle.
const HOME=2,homeSlot=ctx=>ctx.rows.right[HOME];
function addTowel(ctx){const slot=homeSlot(ctx),p=slotPoint(slot,BIKE.hubX,-.04,.44);R.addMesh(ctx.scene,new T.BoxGeometry(.46,.03,.7),R.material(C.coral,.95),[p.x,p.y,p.z]);return p;}

// --- Beats -------------------------------------------------------------------
const beats={};

// T1 "Three. Transition." Wide: Mara runs in from the swim under the banner; racked wheel in the left foreground.
beats.T1=()=>{
  const ctx=baseScene('T1',{camera:[-6.4,.7,.68],target:[-10.9,1.78,0],fov:46,focus:[-10.6,1,0]});
  ctx.mara=addRunner(ctx,'mara',{position:[-10.7,.05],phase:.08});
  ctx.focus=headOf(ctx.mara);ctx.caption='Transition.';ctx.card=true;ctx.aperture=.0004;return ctx;
};

// T2 "A sea of bikes" Top-down wide: six rows of identical bikes; Mara, small, turns into the wrong row.
beats.T2=()=>{
  // Steep, close enough that each bike reads as a bike: four rows cross the frame, Mara in the centre aisle.
  const ctx=baseScene('T2',{camera:[-5.2,12.5,3.6],target:[-5.2,0,-.35],fov:50,focus:[-5.2,0,0],rows:6,shadowSpan:12});
  ctx.mara=addRunner(ctx,'mara',{position:[-5.6,.1],phase:.3});
  ctx.focus=V(-5.2,0,0);ctx.caption='of bikes';ctx.aperture=0;return ctx;
};

// T3 "that all" Close-up insert: a handlebar and front wheel at rack height.
// T4 "look like" The identical framing in another row; Mara's legs run past behind it.
function insertBeat(id,rowName,caption,withRunner){
  // Shot from the aisle, low, three-quarter on the front wheel and bars of slot 9.
  const z=rowName==='left'?RACK_Z:FAR_Z,x=slotX(9);
  const ctx=baseScene(id,{camera:[x+.78,.6,z-2.05],target:[x+.02,.7,z-.78],fov:34,focus:[x,.7,z-.7]});
  const slot=ctx.rows[rowName][9];ctx.focus=slotPoint(slot,BIKE.barsX,BIKE.barsY);
  if(withRunner)ctx.mara=addRunner(ctx,'mara',{position:[x-1.25,z+1.6],phase:.62});
  ctx.caption=caption;ctx.aperture=.0012;return ctx;
}
beats.T3=()=>insertBeat('T3','left','that all',false);
beats.T4=()=>insertBeat('T4','farLeft','look like',true);

// Mara standing lost in the centre aisle, with Kai at his bike behind her. Shared by T5 and T6.
function lostInAisle(ctx,{handsOnHead,headTurn}){
  const mara=addActor(ctx,'mara',{position:[0,1.1,.25],expression:'strain',gear:'run'});ctx.mara=mara;
  mara.rotation.y=rad(-8);
  const head=headOf(mara);rotateWorld(mara,head,axisAngle(V(0,1,0),headTurn));
  const contacts={};
  if(handsOnHead){
    // Wrists on the upper sides of the head, elbows out, hands folded over the crown.
    for(const side of mara.userData.rig.sides){
      const wrist=head.localToWorld(V(-.02,.36,side.s*.215)),crown=head.localToWorld(V(-.02,.50,side.s*.03));
      contacts['mara_wrist_'+(side.s>0?'pos_z':'neg_z')+'_to_target_m']=reach(mara,side,wrist,V(.35,-.15,side.s));
      aimHand(mara,side,crown);
    }
  }
  ctx.metrics.mara=standOnGround(mara);
  // Kai's bike is the racked bike in slot 11 of the right row; he stands at its bars.
  const slot=ctx.rows.right[11],kai=addActor(ctx,'kai',{position:[slot.x-.36,1.1,-1.2],expression:'grin',gear:'bike'});ctx.kai=kai;
  kai.rotation.y=rad(18);rotateWorld(kai,kai.userData.rig.get('Chest'),axisAngle(V(0,0,1),-14));ctx.metrics.kai=standOnGround(kai);
  // Wrist targets sit a hand's depth above the bar.
  const barZ=slot.z+slot.dir*(.17+.47),bars=V(slot.x-.17,1.0,barZ),stem=V(slot.x+.05,1.0,barZ-.02);
  contacts.kai_wrist_to_bar_end_m=reach(kai,sideOf(kai,-1),bars,V(-.5,-.3,-.4));contacts.kai_wrist_to_stem_m=reach(kai,sideOf(kai,1),stem,V(.4,-.3,.6));
  ctx.metrics.contacts=contacts;ctx.focus=head;
}

// T5 "yours." Extreme close-up: Mara's face as she looks along the row.
beats.T5=()=>{
  const ctx=baseScene('T5',{camera:[1.75,1.78,.62],target:[.08,1.86,.25],fov:34,focus:[0,1,0]});
  lostInAisle(ctx,{handsOnHead:false,headTurn:-24});ctx.caption='yours.';ctx.aperture=.0012;return ctx;
};

// T6 "Where… is… mine?" Medium, low: hands on head between the rows; Kai calm at his bike. Approved look frame v2.
beats.T6=()=>{
  const ctx=baseScene('T6',{camera:[num('cx',2.6),num('cy',.52),num('cz',.35)],target:[0,num('ty',1.42),num('tz',.12)],fov:num('fov',50),focus:[0,0,0]});
  lostInAisle(ctx,{handsOnHead:true,headTurn:20});ctx.caption='mine?';ctx.aperture=.0004;return ctx;
};

// T7 "Pick a landmark" High three-quarter insert at dawn: Mara, in a deep squat, lays the coral towel beside her front wheel.
// (The shot list asked for a straight top-down view; from there her head hides her hands, so the camera sits lower and to the side.)
beats.T7=()=>{
  const x=slotX(HOME)+.44,z=-RACK_Z-.17-BIKE.hubX;
  const ctx=baseScene('T7',{camera:[x-1.9,1.7,z-2.4],target:[x+.2,.3,z],fov:40,light:'dawn',focus:[x,0,z]});
  const towel=addTowel(ctx);
  // A deep squat on the +X side of the towel, facing it, torso pitched forward, both hands on its near corners.
  const mara=addActor(ctx,'mara',{position:[towel.x+.62,1.1,towel.z],expression:'determined',gear:'run'});ctx.mara=mara;
  mara.quaternion.copy(axisAngle(V(0,1,0),180)).multiply(axisAngle(V(0,0,1),-32));
  const rig=mara.userData.rig;
  for(const side of rig.sides){
    const hip=meshWorld(side.thigh);orientBone(mara,side.thigh,side.shin,hip.clone().add(V(-.30,.26,side.s*-.2)));
    orientBone(mara,side.shin,side.foot,meshWorld(side.shin).add(V(.12,-.40,0)));
  }
  rotateWorld(mara,rig.get('Chest'),axisAngle(V(0,0,1),26));rotateWorld(mara,headOf(mara),axisAngle(V(0,0,1),-38));
  ctx.metrics.mara=standOnGround(mara);
  const contacts={};
  // After the half turn, the s = +1 arm is on the -z side.
  for(const side of rig.sides){
    const corner=V(towel.x+.16,.07,towel.z-side.s*.2);contacts['wrist_'+(side.s>0?'neg_z':'pos_z')+'_to_towel_corner_m']=reach(mara,side,corner,V(.2,.6,-side.s));
    aimHand(mara,side,corner.clone().add(V(-.3,-.05,0)));
  }
  ctx.metrics.contacts=contacts;ctx.focus=towel;ctx.caption='Pick a';ctx.aperture=.0006;return ctx;
};

// T8 and T9 share one low camera and one framing of the ROW D sign, for the dawn-to-race match cut.
const SIGN_CAM=[-6.0,.9,-4.3],SIGN=[-9.85,SIGN_Y,-RACK_Z];
// T8 "landmark" Low angle at dawn: Mara, below the ROW D sign, points up at it.
beats.T8=()=>{
  const ctx=baseScene('T8',{camera:SIGN_CAM,target:[-9.45,2.3,-2.2],fov:30,light:'dawn',focus:SIGN});
  const mara=addActor(ctx,'mara',{position:[-9.0,1.1,-2.7],expression:'grin',gear:'run'});ctx.mara=mara;
  mara.rotation.y=rad(28);ctx.metrics.mara=standOnGround(mara);
  const sign=V(...SIGN),head=headOf(mara);rotateWorld(mara,head,axisAngle(V(0,1,0),-38));rotateWorld(mara,head,axisAngle(V(0,0,1),10));
  // Her right arm, the one on the sign's side, points at the sign.
  // The arm is swung toward the camera's left so it reads beside her head instead of hiding behind it.
  const side=sideOf(mara,1),shoulder=meshWorld(side.upper),view=sign.clone().sub(V(...SIGN_CAM)).normalize(),camLeft=V(0,1,0).cross(view).normalize();
  const aim=sign.clone().sub(shoulder).normalize().multiplyScalar(.35).addScaledVector(camLeft,.75).add(V(0,.5,0)).normalize(),tip=shoulder.clone().addScaledVector(aim,.64);
  ctx.metrics.contacts={pointing_arm_miss_m:reach(mara,side,tip,V(.3,-1,.4))};aimHand(mara,side,tip.clone().addScaledVector(aim,.3));
  ctx.focus=head;ctx.caption='landmark';ctx.aperture=.0005;return ctx;
};

// T9 "for your row." Medium: the same sign in race light, a wider lens; Mara runs in beside her bike.
beats.T9=()=>{
  const ctx=baseScene('T9',{camera:SIGN_CAM,target:[-8.6,1.75,-2.75],fov:50,focus:[-8,0,-3]});
  addTowel(ctx);
  ctx.mara=addRunner(ctx,'mara',{position:[-8.2,-3.4],phase:.2,heading:-8,expression:'grin'});
  ctx.focus=headOf(ctx.mara);ctx.caption='for your row.';ctx.aperture=.0004;return ctx;
};

// Mara standing at her own bike with her helmet on. Shared by T10 and T11.
function atHomeBike(ctx,{heading}){
  const slot=homeSlot(ctx),towel=addTowel(ctx);
  const mara=addActor(ctx,'mara',{position:[slot.x+.5,1.1,slotPoint(slot,BIKE.barsX,0).z-.12],expression:'determined',gear:'bike'});ctx.mara=mara;
  mara.rotation.y=rad(heading);addHelmetStrap(mara);return {slot,towel,mara};
}

// T10 "And buckle your helmet" Extreme close-up: fingers bring the chin strap together.
beats.T10=()=>{
  const hx=slotX(HOME)+.5,hz=-RACK_Z-.17-BIKE.barsX-.12;
  const ctx=baseScene('T10',{camera:[hx+1.5,1.62,hz-.34],target:[hx+.06,1.84,hz],fov:40,focus:[hx,1,hz]});
  const {mara}=atHomeBike(ctx,{heading:-10}),head=headOf(mara),contacts={};
  for(const side of mara.userData.rig.sides){
    const wrist=head.localToWorld(V(.2,-.13,side.s*.14));
    contacts['wrist_'+(side.s>0?'pos':'neg')+'_to_chin_target_m']=reach(mara,side,wrist,V(.3,-1,side.s*.7));aimHand(mara,side,head.localToWorld(V(.22,.07,side.s*.035)));
  }
  ctx.metrics.mara=standOnGround(mara);ctx.metrics.contacts=contacts;ctx.focus=head;ctx.caption='your helmet';ctx.aperture=.0012;return ctx;
};

// T11 "before you touch" Close-up insert: her hand above the handlebar, about to grip.
beats.T11=()=>{
  const x=slotX(HOME),barZ=-RACK_Z-.17-BIKE.barsX;
  const ctx=baseScene('T11',{camera:[x+.62,1.22,barZ-1.05],target:[x+.16,.98,barZ],fov:40,focus:[x,1,barZ]});
  const {mara,slot}=atHomeBike(ctx,{heading:178});
  rotateWorld(mara,mara.userData.rig.get('Chest'),axisAngle(V(0,0,1),14));ctx.metrics.mara=standOnGround(mara);
  // After the half turn, the s = +1 arm is on the -z side, the side nearer the camera.
  const bar=slotPoint(slot,BIKE.barsX,BIKE.barsY,.2),side=sideOf(mara,1);
  ctx.metrics.contacts={wrist_to_hover_point_m:reach(mara,side,bar.clone().add(V(.02,.13,0)),V(.3,-.2,-1))};aimHand(mara,side,bar.clone().add(V(-.12,.02,0)));
  ctx.focus=bar;ctx.caption='touch';ctx.aperture=.0012;return ctx;
};

// T12 "the bike." Medium-wide: Mara runs the bike out of the row toward the mount line; racked wheels on both edges.
beats.T12=()=>{
  const mx=-3.4,mz=-3.22,bz=mz-.5;
  const ctx=baseScene('T12',{camera:[-.55,.85,-4.05],target:[mx,1.2,mz-.2],fov:46,focus:[mx,0,mz]});
  const mara=addRunner(ctx,'mara',{position:[mx,mz],phase:.58,gear:'bike'});ctx.mara=mara;addHelmetStrap(mara);
  const bike=getBikeTemplate().clone();bike.position.set(mx+.3,0,bz);ctx.scene.add(bike);ctx.pushedBike=bike;
  // She runs on the bike's left and steers it by the saddle with her right hand (the -z side).
  const saddle=V(mx+.3+BIKE.saddleX,BIKE.saddleY+.07,bz+.03);
  ctx.metrics.contacts={wrist_to_saddle_m:reach(mara,sideOf(mara,-1),saddle,V(-.6,.2,-.5))};
  ctx.focus=headOf(mara);ctx.caption='the bike.';ctx.aperture=.0004;return ctx;
};

// --- Overlays ----------------------------------------------------------------
const screen=document.createElement('canvas');screen.width=W;screen.height=H;const s2=screen.getContext('2d');
const FONT='Poppins, "Trebuchet MS", Arial, sans-serif',DISPLAY='Fredoka, "Trebuchet MS", Arial, sans-serif';
// Proposed caption: one to three words, heavy weight, dark outline, lower third.
function drawCaption(text){
  drawSharedCaption(s2,text,{frame:9,startFrame:0,style:{font:`800 104px ${FONT}`,outlineWidth:22,shadowOffsetY:6,shadowBlur:10,maxWidth:900}});
}
function drawProgress(value){
  s2.save();s2.translate(888,287);s2.font=`600 34px ${FONT}`;s2.fillStyle='rgba(38,70,83,.92)';s2.beginPath();s2.roundRect(-52,-27,104,54,27);s2.fill();
  s2.fillStyle=css(C.cream);s2.textAlign='center';s2.textBaseline='middle';s2.fillText(value,0,0);s2.restore();
}
// Number card 3 in its settled state, as gate3-film.js draws it 18 frames after the section starts.
function drawNumberCard(){
  s2.save();s2.lineJoin='round';s2.translate(90,260);s2.textAlign='left';s2.textBaseline='top';s2.font=`bold 180px ${DISPLAY}`;s2.lineWidth=14;s2.strokeStyle=css(C.ink);s2.fillStyle=css(C.cream);
  s2.strokeText('3',0,0);s2.fillText('3',0,0);s2.translate(205,58);s2.font=`bold 72px ${DISPLAY}`;s2.lineWidth=8;s2.strokeText('TRANSITION',0,0,645);s2.fillStyle=css(C.gold);s2.fillText('TRANSITION',0,0,645);s2.restore();
}

// --- Render ------------------------------------------------------------------
const contexts=new Map();
const getBeat=id=>{if(!contexts.has(id))contexts.set(id,beats[id]());return contexts.get(id);};
const firstId=(params.get('beat')||'T6').toUpperCase(),first=getBeat(firstId);
const composer=new EffectComposer(R.renderer),renderPass=new RenderPass(first.scene,first.camera),bokeh=new BokehPass(first.scene,first.camera,{focus:4,aperture:.0004,maxblur:num('blur',.012)});
// The chain must end with OutputPass, or the picture renders dark and oversaturated.
composer.addPass(renderPass);composer.addPass(bokeh);composer.addPass(new OutputPass());composer.setSize(W,H);
function render(id=firstId,{overlays=true}={}){
  const ctx=getBeat(id);ctx.scene.updateMatrixWorld(true);
  renderPass.scene=bokeh.scene=ctx.scene;renderPass.camera=bokeh.camera=ctx.camera;
  const focusPoint=ctx.focus.isVector3?ctx.focus:meshWorld(ctx.focus);
  bokeh.uniforms.focus.value=ctx.camera.position.distanceTo(focusPoint);bokeh.uniforms.aspect.value=ctx.camera.aspect;bokeh.uniforms.aperture.value=num('ap',ctx.aperture);
  R.renderer.toneMappingExposure=ctx.scene.userData.exposure;composer.render(1/24);
  s2.clearRect(0,0,W,H);s2.drawImage(R.renderer.domElement,0,0,W,H);
  if(overlays){if(ctx.card)drawNumberCard();drawProgress('3/5');drawCaption(params.get('cap')||ctx.caption);}
  return screen;
}
// A labelled contact sheet of the given beats. Scenes are dropped after drawing to keep memory down.
function sheet(ids=Object.keys(beats),cols=4,tile=360){
  const th=tile*H/W,label=34,rowsN=Math.ceil(ids.length/cols),c=document.createElement('canvas');c.width=cols*tile;c.height=rowsN*(th+label);
  const g=c.getContext('2d');g.fillStyle=css(C.ink);g.fillRect(0,0,c.width,c.height);
  ids.forEach((id,i)=>{
    const x=(i%cols)*tile,y=Math.floor(i/cols)*(th+label);render(id);g.drawImage(screen,x,y+label,tile,th);
    g.fillStyle=css(C.cream);g.font='600 22px "Trebuchet MS", Arial, sans-serif';g.textBaseline='middle';g.fillText(`${id}  ·  ${getBeat(id).caption}`,x+10,y+label/2);
    if(id!==firstId)contexts.delete(id);
  });
  return c;
}
const show=canvas=>{canvas.id='view';canvas.style.cssText='position:fixed;left:0;top:0;height:auto;width:auto;max-height:100vh;max-width:100vw;z-index:9';document.getElementById('view')?.remove();document.body.appendChild(canvas);return [canvas.width,canvas.height];};
const post=async(canvas,name)=>{const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const res=await fetch('/__save/'+name,{method:'POST',body:blob});return res.status+' '+blob.size;};
R.renderer.domElement.style.display='none';document.body.appendChild(screen);
render(firstId,{overlays:params.get('overlays')!=='0'});
window.xTest={beats:Object.keys(beats),ctx:first,getBeat,render,metrics:first.metrics,
  crop:(x,y,w,h,scale=1)=>{const c=document.createElement('canvas');c.width=w*scale;c.height=h*scale;c.getContext('2d').drawImage(screen,x,y,w,h,0,0,c.width,c.height);return show(c);},
  sheet:(ids,cols,tile)=>{const c=sheet(ids,cols,tile);window.xTest.lastSheet=c;return show(c);},
  // Review helpers: move a beat's camera and redraw, and project a world point to frame pixels.
  cam:(id,{p,t,fov}={})=>{const c=getBeat(id);if(p)c.camera.position.set(...p);if(fov){c.camera.fov=fov;c.camera.updateProjectionMatrix();}if(t)c.camera.lookAt(...t);render(id);return 'ok';},
  project:(id,pts)=>{const c=getBeat(id);c.camera.updateMatrixWorld(true);return pts.map(p=>{const v=(p.isObject3D?meshWorld(p):V(...p)).project(c.camera);return [Math.round((v.x+1)/2*W),Math.round((1-v.y)/2*H),+v.z.toFixed(3)];});},
  world:(id,name)=>meshWorld(getBeat(id).mara.getObjectByName(name)).toArray().map(v=>+v.toFixed(3)),
  save:name=>post(screen,name),saveSheet:name=>post(window.xTest.lastSheet,name)};
document.title='x-test ready';
