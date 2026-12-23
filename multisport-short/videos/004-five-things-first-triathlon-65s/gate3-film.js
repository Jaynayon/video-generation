import '../../render/runtime.js';
import {captionAt,drawCaption as drawSharedCaption} from '../../render/captions.js';
import {createLook,lightMode,SHOT_LOOK} from './gate3-look.js';
import {buildBike} from '../../animations/cycling/bikes.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
for(let i=0;i<900&&!window.gate3Runtime;i++)await wait(100);
if(!window.gate3Runtime)throw new Error('Shared Mara renderer did not load');
const R=window.gate3Runtime,T=R.THREE,{W,H,C}=R,fps=24;
// Suit for this video. Names are in characters/wardrobe/wardrobe.js; 'baked' is the video 003 teal and coral.
R.setDefaultSuit(R.DEFAULT_TRISUIT);
const shotlist=await fetch('/videos/004-five-things-first-triathlon-65s/shotlist-v1.json').then(r=>r.json());
const narration=await fetch('/videos/004-five-things-first-triathlon-65s/narration-script.json').then(r=>r.json());
const lineMap=new Map(shotlist.narration_lines.map(x=>[x.id,x]));
const specMap=new Map(narration.lines.map(x=>[x.id,x]));
const look=createLook(R); // chapter light, sky and background depth (gate3-look.js)
R.renderer.setSize(W,H,false);
R.renderer.domElement.style.display='none';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const colors={teal:'#2A9D8F',coral:'#E76F51',gold:'#E9C46A',ink:'#264653',cream:'#FFF4E0',white:'#FFFFFF'};
const cssColor=value=>typeof value==='string'?value:'#'+new T.Color(value).getHexString();
const materialCache=new Map();
function mat(hex,roughness=.82){if(!materialCache.has(hex))materialCache.set(hex,new T.MeshStandardMaterial({color:new T.Color(hex),roughness}));return materialCache.get(hex);}
function addBox(ctx,color,pos,scale,rot=[0,0,0]){return R.addMesh(ctx.scene,new T.BoxGeometry(1,1,1),mat(color),pos,scale,rot);}
function addPlane(ctx,color,pos,size,opacity=1){return R.addMesh(ctx.scene,new T.PlaneGeometry(size[0],size[1]),new T.MeshStandardMaterial({color,roughness:.9,transparent:opacity<1,opacity,side:T.DoubleSide}),pos,[1,1,1],[-Math.PI/2,0,0]);}
function addSky(ctx){
  R.ellipse(ctx.scene,0xffd779,[-3.3,3.5,-6],[.43,.43,.43]); // a sphere, so the sun stays round from every camera angle
  for(let i=0;i<5;i++){
    const x=-4.4+i*2.1,y=2.75+(i%2)*.42,z=-5.2-(i%3)*.15;
    // Clouds keep their own material per scene so the chapter light can tint them.
    for(const [dx,dy,s] of [[0,0,.36],[.27,.04,.31],[-.26,.02,.27]]){const cloud=R.ellipse(ctx.scene,0xf8fbf5,[x+dx,y+dy,z],[s,s*.42,.16]);cloud.material=cloud.material.clone();(ctx.lookClouds??=[]).push(cloud);}
  }
}
function addForeground(ctx,id){
  const mats=[mat(0x587f68),mat(0x7da37d),mat(0x9bb787)];
  const z=id.startsWith('H')||id.startsWith('P')||id.startsWith('W')?1.6:1.9;
  for(let i=0;i<9;i++){
    const x=-2.7+i*.67,h=.14+(i%4)*.05;
    if(Math.abs(x)<1.3)continue; // keep the centre of frame clear for the subject
    R.rod(ctx.scene,[x,.02,z],[x+(i%2?.04:-.03),h,z-.06],.012,mats[i%3],.004);
  }
  ctx.hasForeground=true;
}
function addBeach(ctx,{water=false,grass=false,level=.68}={}){
  // level is the height of the water surface: .68 for swimming, low for the shallows Mara runs out through.
  R.ground(ctx.scene,{color:grass?0x82a679:0xe8cf9a,size:18});addSky(ctx);
  if(water){
    const surface=new T.Mesh(new T.PlaneGeometry(22,18),new T.MeshBasicMaterial({color:0x2ba9ad,transparent:true,opacity:.92,side:T.DoubleSide,depthWrite:false}));
    surface.rotation.x=-Math.PI/2;surface.position.set(0,level,-.5);surface.name='WaterSurface';ctx.scene.add(surface);
    for(let i=0;i<5;i++){
      const buoy=R.ellipse(ctx.scene,i%2?C.coral:C.gold,[-2.8+i*1.4,level+.05,-2.5],[.12,.2,.1]);
      buoy.rotation.z=.12;
    }
  }else if(grass)addGrass(ctx,700);
}
function addRunSet(ctx,finish=false){
  R.ground(ctx.scene,{color:0x82a679,size:22});addSky(ctx);
  addPlane(ctx,0xd77d60,[0,-.015,.5],[18,5],1);
  for(let x=-8;x<8;x+=1.2)addBox(ctx,0xffe9c0,[x,.008,.5],[.62,.012,.06]);
  for(let i=0;i<10;i++)R.addTree(ctx.scene,-4.3+i*.95,-3.5,i,.65+(i%3)*.06);
  R.addCrowd(ctx.scene,{count:finish?30:22,z:-2.4,baseY:.1,centerX:0,spacing:.3});
  for(const x of [-2.2,2.2]){
    addBox(ctx,C.ink,[x,.48,-1.1],[.09,.96,.1]);
    addBox(ctx,finish?C.gold:C.coral,[x,.83,-1.07],[.58,.34,.035]);
  }
  if(finish){
    // The arch spans the track (along z) at FINISH_X, so the runner passes through it.
    // The beam's underside (2.675) clears Mara's raised hands (2.11 at the wrist).
    const fx=FINISH_X;addBox(ctx,C.ink,[fx,1.5,-1.3],[.16,3.0,.12]);addBox(ctx,C.ink,[fx,1.5,2.3],[.16,3.0,.12]);
    addBox(ctx,C.coral,[fx,2.85,.5],[.18,.35,3.8]);
    ctx.finishTape={left:addBox(ctx,C.cream,[fx,TAPE_Y,-.4],[.025,.025,1.8]),right:addBox(ctx,C.cream,[fx,TAPE_Y,1.4],[.025,.025,1.8])};
  }
  addGrass(ctx,2000,{clearZ:[-2.1,3.1]});
}
const FINISH_X=1.6,TAPE_Y=1.32,SWIM_WATER_Y=.68,SHALLOWS_Y=.15; // W2 and W4: ankle-deep water at the swim exit
function addGrass(ctx,count,{clearZ=null}={}){
  // White base material: instance colours multiply the material colour, so a green base made the blades near-black.
  // clearZ keeps blades off a surface such as the run track by collapsing the instances inside that z range.
  const geo=new T.ConeGeometry(.018,.11,3),mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0xffffff,roughness:.9}),count);
  const dummy=new T.Object3D();
  for(let i=0;i<count;i++){
    const x=((i*73)%991)/991*16-8,z=((i*137)%997)/997*8-4;
    // clearZ keeps blades off a surface such as the run track by collapsing those instances.
    const hidden=clearZ&&z>clearZ[0]&&z<clearZ[1];
    dummy.position.set(x,.05,z);dummy.rotation.y=(i%11)*.4;dummy.scale.setScalar(hidden?0:.6+(i%4)*.12);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
    mesh.setColorAt(i,new T.Color(i%5===0?0x8fb278:i%3===0?0x638760:0x789b6d));
  }
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;ctx.scene.add(mesh);ctx.grassCount=count;
}
// The approved road bike (animations/cycling/bikes.js) with the shared ink outline, tyres on the ground.
// Scaled to sit beside the film's characters, who stand at 0.88.
const BIKE_SCALE=.82;let bikeTemplate=null;
function bikeModel(){
  if(!bikeTemplate){
    const bike=buildBike('road');R.addBikeOutline(bike.group);
    const holder=new T.Group();holder.add(bike.group);holder.updateMatrixWorld(true);
    bike.group.position.y-=new T.Box3().setFromObject(holder).min.y;
    holder.traverse(o=>{if(o.isMesh&&!o.userData.isOutlineHull&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true;}});
    bikeTemplate=holder;
  }
  const copy=bikeTemplate.clone();copy.scale.setScalar(BIKE_SCALE);return copy;
}
// Rows of racked bikes behind the aisle Mara uses. Each bike hangs across the bar by its saddle,
// alternating direction, as in the X-sequence test set. z0 is the bar of the row nearest the camera.
function addTransitionBikes(ctx,{z0=-1.5,rows=3,perRow=24}={}){
  const metal=mat(0xcdd8d4,.5),pitch=.62*BIKE_SCALE,x0=-(perRow-1)/2*pitch,x1=-x0,barY=1.0*BIKE_SCALE;let count=0;
  for(let r=0;r<rows;r++){
    const z=z0-r*1.9;R.rod(ctx.scene,[x0-.4,barY,z],[x1+.4,barY,z],.024,metal);
    for(let k=0;k<=6;k++){const x=x0-.4+k*(x1-x0+.8)/6;for(const s of [-1,1])R.rod(ctx.scene,[x,0,z+s*.35],[x,barY,z],.02,metal);}
    for(let i=0;i<perRow;i++){
      const dir=i%2?1:-1,bike=bikeModel();bike.position.set(x0+i*pitch,0,z+dir*.17*BIKE_SCALE);bike.rotation.y=dir>0?-Math.PI/2:Math.PI/2;ctx.scene.add(bike);count++;
    }
  }
  ctx.rackedBikeCount=count;
}
function addSign(ctx,text,pos,{bg=C.ink,fg=C.cream,w=1.1,h=.42}={}){
  const c=document.createElement('canvas');c.width=512;c.height=192;const x=c.getContext('2d');x.fillStyle='#'+new T.Color(bg).getHexString();x.fillRect(0,0,512,192);x.fillStyle='#'+new T.Color(fg).getHexString();x.font='bold 82px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,96,480);
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,side:T.DoubleSide,transparent:false}));m.position.set(...pos);ctx.scene.add(m);return m;
}
function actor(ctx,kind='mara',{pose='run',position=[0,1.02,0],scale=.85,expression='determined',gear='run'}={}){
  const root=R.addPerson(ctx,kind,{pose,phase:.15,position,scale,expression,gear,outlined:true});
  root.userData.cachedRig=R.setupRig(root);root.userData.gate2Rig=root.userData.cachedRig;ctx.actors.push(root);return root;
}
function meshWorld(object){object.updateWorldMatrix(true,false);return object.getWorldPosition(V());}
function norm(a,b){return b.clone().sub(a).normalize();}
function orientedBone(root,bone,child,target){
  root.updateMatrixWorld(true);const a=meshWorld(bone),b=meshWorld(child),from=norm(a,b),to=norm(a,target);
  const q=bone.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromUnitVectors(from,to));
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));root.updateMatrixWorld(true);
}
function setHandTarget(root,side,target){
  const upper=side.upper,fore=side.fore,hand=side.hand;root.updateMatrixWorld(true);
  const shoulder=meshWorld(upper),elbow0=meshWorld(fore),wrist0=meshWorld(hand),l1=shoulder.distanceTo(elbow0),l2=elbow0.distanceTo(wrist0);
  const delta=target.clone().sub(shoulder),d=delta.length(),reach=Math.max(l1+l2-.002,Math.abs(l1-l2)+.002),distance=clamp(d,Math.abs(l1-l2)+.002,reach);
  const end=shoulder.clone().add(delta.normalize().multiplyScalar(distance)),axis=end.clone().sub(shoulder).normalize();
  let pole=V(0,0,side.s>0?1:-1).addScaledVector(axis,-axis.dot(V(0,0,side.s>0?1:-1)));
  if(pole.lengthSq()<1e-6)pole=V(0,1,0).addScaledVector(axis,-axis.y);pole.normalize();
  const along=(l1*l1-l2*l2+distance*distance)/(2*distance),height=Math.sqrt(Math.max(0,l1*l1-along*along));
  const elbow=shoulder.clone().addScaledVector(axis,along).addScaledVector(pole,height);
  orientedBone(root,upper,fore,elbow);orientedBone(root,fore,hand,end);root.updateMatrixWorld(true);
  return {target:end,actualDistance:meshWorld(hand).distanceTo(target),requestedDistance:d};
}
function makeWetsuit(root){
  let body=null;root.traverse(object=>{if(!body&&object.isSkinnedMesh)body=object;});if(!body)throw new Error('Approved skinned body mesh missing');
  const geometry=body.geometry.clone(),position=geometry.attributes.position,normal=geometry.attributes.normal,skinIndex=geometry.attributes.skinIndex,skinWeight=geometry.attributes.skinWeight,bones=body.skeleton.bones;
  if(!skinIndex||!skinWeight||!normal)throw new Error('Wetsuit shell requires approved skin weights and normals');
  const weights=new Float32Array(position.count*5),sideFor=name=>name.endsWith('-1')?-1:1;
  for(let i=0;i<position.count;i++){
    let torso=0,armL=0,armR=0,legL=0,legR=0;
    for(let j=0;j<skinIndex.itemSize;j++){
      const index=skinIndex.array[i*skinIndex.itemSize+j],weight=skinWeight.array[i*skinWeight.itemSize+j],name=bones[index]?.name||'';
      if(name==='Pelvis'||name==='Chest'||name.startsWith('Clavicle'))torso+=weight;
      if(name.startsWith('UpperArm')||name.startsWith('Forearm')){if(sideFor(name)<0)armL+=weight;else armR+=weight;}
      if(name.startsWith('Thigh')||name.startsWith('Shin')){if(sideFor(name)<0)legL+=weight;else legR+=weight;}
    }
    weights.set([torso,armL,armR,legL,legR],i*5);
  }
  const coverageA=new Float32Array(position.count*4),coverageB=new Float32Array(position.count);
  for(let i=0;i<position.count;i++){coverageA.set([weights[i*5],weights[i*5+1],weights[i*5+2],weights[i*5+3]],i*4);coverageB[i]=weights[i*5+4];}
  geometry.setAttribute('suitA',new T.Float32BufferAttribute(coverageA,4));geometry.setAttribute('suitLegR',new T.Float32BufferAttribute(coverageB,1));
  const expand=.004/(root.scale.x||1),p=geometry.attributes.position;
  for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+normal.getX(i)*expand,p.getY(i)+normal.getY(i)*expand,p.getZ(i)+normal.getZ(i)*expand);
  p.needsUpdate=true;geometry.computeBoundingSphere();
  const uniforms={coverageA:{value:new T.Vector4(1,1,1,1)},legR:{value:1}},material=new T.MeshStandardMaterial({color:C.ink,roughness:.45,metalness:.025});
  const ink=new T.Color(C.ink),teal=new T.Color(C.teal),inkGL=`vec3(${ink.r.toFixed(5)},${ink.g.toFixed(5)},${ink.b.toFixed(5)})`,tealGL=`vec3(${teal.r.toFixed(5)},${teal.g.toFixed(5)},${teal.b.toFixed(5)})`;
  material.onBeforeCompile=shader=>{
    shader.uniforms.uCoverageA=uniforms.coverageA;shader.uniforms.uLegR=uniforms.legR;
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 suitA;\nattribute float suitLegR;\nvarying vec3 vSuitBind;\nvarying vec4 vSuitA;\nvarying float vSuitLegR;');
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSuitBind=position;\nvSuitA=suitA;\nvSuitLegR=suitLegR;');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 uCoverageA;\nuniform float uLegR;\nvarying vec3 vSuitBind;\nvarying vec4 vSuitA;\nvarying float vSuitLegR;');
    const mask='float torsoT=clamp((vSuitBind.y+0.12)/0.58,0.0,1.0);float armT=1.0-clamp((abs(vSuitBind.z)-0.19)/0.77,0.0,1.0);float legT=clamp((vSuitBind.y+1.02)/0.90,0.0,1.0);float keep=0.0;if(torsoT<=uCoverageA.x+0.001)keep=max(keep,vSuitA.x);if(armT<=uCoverageA.y+0.001)keep=max(keep,vSuitA.y);if(armT<=uCoverageA.z+0.001)keep=max(keep,vSuitA.z);if(legT<=uCoverageA.w+0.001)keep=max(keep,vSuitA.w);if(legT<=uLegR+0.001)keep=max(keep,vSuitLegR);if(keep<0.24)discard;';
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\n${mask}\nfloat armW=smoothstep(0.0,0.3,vSuitA.y+vSuitA.z);float panel=smoothstep(0.145,0.175,abs(vSuitBind.z))*(1.0-smoothstep(0.205,0.23,abs(vSuitBind.z))*armW);float suitZone=clamp(vSuitA.x+vSuitA.y+vSuitA.z+vSuitA.w+vSuitLegR,0.0,1.0);diffuseColor.rgb=mix(${inkGL},${tealGL},panel*suitZone);`);
  };
  // The side panel's outer limit applies to the arms only: the hips are wider than it (0.231), which left an ink blotch in the teal.
  material.customProgramCacheKey=()=> 'gate2-wetsuit-coverage-v2';
  const shell=new T.SkinnedMesh(geometry,material);shell.name='Gate3WetsuitShell';shell.bind(body.skeleton,body.bindMatrix);shell.position.copy(body.position);shell.quaternion.copy(body.quaternion);shell.scale.copy(body.scale);shell.castShadow=true;shell.receiveShadow=true;shell.frustumCulled=false;body.parent.add(shell);
  const ringMat=new T.MeshStandardMaterial({color:0x173b42,roughness:.37,metalness:.04}),holder=root.parent||root;
  const rings={legs:[],arms:[],torso:new T.Mesh(new T.TorusGeometry(.145,.009,8,36),ringMat)};rings.torso.rotation.x=Math.PI/2;holder.add(rings.torso);
  for(let i=0;i<2;i++){rings.legs.push(new T.Mesh(new T.TorusGeometry(.061,.009,8,24),ringMat));rings.arms.push(new T.Mesh(new T.TorusGeometry(.048,.008,8,24),ringMat));holder.add(rings.legs[i],rings.arms[i]);}
  function locate(points,t){if(t<=.5)return points[0].clone().lerp(points[1],t*2);return points[1].clone().lerp(points[2],(t-.5)*2);}
  function ringAlong(mesh,points,t){const pos=locate(points,t),a=t<=.5?points[0]:points[1],b=t<=.5?points[1]:points[2];mesh.position.copy(pos);mesh.quaternion.setFromUnitVectors(V(0,0,1),norm(a,b));}
  function coverage(values){
    uniforms.coverageA.value.set(values.torso,values.armL,values.armR,values.legL);uniforms.legR.value=values.legR;root.updateMatrixWorld(true);
    const rig=root.userData.gate2Rig;rig.sides.forEach((s,i)=>{const hip=meshWorld(s.thigh),knee=meshWorld(s.shin),ankle=meshWorld(s.foot),shoulder=meshWorld(s.upper),elbow=meshWorld(s.fore),wrist=meshWorld(s.hand);ringAlong(rings.legs[i],[ankle,knee,hip],i===0?values.legL:values.legR);ringAlong(rings.arms[i],[wrist,elbow,shoulder],i===0?values.armL:values.armR);});
    const chest=rig.get('Chest');rings.torso.position.copy(chest.localToWorld(V(0,.31*values.torso,0)));rings.torso.quaternion.copy(chest.getWorldQuaternion(new T.Quaternion())).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),Math.PI/2));
    for(const mesh of [...rings.legs,rings.torso])mesh.visible=true;
    // A sleeve that is fully off has no cuff to show.
    rings.arms[0].visible=values.armL>.02;rings.arms[1].visible=values.armR>.02;
  }
  coverage({torso:1,armL:1,armR:1,legL:1,legR:1});return {shell,rings,coverage,offset_m:.004};
}
function makeZipCord(ctx,root){
  const rig=root.userData.gate2Rig,chest=rig.get('Chest'),nodes=9,chestRestX=.02,chestRestY=.22,points=Array.from({length:nodes},()=>V());
  const rawBack=(y,z)=>.025-.153*Math.sqrt(Math.max(.08,1-Math.pow((y-.25)/.32,2)-Math.pow(z/.20,2)));
  const backLocal=(y,z)=>rawBack(chestRestY+y,z)-chestRestX-.025,local=V(backLocal(.22,0),.22,0);
  const cordMat=new T.MeshStandardMaterial({color:C.coral,emissive:C.coral,emissiveIntensity:.11,roughness:.42});
  const zipGroup=new T.Group();chest.add(zipGroup);const rods=Array.from({length:nodes-1},()=>R.addMesh(zipGroup,new T.CylinderGeometry(.008,.008,1,8),cordMat,[0,0,0]));
  const pull=R.ellipse(zipGroup,C.gold,[0,0,0],[.018,.026,.018]);let previous=points.map(p=>p.clone());
  function stepPoint(prev,z){z=clamp(z,prev.z-.012,prev.z+.012);let y=prev.y-.032;for(let k=0;k<10;k++){const x=backLocal(y,z),dx=x-prev.x,dz=z-prev.z,dy=Math.sqrt(Math.max(.00002,.035*.035-dx*dx-dz*dz));y=prev.y-dy;}return V(backLocal(y,z),y,z);}
  function reset(){points[0].copy(local);for(let i=1;i<nodes;i++)points[i].copy(stepPoint(points[i-1],0));previous=points.map(p=>p.clone());}
  function update(frame){
    root.updateMatrixWorld(true);
    if(frame===0)reset();else{points[0].copy(local);const dt=1/fps,gravity=9.81*dt*dt;for(let i=1;i<nodes;i++){const old=points[i].clone(),velocity=old.clone().sub(previous[i]).multiplyScalar(.985);previous[i].copy(old);const predictedY=old.y+velocity.y-gravity,predictedZ=old.z+velocity.z+(predictedY-old.y)*.08+Math.sin(frame*.11+i*.79)*.00055;points[i].copy(stepPoint(points[i-1],predictedZ));}}
    for(let i=0;i<rods.length;i++){const a=points[i],b=points[i+1],d=b.clone().sub(a);rods[i].position.copy(a.clone().add(b).multiplyScalar(.5));rods[i].quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());rods[i].scale.y=d.length();}
    pull.position.copy(points.at(-1));
  }
  function at(t){const world=points.map(p=>chest.localToWorld(p.clone())),n=world.length-1,u=clamp(t,0,.999999)*n,i=Math.floor(u);return world[i].clone().lerp(world[i+1],u-i);}
  reset();return {update,at,pull,anchor:()=>chest.localToWorld(local.clone())};
}
function addBrickShards(ctx,root,count=26){
  const group=new T.Group();ctx.scene.add(group);const chunks=[],geometry=new T.BoxGeometry(1,1,1),materials=[0xc77656,0xd9936b,0xb96850,0xe4a27c].map(color=>new T.MeshStandardMaterial({color,roughness:.82})),rig=root.userData.gate2Rig;
  for(let i=0;i<count;i++){const mesh=R.addMesh(group,geometry,materials[i%materials.length],[0,0,0],[.026+(i%3)*.008,.018+(i%2)*.01,.02]),side=rig.sides[i%2],bone=i%4<2?side.shin:side.thigh,sign=i%2?1:-1,pos=meshWorld(bone).add(V((i%5-2)*.026,.04+(Math.floor(i/5)%3)*.035,sign*.045));mesh.position.copy(pos);mesh.rotation.set((i%3)*.12,i*.41,(i%4)*.08);chunks.push({mesh,base:pos.clone(),velocity:V(),active:false,restY:.05});}
  function reset(){for(const c of chunks){c.mesh.position.copy(c.base);c.velocity.set(0,0,0);c.active=false;c.mesh.visible=false;}}
  function release(frame){
    const age=frame-12;if(age<0){reset();return {spawned:0};}
    if(age===0){chunks.forEach((c,i)=>{const side=rig.sides[i%2],bone=i%4<2?side.shin:side.thigh,sign=i%2?1:-1,angle=i*2.399;c.base.copy(meshWorld(bone)).add(V((i%5-2)*.026,.04+(Math.floor(i/5)%3)*.035,sign*.045));c.mesh.position.copy(c.base);c.mesh.visible=true;c.active=true;c.velocity.set(Math.cos(angle)*(.28+(i%3)*.09),.9+(i%5)*.16,Math.sin(angle)*(.24+(i%4)*.08));});}
    const dt=1/fps;for(const c of chunks)if(c.active){c.velocity.y-=9.81*dt;c.mesh.position.addScaledVector(c.velocity,dt);c.mesh.rotation.x+=.11;c.mesh.rotation.z+=.08;if(c.mesh.position.y<c.restY){c.mesh.position.y=c.restY;if(Math.abs(c.velocity.y)>.15)c.velocity.y=-c.velocity.y*.36;else c.velocity.y=0;c.velocity.x*=.72;c.velocity.z*=.72;}}
    return {spawned:chunks.filter(c=>c.active).length};
  }
  return {group,chunks,reset,release};
}
function addHelmetStrap(root){
  const head=root.getObjectByName('Head');if(!head)return null;
  // Runs down the jaw and under the chin so the mouth and chin stay clear; path defined in render/runtime.js.
  const {strap}=R.chinStrap(head,mat(C.ink));
  strap.name='BuckledHelmetStrap';strap.userData.buckled=true;return strap;
}
function setExpression(root,name){
  const head=root.getObjectByName('Head');if(!head)return;
  root.userData.expressionGroups??={};
  if(!root.userData.expressionGroups[name])root.userData.expressionGroups[name]=R.faceExpression(head,name);
  for(const [key,group]of Object.entries(root.userData.expressionGroups))group.visible=key===name;
  root.userData.expression=name;
}
function addPhone(ctx,parent,pos=[.18,.05,.05]){
  const phone=new T.Group();parent.add(phone);phone.position.set(...pos);phone.rotation.z=-.1;
  addBox({scene:phone},0x26343b,[0,0,0],[.20,.32,.025]);
  const c=document.createElement('canvas');c.width=360;c.height=540;const x=c.getContext('2d');x.fillStyle='#f2f3ef';x.fillRect(0,0,360,540);x.fillStyle='#264653';x.font='bold 34px Arial';x.textAlign='center';x.fillText('RACE SIGN-UP',180,92);x.fillStyle='#cad2cf';for(let i=0;i<4;i++)x.fillRect(70,145+i*42,220,12);x.fillStyle='#E76F51';x.beginPath();x.roundRect(54,390,252,80,16);x.fill();x.fillStyle='#fff';x.font='bold 42px Arial';x.fillText('REGISTER',180,445);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;const screen=new T.Mesh(new T.PlaneGeometry(.22,.33),new T.MeshBasicMaterial({map:texture}));screen.position.z=.015;phone.add(screen);phone.scale.setScalar(1.15);
  const button=new T.Mesh(new T.PlaneGeometry(.14,.055),new T.MeshBasicMaterial({color:C.coral}));button.position.set(0,-.055,.018);phone.add(button);
  phone.userData.register=button;return phone;
}
function setupShot(shot){
  const id=shot.id;
  let opts={cameraPosition:[2.3,1.65,5.5],target:[0,1.05,0],fov:36,exposure:1.08};
  if(id==='P3')opts={cameraPosition:[2.5,1.05,3.7],target:[.5,.88,.1],fov:26,exposure:1.10,waterBackground:true}; // waterline close-up on the swimmer's head
  if(id==='H1')opts={cameraPosition:[3.0,1.35,4.6],target:[.4,1.0,.1],fov:28,exposure:1.10,waterBackground:true}; // readable three-quarter view, title sits in the sky
  if(['P1','P2','P4','W1','W2','W3','W4'].includes(id))opts={cameraPosition:[3.4,1.8,5.6],target:[0,1.0,0],fov:34,exposure:1.10,waterBackground:id[0]==='P'};
  if(id==='W2'||id==='W4')opts={cameraPosition:[-4.0,1.95,5.4],target:[-.05,1.26,0],fov:32,exposure:1.13,waterBackground:true};
  if(id==='X1')opts={cameraPosition:[0,4.4,8],target:[0,.85,0],fov:42,exposure:1.08};
  if(['R2','R3','F1','F2','F3'].includes(id))opts={cameraPosition:[3.0,1.8,5.8],target:[0,1.08,0],fov:34,exposure:1.08};
  // F1 and F3 look back through the arch at the runner; F2 stays side-on, framed before the arch.
  if(id==='F1')opts={cameraPosition:[5.4,1.45,2.7],target:[-.9,1.25,.5],fov:34,exposure:1.08};
  if(id==='F2')opts={cameraPosition:[1.6,1.8,5.8],target:[-1.2,1.08,0],fov:34,exposure:1.08};
  if(id==='F3')opts={cameraPosition:[7.6,1.5,2.1],target:[2.0,1.15,-.05],fov:34,exposure:1.08};
  if(['B1','B2'].includes(id))opts={cameraPosition:[3.0,1.9,6.2],target:[.45,.9,.2],fov:35,exposure:1.08};
  // Camera position, target and lens come from the look table; the values above are the earlier flat framings.
  const shotLook=SHOT_LOOK[id];if(shotLook)opts={...opts,cameraPosition:shotLook.cam,target:shotLook.target,fov:shotLook.fov};
  const ctx=R.setupScene(opts);ctx.id=id;ctx.actors=[];ctx.shotLook=shotLook||{};ctx.basePosition=ctx.camera.position.clone();ctx.baseTarget=V(...opts.target);ctx.baseUp=ctx.camera.up.clone();
  ctx.contactMetrics=[];
  const beach=['H1','P1','P2','P3','P4','W1','W2','W3','W4'].includes(id);
  if(beach)addBeach(ctx,{water:['H1','P1','P2','P3','P4','W2','W4'].includes(id),grass:['W1','W3'].includes(id),level:id==='W2'||id==='W4'?SHALLOWS_Y:.68});else if(id==='X1'||id==='X2'||id==='X3'||id==='X4'){R.ground(ctx.scene,{color:0x87a978,size:18});addSky(ctx);addTransitionBikes(ctx,id==='X1'?{z0:1.0,rows:5}:{z0:-1.5,rows:3});}else if(id.startsWith('R')||id.startsWith('F'))addRunSet(ctx,id.startsWith('F'));
  // Only shots without a set of their own (H2, B1, B2) get the plain grass ground and sky.
  else{R.ground(ctx.scene,{color:0x8ca878,size:20});addSky(ctx);}
  if(id==='H1'){const water=ctx.scene.getObjectByName('WaterSurface');if(water)water.material.opacity=.68;}
  look.addDepth(ctx,id[0]==='X'?{z:-9.6}:{});look.applyLight(ctx,lightMode(id));
  // Foreground blades only where the ground under them is grass (not open water, the shallows or the run track).
  if(!['H1','P1','P2','P3','P4','W2','W4'].includes(id)&&!id.startsWith('R')&&!id.startsWith('F'))addForeground(ctx,id);
  const mpos={H1:[0,.82,.15],H2:[-.25,1.02,.1],P1:[0,.78,.1],P2:[-.2,.78,.15],P3:[0,.78,.1],P4:[-.25,.78,.1],W1:[-.35,1.02,.1],W2:[-.1,1.02,.1],W3:[-.45,1.02,.1],W4:[-.25,1.02,.1],X1:[0,.08,2.8],X2:[0,1.02,.1],X3:[-.35,1.02,.1],X4:[-.25,1.02,.1],R1:[-.15,1.02,.1],R2:[-.08,1.02,.1],R3:[-.1,1.02,.1],F1:[-.25,1.02,.1],F2:[-.2,1.02,.1],F3:[-.24,1.02,.1],B1:[-.38,.65,.1],B2:[-.25,.65,.1]};
  const pose=['H1','P1','P2','P3','P4'].includes(id)?'swim':['W3','B1','B2'].includes(id)?'rest':'run';
  const expression=id==='H1'||id==='P3'||id==='W1'||id==='W2'||id==='X2'||id==='R2'?'strain':id==='F3'||id==='B2'?'happy':'determined';
  const gear=pose==='swim'?'swim':['H2','X4','R1'].includes(id)?'bike':'run';
  ctx.mara=actor(ctx,'mara',{pose,position:mpos[id],scale:id==='P1'?.65:id==='X1'?.95:.88,expression,gear});
  if(['W1','W2','W3','W4'].includes(id)){ctx.wetsuit=makeWetsuit(ctx.mara);ctx.wetsuit.coverage({torso:1,armL:1,armR:1,legL:1,legR:1});}
  if(id==='W2'||id==='W4')ctx.zip=makeZipCord(ctx,ctx.mara);
  if(id==='R2'){
    ctx.shards=addBrickShards(ctx,ctx.mara,26);
    const brickGeo=new T.BoxGeometry(.09,.08,.08),brickMat=mat(0xc77656),rig=ctx.mara.userData.gate2Rig;
    ctx.brickTiles=[];
    for(const side of rig.sides)for(let j=0;j<4;j++){
      const tile=new T.Mesh(brickGeo,brickMat);side.shin.add(tile);tile.position.set(.015,(j-1.5)*.082,side.s*.036);tile.visible=false;ctx.brickTiles.push(tile);
    }
  }
  if(['H2','X4','R1'].includes(id))addHelmetStrap(ctx.mara);
  if(['P1','P2'].includes(id))addSwimPack(ctx,id==='P1'?30:9);
  if(['W1','W2','W3'].includes(id))ctx.kai=actor(ctx,'kai',{pose:'run',position:[1.25,.725,-.4],scale:.62,expression:'happy',gear:'run'});
  if(id==='P4'){
    ctx.bubbles=[];for(let i=0;i<34;i++){const bubble=R.ellipse(ctx.scene,0xd9f5e9,[-1.7+(i%9)*.4,.2+(i%5)*.09,-.2],[.035,.05,.035]);ctx.bubbles.push({mesh:bubble,base:bubble.position.clone(),phase:i*.72});}
  }
  if(id==='X2')ctx.kai=actor(ctx,'kai',{pose:'rest',position:[1.0,1.02,-.3],scale:.65,expression:'neutral',gear:'run'});
  if(id==='X3'){
    addSign(ctx,'ROW D',[.35,1.52,-.8],{bg:C.ink,w:1.7,h:.55});addBox(ctx,C.ink,[.35,.62,-.82],[.06,1.25,.06]); // on a post, so it does not float
    const towel=addBox(ctx,C.coral,[-.2,.03,.1],[.65,.025,.9]);ctx.towel=towel;
  }
  if(id==='X4'||id==='H2'||id==='R1'){
    ctx.bike=addSimpleBike(ctx,[.8,0,-.2]);
    if(id==='X4'){addSign(ctx,'MOUNT LINE',[.2,1.95,-1.7],{bg:C.coral,w:1.2,h:.32});addBox(ctx,C.ink,[.2,.9,-1.72],[.05,1.8,.05]);} // above the racked bikes, on a post
  }
  if(id==='R1'){
    addSign(ctx,'DISMOUNT',[1.7,1.5,-.9],{bg:C.coral,w:1.25,h:.42});
  }
  if(id==='R3')ctx.metronome=R.ellipse(ctx.scene,C.gold,[1.5,1.0,-.8],[.09,.09,.09]);
  if(id==='F1'||id==='F2'||id==='F3'){
    const bib=R.labelTexture('MARA 214',{fg:'#264653',bg:'#FFF4E0',font:'bold 108px Arial'});
    const plate=new T.Mesh(new T.PlaneGeometry(.28,.14),new T.MeshStandardMaterial({map:bib,roughness:.8,side:T.DoubleSide}));plate.rotation.y=Math.PI/2;plate.position.set(.15,.21,0);ctx.mara.getObjectByName('Chest')?.add(plate);
  }
  // Sized and placed to sit whole in the right of frame, clear of Mara's raised arms, on a pole so it does not float.
  if(id==='F1'){addSign(ctx,'GO MARA!',[-3.5,2.3,-1.5],{bg:C.gold,w:1.1,h:.36}).rotation.y=.75;addBox(ctx,C.ink,[-3.5,1.06,-1.52],[.05,2.12,.05]);}
  if(id==='F2')ctx.kids=addKids(ctx);
  if(id==='F3'||id==='B1'||id==='B2')ctx.kai=actor(ctx,'kai',{pose:id==='F3'?'run':'rest',position:id==='F3'?[3.1,.96,-1.1]:[.75,.96,-.85],scale:.82,expression:id==='B2'?'happy':'determined',gear:'run'});
  if(id==='F3'){
    const side=ctx.kai.userData.gate2Rig.sides.find(s=>s.s===1),towel=new T.Mesh(new T.BoxGeometry(.24,.12,.035),mat(C.coral));
    towel.name='KaiFinishTowel';side.hand.add(towel);towel.position.set(.04,0,.015);ctx.finishTowel=towel;
  }
  if(id==='B1'||id==='B2'){
    addBox(ctx,C.cream,[-.3,.25,.1],[.5,.5,1.3]);addBox(ctx,C.ink,[-.3,.515,.1],[.56,.03,1.36]); // bench under Mara
    // Seated: hips above the bench top (.53), thighs level along it, shins hanging in front of its edge.
    ctx.mara.rotation.z=.08;ctx.mara.position.y=.72;
    for(const side of ctx.mara.userData.gate2Rig.sides){side.thigh.rotation.z+=1.45;side.shin.rotation.z-=1.5;side.foot.rotation.z+=.18;}
    if(ctx.kai){ctx.kai.rotation.z=Math.PI/2;ctx.kai.position.y=.18;}
    ctx.phone=addPhone(ctx,ctx.scene,[0,0,0]);ctx.phoneSide=ctx.mara.userData.gate2Rig.sides.find(side=>side.s===1);
    ctx.medal=addMedal(ctx.mara.getObjectByName('Chest'));
  }
  if(id==='P1')ctx.swimHeader=true;
  ctx.baseExposure=ctx.scene.userData.exposure||1.08;
  for(const root of ctx.actors)root.userData.gate3BaseTransform={position:root.position.clone(),rotation:root.rotation.clone(),scale:root.scale.clone()};
  ctx.subjectHead=ctx.mara.getObjectByName('Head');
  ctx.camera.lookAt(...opts.target);ctx.scene.updateMatrixWorld(true);
  return ctx;
}
// Mara's own bike: the approved road bike, standing beside her.
function addSimpleBike(ctx,pos){
  const g=bikeModel();g.position.set(pos[0],0,pos[2]);ctx.scene.add(g);return g;
}
function addSwimPack(ctx,count){
  const palette=[C.teal,C.coral,C.gold,0x739cbb,0xe7a5a4,0xd8e6d8];
  for(let i=0;i<count;i++){
    const g=new T.Group();const x=(i%10-4.5)*.42,z=-1.0-Math.floor(i/10)*.42;g.position.set(x,.72,z);ctx.scene.add(g);
    R.addMesh(g,new T.SphereGeometry(1,10,8),mat(palette[i%palette.length]),[0,0,0],[.10,.08,.18]);
    R.ellipse(g,palette[(i+1)%palette.length],[0,.10,-.02],[.07,.075,.07]);
    R.rod(g,[-.06,.01,0],[-.17,.08+(i%3)*.03,.02],.016,mat(palette[i%palette.length]));
    R.rod(g,[.06,.01,0],[.16,-.04+(i%4)*.03,-.01],.016,mat(palette[(i+2)%palette.length]));
    g.userData.phase=i*.71;g.userData.wave=i%3;
  }
  ctx.swimmerCount=count;
}
function addBrickLegs(ctx){
  const group=new T.Group();ctx.scene.add(group);
  for(let i=0;i<8;i++){
    const b=R.addMesh(group,new T.BoxGeometry(.12,.12,.11),mat(i%2?0xc77656:0xd9936b),[-.18+(i%2)*.23,.32+Math.floor(i/2)*.13,.18]);b.rotation.z=(i%3)*.1;
  }
  return group;
}
function addKids(ctx){
  const kids=[];for(let i=0;i<4;i++){
    const g=new T.Group();g.position.set(-2.75+i*.9,.1,-1.65);ctx.scene.add(g);
    R.addMesh(g,new T.CylinderGeometry(.1,.13,.65,8),mat([C.gold,C.teal,C.coral,0x8a9fc0][i]),[0,.47,0]);
    R.ellipse(g,[0x9a6042,0x70452f,0xc48862,0x8b6146][i],[0,.92,0],[.13,.14,.13]);
    const arm=new T.Group();arm.position.set(.05,.66,0);g.add(arm);
    R.rod(arm,[0,0,0],[.25,.26,.02],.027,mat(0xa96749));
    const hand=R.ellipse(arm,0xa96749,[.25,.26,.02],[.075,.045,.055]);
    g.userData.highFiveArm=arm;g.userData.highFiveHand=hand;g.userData.highFiveBase=arm.rotation.z;kids.push(g);
  }return kids;
}
function addMedal(chest){
  // Worn on the chest (chest-local +x is forward), with a ribbon from each shoulder.
  if(!chest)return null;
  const m=R.ellipse(chest,C.gold,[.17,.1,0],[.02,.055,.055]);
  for(const z of [-.09,.09])R.rod(chest,[.13,.33,z],[.17,.14,0],.012,mat(C.coral));return m;
}
function updateShot(ctx,shot,frame){
  const local=frame-shot.start_frame,duration=shot.duration_frames,u=local/duration;
  ctx.scene.userData.exposure=ctx.baseExposure;
  for(const root of ctx.actors){const base=root.userData.gate3BaseTransform;if(base){root.position.copy(base.position);root.rotation.copy(base.rotation);root.scale.copy(base.scale);}}
  ctx.camera.position.copy(ctx.basePosition);ctx.camera.up.copy(ctx.baseUp);
  const target=ctx.baseTarget.clone();
  const move=id=>{
    if(id==='X2'){ctx.camera.position.x+=Math.sin(u*Math.PI*2)*.22;ctx.camera.position.z+=Math.cos(u*Math.PI*2)*.22;}
    else{const mv=ctx.shotLook.move,k=u-.5;if(mv?.dp)ctx.camera.position.add(V(...mv.dp).multiplyScalar(k));if(mv?.dt)target.add(V(...mv.dt).multiplyScalar(k));}
  };move(shot.id);ctx.camera.lookAt(target);
  const m=ctx.mara;
  if(['H1','P1','P2','P3','P4'].includes(shot.id)){
    const swimOrigin=shotlist.shots.find(s=>s.id==='P1').start_frame;
    const swimPhase=shot.id==='H1'?.70+local/60:.15+(frame-swimOrigin)/48;
    m.userData.swimRig?.pose(swimPhase,{roll:45,glide:.6,kickAmp:1.1,breath:true});
    m.position.x=m.userData.gate3BaseTransform.position.x+(shot.id==='P4'?u*.8:Math.sin(local*.08)*.05);
    if(shot.id==='P3')m.position.y=.92+.045*Math.max(0,Math.sin(local*.52));
    if(shot.id==='P4'&&u>.56){
      // The close view travels with Mara so she stays in frame; bubbles stop at the water surface (.68) instead of rising into the air.
      ctx.camera.position.set(m.position.x+1.9,1.05,4.25);ctx.camera.lookAt(m.position.x+.35,.78,0);
      for(const b of ctx.bubbles||[]){b.mesh.position.copy(b.base);b.mesh.position.y+=Math.max(0,local-duration*.56)*.006+Math.sin(local*.1+b.phase)*.025;b.mesh.visible=b.mesh.position.y<.62;}
    }
  }else if(shot.id==='W1'){
    R.applyApprovedRunPose(m,.08+local/17,{celebrate:false});
    m.rotation.z=local<6?Math.sin(local*.7)*.08:local<14?mix(0,1.35,smooth((local-6)/8)):1.35;
    m.position.y=local<6?1.02:local<14?mix(1.02,.35,smooth((local-6)/8)):.35;
    if(local>=24&&local<30)m.position.y=.35+.10*Math.sin(Math.PI*(local-24)/6);
    if(local>=24&&local<30)m.scale.copy(m.userData.gate3BaseTransform.scale).multiplyScalar(1+.04*Math.sin(Math.PI*(local-24)/6));
    // Place the suit's edge rings after the body has moved; they are positioned in world space.
    ctx.wetsuit.coverage({torso:0,armL:0,armR:0,legL:.4,legR:1});
  }else if(shot.id==='W2'){
    R.applyApprovedRunPose(m,.08+local/17,{celebrate:false});
    if(local<4)m.rotation.y=Math.sin(local*.9)*.12;else if(local<28)m.rotation.y=2*Math.PI*(local-4)/24;else if(local<34)m.rotation.y=2*Math.PI+Math.sin(local*.25)*.12;else m.rotation.y=2*Math.PI+Math.sin(local*.12)*.03;
    m.position.x=m.userData.gate3BaseTransform.position.x+Math.sin(local*.26)*.06;
    ctx.zip.update(local);
    const missSide=m.userData.gate2Rig.sides.find(side=>side.s===1),missTarget=ctx.zip.at(.36).add(V(0,0,.028));
    setHandTarget(m,missSide,missTarget);
    ctx.wetsuit.coverage({torso:1,armL:1,armR:1,legL:1,legR:1}); // after the arm is solved, so the cuff ring follows it
    ctx.contactMetrics.push({shot:'W2',frame,hand_to_cord_m:meshWorld(missSide.hand).distanceTo(ctx.zip.at(.36))});
  }else if(shot.id==='W3'){
    ctx.wetsuit.coverage({torso:1,armL:1,armR:1,legL:1,legR:1});
    m.rotation.y=.035*Math.sin(local*.08);m.position.y=m.userData.gate3BaseTransform.position.y+.012*Math.sin(local*.12);
    if(ctx.kai){ctx.kai.rotation.y=.05*Math.sin(local*.08);setExpression(ctx.kai,'happy');}
  }else if(shot.id==='W4'){
    R.applyApprovedRunPose(m,.10+local/17,{celebrate:false});
    m.position.x=m.userData.gate3BaseTransform.position.x+.035*Math.sin(local*.10);
    m.position.y=m.userData.gate3BaseTransform.position.y+.018*Math.sin(local*.42);
    ctx.zip.update(local);
    const gripSide=m.userData.gate2Rig.sides.find(side=>side.s===1),gripTarget=ctx.zip.at(.36).add(V(0,0,.012));
    setHandTarget(m,gripSide,gripTarget);
    const progress=1-smooth(local/30);ctx.wetsuit.coverage({torso:progress,armL:progress,armR:progress,legL:1,legR:1}); // after the arm is solved, so the cuff ring follows it
    ctx.contactMetrics.push({shot:'W4',frame,hand_to_cord_m:meshWorld(gripSide.hand).distanceTo(ctx.zip.at(.36))});
  }else if(shot.id==='X1'){
    ctx.camera.position.set(ctx.basePosition.x,ctx.basePosition.y-u*.25,ctx.basePosition.z-u*.25);ctx.camera.lookAt(0,.85,0);R.applyApprovedRunPose(m,.08+local/17,{celebrate:false});m.position.x=-.55+u*1.1;
  }else if(shot.id==='X2'){
    const turn=local<12?-.42:local<24?.42:0;m.rotation.y=turn;m.position.y=1.02+(local>=24&&local<36?.1:0)+.02*Math.sin(local*.12);
  }else if(shot.id==='X3'){
    // Dawn for the towel and the sign, then the same view in race light.
    look.applyLight(ctx,frame<shot.start_frame+Math.floor(duration*.55)?'dawn':'gold');
    R.applyApprovedRunPose(m,.08+local/20,{celebrate:false});m.position.x=-.75+u*.95;
  }else if(shot.id==='X4'){
    R.applyApprovedRunPose(m,.08+local/20,{celebrate:false});m.position.x=-.25+u*.6;if(ctx.bike)ctx.bike.position.x=.8+u*.45;
  }else if(shot.id==='R1'||shot.id==='R3'){
    R.applyApprovedRunPose(m,.08+local/(shot.id==='R3'?10:17),{celebrate:false});m.position.x=-.1+u*.25;
  }else if(shot.id==='R2'){
    const r2=lineMap.get('R2'),heavy=r2.chunks[0].start_frame,wobbly=r2.chunks[1].start_frame,wrong=r2.chunks[2].start_frame;
    const stage=frame<heavy?'pre':frame<wobbly?'heavy':frame<wrong?'wobbly':'wrong';
    R.applyApprovedRunPose(m,.65+local/24,{celebrate:false});
    ctx.shards.release(local);
    for(const tile of ctx.brickTiles||[])tile.visible=stage==='heavy';
    if(stage==='pre'){
      m.position.y=1.02;m.scale.copy(m.userData.gate3BaseTransform.scale);m.rotation.z=0;
    }else if(stage==='heavy'){
      const age=frame-heavy,actionAge=age-2,step=Math.max(0,Math.floor(actionAge/4)),within=Math.max(0,actionAge%4);
      m.position.y=1.02+(age>=2&&age<14&&within<2?.07:0);m.scale.copy(m.userData.gate3BaseTransform.scale);
      if(age<2)m.rotation.z=-.045;
      if(age>=2&&age<14&&step<3&&within>=2)ctx.camera.position.x+=Math.sin(frame*9)*.016;
    }else if(stage==='wobbly'){
      const age=frame-wobbly;
      m.rotation.z=age<2?Math.sin(age*Math.PI)*.04:age<14?Math.sin((age-2)*Math.PI/6)*.21:-.21*(1-smooth((age-14)/6));
      for(const side of m.userData.gate2Rig.sides){side.thigh.rotation.z+=.21*Math.sin(age*.42);side.shin.rotation.z+=.21*Math.sin(age*.36+1.1);}
    }else{
      const age=frame-wrong;
      m.rotation.y=age<2?mix(0,.05,age/2):age<8?mix(.05,.26,smooth((age-2)/6)):.26;
      m.rotation.z=age<8?0:Math.sin((age-8)*.12)*.02;
      for(const side of m.userData.gate2Rig.sides)side.foot.rotation.y=(side.s>0?1:-1)*(age<2?0:age<8?.26*smooth((age-2)/6):.26);
      const head=m.getObjectByName('Head');if(head)head.rotation.z=-.12;
    }
  }else if(shot.id==='F1'||shot.id==='F2'){
    R.applyApprovedRunPose(m,.2+local/16,{celebrate:shot.id==='F1'});
    if(shot.id==='F1'){m.position.x=-1.7+u*1.3;m.position.z=.5;}else m.position.x=-1.4+u*.4;
  }else if(shot.id==='F3'){
    R.applyApprovedRunPose(m,.35+local/34,{celebrate:true});m.position.x=.9+u*1.3;m.position.z=.5;setExpression(m,'happy');
    if(ctx.finishTape){const hit=Math.ceil((FINISH_X-.9)/1.3*duration),split=smooth((local-hit)/4);ctx.finishTape.left.position.set(FINISH_X+.5*split,TAPE_Y-.55*split,-.4-.5*split);ctx.finishTape.left.rotation.y=-1.0*split;ctx.finishTape.right.position.set(FINISH_X+.5*split,TAPE_Y-.55*split,1.4+.5*split);ctx.finishTape.right.rotation.y=1.0*split;}
    if(ctx.kai){const approach=smooth((local-24)/21);ctx.kai.rotation.y=Math.PI;ctx.kai.position.x=3.1-.4*approach;ctx.kai.position.z=-1.1+.5*approach;ctx.kai.position.y=.96+.018*Math.sin(local*.25);R.applyApprovedRunPose(ctx.kai,.35+local/17,{celebrate:false});setExpression(ctx.kai,'happy');if(local>=24){const hugSide=ctx.kai.userData.gate2Rig.sides.find(s=>s.s===1);ctx.kai.updateMatrixWorld(true);m.updateMatrixWorld(true);setHandTarget(ctx.kai,hugSide,meshWorld(m.getObjectByName('Chest')).add(V(0,.08,.18)));}}
  }else if(shot.id==='H2'){
    R.applyApprovedRunPose(m,.12+local/20);m.position.x=-.45+u*.5;m.position.y=1.02-.08*Math.abs(Math.sin(local*.18));
  }else if(shot.id==='B1'||shot.id==='B2'){
    m.position.x=-.3+.02*Math.sin(local*.08);m.rotation.z=.08;
    if(ctx.phone){ctx.phone.position.set(m.position.x+.36,m.position.y+.36,m.position.z+.24);ctx.phone.rotation.z=-.1;ctx.phone.updateMatrixWorld(true);setHandTarget(m,ctx.phoneSide,meshWorld(ctx.phone).add(V(0,0,.04)));}
    if(ctx.kai){const rise=shot.id==='B1'?0:smooth((u-.45)/.55);ctx.kai.rotation.z=mix(Math.PI/2,0,rise);ctx.kai.position.y=mix(.18,.96,rise);if(shot.id==='B2'&&u>.45)setExpression(ctx.kai,'happy');if(shot.id==='B2'&&u>.70){const faceSide=ctx.kai.userData.gate2Rig.sides.find(side=>side.s===1),head=ctx.kai.getObjectByName('Head');ctx.kai.updateMatrixWorld(true);setHandTarget(ctx.kai,faceSide,meshWorld(head).add(V(0,.02,.12)));}}
    if(ctx.phone?.userData.register)ctx.phone.userData.register.material.color.set(frame>lineMap.get('B2').chunks[2].start_frame+4?C.gold:C.coral);
    if(shot.id==='B2'&&ctx.phone){
      ctx.mara.updateMatrixWorld(true);const phonePos=ctx.phone.getWorldPosition(V()),pull=smooth(u);
      ctx.camera.position.set(mix(phonePos.x+1.15,ctx.basePosition.x,pull),mix(phonePos.y+.12,ctx.basePosition.y,pull),mix(phonePos.z+2.8,ctx.basePosition.z,pull));
      target.set(mix(phonePos.x,.45,pull),mix(phonePos.y,.9,pull),.2*pull);
    }
  }
  if(shot.id==='F2'&&ctx.kids){
    const contactStarts=[16,37,58],kidIndices=[1,2,3];
    for(let i=0;i<ctx.kids.length;i++)ctx.kids[i].rotation.z=.04*Math.sin(local*.3+i);
    for(let i=0;i<contactStarts.length;i++){
      const age=local-contactStarts[i],kid=ctx.kids[kidIndices[i]];let pulse=0;
      if(age>=0&&age<3)pulse=1;
      else if(age>=3&&age<7)pulse=1-(age-3)/4;
      kid.userData.highFiveArm.rotation.z=-.2*pulse;
      kid.userData.highFiveHand.position.y=.26+.04*pulse;
    }
  }
  if(shot.id==='P2'){
    ctx.camera.position.x+=Math.sin(frame*8)*.004;ctx.camera.position.y+=Math.cos(frame*7)*.004;
  }
  if(shot.id==='P1'||shot.id==='P2')for(const o of ctx.scene.children)if(o.userData.phase!==undefined){o.position.y=.72+.025*Math.sin(frame*.12+o.userData.phase);}
  if(shot.id==='W1'&&ctx.kai)ctx.kai.rotation.y=Math.sin(local*.08)*.12;
  ctx.scene.traverse(o=>{if(o.userData.crowd)o.rotation.z=Math.sin(frame*.07+(o.userData.wavePhase||0))*.07;});
  ctx.scene.updateMatrixWorld(true);
}
function wordChunk(id,index){return lineMap.get(id)?.chunks?.[index];}
// Caption look and timing lookup come from render/captions.js. X1 raises the caption to keep the bike pass clear.
function drawCaption(frame){
  const cap=captionAt(shotlist.narration_lines,frame);if(!cap)return;
  drawSharedCaption(screen2d,cap.text,{frame,startFrame:cap.start_frame,y:cap.line==='X1'?760:undefined});
}
function drawHook(frame){
  const h1=shotlist.shots[0];if(frame<h1.start_frame||frame>=Math.min(h1.start_frame+66,h1.end_frame))return;
  const fade=frame>=h1.start_frame+60?1-(frame-(h1.start_frame+60))/6:1;
  screen2d.save();screen2d.globalAlpha=clamp(fade,0,1);screen2d.textAlign='center';screen2d.textBaseline='middle';screen2d.lineJoin='round';
  function line(text,y,font,fill,stroke=6){screen2d.font=font;screen2d.strokeStyle='#264653';screen2d.lineWidth=stroke;screen2d.strokeText(text,W/2,y,800);screen2d.fillStyle=fill;screen2d.fillText(text,W/2,y,800);}
  line('5 things I wish I knew',285,'600 58px Poppins, "Trebuchet MS", Arial, sans-serif','#fff',5);
  line('before my first',365,'600 58px Poppins, "Trebuchet MS", Arial, sans-serif','#fff',5);
  const breathe=1+.015*Math.sin(frame*Math.PI/12);screen2d.translate(W/2,485);screen2d.scale(breathe,breathe);screen2d.textAlign='center';screen2d.font='bold 150px Fredoka, "Trebuchet MS", Arial, sans-serif';screen2d.strokeStyle=colors.ink;screen2d.lineWidth=10;screen2d.strokeText('TRIATHLON',0,0,800);screen2d.fillStyle=colors.coral;screen2d.fillText('TRIATHLON',0,0,800);screen2d.restore();
}
function drawNumberCard(shot,frame){
  const age=frame-shot.start_frame;if(age<0)return;
  const num=shot.id==='P1'?1:shot.id==='W1'?2:shot.id==='X1'?3:shot.id==='R1'?4:shot.id==='F1'?5:null;
  if(!num)return;
  const title={1:'THE SWIM START',2:'THE WETSUIT',3:'TRANSITION',4:'THE FIRST RUN',5:'THE FINISH'}[num],color=[C.teal,C.coral,C.gold,C.coral,C.teal][num-1];
  screen2d.save();screen2d.lineJoin='round';
  const wipe=smooth(Math.min(age,8)/8),x0=W*(1-wipe),cardAlpha=age>=36?1-(age-36)/6:1;
  if(age<8){screen2d.save();screen2d.beginPath();screen2d.rect(x0,0,W-x0,H);screen2d.clip();screen2d.textAlign='center';screen2d.textBaseline='middle';screen2d.font='bold 520px Fredoka, "Trebuchet MS", Arial, sans-serif';screen2d.lineWidth=14;screen2d.strokeStyle=colors.ink;screen2d.fillStyle=colors.cream;screen2d.strokeText(String(num),W/2,H*.47);screen2d.fillText(String(num),W/2,H*.47);screen2d.restore();}
  if(age>=8){const settle=smooth((age-8)/6),scale=mix(2.2,1,settle);screen2d.save();screen2d.translate(90,260);screen2d.scale(scale,scale);screen2d.textAlign='left';screen2d.textBaseline='top';screen2d.font='bold 180px Fredoka, "Trebuchet MS", Arial, sans-serif';screen2d.lineWidth=14;screen2d.strokeStyle=colors.ink;screen2d.fillStyle=colors.cream;screen2d.strokeText(String(num),0,0);screen2d.fillText(String(num),0,0);if(age<42){screen2d.globalAlpha=clamp(cardAlpha,0,1);screen2d.translate(205,58);screen2d.font='bold 72px Fredoka, "Trebuchet MS", Arial, sans-serif';screen2d.lineWidth=8;screen2d.strokeStyle=colors.ink;screen2d.strokeText(title,0,0,520);screen2d.fillStyle=cssColor(color);screen2d.fillText(title,0,0,520);}screen2d.restore();}
  screen2d.restore();
}
function drawProgress(frame){
  const sections=[['P1','W1',1],['W1','X1',2],['X1','R1',3],['R1','F1',4],['F1','B1',5]];let active=0,activeStart=0;
  for(const [a,b,n]of sections){const start=shotlist.shots.find(s=>s.id===a).start_frame,end=shotlist.shots.find(s=>s.id===b).start_frame;if(frame>=start&&frame<end){active=n;activeStart=start;break;}}
  if(!active)return;const age=frame-activeStart,pop=age<6?mix(1,1.2,smooth(age/6)):age<12?mix(1.2,1,smooth((age-6)/6)):1,value=`${active}/5`;screen2d.save();screen2d.translate(888,287);screen2d.scale(pop,pop);screen2d.font='600 34px Poppins, "Trebuchet MS", Arial, sans-serif';const w=104;screen2d.fillStyle='rgba(38,70,83,.92)';screen2d.beginPath();screen2d.roundRect(-w/2,-27,w,54,27);screen2d.fill();screen2d.fillStyle=colors.cream;screen2d.textAlign='center';screen2d.textBaseline='middle';screen2d.fillText(value,0,0);screen2d.restore();
}
function popText(text,start,end,color,frame,{keyword=false}={}){
  if(frame<start||frame>=end)return;
  const age=frame-start,enter=clamp(age/5,0,1),scale=age<5?mix(0,1.15,smooth(enter)):age<10?mix(1.15,1,smooth((age-5)/5)):1;
  screen2d.save();screen2d.globalAlpha=frame>end-6?Math.max(0,(end-frame)/6):1;screen2d.translate(keyword?90:W/2,keyword?310:1470);screen2d.scale(scale,scale);screen2d.textAlign=keyword?'left':'center';screen2d.textBaseline='middle';
  if(keyword){// Ink outline so gold and cream words read against the sky; 720 px keeps the word clear of the counter pill.
    screen2d.lineJoin='round';screen2d.font='bold 120px Fredoka, "Trebuchet MS", Arial, sans-serif';screen2d.strokeStyle=colors.ink;screen2d.lineWidth=12;screen2d.strokeText(text,0,30,720);screen2d.fillStyle=cssColor(color);screen2d.fillText(text,0,30,720);}
  else{screen2d.font='600 38px Poppins, "Trebuchet MS", Arial, sans-serif';const m=screen2d.measureText(text),w=m.width+56;screen2d.fillStyle='rgba(38,70,83,.92)';screen2d.strokeStyle=colors.cream;screen2d.lineWidth=3;screen2d.beginPath();screen2d.roundRect(-w/2,-32,w,64,32);screen2d.fill();screen2d.stroke();screen2d.fillStyle=colors.cream;screen2d.fillText(text,0,1);}
  screen2d.restore();
}
function drawPops(shot,frame){
  const s=shotlist.shots.find(x=>x.id===shot.id),lineId=s.line_id;
  const start=(line,index=0)=>wordChunk(line,index)?.start_frame??0;
  const end=shot.end_frame;
  const keywordMap={P3:['the panic',C.coral,'S2',0],W2:['the wrestle',C.coral,'W2',1],X2:['the bike maze',C.gold,'X2',0],R2:['brick legs',C.coral,'R2',0],F3:['winning',C.cream,'F3',1]};
  if(keywordMap[shot.id]){const [text,color,l,i]=keywordMap[shot.id];popText(text,start(l,i),Math.min(end,start(l,i)+42),color,frame,{keyword:true});}
  const pillMap={P4:[['START WIDE','S3',1],['BREATHE OUT','S3',3]],W3:[['PUT IT ON EARLY','W3-W4',0]],W4:[['UNZIP ON THE RUN','W3-W4',1]],X3:[['PICK A LANDMARK','X3',0]],X4:[['HELMET FIRST','X4',0]],R3:[['SHORT, QUICK STEPS','R3',0]]};
  for(const [text,l,i]of pillMap[shot.id]||[]){const st=start(l,i);if(frame>=st)popText(text,st,end,C.ink,frame);}
}
function drawBonusCard(frame){
  const six=wordChunk('B1',1);if(!six)return;
  const start=six.start_frame-8,age=frame-start;if(age<0||age>42)return;
  const wipe=smooth(Math.min(age,8)/8);screen2d.save();screen2d.lineJoin='round';
  if(age<8){screen2d.save();screen2d.beginPath();screen2d.rect(W*(1-wipe),0,W,H);screen2d.clip();screen2d.textAlign='center';screen2d.textBaseline='middle';screen2d.font='bold 520px Fredoka, "Trebuchet MS", Arial, sans-serif';screen2d.lineWidth=14;screen2d.strokeStyle=cssColor(C.ink);screen2d.fillStyle=cssColor(C.gold);screen2d.strokeText('6?',W/2,H*.47);screen2d.fillText('6?',W/2,H*.47);screen2d.restore();}
  else{const scale=mix(2.2,1,smooth((age-8)/6));screen2d.save();screen2d.translate(90,260);screen2d.scale(scale,scale);screen2d.textAlign='left';screen2d.textBaseline='top';screen2d.font='bold 180px Fredoka, "Trebuchet MS", Arial, sans-serif';screen2d.lineWidth=14;screen2d.strokeStyle=cssColor(C.ink);screen2d.fillStyle=cssColor(C.gold);screen2d.strokeText('6?',0,0);screen2d.fillText('6?',0,0);screen2d.restore();for(let i=0;i<6;i++){const a=i*Math.PI/3,r=34+8*Math.sin(frame*.4);screen2d.fillStyle=cssColor(C.gold);screen2d.beginPath();screen2d.arc(W/2+Math.cos(a)*r,350+Math.sin(a)*r,5,0,Math.PI*2);screen2d.fill();}}
  screen2d.restore();
}
function drawEndTitle(shot,frame){
  const line=wordChunk('B2',2),start=shot.end_frame-42;if(frame<start)return;
  const age=frame-start,alpha=smooth(age/8),scale=mix(1.06,1,smooth(age/12));
  screen2d.save();screen2d.globalAlpha=alpha;screen2d.translate(W/2,400);screen2d.scale(scale,scale);screen2d.textAlign='center';screen2d.textBaseline='middle';screen2d.font='bold 96px Fredoka, "Trebuchet MS", Arial, sans-serif';screen2d.lineJoin='round';screen2d.lineWidth=8;screen2d.strokeStyle=cssColor(C.ink);screen2d.fillStyle=cssColor(C.cream);screen2d.strokeText('5 THINGS I WISH I KNEW',0,-40,800);screen2d.fillText('5 THINGS I WISH I KNEW',0,-40,800);screen2d.font='600 48px Poppins, "Trebuchet MS", Arial, sans-serif';screen2d.shadowColor='rgba(0,0,0,.35)';screen2d.shadowBlur=8;screen2d.fillStyle='#fff';screen2d.fillText('(and 1 I didn’t see coming)',0,40,800);screen2d.restore();
}
const contexts=new Map();
for(const shot of shotlist.shots)contexts.set(shot.id,setupShot(shot));
const composer=new EffectComposer(R.renderer),renderPass=new RenderPass(R.scene||contexts.get('H1').scene,contexts.get('H1').camera),bokehPass=new BokehPass(contexts.get('H1').scene,contexts.get('H1').camera,{focus:3,aperture:.0002,maxblur:.01});
// OutputPass applies the renderer's tone mapping and sRGB conversion. Without it the composer
// writes linear, un-tone-mapped colour to the canvas and every shot renders dark and oversaturated.
composer.addPass(renderPass);composer.addPass(bokehPass);composer.addPass(new OutputPass());composer.setSize(W,H);
const screen=document.createElement('canvas');screen.width=W;screen.height=H;const screen2d=screen.getContext('2d');
const ac=document.createElement('canvas');ac.width=1080;ac.height=6*480;const acx=ac.getContext('2d');acx.fillStyle=cssColor(C.cream);acx.fillRect(0,0,ac.width,ac.height);
const qc=document.createElement('canvas'),qcCols=6,qcW=180,qcH=320,qcFrames=Math.ceil(shotlist.duration_frames/24);qc.width=qcCols*qcW;qc.height=Math.ceil(qcFrames/qcCols)*qcH;const qcx=qc.getContext('2d');qcx.fillStyle=cssColor(C.cream);qcx.fillRect(0,0,qc.width,qc.height);
const qc2=document.createElement('canvas'),qc2Frames=Math.ceil(shotlist.duration_frames/12);qc2.width=qcCols*qcW;qc2.height=Math.ceil(qc2Frames/qcCols)*qcH;const qc2x=qc2.getContext('2d');qc2x.fillStyle=cssColor(C.cream);qc2x.fillRect(0,0,qc2.width,qc2.height);
function frameShot(frame){return shotlist.shots.find(s=>frame>=s.start_frame&&frame<s.end_frame)||shotlist.shots.at(-1);}
function renderFrame(frame){
  const shot=frameShot(frame),ctx=contexts.get(shot.id);updateShot(ctx,shot,frame);
  renderPass.scene=ctx.scene;renderPass.camera=ctx.camera;bokehPass.scene=ctx.scene;bokehPass.camera=ctx.camera;bokehPass.uniforms.aspect.value=ctx.camera.aspect;
  ctx.mara.updateMatrixWorld(true);const head=ctx.mara.getObjectByName('Head');const focus=head?ctx.camera.position.distanceTo(head.getWorldPosition(V())):3;bokehPass.uniforms.focus.value=focus;bokehPass.uniforms.aperture.value=ctx.shotLook.aperture??.0002;bokehPass.uniforms.maxblur.value=.01;
  R.renderer.toneMappingExposure=ctx.scene.userData.exposure||1.08;composer.render(1/fps);
  // The per-shot brightness/saturate filters that used to be here compensated for the missing
  // OutputPass. Adjust lighting or exposure in setupShot instead of grading the canvas.
  screen2d.clearRect(0,0,W,H);screen2d.drawImage(R.renderer.domElement,0,0,W,H);
  drawHook(frame);drawNumberCard(shot,frame);drawProgress(frame);drawBonusCard(frame);drawCaption(frame);drawPops(shot,frame);if(shot.id==='B2')drawEndTitle(shot,frame);
  return screen.toDataURL('image/jpeg',.88);
}
function captureShotContact(frame,index){
  const shot=frameShot(frame),col=index%4,row=Math.floor(index/4),x=col*270,y=row*480;
  acx.drawImage(screen,x,y,270,480);acx.fillStyle='rgba(38,70,83,.94)';acx.fillRect(x,y,270,38);acx.fillStyle=cssColor(C.cream);acx.font='bold 22px Arial';acx.textBaseline='middle';acx.fillText(`${shot.id} • ${shot.start_frame}f`,x+10,y+19);
}
function captureQc(frame,index){
  const shot=frameShot(frame),col=index%qcCols,row=Math.floor(index/qcCols),x=col*qcW,y=row*qcH;
  qcx.drawImage(screen,x,y,qcW,qcH);qcx.fillStyle='rgba(38,70,83,.94)';qcx.fillRect(x,y,qcW,29);qcx.fillStyle=cssColor(C.cream);qcx.font='bold 16px Arial';qcx.textBaseline='middle';qcx.fillText(`${(frame/fps).toFixed(1)}s • ${shot.id}`,x+6,y+14);
}
function captureQc2(frame,index){
  const shot=frameShot(frame),col=index%qcCols,row=Math.floor(index/qcCols),x=col*qcW,y=row*qcH;
  qc2x.drawImage(screen,x,y,qcW,qcH);qc2x.fillStyle='rgba(38,70,83,.94)';qc2x.fillRect(x,y,qcW,29);qc2x.fillStyle=cssColor(C.cream);qc2x.font='bold 16px Arial';qc2x.textBaseline='middle';qc2x.fillText(`${(frame/fps).toFixed(1)}s • ${shot.id}`,x+6,y+14);
}
window.renderGate3Frame=renderFrame;
window.captureGate3Shot=(frame,index)=>captureShotContact(frame,index);
window.captureGate3Qc=(frame,index)=>captureQc(frame,index);
window.captureGate3Qc2=(frame,index)=>captureQc2(frame,index);
window.gate3ShotContact=()=>ac.toDataURL('image/png');
window.gate3QcContact=()=>qc.toDataURL('image/png');
window.gate3QcContact2=()=>qc2.toDataURL('image/png');
window.gate3ProbeContact=()=>{const out=document.createElement('canvas');out.width=qc2.width;out.height=qcH*2;out.getContext('2d').drawImage(qc2,0,0,qc2.width,out.height,0,0,qc2.width,out.height);return out.toDataURL('image/png');};
window.gate3ContactMetrics=()=>[...contexts.values()].flatMap(ctx=>ctx.contactMetrics||[]);
window.gate3Contexts=contexts; // for inspecting a shot's scene and camera from the browser console
window.gate3Ready=true;
