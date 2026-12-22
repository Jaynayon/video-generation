import * as T from 'three';
import {setupRig} from '../shared/mara-static-rig.js';
import {specs} from './bikes.js';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
export function sizeRoadFrame(model){
 const rig=setupRig(model),p=n=>rig.get(n).getWorldPosition(V());
 const mid=n=>p(n+'1').add(p(n+'-1')).multiplyScalar(.5);
 const lt=p('Thigh1').distanceTo(p('Shin1')),ls=p('Shin1').distanceTo(p('Foot1'));
 const la=p('UpperArm1').distanceTo(p('Forearm1')),lf=p('Forearm1').distanceTo(p('Hand1'));
 const rest=mid('UpperArm').sub(mid('Thigh')),sr=p('UpperArm1').sub(mid('Thigh'));
 const rotate=(v,a)=>v.clone().applyAxisAngle(V(0,0,1),a);
 const k=lt/430,dir=V(-Math.cos(rad(73.5)),Math.sin(rad(73.5)));
 const ball=rotate(V(.1633,-.0471),rad(-2+11*Math.cos(rad(160))));
 const ankle=V(0,-172*k,119.174*k).sub(ball);
 const dist=Math.sqrt(lt*lt+ls*ls+2*lt*ls*Math.cos(rad(32)));
 let lo=.3,hi=1.2;
 for(let i=0;i<40;i++){
  const h=(lo+hi)/2;
  if(dir.clone().multiplyScalar(h).add(V(0,0,.105)).distanceTo(ankle)>dist)hi=h;else lo=h;
 }
 const hip=dir.clone().multiplyScalar((lo+hi)/2);
 const sh=rotate(sr,rad(42.5)-Math.atan2(rest.y,rest.x)).add(hip);
 const grip=sh.clone().add(V(Math.sin(rad(35))*la,-Math.cos(rad(35))*la,0))
  .add(V(Math.cos(rad(-30))*(lf+.12),Math.sin(rad(-30))*(lf+.12),0));
 const cockpit=V(-Math.cos(rad(73))*25+120*Math.cos(rad(17))+82,
  Math.sin(rad(73))*25+120*Math.sin(rad(17))+5);
 const top=grip.clone().divideScalar(k).sub(cockpit);
 const original=specs.road,bot=V(top.x+(top.y-416)*42/136,416);
 const crown=V(bot.x+3,407),front=V(crown.x+150,69);
 const tt=V(top.x+2,top.y-7),slope=80/530,cot=Math.cos(rad(73.5))/Math.sin(rad(73.5));
 const sy=(tt.y-slope*tt.x)/(1+slope*cot);
 return {...original,FA:front.toArray().slice(0,2),ST_top:[-cot*sy,sy],
  SS_top:[-cot*sy*364/465,sy*364/465],HT_top:[top.x,top.y],
  HT_bot:[bot.x,bot.y],TT_head:[tt.x,tt.y],DT_head:[bot.x-7,440],Crown:[crown.x,crown.y]};
}
export function createFit(model,bike){
 const rig=setupRig(model),b=rig.get,H=2.1668;
 const ready=new Map(rig.body.skeleton.bones.map(x=>[x,x.quaternion.clone()]));
 const pos=n=>b(n).getWorldPosition(V());
 const mid=n=>pos(n+'1').add(pos(n+'-1')).multiplyScalar(.5);
 const Lt=pos('Thigh1').distanceTo(pos('Shin1')),Ls=pos('Shin1').distanceTo(pos('Foot1'));
 const La=pos('UpperArm1').distanceTo(pos('Forearm1')),Lf=pos('Forearm1').distanceTo(pos('Hand1'));
 const rest=mid('UpperArm').sub(mid('Thigh')),restAngle=Math.atan2(rest.y,rest.x);
 const shoulderRest=pos('UpperArm1').sub(mid('Thigh'));
 const gripLen=.12,ball=V(.1633,-.0471,0);
 const update=()=>model.updateMatrixWorld(true);
 const anchor=n=>bike.frame.localToWorld(bike.anchors[n].clone());
 const point=p=>bike.frame.localToWorld(p.clone());
 function worldQ(n,q){
  const bone=b(n);bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));update();
 }
 function aim(n,child,target){
  const bone=b(n),a=pos(n),d=pos(child).sub(a).normalize(),u=target.clone().sub(a).normalize();
  worldQ(n,bone.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromUnitVectors(d,u)));
 }
 function solveIK(n,midn,end,target,pole,l1,l2){
  const a=pos(n),u=target.clone().sub(a),dist=u.length();u.normalize();
  const d=T.MathUtils.clamp(dist,Math.abs(l1-l2)+1e-6,l1+l2-1e-6);
  const v=pole.clone().addScaledVector(u,-pole.dot(u)).normalize();
  const along=(l1*l1-l2*l2+d*d)/(2*d);
  const joint=a.clone().addScaledVector(u,along).addScaledVector(v,Math.sqrt(Math.max(0,l1*l1-along*along)));
  aim(n,midn,joint);aim(midn,end,target);return dist;
 }
 const rot=(v,a)=>v.clone().applyAxisAngle(V(0,0,1),a);
 const armPole=(position,s)=>position==='hoods'?V(Math.sin(rad(35)),-Math.cos(rad(35)),0):V(0,-1,-s*.15);
 const pitch=p=>rad(-2+11*Math.cos(rad(p-20)));
 function pedal(p,s){
  const bb=bike.anchors.BB;
  return point(bb.clone().add(V(172*Math.sin(rad(p)),172*Math.cos(rad(p)),s*119.174)));
 }
 function ankle(p,s){return pedal(p,s).sub(rot(ball,pitch(p)));}
 function reset(){
  model.position.set(0,0,0);model.quaternion.identity();
  for(const [bone,q] of ready)bone.quaternion.copy(q);update();
 }
 function pose(position,psi=0){
  reset();bike.group.updateMatrixWorld(true);
  const tt=position==='tt',road=!tt;
  const seatDir=V(-Math.cos(rad(tt?78:73.5)),Math.sin(rad(tt?78:73.5)),0);
  const bb=anchor('BB'),bdc=ankle(180,1);
  const desired=Math.sqrt(Lt*Lt+Ls*Ls+2*Lt*Ls*Math.cos(rad(32)));
  let lo=.3,hi=1.2;
  for(let i=0;i<40;i++){
   const h=(lo+hi)/2,hip=bb.clone().addScaledVector(seatDir,h).add(V(0,0,.105));
   if(hip.distanceTo(bdc)>desired)hi=h;else lo=h;
  }
  const h=(lo+hi)/2;
  // Hip joint sits above the saddle contact point.
  const saddleMm=(h-.08*seatDir.y)/(bike.audit.scale*(bike.group.fitSize||1));
  if(Math.abs((bike.fitSaddle??-9999)-saddleMm)>1e-5){bike.setSaddle(saddleMm);bike.fitSaddle=saddleMm;}
  bike.anchors.saddleSeat=bike.joints.Saddle;
  bike.anchors.saddleNose=bike.joints.SaddleNose;
  const hip=bb.clone().addScaledVector(seatDir,h);
  if(!tt&&!bike.sizedRoad){
   const k=bike.audit.scale,base=bike.nominal.grip1,steer=V(-Math.cos(rad(73)),Math.sin(rad(73)));
   const oldStem=V(120*Math.cos(rad(17)),120*Math.sin(rad(17)));
   let best=null;
   for(let length=80;length<=140;length+=2)for(let angle=0;angle<=6;angle++)
    for(let spacer=0;spacer<=50;spacer+=5)for(let torso=40;torso<=45;torso+=.5){
     const delta=steer.clone().multiplyScalar(spacer-25)
      .add(V(length*Math.cos(rad(17+angle)),length*Math.sin(rad(17+angle)))).sub(oldStem);
     const grip=point(base.clone().add(delta));
     const sh=rot(V(shoulderRest.x,shoulderRest.y,Math.abs(shoulderRest.z)),rad(torso)-restAngle).add(hip);
     const d=grip.distanceTo(sh),elbow=deg(Math.acos(T.MathUtils.clamp(
      (La*La+(Lf+gripLen)**2-d*d)/(2*La*(Lf+gripLen)),-1,1)));
     const cost=(elbow-155)**2+(torso-42.5)**2*.5+(angle/6)**2+((length-110)/25)**2+spacer**2/2500;
     if(!best||cost<best.cost)best={cost,length,angle,spacer,delta:delta.toArray(),elbow};
    }
   bike.setRoadStem(best.length,best.angle,best.spacer);bike.sizedRoad=best;
  }
  // Place the cockpit from the reference posture. Both road positions share it.
  const refAngle=rad(tt?15:42.5);
  const sh=rot(V(shoulderRest.x,shoulderRest.y,Math.abs(shoulderRest.z)),refAngle-restAngle).add(hip);
  let desiredGrip;
  if(tt){
   const dz=-.05,upper=V(0,-Math.sqrt(La*La-dz*dz),dz);
   const endDz=.045*H-Math.abs(shoulderRest.z)-dz;
   desiredGrip=sh.clone().add(upper).add(V(Math.sqrt((Lf+gripLen)**2-endDz**2),0,endDz));
  }else{
   desiredGrip=sh.clone().add(V(Math.sin(rad(20))*La,-Math.cos(rad(20))*La,0))
    .add(V(Math.cos(rad(-45))*(Lf+gripLen),Math.sin(rad(-45))*(Lf+gripLen),0));
  }
  const nominalGrip=point(bike.nominal.grip1);
  const offset=tt?desiredGrip.clone().sub(nominalGrip).divideScalar(bike.audit.scale):V(...bike.sizedRoad.delta);offset.z=0;
  if(tt&&(!bike.fitOffset||bike.fitOffset.distanceTo(offset)>1e-6)){
   bike.setCockpitOffset(offset);bike.fitOffset=offset.clone();
   if(tt){
    const elbow=sh.clone().add(V(0,-Math.sqrt(La*La-.05*.05),-.05));
    const fore=desiredGrip.clone().sub(elbow).normalize(),pads={};
    for(const s of [-1,1]){
     const p=elbow.clone().addScaledVector(fore,.09).add(V(0,-.025,0));p.z*=s;
     pads[s]=bike.frame.worldToLocal(p);
    }
    bike.setPads(pads);
   }
  }
  function candidate(angle,slide=0){
   const q=rad(angle)-restAngle,center=hip.clone().add(V(slide,0,0));
   const arms=[];
   for(const s of [-1,1]){
    const sh=rot(V(shoulderRest.x,shoulderRest.y,s*Math.abs(shoulderRest.z)),q).add(center);
    const grip=anchor('grip'+s),u=grip.clone().sub(sh),dist=u.length();u.normalize();
    const base=armPole(position,s);base.addScaledVector(u,-base.dot(u)).normalize();
    const l2=Lf+gripLen,d=T.MathUtils.clamp(dist,Math.abs(La-l2)+1e-6,La+l2-1e-6);
    const along=(La*La-l2*l2+d*d)/(2*d);
    let bestArm=null;const pad=tt?anchor('pad'+s):null;
    for(let t=-180;t<180;t+=5){
     const pole=base.clone().applyAxisAngle(u,rad(t));
     const elbow=sh.clone().addScaledVector(u,along).addScaledVector(pole,Math.sqrt(Math.max(0,La*La-along*along)));
     const fore=grip.clone().sub(elbow).normalize(),upper=elbow.clone().sub(sh).normalize();
     const interior=deg(sh.clone().sub(elbow).angleTo(grip.clone().sub(elbow)));
     const fp=deg(Math.asin(fore.y)),ut=deg(upper.angleTo(V(0,-1,0)));
     const cost=position==='hoods'?upper.distanceTo(V(Math.sin(rad(35)),-Math.cos(rad(35)),0))**2*100:
      fp*fp+ut*ut+(interior-90)**2+(tt?elbow.clone().addScaledVector(fore,.09).distanceTo(pad)**2*30000:0);
     if(!bestArm||cost<bestArm.cost)bestArm={s,sh,grip,elbow,fore,interior,fp,ut,dist,pole,cost};
    }
    arms.push(bestArm);
   }
   const a=arms[1],err=position==='hoods'
    ?(angle-42.5)**2+(a.interior-155)**2*.15
    : (a.fp**2)+(a.ut**2)+(a.interior-90)**2*.3+(angle-(tt?15:32))**2*.15
      +(tt?a.elbow.clone().addScaledVector(a.fore,.09).distanceTo(anchor('pad1'))**2*30000:0);
   return {angle,center,q,arms,err};
  }
  let best=null;
  for(let angle=tt?12:position==='hoods'?40:15;angle<=(tt?25:position==='hoods'?45:40);angle+=.5){
   for(const slide of [0]){
    const c=candidate(angle,slide);if(!best||c.err<best.err)best=c;
   }
  }
  model.rotation.z=best.q;update();
  model.position.add(best.center.clone().sub(mid('Thigh')));update();
  const chestQ=b('Chest').getWorldQuaternion(new T.Quaternion());
  const roll=rad((tt?1.25:2.5)*Math.sin(rad(psi-10)));
  const pelvisQ=b('Pelvis').getWorldQuaternion(new T.Quaternion());
  worldQ('Pelvis',new T.Quaternion().setFromAxisAngle(V(1,0,0),-roll).multiply(pelvisQ));
  worldQ('Chest',chestQ);
  model.position.add(best.center.clone().sub(mid('Thigh')));update();
  for(const s of [-1,1]){
   const p=psi+(s<0?180:0),target=ankle(p,s);
   solveIK('Thigh'+s,'Shin'+s,'Foot'+s,target,V(1,.2,s*.15),Lt,Ls);
   worldQ('Foot'+s,new T.Quaternion().setFromAxisAngle(V(0,0,1),pitch(p)));
   const arm=best.arms.find(a=>a.s===s);
   solveIK('UpperArm'+s,'Forearm'+s,'Hand'+s,arm.grip,arm.pole,La,Lf+gripLen);
   const dir=arm.grip.clone().sub(pos('Hand'+s)).normalize();
   worldQ('Hand'+s,new T.Quaternion().setFromUnitVectors(V(0,0,s),dir));
  }
  const headPitch=tt?-12:position==='hoods'?-5:-8;
  worldQ('Head',new T.Quaternion().setFromAxisAngle(V(0,0,1),rad(headPitch)));
  bike.setCrank(psi);
  const side=s=>{
   const p=psi+(s<0?180:0),hip=pos('Thigh'+s),knee=pos('Shin'+s),ank=pos('Foot'+s);
   const sh=pos('UpperArm'+s),el=pos('Forearm'+s),wr=pos('Hand'+s);
   const tip=wr.clone().add(V(0,0,s).applyQuaternion(b('Hand'+s).getWorldQuaternion(new T.Quaternion())).multiplyScalar(gripLen));
   const padContact=el.clone().addScaledVector(wr.clone().sub(el).normalize(),.09).add(V(0,-.025,0));
   return {kneeInterior:deg(hip.clone().sub(knee).angleTo(ank.clone().sub(knee))),
    hipFlex:180-deg(knee.clone().sub(hip).angleTo(mid('UpperArm').sub(mid('Thigh')))),
    elbowInterior:deg(sh.clone().sub(el).angleTo(wr.clone().sub(el))),
    forearmPitch:deg(Math.asin(wr.clone().sub(el).normalize().y)),
    upperTilt:deg(el.clone().sub(sh).angleTo(V(0,-1,0))),
    pedalError:ank.clone().add(rot(ball,pitch(p))).distanceTo(pedal(p,s)),
    handError:tip.distanceTo(anchor('grip'+s)),
    padError:tt?padContact.distanceTo(anchor('pad'+s)):null,padContact:padContact.toArray(),
    knee: knee.toArray(),elbow:el.toArray()};
  };
  const sides=[side(1),side(-1)],torso=mid('UpperArm').sub(mid('Thigh'));
  return {position,psi,torso:deg(Math.atan2(torso.y,torso.x)),headPitch,saddleMm,stem:bike.stemInfo(),
   cockpitOffset:offset.toArray(),
   slide:best.center.x-hip.x,sides,hip:best.center.toArray()};
 }
 return {pose,rig,Lt,Ls,La,Lf,H};
}

