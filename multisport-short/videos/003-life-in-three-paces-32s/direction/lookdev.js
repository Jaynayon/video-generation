import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {setupRig} from '../../../animations/shared/mara-static-rig.js';
import {prepareSwim} from '../../../animations/swimming/swim-rig.js';
import {buildBike} from '../../../animations/cycling/bikes.js';
import {createFit} from '../../../animations/cycling/fit.js';
import {attachSwimCap,attachSwimGoggles} from '../../../characters/wardrobe/wardrobe.js';
import {addBikeOutline,addCharacterOutline as addOutline} from '../../../characters/outlines.js';

const W=1080,H=1920;
const C={teal:0x2a9d8f,coral:0xe76f51,gold:0xe9c46a,ink:0x264653,cream:0xfff4e0,sky:0xbfe6e0,skin:0xa96340,kaiSkin:0x7c4b35,road:0x697e83,water:0x3ba9a8};
const loader=new GLTFLoader();
const [maraAsset,kaiAsset]=await Promise.all([
  loader.loadAsync('./mara-gate2-v5.glb'),
  loader.loadAsync('./kai-gate2-v5.glb'),
]);
const assets={mara:maraAsset,kai:kaiAsset};
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,precision:'highp'});
renderer.setSize(W,H,false);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.setPixelRatio(1);
document.body.appendChild(renderer.domElement);

const v=(x,y,z)=>new THREE.Vector3(x,y,z);
const material=(color,roughness=.82,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const mat={
  ink:material(C.ink),cream:material(C.cream),teal:material(C.teal),coral:material(C.coral),gold:material(C.gold),
  pale:material(0xffe8a8),skin:material(C.skin),road:material(C.road),water:material(C.water,.35),
  transparentWater:new THREE.MeshStandardMaterial({color:C.teal,roughness:.3,transparent:true,opacity:.45,metalness:.05}),
};

function setupScene({cameraPosition=[0,1.1,6],target=[0,1,0],fov=36,exposure=1.15,desaturate=0,waterBackground=false,backgroundBrightness=1}={}){
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(fov,W/H,.1,100);
  camera.position.set(...cameraPosition);camera.lookAt(...target);
  const backdrop=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    depthTest:false,depthWrite:false,uniforms:{uWater:{value:waterBackground?1:0},uDesat:{value:desaturate},uBrightness:{value:backgroundBrightness}},
    vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.999,1.0);}',
    fragmentShader:`uniform float uWater;uniform float uDesat;uniform float uBrightness;varying vec2 uv0;void main(){
      vec3 top=vec3(0.498,0.738,0.728);vec3 bottom=vec3(0.999,0.956,0.878);
      vec3 sky=mix(bottom,top,smoothstep(0.0,1.0,uv0.y));
      vec3 sea=mix(vec3(0.20,0.48,0.52),vec3(0.30,0.64,0.62),smoothstep(0.0,0.52,uv0.y));
      float horizon=smoothstep(0.43,0.52,uv0.y);vec3 c=mix(sea,sky,horizon*uWater+(1.0-uWater));
      float l=dot(c,vec3(0.2126,0.7152,0.0722));c=mix(c,vec3(l),uDesat);c*=1.0-0.24*uDesat;c*=uBrightness;
      gl_FragColor=vec4(c,1.0);}`,
  }));
  backdrop.renderOrder=-1000;camera.add(backdrop);scene.add(camera);
  scene.add(new THREE.HemisphereLight(0xfff1dc,0xe9b48a,1.2));
  const key=new THREE.DirectionalLight(0xffe2b8,3);key.position.set(3,5,5);key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-5;key.shadow.camera.right=5;key.shadow.camera.top=5;key.shadow.camera.bottom=-5;key.shadow.bias=-.00025;scene.add(key);
  const rim=new THREE.DirectionalLight(0xcff3ff,1.6);rim.position.set(-3,2,-4);scene.add(rim);
  const fill=new THREE.DirectionalLight(0xfff4e0,.6);fill.position.set(-4,3,5);scene.add(fill);
  scene.userData.background=backdrop;scene.userData.exposure=exposure;scene.userData.desaturate=desaturate;
  return {scene,camera,subjects:[],characters:[],bikes:[],poseMetrics:[],actors:[],cyclists:[]};
}

function addMesh(group,geometry,matl,pos=[0,0,0],scale=[1,1,1],rotation){
  const m=new THREE.Mesh(geometry,matl);m.position.set(...pos);m.scale.set(...scale);if(rotation)m.rotation.set(...rotation);
  m.castShadow=true;m.receiveShadow=true;group.add(m);return m;
}
function rod(group,a,b,r,matl,r2=r){
  const d=v(...b).sub(v(...a));const m=new THREE.Mesh(new THREE.CylinderGeometry(r2,r,d.length(),12),matl);
  m.position.copy(v(...a).add(v(...b)).multiplyScalar(.5));m.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());m.castShadow=true;m.receiveShadow=true;group.add(m);return m;
}
function tube(group,points,r,matl,segments=24){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>v(...p)));
  return addMesh(group,new THREE.TubeGeometry(curve,segments,r,8,false),matl);
}
function ellipse(group,color,pos,scale){return addMesh(group,new THREE.SphereGeometry(1,32,24),material(color,.72),pos,scale);}
function labelTexture(text,{fg='#FFF4E0',bg='#264653',font='900 96px Arial'}={}){
  const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d');
  x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=font;x.fillText(text,512,128,970);
  const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;return texture;
}
function faceExpression(head,expression){
  const group=new THREE.Group();head.add(group);
  group.userData.expression=expression;
  const p=(x,y,z)=>v(x-.05,y-.66,z);
  const faceInk=material(C.ink,.7),white=material(0xffffff,.35),mouthColor=material(0x5d2e2a,.8);
  const curve=(points,r=.006,m=faceInk)=>{
    const c=new THREE.CatmullRomCurve3(points.map(q=>p(...q)));
    return addMesh(group,new THREE.TubeGeometry(c,18,r,8,false),m);
  };
  const eyeZ=[-.082,.082];
  if(expression==='happy'){
    for(const z of eyeZ)curve([[.278,.858,z-.031],[.283,.842,z],[.278,.858,z+.031]],.007,faceInk);
  }else{
    for(const z of eyeZ){
      ellipse(group,C.ink,[p(.278,.858,z).x,p(.278,.858,z).y,p(.278,.858,z).z],[.012,.022,.031]);
      ellipse(group,0xffffff,[p(.29,.869,z+.009).x,p(.29,.869,z+.009).y,p(.29,.869,z+.009).z],[.005,.006,.006]);
    }
  }
  // Brows follow the upper face surface and keep a readable, mirrored shape
  // from the front. The old three-point marks were too short and sat partly
  // behind the head at frontal angles.
  for(const sign of [-1,1]){
    const points=[];
    for(let i=0;i<=8;i++){
      const t=i/8;
      const z=sign*(.132-.096*t);
      const arch=Math.sin(Math.PI*t);
      let y;
      if(expression==='determined')y=.918-.024*t+.004*arch;
      else if(expression==='strain')y=.893+.033*t+.003*arch;
      else if(expression==='grin'||expression==='happy')y=.913+.014*arch;
      else y=.910+.010*arch;
      const x=.280+.018*t;
      points.push([x,y,z]);
    }
    const brow=curve(points,.006,faceInk);
    brow.userData.faceFeature='eyebrow';
    brow.userData.side=sign;
  }
  if(expression==='strain'){
    ellipse(group,0x572a29,[p(.282,.78,0).x,p(.282,.78,0).y,p(.282,.78,0).z],[.012,.027,.045]);
  }else if(expression==='grin'||expression==='happy'){
    curve([[.282,.778,-.062],[.286,.754,-.03],[.288,.749,0],[.286,.754,.03],[.282,.778,.062]],.007,mouthColor);
  }else curve([[.282,.772,-.053],[.284,.77,0],[.282,.772,.053]],.006,mouthColor);
  return group;
}
function headAccessory(head,kind,which){
  for(const child of [...head.children])if(child.isMesh)child.visible=false;
  head.userData.earless=true;
  if(kind==='none'){head.userData.scalpCoverage='intentional-bald';return;}
  const p=(x,y,z)=>[x-.05,y-.66,z];
  const dark=material(C.ink,.65),accent=which==='kai'?C.coral:C.gold;
  const dome=new THREE.SphereGeometry(1,40,22,0,Math.PI*2,0,Math.PI/2);
  const gearColor=kind==='swim'?accent:kind==='bike'?(which==='kai'?C.coral:C.teal):C.ink;
  let headwear;
  if(kind==='swim')headwear=attachSwimCap(head,{color:gearColor,position:p(.04,.85,0)});
  else{
    const capMaterial=material(gearColor,.58);
    // The shell overlaps the full scalp crown slightly, so the head's skin cannot show above or through it.
    headwear=addMesh(head,dome,capMaterial,p(.04,.94,0),kind==='bike'?[.248,.17,.236]:[.246,.16,.233]);
  }
  headwear.userData.headwear=kind;headwear.userData.scalpCoverage=headwear.userData.scalpCoverage||'crown-side-rear';headwear.userData.earless=true;
  head.userData.scalpCoverage=headwear.userData.scalpCoverage;
  if(kind==='swim'){
    const goggles=attachSwimGoggles(head);
    goggles.userData.headwear='swim-goggles';
  }else if(kind==='bike'){
    for(const z of [-.078,.078]){
      const lens=addMesh(head,new THREE.SphereGeometry(1,20,16),material(0xe9c46a,.22,.15),p(.273,.858,z),[.012,.024,.036]);
      const frame=addMesh(head,new THREE.SphereGeometry(1,20,16),dark,p(.268,.858,z),[.009,.028,.041]);lens.userData.goggles=true;frame.userData.goggles=true;lens.renderOrder=2;
    }
    const bridge=tube(head,[p(.267,.857,-.08),p(.275,.868,0),p(.267,.857,.08)],.006,dark,14);bridge.userData.goggles=true;
  }
  if(which==='kai'&&kind==='turn')ellipse(head,C.ink,p(.015,.949,0),[.215,.105,.22]);
}
function animate(person,pose,phase){
  if(pose==='rest')return;
  const gltf=assets[person.userData.kind];const clip=gltf.animations.find(a=>a.name===pose);
  if(!clip)throw new Error(`Missing ${pose} animation on ${person.userData.kind}: ${gltf.animations.map(a=>a.name).join(', ')}`);
  const mixer=new THREE.AnimationMixer(person);const action=mixer.clipAction(clip);action.play();mixer.setTime(phase);person.userData.mixer=mixer;
}
const runKeys=[[0,24,14,5],[.08,14,30,12],[.15,4,38,18],[.25,-8,30,8],[.36,-16,26,-22],[.43,-10,62,-15],[.52,2,95,-8],[.62,22,92,-3],[.70,34,78,0],[.80,34,50,3],[.90,28,28,5]];
const rad=d=>d*Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
function sampleRun(phi){
  phi=((phi%1)+1)%1;const n=runKeys.length,i=runKeys.findLastIndex(k=>k[0]<=phi),at=j=>runKeys[(j+n)%n];
  const dt=(a,b)=>(b[0]-a[0]+1)%1;
  const slope=(a,b,c,k)=>{const h=dt(a,b),j=dt(b,c),u=(b[k]-a[k])/h,v=(c[k]-b[k])/j;return u*v<=0?0:3*(h+j)/((2*j+h)/u+(j+2*h)/v);};
  const a=at(i),b=at(i+1),h=dt(a,b),u=(phi-a[0])/h;
  return [1,2,3].map(k=>(2*u**3-3*u*u+1)*a[k]+(u**3-2*u*u+u)*h*slope(at(i-1),a,b,k)+(-2*u**3+3*u*u)*b[k]+(u**3-u*u)*h*slope(a,b,at(i+2),k));
}
function applyApprovedRunPose(model,phi,{celebrate=false}={}){
  // Reuse the rig's original ready-pose baseline across frames. Rebuilding it
  // from the previous animated frame makes each run pose compound the last.
  let runState=model.userData.approvedRunState;
  if(!runState){const rig=setupRig(model);runState={rig,pelvis:rig.get('Pelvis'),base:rig.get('Pelvis').position.clone()};model.userData.approvedRunState=runState;}
  const {rig,pelvis,base}=runState,H=2.1668,Tcycle=120/172,Leff=.9428*.95;
  const speed=Leff*(Math.sin(rad(24))+Math.sin(rad(16)))/(.36*Tcycle),pos=b=>b.getWorldPosition(v(0,0,0));
  const update=()=>model.updateMatrixWorld(true);
  const orient=(bone,child,target)=>{const a=pos(bone),dir=pos(child).sub(a).normalize(),want=target.clone().sub(a).normalize();const q=bone.getWorldQuaternion(new THREE.Quaternion()).premultiply(new THREE.Quaternion().setFromUnitVectors(dir,want));bone.quaternion.copy(bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q));update();};
  model.position.y=1.0628;pelvis.position.copy(base);rig.apply(rig.sample(phi),1.15);update();
  pelvis.position.y=base.y-.025-.0275*H*Math.cos(4*Math.PI*(phi-.15));update();
  let drop=0;
  for(const {s,thigh} of rig.sides){const p=(phi+(s<0?.5:0))%1;if(p>.36)continue;const pitch=p<.08?6*(1-smooth(p/.08)):p<.22?0:-40*smooth((p-.22)/.14);const off=v(.16,-.1028,0).applyAxisAngle(v(0,0,1),rad(pitch));const hip=pos(thigh),ballY=.21*Math.sin(rad(Math.max(0,pitch)));const ankle=v(pos(pelvis).x+.075*H+.16-speed*Tcycle*p,ballY,hip.z+.025*s).sub(off);const l1=.431,l2=.4103,reach=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(rad(10)));const dy=Math.sqrt(Math.max(0,reach*reach-(ankle.x-hip.x)**2-(ankle.z-hip.z)**2));drop=Math.max(drop,hip.y-(ankle.y+dy));}
  pelvis.position.y-=Math.max(0,drop);update();
  for(const {s,thigh,shin,foot} of rig.sides){
    const p=(phi+(s<0?.5:0))%1,[rawHip,rawKnee,rawAnkle]=sampleRun(p),hipAngle=clamp(rawHip*1.10,-20,p<.05||p>.95?28:40),kneeAngle=clamp(rawKnee*1.10,3,p>=.05&&p<=.30?45:100),hip=pos(thigh),l1=.431,l2=.4103;
    const dir=a=>v(Math.sin(rad(a)),-Math.cos(rad(a)),0);orient(thigh,shin,hip.clone().add(dir(hipAngle)));orient(shin,foot,pos(shin).add(dir(hipAngle-kneeAngle)));
    const fkT=thigh.quaternion.clone(),fkS=shin.quaternion.clone(),fkPitch=hipAngle-kneeAngle+clamp(rawAnkle,-30,25),stancePitch=p<.08?6*(1-smooth(p/.08)):p<.22?0:-40*smooth((p-.22)/.14),pitch=p<=.36?stancePitch:fkPitch+(-40-fkPitch)*(1-smooth((p-.36)/.06));
    const footQ=new THREE.Quaternion().setFromAxisAngle(v(0,0,1),rad(pitch)),offset=v(.16,-.1028,0).applyQuaternion(footQ),contact=pos(pelvis).x+.075*H+.16;
    let ballX,ballY=0;if(p<=.36){ballX=contact-speed*Tcycle*p;ballY=.21*Math.sin(rad(Math.max(0,pitch)));}else{const u=(p-.36)/.64;ballX=contact-speed*Tcycle*.36*(1-smooth(u));ballY=.24*H*Math.sin(Math.PI*u);}
    const ankle=v(ballX,ballY,hip.z+.025*s).sub(offset),d=ankle.clone().sub(hip),len=d.length();d.normalize();const maxReach=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(rad(3))),reach=clamp(len,Math.abs(l1-l2)+.0001,maxReach),along=(l1*l1-l2*l2+reach*reach)/(2*reach),pole=v(1,0,0).addScaledVector(d,-d.x).normalize(),knee=hip.clone().addScaledVector(d,along).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-along*along)));
    const w=p<=.30?1:p<.42?1-smooth((p-.30)/.12):p<.88?0:smooth((p-.88)/.12);orient(thigh,shin,knee);orient(shin,foot,ankle);const ikT=thigh.quaternion.clone(),ikS=shin.quaternion.clone();thigh.quaternion.copy(fkT).slerp(ikT,w);shin.quaternion.copy(fkS).slerp(ikS,w);update();foot.quaternion.copy(foot.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(footQ));update();
  }
  if(celebrate){
    for(const {upper,fore,hand} of rig.sides){
      const shoulder=pos(upper),elbow=shoulder.clone().add(v(0,.27,0)),wrist=elbow.clone().add(v(0,.25,0));
      orient(upper,fore,elbow);orient(fore,hand,wrist);
    }
  }
}
function applyCharacterScale(root,kind,scale=1){
  if(kind==='kai'){
    // The derived v4 GLB carries a Y-only mesh scale. Remove it from the
    // skinned mesh and put Kai's 5% height increase on the character root,
    // where the bike fit solver also sees the scaled bone lengths.
    const mesh=root.getObjectByProperty('isSkinnedMesh',true);
    if(mesh)mesh.scale.set(1,1,1);
    root.scale.setScalar(scale*1.05);
  }else root.scale.setScalar(scale);
}
function addPerson(ctx,kind,{pose='rest',phase=.25,position=[0,0,0],scale=1,expression='neutral',gear='run',outlined=true,celebrate=false}={}){
  const root=cloneSkeleton(assets[kind].scene);root.userData.kind=kind;root.position.set(...position);applyCharacterScale(root,kind,scale);
  root.userData.pose=pose;root.userData.phase=phase;
  const head=root.getObjectByName('Head');if(head){headAccessory(head,gear,kind);root.userData.faceGroup=faceExpression(head,expression);root.userData.expressionGroups={[expression]:root.userData.faceGroup};}
  if(pose==='swim'){
    const swim=prepareSwim(root);root.userData.swimRig=swim;swim.pose(phase,{roll:45,glide:.6,kickAmp:1.1,breath:true});root.rotation.z=-Math.PI/2;
  }else if(pose==='run')applyApprovedRunPose(root,phase,{celebrate});else animate(root,pose,phase);
  ctx.scene.add(root);ctx.subjects.push(root);ctx.characters.push(root);ctx.actors.push(root);root.userData.hasOutline=outlined?Boolean(addOutline(root)):false;
  return root;
}
function addFittedCyclist(ctx,kind,{position=[0,0,0],scale=.82,phase=120,expression='determined'}={}){
  const group=new THREE.Group();group.position.set(...position);group.scale.setScalar(scale);ctx.scene.add(group);
  const bike=buildBike('tt');group.add(bike.group);
  const bikeOutlined=addBikeOutline(bike.group);
  const model=cloneSkeleton(assets[kind].scene);model.userData.kind=kind;applyCharacterScale(model,kind);group.add(model);
  const head=model.getObjectByName('Head');if(head){headAccessory(head,'bike',kind);faceExpression(head,expression);}
  const fit=createFit(model,bike);let selectedPhase=phase,poseMetrics=null,bestScore=Infinity;
  for(let offset=0;offset<360;offset+=5){
    const candidate=(phase+offset)%360,metrics=fit.pose('tt',candidate);
    const maxHand=Math.max(...metrics.sides.map(side=>side.handError));
    const maxPedal=Math.max(...metrics.sides.map(side=>side.pedalError));
    const score=Math.max(maxHand/(.005*2.1668),maxPedal/(.001*2.1668));
    if(score<bestScore){bestScore=score;selectedPhase=candidate;poseMetrics=metrics;}
  }
  poseMetrics=fit.pose('tt',selectedPhase);bike.setCrank(selectedPhase);
  model.userData.hasOutline=Boolean(addOutline(model));ctx.subjects.push(group);ctx.characters.push(model);
  ctx.bikes.push({root:bike.group,outlined:bikeOutlined});
  const maxHand=Math.max(...poseMetrics.sides.map(side=>side.handError));
  const maxPedal=Math.max(...poseMetrics.sides.map(side=>side.pedalError));
  ctx.poseMetrics.push({athlete:kind,position:'tt',requestedPhaseDegrees:phase,selectedPhaseDegrees:selectedPhase,max_hand_error_m:+maxHand.toFixed(6),max_pedal_error_m:+maxPedal.toFixed(6),hand_limit_m:.005*2.1668,pedal_limit_m:.001*2.1668,pass:maxHand<=.005*2.1668&&maxPedal<=.001*2.1668});
  const rider={group,model,bike,fit,poseMetrics:ctx.poseMetrics.at(-1)};ctx.cyclists.push(rider);return rider;
}

function ground(scene,{color=0xd5bc8a,size=20}={}){
  const g=new THREE.Group();scene.add(g);
  addMesh(g,new THREE.PlaneGeometry(size,size),material(color,.96),[0,-.06,0], [1,1,1],[-Math.PI/2,0,0]);
  return g;
}
function hillLayer(scene,z,y,color,amp,phase=0){
  const shape=new THREE.Shape();shape.moveTo(-9,-1);shape.lineTo(-9,y);
  for(let x=-9;x<=9;x+=1.5)shape.quadraticCurveTo(x+.75,y+amp*Math.sin((x+phase)*.65),x+1.5,y+amp*.45*Math.sin((x+phase+1)*.65));
  shape.lineTo(9,-1);shape.closePath();const mesh=addMesh(scene,new THREE.ShapeGeometry(shape),material(color,.95),[0,0,z]);mesh.receiveShadow=true;return mesh;
}
function addTree(scene,x,z,index=0,scale=1){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);scene.add(g);
  const trunk=material(0x98795e),greens=[0x87b9a6,0x70aa94,0x95c6ad,0x76a88e];
  addMesh(g,new THREE.CylinderGeometry(.035,.05,.45,10),trunk,[0,.22,0]);
  if(index%3===0)ellipse(g,greens[index%greens.length],[0,.66,0],[.24,.38,.22]);
  else if(index%3===1){ellipse(g,greens[index%greens.length],[0,.66,0],[.20,.46,.18]);ellipse(g,greens[(index+1)%greens.length],[.08,.72,.05],[.17,.34,.16]);}
  else{for(const [dx,dy,dz,s] of [[-.11,.62,0,.21],[.1,.67,.04,.23],[0,.83,-.02,.19]])ellipse(g,greens[(index+2)%greens.length],[dx,dy,dz],[s,s*1.05,s]);}
  return g;
}
function addRoad(scene,{withLane=true}={}){
  const g=new THREE.Group();scene.add(g);
  addMesh(g,new THREE.PlaneGeometry(18,5),mat.road,[0,.015,0],[1,1,1],[-Math.PI/2,0,0]);
  if(withLane)for(let x=-8;x<8;x+=1.2)addMesh(g,new THREE.BoxGeometry(.62,.012,.075),mat.cream,[x,.027,0]);
  addMesh(g,new THREE.BoxGeometry(18,.12,.08),material(0xe88a68),[0,.09,2.35]);
  return g;
}
function addCrowd(scene,{count=24,z=-2.3,baseY=0,centerX=0,spacing=.28,desaturate=0}={}){
  const palette=[0xf0b85d,0xd97856,0x5e9c8c,0xeacd9c,0x527986,0xe76f51,0x74a69b];
  for(let i=0;i<count;i++){
    const g=new THREE.Group();g.position.set(centerX+(i-(count-1)/2)*spacing,baseY,z+(i%2)*.14);scene.add(g);
    g.userData.crowd=true;g.userData.wavePhase=i*.71;
    let color=new THREE.Color(palette[i%palette.length]);if(desaturate)color.lerp(new THREE.Color(0x9c9b8e),desaturate);
    const cloth=material(color,.88),skin=material(i%4===0?0x8a583d:0xb97451,.9);
    const h=.66+(i%4)*.08;
    addMesh(g,new THREE.CylinderGeometry(.045,.06,h*.55,10),cloth,[0,h*.30,0]);
    ellipse(g,i%3===0?0x7c4b35:0xa96340,[0,h*.68,0],[.075,.085,.075]);
    rod(g,[-.035,h*.47,0],[-.13,h*.72+(i%2)*.14,0],.018,skin,.014);
    rod(g,[.035,h*.47,0],[.14,h*.62,0],.018,skin,.014);
    rod(g,[-.02,.02,0],[-.07,-.18,0],.021,mat.ink);rod(g,[.02,.02,0],[.09,-.17,0],.021,mat.ink);
  }
}
function addBunting(scene,z=-2.6){
  const g=new THREE.Group();g.userData.bunting=true;scene.add(g);tube(g,[[-3.1,2,z],[-1.5,1.75,z],[0,1.9,z],[1.5,1.72,z],[3.1,1.95,z]],.009,mat.ink,48);
  for(let i=0;i<13;i++){
    const x=-2.9+i*.48,y=1.85+(i%2)*.12;
    const color=i%3===0?C.gold:i%2?C.coral:C.teal;
    const tri=new THREE.Shape();tri.moveTo(0,0);tri.lineTo(.20,0);tri.lineTo(.10,-.25);tri.closePath();
    addMesh(g,new THREE.ShapeGeometry(tri),material(color),[x,y,z]);
  }
}
function addBike(scene,{x=0,y=0,z=0,scale=1,color=C.teal,hand=false}={}){
  const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(scale);scene.add(g);
  const frame=material(color,.42,.34),rim=material(C.ink,.55,.28),rubber=material(0x243d45,.88),hub=material(C.cream,.45,.15);
  const wheels=[-.59,.59];
  for(const wx of wheels){
    addMesh(g,new THREE.TorusGeometry(.49,.022,8,56),rubber,[wx,.51,0]);
    addMesh(g,new THREE.TorusGeometry(.455,.008,6,56),hub,[wx,.51,.008]);
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9;rod(g,[wx,.51,.01],[wx+Math.cos(a)*.44,.51+Math.sin(a)*.44,.01],.0035,rim);
    }
    ellipse(g,C.gold,[wx,.51,.02],[.035,.035,.035]);
  }
  const crank=[-.04,.51,.045],seat=[-.28,.82,0],head=[.31,.86,0],rear=[-.59,.51,0],front=[.59,.51,0];
  rod(g,seat,crank,.035,frame);rod(g,crank,head,.035,frame);rod(g,head,seat,.031,frame);
  rod(g,seat,rear,.022,frame);rod(g,crank,rear,.02,frame);rod(g,head,front,.022,frame);rod(g,crank,[.14,.51,0],.03,frame);
  rod(g,[.31,.86,0],[.37,.99,0],.025,frame);rod(g,[.37,.99,-.12],[.37,.99,.12],.022,mat.ink);
  rod(g,seat,[ -.4,.88,0],.026,mat.ink);addMesh(g,new THREE.BoxGeometry(.21,.035,.09),mat.ink,[-.43,.89,0]);
  addMesh(g,new THREE.TorusGeometry(.145,.018,8,36),rim,[crank[0],crank[1],.07]);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;rod(g,[crank[0],crank[1],.07],[crank[0]+Math.cos(a)*.13,crank[1]+Math.sin(a)*.13,.07],.005,mat.ink);}
  const chain=new THREE.CatmullRomCurve3([
    v(-.59,.51,.07),v(-.04,.65,.07),v(.105,.51,.07),v(-.05,.37,.07),v(-.59,.51,.07),
  ]);
  addMesh(g,new THREE.TubeGeometry(chain,64,.006,6,false),material(0xb8b9ab,.5,.45));
  rod(g,[crank[0]-.12,crank[1],.08],[crank[0]+.12,crank[1],.08],.011,mat.ink);
  if(hand){
    const skin=material(C.skin,.76),arm=material(C.skin,.8);
    rod(g,[.04,1.12,.035],[.34,1.0,.045],.043,arm,.037);
    ellipse(g,C.skin,[.39,.99,.045],[.075,.045,.048]);
    for(let i=0;i<4;i++)rod(g,[.40,.99,.015+i*.02],[.43,.97,.015+i*.02],.009,skin);
  }
  g.userData.chainring=v(x+crank[0]*scale,y+crank[1]*scale,z+.07*scale);return g;
}
function putBackgroundProps(ctx,type){
  const {scene}=ctx;
  if(type==='S03'){
    addMesh(scene,new THREE.PlaneGeometry(20,12),material(0x92d8d0,.48),[0,.4,-1.8],[1,1,1],[-Math.PI/2,0,0]);
    for(let i=0;i<15;i++){
      const x=-3.6+i*.52,y=.405+Math.sin(i*1.7)*.018;
      tube(scene,[[x-.19,y,.24],[x,y+.008,.24],[x+.19,y,.24]],.009,i%3?mat.cream:mat.gold,12);
    }
    hillLayer(scene,-3.2,.55,0x9bcbb6,.24,1);hillLayer(scene,-3.0,.32,0x77ae9c,.16,4);
    for(let i=0;i<7;i++)addTree(scene,-2.7+i*.9,-3.0,i,.75+(i%3)*.08);
    for(let i=0;i<4;i++){
      const x=-2.4+i*1.55;const buoy=ellipse(scene,i%2?C.coral:C.gold,[x,.72,-.45],[.10,.16,.10]);buoy.rotation.z=.2;
      tube(scene,[[x-.18,.62,-.4],[x,.6,-.4],[x+.18,.62,-.4]],.008,mat.cream,12);
    }
    for(let i=0;i<4;i++)ellipse(scene,i%2?C.coral:C.gold,[-2.2+i*1.38,.58,-2.2],[.035,.05,.035]);
    // A near buoy crosses the edge of frame and creates a foreground layer.
    ellipse(scene,C.gold,[1.35,.43,1.15],[.13,.21,.12]);
  }
  if(type==='S07'){
    hillLayer(scene,-3.8,.1,0x9bcbb6,.45,0);hillLayer(scene,-3.3,-.06,0x79b29c,.38,3);hillLayer(scene,-2.8,-.19,0x68a087,.25,6);
    for(let i=0;i<8;i++)addTree(scene,-3.5+i*.95,-2.7,i,.56+(i%3)*.06);
    addRoad(scene);addBunting(scene,-2.6);
    for(let i=0;i<4;i++)addCrowd(scene,{count:1,z:-1.7,centerX:-1.8+i*1.15,spacing:0});
    addMesh(scene,new THREE.BoxGeometry(.22,.48,.12),mat.gold,[1.75,.4,-1.1]);
  }
  if(type==='S10'||type==='S11'||type==='S13'){
    const desat=type==='S11'?.5:0;
    let track=type==='S11'?0x8b8580:0xe88a68;
    const lane=type==='S11'?0xaaa39a:0xd97356;
    addMesh(scene,new THREE.PlaneGeometry(18,7),material(lane,.95),[0,-.06,0],[1,1,1],[-Math.PI/2,0,0]);
    for(let z=-2.8;z<=2.8;z+=.55)addMesh(scene,new THREE.BoxGeometry(18,.01,.035),material(type==='S11'?0xccc3b6:0xffe7c6),[0,-.045,z]);
    hillLayer(scene,-4,.25,type==='S11'?0xa5aaa2:0x9bcbb6,.4,2);hillLayer(scene,-3.6,.08,type==='S11'?0x8e9a92:0x78b29e,.33,6);
    for(let i=0;i<6;i++)addTree(scene,-3.6+i*1.45,-3.2,i,.55);
    addCrowd(scene,{count:type==='S13'?28:24,z:-2.55,baseY:.25,centerX:0,spacing:.3,desaturate:desat});
    for(const x of [-2.05,2.05]){
      addMesh(scene,new THREE.BoxGeometry(.10,.9,.12),mat.ink,[x,.45,-1.05]);
      addMesh(scene,new THREE.BoxGeometry(.10,.9,.12),mat.ink,[x,.45,1.05]);
      const banner=addMesh(scene,new THREE.BoxGeometry(.12,.48,.03),material(x<0?C.gold:C.coral),[x,.83,-1.02]);banner.rotation.z=.08;
      if(type==='S10')for(let i=0;i<4;i++)ellipse(scene,C.cream,[1.5+i*.09,.57,.7],[.025,.025,.025]);
    }
    if(type==='S13'){
      // Finish arch, clock, banner, tape and a frozen confetti burst.
      const arch=new THREE.Group();arch.userData.finishArch=true;scene.add(arch);
      addMesh(arch,new THREE.BoxGeometry(.13,2.7,.16),mat.ink,[-1.3,1.28,-.35]);
      addMesh(arch,new THREE.BoxGeometry(.13,2.7,.16),mat.ink,[1.3,1.28,-.35]);
      addMesh(arch,new THREE.BoxGeometry(2.75,.36,.18),mat.coral,[0,2.52,-.35]);
      addMesh(arch,new THREE.PlaneGeometry(2.62,.31),new THREE.MeshBasicMaterial({map:labelTexture('FINISH'),side:THREE.DoubleSide}),[0,2.52,-.245]);
      addMesh(arch,new THREE.BoxGeometry(.43,.22,.05),mat.ink,[0,2.17,-.20]);
      const clock=new THREE.Mesh(new THREE.PlaneGeometry(.38,.16),new THREE.MeshBasicMaterial({map:labelTexture('00:32'),side:THREE.DoubleSide}));clock.position.set(0,2.17,-.16);arch.add(clock);
      const finishTape=tube(scene,[[-1.14,.8,.75],[-.55,.84,.75],[0,.8,.75],[.55,.84,.75],[1.14,.8,.75]],.014,mat.cream,32);finishTape.userData.finishTape=true;
      let seed=3021;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
      const confetti=[C.teal,C.coral,C.gold,C.cream];
      for(let i=0;i<220;i++){
        const x=(rand()-.5)*3.9,y=1.1+rand()*2.5,z=-.25+rand()*1.3;
        const piece=addMesh(scene,new THREE.BoxGeometry(.035,.09,.009),material(confetti[i%4],.55),[x,y,z]);
        piece.rotation.set(rand()*1.7,rand()*1.5,rand()*Math.PI);piece.userData.confetti=true;piece.userData.confettiSeed=rand()*Math.PI*2;
      }
    }
  }
}

function swimScene(){
  const ctx=setupScene({cameraPosition:[0,1.15,7.5],target:[0,.65,0],fov:38,exposure:1.0,waterBackground:true,backgroundBrightness:.9});
  putBackgroundProps(ctx,'S03');
  const mara=addPerson(ctx,'mara',{pose:'swim',phase:.38,position:[-.05,.82,.18],scale:.86,expression:'determined',gear:'swim'});
  ctx.subjects=[mara];
  for(let i=0;i<5;i++){
    const x=-2.5+i*1.18,z=-2.4+(i%2)*.25,y=.54+(i%3)*.035;
    const cap=ellipse(ctx.scene,i%2?C.coral:C.gold,[x,y,z],[.035,.045,.035]);cap.rotation.z=(i%2?-.12:.12);
  }
  for(let i=0;i<22;i++){
    const x=-1.7+i*.15,y=.73+Math.sin(i*.75)*.05,z=.4;
    ellipse(ctx.scene,i%4===0?C.gold:0xd9f5e9,[x,y,z],[.025,.012,.025]);
  }
  return ctx;
}
function bikeScene(){
  const ctx=setupScene({cameraPosition:[1.3,1.65,6.1],target:[.05,.95,0],fov:32,backgroundBrightness:.9});
  putBackgroundProps(ctx,'S07');
  const mara=addFittedCyclist(ctx,'mara',{position:[-.31,0,.32],scale:.68,phase:125,expression:'determined'});
  const kai=addFittedCyclist(ctx,'kai',{position:[.34,0,-.35],scale:.70,phase:305,expression:'determined'});
  ctx.subjects=[mara.group,kai.group];
  return ctx;
}
function runScene(id){
  const wall=id==='S11';
  const ctx=setupScene({cameraPosition:[2.65,1.48,4.05],target:[0,1.10,0],fov:36,exposure:wall?1.15:1.0,desaturate:wall?.5:0});
  putBackgroundProps(ctx,id);
  const person=addPerson(ctx,'mara',{pose:'run',phase:wall?.72:.28,position:[-.08,1.04,.08],scale:.96,expression:wall?'strain':'determined',gear:'run'});
  if(!wall){
    const bib=new THREE.Group();const tex=labelTexture('27',{fg:'#264653',bg:'#FFF4E0',font:'900 132px Arial'});
    const plate=new THREE.Mesh(new THREE.PlaneGeometry(.22,.16),new THREE.MeshStandardMaterial({map:tex,roughness:.82,side:THREE.DoubleSide}));plate.rotation.y=Math.PI/2;plate.position.set(.145,.25,0);person.getObjectByName('Chest')?.add(plate);
  }
  ctx.subjects=[person];
  return ctx;
}
function finishScene(){
  const ctx=setupScene({cameraPosition:[3.7,2.1,7.8],target:[0,1.15,-.1],fov:37});
  putBackgroundProps(ctx,'S13');
  const mara=addPerson(ctx,'mara',{pose:'run',phase:.42,position:[-.47,1.02,.12],scale:.88,expression:'happy',gear:'run',celebrate:true});
  const kai=addPerson(ctx,'kai',{pose:'run',phase:.42,position:[.48,1.08,-.16],scale:.92,expression:'happy',gear:'run',celebrate:true});
  ctx.subjects=[mara,kai];return ctx;
}
function outlineScene(){
  const ctx=setupScene({cameraPosition:[1.6,1.0,2.0],target:[.4,.82,0],fov:48});
  addFittedCyclist(ctx,'mara',{position:[0,0,0],scale:1,phase:142,expression:'determined'});
  return ctx;
}
function staticPersonScene(id){
  const isKai=id.startsWith('kai-'),kind=isKai?'kai':'mara';
  const view=id.endsWith('front')?'front':id.endsWith('back')?'back':id.endsWith('side')?'side':id==='suit-front'?'front':'back';
  const position=view==='front'?[5.8,1.02,0]:view==='back'?[-5.8,1.02,0]:[0,1.02,5.8];
  const ctx=setupScene({cameraPosition:position,target:[0,1.02,0],fov:29});
  const expression=id.startsWith('face-')?id.slice(5):'neutral';
  const person=addPerson(ctx,kind,{pose:'rest',position:[0,1.02,0],scale:1,expression,gear:'none'});
  if(id.startsWith('face-')){
    ctx.camera.position.set(3.3,2.72,1.6);ctx.camera.lookAt(.02,1.89,0);ctx.camera.fov=18;ctx.camera.updateProjectionMatrix();
  }
  ctx.subjects=[person];return ctx;
}
function frontFaceScene(id){
  const [,kind,expression]=id.split('-');
  const ctx=setupScene({cameraPosition:[4.8,1.93,0],target:[0,1.93,0],fov:18});
  const person=addPerson(ctx,kind,{pose:'rest',position:[0,1.02,0],scale:1,expression,gear:'none',outlined:false});
  ctx.subjects=[person];
  return ctx;
}
function swimCapScene(id){
  const [,kind,view]=id.split('-');
  const cameraByView={
    front:{cameraPosition:[4.8,1.93,0],target:[0,1.93,0],fov:16},
    side:{cameraPosition:[0,1.93,4.8],target:[0,1.93,0],fov:16},
    back:{cameraPosition:[-4.8,1.93,0],target:[0,1.93,0],fov:16},
    top:{cameraPosition:[0,4.85,0],target:[0,1.93,0],fov:19},
  };
  const viewSpec=cameraByView[view]||cameraByView.front;
  const ctx=setupScene(viewSpec);
  if(view==='top'){ctx.camera.up.set(0,0,-1);ctx.camera.lookAt(0,1.93,0);}
  addPerson(ctx,kind,{pose:'rest',position:[0,1.02,0],scale:1,expression:'neutral',gear:'swim',outlined:false});
  return ctx;
}
function defaultSwimCapFrontScene(id){
  const kind=id.split('-').at(-1)||'mara';
  const ctx=setupScene({cameraPosition:[6.4,1.05,0],target:[0,1.05,0],fov:28});
  ground(ctx.scene,{color:0xfff4e0,size:18});
  addPerson(ctx,kind,{pose:'run',phase:.15,position:[0,0,0],scale:1,expression:'determined',gear:'swim',outlined:false});
  return ctx;
}
function headwearCoverageScene(athlete,gear,view){
  const target=[0,1.89,0],cameraByView={
    side:{cameraPosition:[0,1.89,2.55],target,fov:28},
    top:{cameraPosition:[0,4.35,0],target,fov:25},
  };
  const ctx=setupScene(cameraByView[view]);
  if(view==='top'){ctx.camera.up.set(0,0,-1);ctx.camera.lookAt(0,1.89,0);}
  const person=addPerson(ctx,athlete,{pose:'rest',position:[0,1.02,0],scale:1,expression:'neutral',gear,outlined:false});
  ctx.subjects=[person];return ctx;
}
function closeupLook(id){
  if(id==='outline')return outlineScene();
  return staticPersonScene(id);
}
function makeScene(id){
  if(id.startsWith('swimcap-fullfront-'))return defaultSwimCapFrontScene(id);
  if(id.startsWith('swimcap-'))return swimCapScene(id);
  if(id.startsWith('browfront-'))return frontFaceScene(id);
  if(id==='S03')return swimScene();
  if(id==='S07')return bikeScene();
  if(id==='S10'||id==='S11')return runScene(id);
  if(id==='S13')return finishScene();
  return closeupLook(id);
}
function pixelsFromCanvas(){
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(renderer.domElement,0,0);return x.getImageData(0,0,W,H).data;
}
function luminance(data,i){return (0.2126*data[i]+0.7152*data[i+1]+0.0722*data[i+2])/255;}
function computeMetrics(ctx,full){
  const n=W*H;let sum=0,dark=0;
  for(let p=0;p<n;p++){const l=luminance(full,p*4);sum+=l;if(l<.08)dark++;}
  const scene=ctx.scene,oldBg=scene.background,oldOverride=scene.overrideMaterial,oldExposure=renderer.toneMappingExposure;
  const visible=new Map(scene.children.map(o=>[o,o.visible]));const nestedVisible=new Map();const background=scene.userData.background;
  for(const o of scene.children)o.visible=ctx.subjects.includes(o);
  const characterNodes=new Set();for(const root of ctx.characters)root.traverse(o=>characterNodes.add(o));
  for(const root of ctx.subjects)root.traverse(o=>{
    if(o===root||characterNodes.has(o)||(!o.isMesh&&!o.isLine&&!o.isPoints))return;
    nestedVisible.set(o,o.visible);o.visible=false;
  });
  background.visible=false;scene.background=new THREE.Color(0x000000);scene.overrideMaterial=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
  renderer.toneMappingExposure=1;renderer.render(scene,ctx.camera);const mask=pixelsFromCanvas();
  let minX=W,minY=H,maxX=-1,maxY=-1,subjectSum=0,subjectN=0;const maskBits=new Uint8Array(n);
  for(let p=0;p<n;p++){
    const i=p*4;if(mask[i]+mask[i+1]+mask[i+2]>60){maskBits[p]=1;const x=p%W,y=Math.floor(p/W);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);subjectSum+=luminance(full,i);subjectN++;}
  }
  let ringSum=0,ringN=0;
  if(maxX>=0){
    const x0=Math.max(0,minX-42),x1=Math.min(W-1,maxX+42),y0=Math.max(0,minY-42),y1=Math.min(H-1,maxY+42);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const p=y*W+x;if(!maskBits[p]&&(x<minX||x>maxX||y<minY||y>maxY)){ringSum+=luminance(full,p*4);ringN++;}
    }
  }
  scene.overrideMaterial=oldOverride;scene.background=oldBg;for(const [o,value] of nestedVisible)o.visible=value;for(const [o,value] of visible)o.visible=value;renderer.toneMappingExposure=oldExposure;renderer.render(scene,ctx.camera);
  const character=subjectN?subjectSum/subjectN:null,surround=ringN?ringSum/ringN:null;
  return {mean_luminance:+(sum/n).toFixed(4),pixels_below_0_08_percent:+(100*dark/n).toFixed(3),character_mean_luminance:character===null?null:+character.toFixed(4),surround_mean_luminance:surround===null?null:+surround.toFixed(4),character_vs_surround_delta:character===null||surround===null?null:+Math.abs(character-surround).toFixed(4),visible_rim_and_outline:ctx.characters.length>0&&ctx.characters.every(o=>o.userData.hasOutline),outlined_bike_count:ctx.bikes.filter(b=>b.outlined).length};
}
function renderContext(ctx){
  renderer.toneMappingExposure=ctx.scene.userData.exposure||1.15;
  renderer.render(ctx.scene,ctx.camera);const full=pixelsFromCanvas();
  const data=renderer.domElement.toDataURL('image/png');const metrics=computeMetrics(ctx,full);
  metrics.pose_metrics=ctx.poseMetrics;
  return {data,metrics};
}
function tileImage(sheet,source,x,y,w,h,label){
  const c=sheet.getContext('2d');const img=new Image();return new Promise(resolve=>{
    img.onload=()=>{const scale=Math.min(w/img.width,h/img.height),dw=img.width*scale,dh=img.height*scale;c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);c.fillStyle='rgba(38,70,83,.93)';c.fillRect(x,y,w,42);c.fillStyle='#fff4e0';c.font='bold 24px Arial';c.textAlign='left';c.textBaseline='middle';c.fillText(label,x+16,y+21);resolve();};img.src=source;
  });
}
window.renderLookdev=id=>{
  const ctx=makeScene(id);return renderContext(ctx);
};
window.renderLookdevBoard=async(type)=>{
  const sheet=document.createElement('canvas');sheet.width=W;sheet.height=H;const c=sheet.getContext('2d');
  c.fillStyle='#fff4e0';c.fillRect(0,0,W,H);
  if(type==='brow-front'){
    sheet.width=2160;sheet.height=1920;
    const athletes=['mara','kai'],expressions=['neutral','determined','strain','happy'];
    for(let row=0;row<athletes.length;row++)for(let col=0;col<expressions.length;col++){
      const athlete=athletes[row],expression=expressions[col];
      const {data}=renderContext(makeScene(`browfront-${athlete}-${expression}`));
      await tileImage(sheet,data,col*540,row*960,540,960,`${athlete.toUpperCase()} • ${expression.toUpperCase()}`);
    }
  }else if(type==='swim-cap'||type==='swim-goggles'){
    sheet.width=2160;sheet.height=1920;
    const athletes=['mara','kai'],views=['front','side','back','top'];
    for(let row=0;row<athletes.length;row++)for(let col=0;col<views.length;col++){
      const athlete=athletes[row],view=views[col];
      const {data}=renderContext(makeScene(`swimcap-${athlete}-${view}`));
      const label=type==='swim-goggles'?`${athlete.toUpperCase()} • GOGGLES ${view.toUpperCase()}`:`${athlete.toUpperCase()} • ${view.toUpperCase()}`;
      await tileImage(sheet,data,col*540,row*960,540,960,label);
    }
  }else if(type==='suit'){
    const items=[['suit-front','MARA • FRONT'],['suit-back','MARA • BACK']];
    for(let i=0;i<items.length;i++){const {data}=renderContext(makeScene(items[i][0]));await tileImage(sheet,data,0,i*960,W,960,items[i][1]);}
  }else if(type==='face'){
    const names=['neutral','determined','strain','grin'];
    for(let i=0;i<names.length;i++){const {data}=renderContext(makeScene(`face-${names[i]}`));await tileImage(sheet,data,(i%2)*540,Math.floor(i/2)*960,540,960,names[i].toUpperCase());}
  }else if(type==='kai'){
    const items=[['kai-front','FRONT'],['kai-side','SIDE'],['kai-back','BACK']];
    for(let i=0;i<items.length;i++){const {data}=renderContext(makeScene(items[i][0]));await tileImage(sheet,data,0,i*640,W,640,items[i][1]);}
  }
  return sheet.toDataURL('image/png');
};
window.renderHeadwearCoverageBoard=async()=>{
  const sheet=document.createElement('canvas');sheet.width=2160;sheet.height=2880;
  const c=sheet.getContext('2d');c.fillStyle='#fff4e0';c.fillRect(0,0,sheet.width,sheet.height);
  const gear=['run','bike','swim'],columns=[['mara','side'],['mara','top'],['kai','side'],['kai','top']];
  for(let row=0;row<gear.length;row++)for(let col=0;col<columns.length;col++){
    const [athlete,view]=columns[col],kind=gear[row],{data}=renderContext(headwearCoverageScene(athlete,kind,view));
    await tileImage(sheet,data,col*540,row*960,540,960,`${athlete.toUpperCase()} • ${kind.toUpperCase()} • ${view.toUpperCase()}`);
  }
  return sheet.toDataURL('image/png');
};
window.lookdevInfo={
  mara_animations:maraAsset.animations.map(a=>a.name),kai_animations:kaiAsset.animations.map(a=>a.name),
  mara_mesh:maraAsset.scene.getObjectByProperty('isSkinnedMesh',true)?.name,kai_mesh:kaiAsset.scene.getObjectByProperty('isSkinnedMesh',true)?.name,
  kai_skin_hex:'#7C4B35',kai_uniform_root_scale:1.05,resolution:[W,H],renderer:`three.js ${THREE.REVISION}, ACESFilmic, exposure set per scene`,
};
window.gate3Runtime={THREE,W,H,C,renderer,assets,setupRig,prepareSwim,setupScene,addMesh,rod,tube,ellipse,labelTexture,faceExpression,headAccessory,addOutline,addBikeOutline,addPerson,addFittedCyclist,applyApprovedRunPose,ground,hillLayer,addTree,addRoad,addCrowd,addBunting,addBike,putBackgroundProps,swimScene,bikeScene,runScene,finishScene,makeScene};
window.lookdevReady=true;
