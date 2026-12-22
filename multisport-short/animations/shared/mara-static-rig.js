import * as T from 'three';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const rad=d=>d*Math.PI/180;
const wrapPhase=phi=>((phi%1)+1)%1;
export const keys=[
 {phi:0,hip:25,knee:15,ankle:5,toe:0,shoulder:35,elbow:80},
 {phi:.15,hip:5,knee:40,ankle:20,toe:0,shoulder:20,elbow:86},
 {phi:.35,hip:-15,knee:25,ankle:-20,toe:35,shoulder:-25,elbow:104},
 {phi:.50,hip:5,knee:100,ankle:-10,toe:0,shoulder:-40,elbow:110},
 {phi:.70,hip:35,knee:85,ankle:0,toe:0,shoulder:-14,elbow:100},
 {phi:.90,hip:30,knee:30,ankle:5,toe:0,shoulder:28,elbow:83}
];
export function setupRig(model){
 model.traverse(o=>{if(o.isSkinnedMesh&&!model.userData.body)model.userData.body=o;});
 const body=model.userData.body,bones=body.skeleton.bones;
 const get=n=>{const b=bones.find(b=>b.name===n);if(!b)throw Error('Missing '+n);return b;};
 const sides=[-1,1].map(s=>({s,thigh:get('Thigh'+s),shin:get('Shin'+s),foot:get('Foot'+s),
  upper:get('UpperArm'+s),fore:get('Forearm'+s),hand:get('Hand'+s)}));
 model.updateMatrixWorld(true);
 // Convert the lateral rest arms to a hanging ready pose.
 for(const {upper,fore} of sides){
  const dir=fore.position.clone().normalize();
  const desired=V(0,-1,0);
  upper.quaternion.setFromUnitVectors(dir,desired);
 }
 model.updateMatrixWorld(true);
 const ready=new Map(bones.map(b=>{
  const q=b.getWorldQuaternion(new T.Quaternion()).invert();
  return [b,{local:b.quaternion.clone(),flex:V(0,0,1).applyQuaternion(q),
   yaw:V(0,1,0).applyQuaternion(q),roll:V(1,0,0).applyQuaternion(q)}];
 }));
 const rotate=(b,axis,degrees)=>{
  const r=ready.get(b);
  b.quaternion.multiply(new T.Quaternion().setFromAxisAngle(r[axis],rad(degrees)));
 };
 const probes=[];
 for(const [type,b,child] of sides.flatMap(s=>[['hip',s.thigh,s.shin],['knee',s.shin,s.foot],['shoulder',s.upper,s.fore],['elbow',s.fore,s.hand]])){
  const before=child.getWorldPosition(V(0,0,0));
  rotate(b,'flex',1);model.updateMatrixWorld(true);
  const delta=child.getWorldPosition(V(0,0,0)).sub(before).x;
  b.quaternion.copy(ready.get(b).local);model.updateMatrixWorld(true);
  probes.push({bone:b.name,type,positiveMovesX:Math.sign(delta),flexSign:delta>=0?1:-1});
 }
 function apply(index,E=1.25){
  const k=typeof index==='number'?keys[index]:sample(index.phi);
  for(const b of bones)b.quaternion.copy(ready.get(b).local);
  rotate(get('Pelvis'),'flex',-3);
  rotate(get('Chest'),'flex',-5);
  rotate(get('Neck'),'flex',4);rotate(get('Head'),'flex',4);
  rotate(get('Pelvis'),'yaw',5*Math.cos(2*Math.PI*k.phi));
  rotate(get('Chest'),'yaw',-6*Math.cos(2*Math.PI*k.phi));
  for(const {s,thigh,shin,foot,upper,fore} of sides){
   // Right (+Z) leg is the selected phase. Left leg is half a cycle later.
   const leg=s===1?k:sample((k.phi+.5)%1);
   const arm=s===1?sample((k.phi+.5)%1):k;
   rotate(thigh,'flex',leg.hip*E);
   rotate(shin,'flex',-Math.max(0,leg.knee*E));
   rotate(foot,'flex',leg.ankle-(leg.toe||0)*.55);
   rotate(upper,'flex',arm.shoulder*E);
   rotate(upper,'roll',-s*6);
   rotate(fore,'flex',90+(arm.elbow-90)*E);
   const clav=bones.find(b=>b.name==='Clavicle'+s);
   if(clav)rotate(clav,'flex',-3*Math.cos(2*Math.PI*arm.phi));
  }
  model.updateMatrixWorld(true);return k;
 }
 function sample(phi){
  phi=wrapPhase(phi);
  const i=keys.findLastIndex(k=>k.phi<=phi),n=keys.length;
  const a=keys[i],b=keys[(i+1)%n],prev=keys[(i+n-1)%n],next=keys[(i+2)%n];
  const u=(phi-a.phi)/((b.phi>a.phi?b.phi:b.phi+1)-a.phi);
  const out={phi};
  for(const k of ['hip','knee','ankle','toe','shoulder','elbow']){
   const A=prev[k],B=a[k],C=b[k],D=next[k];
   out[k]=.5*((2*B)+(-A+C)*u+(2*A-5*B+4*C-D)*u*u+(-A+3*B-3*C+D)*u*u*u);
  }
  return out;
 }
 function stress(){
  const p=body.geometry.attributes.position,results=[];
  for(const [type,angle] of [['knee',-110],['hip',-20],['hip',45],['shoulder',45],['shoulder',-50]]){
   for(const b of bones)b.quaternion.copy(ready.get(b).local);
   const s=sides[1],b=type==='knee'?s.shin:type==='hip'?s.thigh:s.upper;
   rotate(b,'flex',angle);model.updateMatrixWorld(true);
   let min=Infinity,max=0;
   for(let i=0;i+1<p.count;i+=33){
    const a=new T.Vector3().fromBufferAttribute(p,i),c=new T.Vector3().fromBufferAttribute(p,i+1);
    const d=a.distanceTo(c);if(d<.002)continue;
    const A=body.getVertexPosition(i,new T.Vector3()),C=body.getVertexPosition(i+1,new T.Vector3());
    const ratio=A.distanceTo(C)/d;min=Math.min(min,ratio);max=Math.max(max,ratio);
   }
   results.push({type,angle,minEdgeRatio:min,maxEdgeRatio:max});
  }
  for(const b of bones)b.quaternion.copy(ready.get(b).local);model.updateMatrixWorld(true);
  return results;
 }
 return {apply,sample,sides,get,probes,body,stress};
}
