import './lookdev.js';

const shotData=await fetch('./shotlist-v1.json').then(r=>r.json());
const shots=shotData.shots;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
for(let i=0;i<600&&!window.gate3Runtime;i++)await wait(100);
if(!window.gate3Runtime)throw new Error('Gate 2 renderer did not expose the Gate 3 runtime');
const R=window.gate3Runtime,T=R.THREE,{W,H,C}=R;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
const screen=document.createElement('canvas');screen.width=W;screen.height=H;
const screen2d=screen.getContext('2d');
const contexts=new Map();
const contact=document.createElement('canvas');contact.width=1080;contact.height=3840;
const contact2d=contact.getContext('2d');contact2d.fillStyle='#fff4e0';contact2d.fillRect(0,0,contact.width,contact.height);

function setup(opts={}){
  const ctx=R.setupScene(opts);
  ctx.updaters=[];
  ctx.baseCamera={position:ctx.camera.position.clone(),target:ctx.camera.getWorldDirection(V()).multiplyScalar(4).add(ctx.camera.position.clone()),up:ctx.camera.up.clone()};
  return ctx;
}
function addWater(ctx,y=.76,opacity=.28){
  const material=new T.MeshStandardMaterial({color:C.teal,roughness:.28,metalness:.06,transparent:true,opacity,side:T.DoubleSide});
  const water=R.addMesh(ctx.scene,new T.PlaneGeometry(30,20),material,[0,y,0],[1,1,1],[-Math.PI/2,0,0]);
  water.renderOrder=2;ctx.water=water;return water;
}
function addBubbles(ctx,count=22,{x=0,y=.55,z=.2,spread=1.5,color=0xd9f5e9}={}){
  const bubbles=[];
  for(let i=0;i<count;i++){
    const r=.012+(i%4)*.006;
    const bubble=R.ellipse(ctx.scene,color,[x+(Math.sin(i*7.3)*spread),y+(i%7)*.11,z+(i%3)*.08],[r,r*1.35,r]);
    bubble.userData.bubblePhase=i*.73;bubbles.push({mesh:bubble,base:bubble.position.clone()});
  }
  ctx.bubbles=bubbles;return bubbles;
}
function addHelmet(head,color=C.teal){
  const dome=new T.SphereGeometry(1,40,22,0,Math.PI*2,0,Math.PI/2);
  const mesh=R.addMesh(head,dome,new T.MeshStandardMaterial({color,roughness:.58}),[-.01,.28,0],[.248,.17,.236]);
  mesh.userData.headwear='bike';mesh.userData.scalpCoverage='crown-side-rear';mesh.userData.earless=true;mesh.visible=false;return mesh;
}
function actor(ctx,kind,options){return R.addPerson(ctx,kind,options);}
function rider(ctx,kind,options){return R.addFittedCyclist(ctx,kind,options);}
function addRoadside(ctx){
  R.putBackgroundProps(ctx,'S07');
  for(let i=0;i<18;i++){
    const line=R.addMesh(ctx.scene,new T.BoxGeometry(.42,.012,.045),new T.MeshStandardMaterial({color:C.cream}),[-7+i*.8,.04,.12]);
    line.userData.roadDash=true;line.userData.startX=line.position.x;
  }
}
function makeHook(){
  const ctx=setup({cameraPosition:[3.3,2.72,1.6],target:[.02,1.89,0],fov:18,exposure:1.16});
  const mara=actor(ctx,'mara',{pose:'rest',position:[0,1.02,0],scale:1,expression:'determined',gear:'swim'});
  const head=mara.getObjectByName('Head');
  const goggles=head.children.filter(o=>o.userData.goggles);
  ctx.hook={mara,goggles:goggles.map(mesh=>({mesh,baseY:mesh.position.y})),head};ctx.subjects=[mara];
  return ctx;
}
function makeDive(){
  const ctx=setup({cameraPosition:[2.2,1.35,5.2],target:[.45,.88,0],fov:31,waterBackground:true,backgroundBrightness:.93});
  addWater(ctx,.75,.34);
  const diver=actor(ctx,'mara',{pose:'run',phase:.10,position:[1.65,1.55,.2],scale:.82,expression:'determined',gear:'swim'});
  ctx.dive={diver,cap:diver.getObjectByName('Head')?.children.find(o=>o.userData.headwear==='swim')};ctx.subjects=[diver];
  const spray=[];
  for(let i=0;i<28;i++){
    const p=R.ellipse(ctx.scene,i%4===0?C.gold:0xd9f5e9,[.25,.8,.35],[.018+(i%3)*.006,.035,.015]);
    p.visible=false;spray.push({mesh:p,phase:i*.71});
  }
  const ring=R.addMesh(ctx.scene,new T.TorusGeometry(.28,.012,8,64),new T.MeshBasicMaterial({color:C.cream,transparent:true,opacity:.9}),[.05,.77,.22]);ring.visible=false;ring.rotation.x=Math.PI/2;
  ctx.dive.spray=spray;ctx.dive.ring=ring;return ctx;
}
function makeUnderwater(){
  const ctx=setup({cameraPosition:[0,1.35,5.3],target:[0,.93,0],fov:35,waterBackground:true,backgroundBrightness:1.0});
  addWater(ctx,1.35,.16);
  const mara=actor(ctx,'mara',{pose:'swim',phase:.18,position:[-.55,.72,.05],scale:.74,expression:'determined',gear:'swim'});
  const kai=actor(ctx,'kai',{pose:'swim',phase:.42,position:[1.0,.56,-.45],scale:.75,expression:'determined',gear:'swim'});
  ctx.underwater={mara,kai,rays:[],caps:[]};ctx.subjects=[mara,kai];
  for(let i=0;i<7;i++){
    const ray=new T.Mesh(new T.ConeGeometry(.18+i*.025,3.5,4),new T.MeshBasicMaterial({color:0xffe8a8,transparent:true,opacity:.12,depthWrite:false}));
    ray.position.set(-2.2+i*.7,1.15,-1.8);ray.rotation.z=Math.PI+.12;ctx.scene.add(ray);ctx.underwater.rays.push(ray);
  }
  for(let i=0;i<9;i++){
    const cap=R.ellipse(ctx.scene,i%2?C.coral:C.gold,[2.4+i*.14,.74,-1.7],[.035,.045,.035]);ctx.underwater.caps.push(cap);
  }
  addBubbles(ctx,42,{x:0,y:.15,z:.5,spread:2.2});return ctx;
}
function makeTransition(){
  const ctx=setup({cameraPosition:[2.55,1.7,5.4],target:[.05,1.0,0],fov:34,waterBackground:true,backgroundBrightness:.92});
  addWater(ctx,.32,.4);R.putBackgroundProps(ctx,'S10');
  const mara=actor(ctx,'mara',{pose:'run',phase:.08,position:[-.1,1.0,.15],scale:.9,expression:'determined',gear:'swim'});
  const head=mara.getObjectByName('Head');const cap=head.children.find(o=>o.userData.headwear==='swim');const helmet=addHelmet(head);
  ctx.transition={mara,cap,helmet};ctx.subjects=[mara];
  const rack=R.addMesh(ctx.scene,new T.BoxGeometry(.08,1.25,.08),new T.MeshStandardMaterial({color:C.ink}),[1.8,.6,-1.6]);
  for(let i=0;i<5;i++)R.addMesh(ctx.scene,new T.BoxGeometry(.22,.08,.025),new T.MeshStandardMaterial({color:i%2?C.coral:C.gold}),[1.8,.65+i*.16,-1.54]);
  ctx.transition.rack=rack;return ctx;
}
function makeBikeFront(){
  const ctx=setup({cameraPosition:[2.8,1.25,4.4],target:[.05,.88,0],fov:38,backgroundBrightness:.94});
  addRoadside(ctx);
  const mara=rider(ctx,'mara',{position:[-.05,0,.15],scale:.86,phase:40,expression:'determined'});
  ctx.subjects=[mara.group];ctx.bikeAction={riders:[mara],single:true};
  for(let i=0;i<20;i++){
    const streak=R.addMesh(ctx.scene,new T.BoxGeometry(.44,.008,.018),new T.MeshBasicMaterial({color:0xe4f4ed,transparent:true,opacity:.7}),[-5+i*.53,.35+(i%5)*.2,-.1]);
    streak.userData.streak=true;streak.userData.speed=.08+(i%3)*.025;
  }
  return ctx;
}
function makeOverhead(){
  const ctx=setup({cameraPosition:[0,5.7,0],target:[0,0,0],fov:47,exposure:.96});
  ctx.camera.up.set(0,0,-1);ctx.camera.lookAt(0,0,0);
  R.addMesh(ctx.scene,new T.PlaneGeometry(14,10),new T.MeshStandardMaterial({color:0xadd9d0,roughness:.95}),[0,-.08,0],[1,1,1],[-Math.PI/2,0,0]);
  const curve=new T.CatmullRomCurve3([V(-4,.02,-2.4),V(-2,.02,-1.4),V(0,.02,-.8),V(1.8,.02,.5),V(4,.02,1.5)]);
  const road=new T.Mesh(new T.TubeGeometry(curve,90,.55,12,false),new T.MeshStandardMaterial({color:0x657b7c,roughness:.95}));ctx.scene.add(road);
  const center=new T.Mesh(new T.TubeGeometry(curve,90,.014,6,false),new T.MeshBasicMaterial({color:C.cream}));ctx.scene.add(center);
  const mara=rider(ctx,'mara',{position:[-2,0,-1.4],scale:.52,phase:60,expression:'determined'});
  const kai=rider(ctx,'kai',{position:[-2.4,0,-1.8],scale:.52,phase:90,expression:'determined'});
  ctx.subjects=[mara.group,kai.group];ctx.overhead={curve,riders:[mara,kai],trees:[]};
  for(let i=0;i<13;i++)ctx.overhead.trees.push(R.addTree(ctx.scene,-5+(i%7)*1.6,-3.8+Math.floor(i/7)*5,i,.65+(i%3)*.1));
  return ctx;
}
function makeDismount(){
  const ctx=setup({cameraPosition:[.45,1.0,3.4],target:[-.05,.68,0],fov:38,exposure:1.08,backgroundBrightness:.84});
  const mara=rider(ctx,'mara',{position:[0,0,0],scale:.9,phase:90,expression:'determined'});
  ctx.subjects=[mara.group];ctx.dismount={rider:mara,shoes:[]};
  for(let i=0;i<2;i++){
    const shoe=new T.Group();ctx.scene.add(shoe);
    R.addMesh(shoe,new T.SphereGeometry(1,20,14),new T.MeshStandardMaterial({color:C.cream,roughness:.8}),[0,0,0],[.13,.055,.07]);
    R.addMesh(shoe,new T.BoxGeometry(.035,.012,.075),new T.MeshStandardMaterial({color:C.coral}),[-.01,.05,0]);
    shoe.visible=false;ctx.dismount.shoes.push(shoe);
  }
  return ctx;
}
function makeSupport(){
  const ctx=setup({cameraPosition:[2.9,2.05,5.2],target:[-.05,1.23,0],fov:34,desaturate:.5,backgroundBrightness:.84});
  R.putBackgroundProps(ctx,'S11');
  const kai=actor(ctx,'kai',{pose:'run',phase:.40,position:[-.45,1.02,.45],scale:.84,expression:'determined',gear:'run'});
  const mara=actor(ctx,'mara',{pose:'run',phase:.72,position:[.15,1.02,-.18],scale:.9,expression:'strain',gear:'run'});
  ctx.subjects=[kai,mara];ctx.support={kai,mara,touchStart:24};return ctx;
}
function makeHighFive(){
  const ctx=setup({cameraPosition:[3.0,1.95,5.7],target:[0,1.25,0],fov:36});
  const mara=actor(ctx,'mara',{pose:'run',phase:.42,position:[-.36,1.02,.12],scale:.84,expression:'happy',gear:'run'});
  const kai=actor(ctx,'kai',{pose:'run',phase:.42,position:[.42,1.08,-.16],scale:.88,expression:'happy',gear:'run'});
  ctx.subjects=[mara,kai];ctx.highFive={mara,kai};return ctx;
}
function createScene(id){
  if(id==='S01')return makeHook();
  if(id==='S02')return makeDive();
  if(id==='S04')return makeUnderwater();
  if(id==='S05')return makeTransition();
  if(id==='S06')return makeBikeFront();
  if(id==='S08')return makeOverhead();
  if(id==='S09')return makeDismount();
  if(id==='S12')return makeSupport();
  if(id==='S14')return makeHighFive();
  return R.makeScene(id);
}
function sceneFor(id){
  if(!contexts.has(id)){
    const ctx=createScene(id);
    ctx.updaters??=[];ctx.actors??=[];ctx.cyclists??=[];
    ctx.basePosition=ctx.camera.position.clone();
    if(!ctx.baseCamera){const target=ctx.camera.getWorldDirection(V()).multiplyScalar(4).add(ctx.camera.position.clone());ctx.baseCamera={target,up:ctx.camera.up.clone()};}
    ctx.baseTarget=ctx.baseCamera.target.clone();ctx.baseUp=ctx.camera.up.clone();contexts.set(id,ctx);
  }
  return contexts.get(id);
}
function setFace(root,expression){
  const head=root.getObjectByName('Head');if(!head)return;
  if(!root.userData.expressionGroups)root.userData.expressionGroups={};
  for(const [key,group] of Object.entries(root.userData.expressionGroups))group.visible=key===expression;
  if(!root.userData.expressionGroups[expression]){
    root.userData.expressionGroups[expression]=R.faceExpression(head,expression);
    for(const [key,group] of Object.entries(root.userData.expressionGroups))group.visible=key===expression;
  }
  root.userData.faceGroup=root.userData.expressionGroups[expression];
}
function poseRun(root,phase,celebrate=false){R.applyApprovedRunPose(root,((phase%1)+1)%1,{celebrate});}
function poseSwim(root,phase){root.userData.swimRig?.pose(((phase%1)+1)%1,{roll:45,glide:.6,kickAmp:1.1,breath:true});}
function poseBike(r,phase){const p=((phase%360)+360)%360;r.fit.pose('tt',p);r.bike.setCrank(p);}
function orientBone(model,bone,child,target){
  model.updateMatrixWorld(true);
  const start=bone.getWorldPosition(V()),childPoint=child.getWorldPosition(V());
  const world=bone.getWorldQuaternion(new T.Quaternion());
  world.premultiply(new T.Quaternion().setFromUnitVectors(childPoint.sub(start).normalize(),target.clone().sub(start).normalize()));
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world));model.updateMatrixWorld(true);
}
function reachHand(model,sideIndex,target){
  const rig=R.setupRig(model),side=rig.sides[sideIndex];if(!side)return;
  model.updateMatrixWorld(true);
  const start=side.upper.getWorldPosition(V()),fore=side.fore.getWorldPosition(V()),hand=side.hand.getWorldPosition(V());
  const l1=start.distanceTo(fore),l2=fore.distanceTo(hand),delta=target.clone().sub(start),raw=delta.length();
  if(raw<.02)return;
  const d=clamp(raw,Math.abs(l1-l2)+.003,l1+l2-.003),u=delta.normalize();
  let pole=V(0,0,side.s*.5);pole.addScaledVector(u,-pole.dot(u));if(pole.length()<.01)pole=V(0,1,0).addScaledVector(u,-u.y);pole.normalize();
  const along=(l1*l1-l2*l2+d*d)/(2*d),bend=Math.sqrt(Math.max(0,l1*l1-along*along));
  const elbow=start.clone().addScaledVector(u,along).addScaledVector(pole,bend);
  orientBone(model,side.upper,side.fore,elbow);orientBone(model,side.fore,side.hand,target);
}
function animateCrowd(ctx,t){
  ctx.scene.traverse(o=>{
    if(o.userData.crowd)o.rotation.z=Math.sin(t*7+o.userData.wavePhase)*.07;
    if(o.userData.bunting)o.rotation.z=Math.sin(t*3.1)*.018;
  });
}
function updateRiders(ctx,phase,u){
  for(let i=0;i<ctx.cyclists.length;i++)poseBike(ctx.cyclists[i],phase+i*31);
  if(ctx.bikeAction?.single){
    for(const o of ctx.scene.children)if(o.userData.roadDash)o.position.x=o.userData.startX+((u*10)%10)-4;
    for(const o of ctx.scene.children)if(o.userData.streak)o.position.x=((o.position.x-o.userData.speed*2+8)%16)-8;
  }
}
function updateScene(ctx,id,local,frame){
  const shot=shots.find(s=>s.id===id),dur=shot.end_frame-shot.start_frame,u=local/dur,t=frame/24;
  ctx.camera.position.copy(ctx.basePosition);ctx.camera.up.copy(ctx.baseUp);ctx.camera.lookAt(ctx.baseTarget);
  const shakeFrames=[60,216,660];
  let shake=0;for(const f of shakeFrames){const d=Math.abs(frame-f);if(d<6)shake=Math.max(shake,(1-d/6)*.004);}
  if(id==='S01'){
    const h=ctx.hook;
    const move=1-smooth(u/.34);for(const item of h.goggles)item.mesh.position.y=item.baseY+.105*move;
    const aim=ctx.baseTarget.clone();ctx.camera.position.lerpVectors(ctx.basePosition,aim,.05*smooth(u));
  }else if(id==='S02'){
    const d=ctx.dive.diver;
    poseRun(d,.05+u*.34);
    d.position.set(mix(1.65,.15,smooth(u)),mix(1.62,.78,smooth(u)),.18);
    d.rotation.z=-1.28*smooth(u);
    const splash=smooth(clamp((frame-60)/6,0,1));
    for(const [i,p] of ctx.dive.spray.entries()){
      const x=p.phase*1.6,burst=smooth(clamp((frame-58)/7,0,1));p.mesh.visible=frame>=58;
      p.mesh.position.set(.05+Math.cos(x)*(.15+burst*.6),.78+burst*(.08+(i%8)*.055),.3+Math.sin(x)*(.12+burst*.35));
    }
    ctx.dive.ring.visible=frame>=60;ctx.dive.ring.scale.setScalar(1+splash*2.8);ctx.dive.ring.material.opacity=1-splash*.8;
  }else if(id==='S03'){
    const swimmer=ctx.actors[0];poseSwim(swimmer,.38+u*1.8);swimmer.position.x=-1.25+u*2.5;
    ctx.camera.position.x=ctx.basePosition.x+u*2.2;ctx.camera.lookAt(ctx.baseTarget.x+u*2.2,ctx.baseTarget.y,ctx.baseTarget.z);
    for(const b of ctx.bubbles||[]){b.mesh.position.copy(b.base);b.mesh.position.x+=u*2.6;b.mesh.position.y+=Math.sin(t*2+b.mesh.userData.bubblePhase)*.025;}
  }else if(id==='S04'){
    const {mara,kai,rays}=ctx.underwater;poseSwim(mara,.18+u*1.4);poseSwim(kai,.42+u*1.4);
    mara.position.x=-.85+u*.65;kai.position.x=1.25-u*.35;
    for(const [i,ray] of rays.entries()){ray.rotation.z=Math.PI+.12+Math.sin(t*.3+i)*.035;ray.material.opacity=.08+.05*(.5+.5*Math.sin(t*2+i));}
    for(const b of ctx.bubbles||[]){b.mesh.position.copy(b.base);b.mesh.position.y+=(u*1.5)%1.7;}
  }else if(id==='S05'){
    const tr=ctx.transition;poseRun(tr.mara,.08+u*.7);tr.mara.position.z=.15-u*.5;
    const swap=smooth(clamp((frame-198)/18,0,1));if(tr.cap)tr.cap.visible=swap<.6;tr.helmet.visible=swap>.4;
    ctx.camera.position.z=ctx.basePosition.z+u*.35;ctx.camera.lookAt(ctx.baseTarget);
  }else if(id==='S06'){
    const phase=42+u*1620;updateRiders(ctx,phase,u);
    const r=ctx.cyclists[0];r.group.position.x=-.05+Math.sin(u*Math.PI)*.12;
    ctx.camera.position.x=ctx.basePosition.x+Math.sin(u*Math.PI)*.18;ctx.camera.lookAt(ctx.baseTarget);
  }else if(id==='S07'){
    updateRiders(ctx,60+u*1350,u);
    const [mara,kai]=ctx.cyclists;
    mara.group.position.x=-.31+u*.22;kai.group.position.x=.34-u*.18;
    if(u>.55){const nod=Math.sin((u-.55)*Math.PI/.45)*.08;kai.model.rotation.z=nod;mara.model.rotation.z=-nod;}
    ctx.camera.position.x=ctx.basePosition.x+u*.18;ctx.camera.lookAt(ctx.baseTarget.x+u*.18,ctx.baseTarget.y,ctx.baseTarget.z);
  }else if(id==='S08'){
    const {curve,riders}=ctx.overhead;
    for(let i=0;i<riders.length;i++){
      const q=(u*.62+i*.12)%1,p=curve.getPoint(.12+.74*q),tan=curve.getTangent(.12+.74*q);
      riders[i].group.position.set(p.x,.04,p.z);riders[i].group.rotation.y=-Math.atan2(tan.z,tan.x);poseBike(riders[i],90+u*1500+i*40);
    }
    ctx.camera.position.y=5.7-u*.7;ctx.camera.lookAt(0,0,0);
  }else if(id==='S09'){
    const d=ctx.dismount;poseBike(d.rider,90+u*900);
    const step=smooth(clamp((frame-414)/6,0,1));
    for(const [i,shoe] of d.shoes.entries()){
      shoe.visible=frame>=414;shoe.position.set(-.22+i*.32,.44+Math.max(0,1-step)*.5,.34+i*.14);
      shoe.scale.y=frame>=420&&frame<424?.74:1;shoe.position.y+=frame>=420&&frame<424?.02:0;
    }
  }else if(id==='S10'){
    const mara=ctx.actors[0];poseRun(mara,.28+u*1.55);mara.position.x=-.12+Math.sin(u*Math.PI)*.16;
    ctx.camera.position.x=ctx.basePosition.x+Math.sin(u*Math.PI)*.15;ctx.camera.lookAt(ctx.baseTarget);
    animateCrowd(ctx,t);
  }else if(id==='S11'){
    const mara=ctx.actors[0],phase=.72+u*.42;poseRun(mara,phase);mara.position.x=-.08-u*.32;
    ctx.scene.userData.background.material.uniforms.uDesat.value=0;
    ctx.camera.position.x=ctx.basePosition.x-u*.2;ctx.camera.lookAt(ctx.baseTarget.x-u*.2,ctx.baseTarget.y,ctx.baseTarget.z);
    animateCrowd(ctx,t);
  }else if(id==='S12'){
    const {kai,mara}=ctx.support;poseRun(kai,.12+u*.35);poseRun(mara,.72+u*.8);
    const reach=smooth(clamp((frame-580)/8,0,1));
    if(frame>=580){
      const mr=R.setupRig(mara),target=mr.get('UpperArm1').getWorldPosition(V()).add(V(0,.05,0));
      const kr=R.setupRig(kai),side=kr.sides.find(s=>s.s===1)||kr.sides[1];reachHand(kai,kr.sides.indexOf(side),target);
    }
    if(frame>=600)setFace(mara,'grin');
    mara.position.x=.15+reach*.2;kai.position.x=-.45+reach*.24;
    ctx.scene.userData.background.material.uniforms.uDesat.value=0;
    ctx.camera.position.x=ctx.basePosition.x-u*.12;ctx.camera.lookAt(ctx.baseTarget);
    animateCrowd(ctx,t);
  }else if(id==='S13'){
    const [mara,kai]=ctx.actors;
    const slow=smooth(clamp((frame-648)/12,0,1));
    const phase=.42+u*(1-slow*.6)*1.15;poseRun(mara,phase,frame>=660);poseRun(kai,phase+.1,frame>=660);
    if(frame>=660){setFace(mara,'happy');setFace(kai,'happy');}
    const tape=ctx.scene.children.find(o=>o.userData.finishTape);if(tape&&frame>=660)tape.scale.x=Math.max(.08,1-(frame-660)/18);
    for(const p of ctx.scene.children.filter(o=>o.userData.confetti)){
      if(!p.userData.base)p.userData.base=p.position.clone();const age=Math.max(0,(frame-656)/24),seed=p.userData.confettiSeed||0;
      p.position.x=p.userData.base.x+Math.sin(seed+age*1.8)*age*.32;p.position.y=p.userData.base.y-1.9*age*age+Math.sin(seed+age*5)*.12;p.position.z=p.userData.base.z+Math.cos(seed+age)*age*.24;
      p.rotation.x+=.03;p.rotation.y+=.04;p.rotation.z+=.06;
    }
    ctx.camera.position.z=ctx.basePosition.z-u*.22;ctx.camera.lookAt(ctx.baseTarget);
    animateCrowd(ctx,t);
  }else if(id==='S14'){
    const {mara,kai}=ctx.highFive;const highFivePhase=.42+Math.min(u,12/72)*.55;poseRun(mara,highFivePhase);poseRun(kai,highFivePhase);
    ctx.scene.userData.background.material.uniforms.uBrightness.value=.70+.12*smooth(clamp((frame-696)/12,0,1));
    if(frame>=708){
      const rm=R.setupRig(mara),rk=R.setupRig(kai);
      const target=V(.04,2.0,0);
      reachHand(mara,rm.sides[1].s===1?1:0,target);reachHand(kai,rk.sides[0].s===-1?0:1,target);
      setFace(mara,'happy');setFace(kai,'happy');
    }
    ctx.camera.position.x=ctx.basePosition.x+Math.sin(u*Math.PI)*.08;ctx.camera.lookAt(ctx.baseTarget);
    animateCrowd(ctx,t);
  }
  if(shake>0){ctx.camera.position.x+=Math.sin(frame*8)*shake;ctx.camera.position.y+=Math.cos(frame*6)*shake;}
  for(const updater of ctx.updaters)updater(local,frame);
  ctx.scene.updateMatrixWorld(true);
}
const subtitleLines=[
  {a:0,b:34,words:['One','race.']},
  {a:42,b:61,words:['Swim.']},
  {a:238,b:292,words:['Bike.']},
  {a:444,b:495,words:['Run.']},
  {a:516,b:572,words:['And','when','it','gets','hard…']},
  {a:584,b:622,words:['You',"don't",'go','alone.']},
  {a:708,b:760,words:['Life…','in','three','paces.']},
];
function activeSubtitle(frame){return subtitleLines.find(s=>frame>=s.a&&frame<s.b);}
function whipStrength(frame){const d=Math.min(Math.abs(frame-228),Math.abs(frame-432));return d<6?1-d/6:0;}
function drawSubtitle(line,frame){
  if(!line)return;
  const u=(frame-line.a)/(line.b-line.a),active=Math.min(line.words.length-1,Math.floor(u*line.words.length));
  screen2d.font='700 66px "Arial Rounded MT Bold",Arial,sans-serif';screen2d.textBaseline='middle';
  const gap=20,widths=line.words.map(w=>screen2d.measureText(w).width),total=widths.reduce((a,b)=>a+b,0)+gap*(widths.length-1),x=(W-total)/2,y=1320;
  const boxW=Math.min(800,total+54);screen2d.fillStyle='rgba(38,70,83,.78)';screen2d.beginPath();screen2d.roundRect((W-boxW)/2,y-48,boxW,96,26);screen2d.fill();
  let at=x;line.words.forEach((word,i)=>{screen2d.fillStyle=i===active?'#E9C46A':'#FFF4E0';screen2d.fillText(word,at,y);at+=widths[i]+gap;});
}
function drawTitle(shot,local){
  if(!shot.title)return;
  const duration=shot.end_frame-shot.start_frame,start=shot.id==='S01'?6:shot.id==='S14'?18:0;
  const age=local-start;if(age<0)return;
  const enter=Math.min(6,age),exit=Math.min(1,Math.max(0,(duration-4-local)/4));
  let scale=enter<4?enter/4*1.15:1.15-(enter-4)*.075;scale*=.9+.1*exit;
  const alpha=local>duration-4?Math.max(0,(duration-local)/4):1;
  const titleY=shot.id==='S14'?350:560;
  screen2d.save();screen2d.globalAlpha=alpha;screen2d.translate(W/2,titleY);screen2d.scale(scale,scale);
  screen2d.font='900 142px "Arial Rounded MT Bold",Arial,sans-serif';screen2d.textAlign='center';screen2d.textBaseline='middle';
  screen2d.lineJoin='round';screen2d.lineWidth=13;screen2d.strokeStyle='#264653';screen2d.fillStyle='#FFF4E0';
  screen2d.shadowColor='rgba(38,70,83,.35)';screen2d.shadowBlur=18;screen2d.shadowOffsetY=8;
  screen2d.strokeText(shot.title,0,0,800);screen2d.fillText(shot.title,0,0,800);
  if(shot.title_subtitle){screen2d.font='700 54px "Arial Rounded MT Bold",Arial,sans-serif';screen2d.fillText(shot.title_subtitle,0,92,800);}
  screen2d.restore();
}
function frameShot(frame){
  if(frame===767)return {shot:shots[0],local:0};
  const shot=shots.find(s=>frame>=s.start_frame&&frame<s.end_frame);
  return {shot:shot||shots.at(-1),local:frame-(shot||shots.at(-1)).start_frame};
}
window.renderGate3Frame=frame=>{
  const {shot,local}=frameShot(frame),ctx=sceneFor(shot.id);updateScene(ctx,shot.id,local,frame);
  R.renderer.toneMappingExposure=ctx.scene.userData.exposure||1.15;R.renderer.render(ctx.scene,ctx.camera);
  screen2d.clearRect(0,0,W,H);
  let saturation=1;if(shot.id==='S11')saturation=1-.5*smooth(clamp(local/36,0,1));if(shot.id==='S12'&&frame<600)saturation=.5;
  const brightness=shot.id==='S08'?0.90:1;
  const whip=whipStrength(frame),pan=-36*whip;
  if(whip>0){
    screen2d.save();screen2d.globalAlpha=.18*whip;screen2d.filter=`saturate(${saturation}) brightness(${brightness}) blur(${2+8*whip}px)`;
    screen2d.drawImage(R.renderer.domElement,pan-24*whip,0,W,H);screen2d.drawImage(R.renderer.domElement,pan+24*whip,0,W,H);screen2d.restore();
  }
  screen2d.filter=`saturate(${saturation}) brightness(${brightness})`;screen2d.drawImage(R.renderer.domElement,0,0,W,H);screen2d.filter='none';
  drawTitle(shot,local);drawSubtitle(activeSubtitle(frame),frame);
  return screen.toDataURL('image/jpeg',.9);
};
window.captureGate3Contact=frame=>{
  const col=Math.floor(frame/24)%4,row=Math.floor(frame/24/4),x=col*270,y=row*480;
  contact2d.drawImage(screen,x,y,270,480);contact2d.fillStyle='rgba(38,70,83,.92)';contact2d.fillRect(x,y,270,34);
  contact2d.fillStyle='#FFF4E0';contact2d.font='bold 20px Arial';contact2d.textAlign='left';contact2d.textBaseline='middle';contact2d.fillText(`${(frame/24).toFixed(0)}s  ${frameShot(frame).shot.id}`,x+10,y+17);
  return true;
};
window.gate3ContactSheet=()=>contact.toDataURL('image/png');
window.gate3Ready=true;
