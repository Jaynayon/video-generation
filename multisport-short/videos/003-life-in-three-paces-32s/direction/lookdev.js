import * as THREE from 'three';
import {W,H,C,renderer,assets,material,mat,setupScene,addMesh,tube,ellipse,labelTexture,addPerson,addFittedCyclist,ground,hillLayer,addTree,addRoad,addCrowd,addBunting,setDefaultSuit} from '../../../render/runtime.js';

// Video 003 look development: its scenes, review boards and look metrics.
// The renderer, characters and shared props come from render/runtime.js.
// This video keeps the teal and coral suits stored in the character files.
setDefaultSuit('baked');
const maraAsset=assets.mara,kaiAsset=assets.kai;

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
Object.assign(window.gate3Runtime,{putBackgroundProps,swimScene,bikeScene,runScene,finishScene,makeScene});
window.lookdevReady=true;
