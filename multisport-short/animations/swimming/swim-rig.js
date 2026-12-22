import * as T from 'three';
import {setupRig} from '../shared/mara-static-rig.js';
import {liftCollarbone} from '../../characters/shoulders.js';
export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
export function prepareSwim(model){
 const rig=setupRig(model),body=rig.body,bones=body.skeleton.bones;
 const get=n=>rig.get(n);
 model.updateMatrixWorld(true);
 const ready=new Map(bones.map(b=>{
  const inv=b.getWorldQuaternion(new T.Quaternion()).invert();
  return [b,{q:b.quaternion.clone(),x:V(1,0,0).applyQuaternion(inv),
   y:V(0,1,0).applyQuaternion(inv),z:V(0,0,1).applyQuaternion(inv)}];
 }));
 const reset=()=>{for(const b of bones)b.quaternion.copy(ready.get(b).q);model.updateMatrixWorld(true);};
 const turn=(b,axis,d)=>b.quaternion.multiply(new T.Quaternion().setFromAxisAngle(ready.get(b)[axis],rad(d)));
 const pos=b=>b.getWorldPosition(new T.Vector3());
 function orient(b,child,target){
  model.updateMatrixWorld(true);
  const a=pos(b),dir=pos(child).sub(a).normalize(),want=target.clone().sub(a).normalize();
  const q=b.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromUnitVectors(dir,want));
  b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
  model.updateMatrixWorld(true);
 }
 // Swim-frame vectors mapped to the standing anatomical frame.
 const swimToStand=v=>V(-v.y,v.x,v.z);
 function stressPose(type,angle){
  reset();
  const b=type==='shoulder'?get('UpperArm1'):type==='neck'?get('Neck'):
   type==='spine'?get('Chest'):type==='hip'?get('Thigh1'):type==='knee'?get('Shin1'):get('Foot1');
  turn(b,type==='neck'||type==='spine'?'y':'z',angle);
  model.updateMatrixWorld(true);return b;
 }
 const cap=150;
 const armKeys=[
  // Fingertip entry, catch, underwater pull, exit, then a high relaxed recovery.
  // The positive side coordinate keeps each hand on its own side of the torso.
  [0,.98,-.08,.30,0,.8,.9],[.144,.97,-.20,.18,0,1,.6],[.292,.50,-.66,.17,0,1,.6],
  [.44,.02,-.76,.12,0,1,1],[.56,-.50,-.64,.10,0,1,.6],[.648,-.93,-.30,.12,0,1,.6],
  [.716,-.78,-.02,.30,-.20,1,.8],[.776,-.30,.02,.50,-.15,1,.9],
  [.85,.25,0,.62,-.20,1,.9],[.922,.85,-.04,.50,-.25,1,.9],[.966,.98,-.07,.34,-.15,.9,.85]
 ];
 // Keep the wrist aligned with the forearm through surface recovery and entry.
 // Catch and pull wrist keys above remain unchanged.
 const wristPitch=[0,0,0,0,4,12,0,0,0,0,0];
 const kickKeys=[[0,-6,12,55],[.08,6,38,55],[.16,16,28,60],
  [.26,22,8,65],[.40,16,6,63],[.60,6,5,60],[.80,-4,8,55]];
 function interp(keys,p){
  p=((p%1)+1)%1;const n=keys.length,i=keys.findLastIndex(k=>k[0]<=p),at=j=>keys[(j+n)%n];
  const dt=(a,b)=>(b[0]-a[0]+1)%1;
  const slope=(a,b,c,k)=>{
   const h=dt(a,b),j=dt(b,c),u=(b[k]-a[k])/h,v=(c[k]-b[k])/j;
   return u*v<=0?0:3*(h+j)/((2*j+h)/u+(j+2*h)/v);
  };
  const a=at(i),b=at(i+1),h=dt(a,b),u=(p-a[0])/h;
  return a.slice(1).map((_,k)=>{k++;return (2*u**3-3*u*u+1)*a[k]+(u**3-2*u*u+u)*h*slope(at(i-1),a,b,k)
   +(-2*u**3+3*u*u)*b[k]+(u**3-u*u)*h*slope(a,b,at(i+2),k);});
 }
 function poseNeutral(phi,{roll=45,glide=.6,kickAmp=1.1,breath=true,kickOffset=0,rootY=-.045,legacy=false}={}){
  reset();phi=((phi%1)+1)%1;
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  // Roll follows the stroke handoff: the catch side rolls during its pull,
  // then the body turns as the opposite recovery hand enters.
  const rollSignal=legacy?Math.cos(2*Math.PI*(phi-.08)):
    phi<.12?-1:phi<.24?-1+2*smooth((phi-.12)/.12):
    phi<.50?1:phi<.62?1-2*smooth((phi-.50)/.12):-1;
  const cos=rollSignal,hipRoll=(legacy?32:20)*rollSignal;
  const hipTurn=legacy?hipRoll*20/42:hipRoll;
  turn(get('Pelvis'),'y',hipTurn);
  turn(get('Chest'),'y',legacy?10*cos:(roll*cos-hipTurn));
  turn(get('Chest'),'z',1.5*Math.sin(4*Math.PI*phi));
  turn(get('Neck'),'z',15);
  turn(get('Head'),'y',-roll*cos*.85);
  const breathPeak=breath?(phi<.74?smooth((phi-.64)/.10):1-smooth((phi-.74)/.18)):0;
  turn(get('Neck'),'y',-Math.min(58,70)*breathPeak);
  model.updateMatrixWorld(true);
  for(const side of [-1,1]){
   const suffix=String(side),upper=get('UpperArm'+suffix),fore=get('Forearm'+suffix),hand=get('Hand'+suffix);
   // Re-time the principal catch/finish keys between opposition and front quadrant.
   const opp=[0,.12,.22,.35,.50,.60,.68,.76,.84,.91,.96],fq=[0,.16,.34,.50,.60,.68,.74,.80,.87,.93,.97];
   const timed=armKeys.map((k,i)=>[(1-glide)*opp[i]+glide*fq[i],...k.slice(1)]);
   const p=(phi+(side<0?.5:0))%1,[x,y,z,px,py,pz]=interp(timed,p);
   const wristKeys=timed.map((k,i)=>[k[0],wristPitch[i]]),wrist=interp(wristKeys,p)[0];
   // The arm is solved from the shoulder joint. On a body with collarbones the
   // shoulder lifts with a raised arm, so the arm is solved a second time from
   // where the shoulder ends up.
   const solveArm=()=>{
   const shoulder=pos(upper),L=.3315+.3022,l1=.3315,l2=.3022;
   const times=timed.map(k=>k[0]);
   const heights=[[0,0],[times[6],.02],[times[7],.05],[times[8],.07],
     [times[9],.05],[times[10],.025]];
   const recovery=p>=times[6]||p===0;
   const worldY=recovery?interp(heights,p)[0]*2.1668:null;
   const shoulderY=-shoulder.x+rootY;
   const dy=recovery&&!legacy?(worldY-shoulderY)/L:y;
   const d=swimToStand(V(x,dy,z*side));
   d.clampLength(.02,.98).multiplyScalar(L);
   const target=shoulder.clone().add(d),dir=d.clone().normalize(),reach=d.length();
   const pole=swimToStand(V(px,py,pz*side));
   pole.addScaledVector(dir,-pole.dot(dir)).normalize();
   const along=(l1*l1-l2*l2+reach*reach)/(2*reach);
   const elbow=shoulder.clone().addScaledVector(dir,along).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-along*along)));
   // Limit shoulder elevation in the standing anatomical frame.
   const upperDir=elbow.clone().sub(shoulder).normalize(),down=V(0,-1,0);
   const elevation=down.angleTo(upperDir);
   if(elevation>rad(cap)){
    const axis=down.clone().cross(upperDir).normalize();
    elbow.copy(shoulder).addScaledVector(down.clone().applyAxisAngle(axis,rad(cap)),l1);
   }
   orient(upper,fore,elbow);orient(fore,hand,target);
   };
   solveArm();
   if(liftCollarbone(model,side))solveArm();
   // There are no finger joints in this approved mesh; a small wrist pitch
   // gives the recovery and entry a fingertip-leading silhouette.
   turn(hand,'z',-wrist);
   // Same-side down-kick peaks at p≈.06, before the catch at p≈.15.
   const kphi=((p+.20+kickOffset)%1+1)%1;
   const [hip,knee,ankle]=interp(kickKeys,kphi);
   turn(get('Thigh'+suffix),'z',Math.max(-10,Math.min(25,hip*kickAmp)));
   turn(get('Shin'+suffix),'z',-Math.max(3,Math.min(45,knee*kickAmp)));
   turn(get('Foot'+suffix),'z',-Math.max(49,Math.min(65,ankle)));
  }
  model.updateMatrixWorld(true);
  return {phi,shoulderRoll:legacy?(hipRoll+10*cos)*roll/42:roll*cos,hipRoll:hipTurn,breath:breathPeak};
 }
 function pose(phi,options={}){
  // IK uses world positions in the swimmer's standing frame. Gate 2 rotates,
  // scales, and places this root before each update, so solve at identity and
  // restore its presentation transform after every pose.
  const position=model.position.clone(),quaternion=model.quaternion.clone(),scale=model.scale.clone();
  model.position.set(0,0,0);model.quaternion.identity();model.scale.set(1,1,1);
  model.updateMatrixWorld(true);
  try{return poseNeutral(phi,options);}
  finally{
   model.position.copy(position);model.quaternion.copy(quaternion);model.scale.copy(scale);
   model.updateMatrixWorld(true);
  }
 }
 return {rig,body,bones,get,ready,reset,turn,pos,orient,swimToStand,stressPose,pose,cap};
}
