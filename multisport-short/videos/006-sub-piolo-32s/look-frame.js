// Stage 4 style proof for the approved S04 race reenactment. This is a posed
// still only; it does not use or approve a running motion.
import * as R from '../../render/runtime.js';
import {createLook} from '../../render/look.js';
import {applyPaintedScenery} from '../../render/painted-style.js';
import {drawCaption} from '../../render/captions.js';
import {setupRig} from '../../animations/shared/mara-static-rig.js';
import {buildBGCInspiredRoute} from '../../environments/urban-road-race/bgc-inspired-route.js';
import {attachRaceBib,addRaceRecordBoard} from '../../props/race-event/race-event.js';

const T=R.THREE,{W,H}=R,look=createLook(R),ctx=R.setupScene({cameraPosition:[0,2.70,9.2],target:[0,1.35,-1.6],fov:34,exposure:1.12});
look.applyLight(ctx,'dawn',[0,1.4,-1.2],{haze:70});
const route=buildBGCInspiredRoute(ctx.scene,R,{finishArch:true});
applyPaintedScenery(route.root);

// The athlete remains a generic project character. The actor reference is in
// the race graphic, with the other character identified as a pacing coach.
const coach=R.addPerson(ctx,'kai',{pose:'rest',position:[-.98,0,.46],scale:.84,expression:'determined',gear:'none',suit:'road-race-coach'});
const runner=R.addPerson(ctx,'kai',{pose:'rest',position:[.98,0,-.34],scale:.84,expression:'determined',gear:'none',suit:'road-race-runner'});
coach.rotation.y=-.55;runner.rotation.y=-.55;
function poseEditorialStride(model,lead){
  const rig=setupRig(model),phase=lead?1:-1;
  const flex=(name,degrees)=>{
    const bone=rig.get(name),probe=rig.probes.find(p=>p.bone===name),sign=probe?.flexSign||1;
    const axis=new T.Vector3(0,0,1).applyQuaternion(bone.getWorldQuaternion(new T.Quaternion()).invert()).normalize();
    bone.quaternion.multiply(new T.Quaternion().setFromAxisAngle(axis,T.MathUtils.degToRad(degrees*sign)));
    model.updateMatrixWorld(true);
  };
  flex('Pelvis',-3);flex('Chest',-7);flex('Neck',3);
  flex('Thigh1',22*phase);flex('Shin1',-28*phase);flex('Foot1',5*phase);
  flex('Thigh-1',-18*phase);flex('Shin-1',54*phase);flex('Foot-1',-7*phase);
  flex('UpperArm1',-27*phase);flex('Forearm1',68*phase);
  flex('UpperArm-1',24*phase);flex('Forearm-1',-62*phase);
  model.updateMatrixWorld(true);
}
poseEditorialStride(coach,false);poseEditorialStride(runner,true);
coach.position.y=1.0628*coach.scale.y;runner.position.y=1.0628*runner.scale.y;
coach.updateMatrixWorld(true);runner.updateMatrixWorld(true);
attachRaceBib(coach,R,{header:'PACER',value:'10K',footer:'BGC'});
attachRaceBib(runner,R,{header:'BGC 10K',value:'047',footer:'RUNNER'});
addRaceRecordBoard(ctx.scene,R,{position:[.18,2.90,-8.0],scale:.40,header:'2012  •  10K PB',value:'47 MIN',footer:'COACH RIO PACING'});

const screen=document.createElement('canvas');screen.width=W;screen.height=H;const g=screen.getContext('2d');
function draw(view='hero'){
  if(view==='front'){
    ctx.camera.up.set(0,1,0);ctx.camera.position.set(8.5,2.20,5.2);ctx.camera.lookAt(0,1.15,0);
  }else{
    ctx.camera.up.set(0,1,0);ctx.camera.position.set(0,2.70,9.2);ctx.camera.lookAt(0,1.35,-1.6);
  }
  ctx.camera.updateProjectionMatrix();ctx.scene.updateMatrixWorld(true);
  R.renderer.toneMappingExposure=ctx.scene.userData.exposure;R.renderer.render(ctx.scene,ctx.camera);
  g.clearRect(0,0,W,H);g.drawImage(R.renderer.domElement,0,0,W,H);
  drawCaption(g,'47 MIN',{frame:0,startFrame:0,y:1430});
  return screen.toDataURL('image/png');
}
R.renderer.domElement.style.display='none';document.body.appendChild(screen);
window.film={still:view=>draw(view),scene:ctx.scene,camera:ctx.camera,route,runner,coach,
  fontStatus:{poppins:document.fonts.check('600 64px Poppins'),fredoka:document.fonts.check('700 64px Fredoka')}};
draw(new URLSearchParams(location.search).get('view')||'hero');document.title='look frame ready';
