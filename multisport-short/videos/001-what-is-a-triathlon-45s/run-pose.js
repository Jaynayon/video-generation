import * as T from 'three';
import {setupRig} from '../../animations/shared/mara-static-rig.js';
export function prepareRun(model,scene){
const V=(x,y,z)=>new T.Vector3(x,y,z),rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
const clamp=T.MathUtils.clamp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const wrap=new T.Group();scene.add(wrap);wrap.add(model);
const rig=setupRig(model),pelvis=rig.get('Pelvis'),base=pelvis.position.clone();
const H=2.1668,Tcycle=120/172,Leff=.9428*.95;
const speed=Leff*(Math.sin(rad(24))+Math.sin(rad(16)))/(.36*Tcycle);
const legKeys=[
 [0,24,14,5],[.08,14,30,12],[.15,4,38,18],[.25,-8,30,8],
 [.36,-16,26,-22],[.43,-10,62,-15],[.52,2,95,-8],[.62,22,92,-3],
 [.70,34,78,0],[.80,34,50,3],[.90,28,28,5]
];
// Periodic, shape-preserving cubic Hermite interpolation.
function sample(table,phi){
 const n=table.length,i=table.findLastIndex(k=>k[0]<=phi),j=(i+1)%n;
 const at=k=>table[(k+n)%n],dt=(a,b)=>((b[0]-a[0]+1)%1);
 const slope=(a,b,c,col)=>{
  const h0=dt(a,b),h1=dt(b,c),d0=(b[col]-a[col])/h0,d1=(c[col]-b[col])/h1;
  return d0*d1<=0?0:(3*(h0+h1))/((2*h1+h0)/d0+(h1+2*h0)/d1);
 };
 const a=at(i),b=at(j),h=dt(a,b),u=(phi-a[0])/h;
 return [1,2,3].map(c=>(2*u**3-3*u*u+1)*a[c]+(u**3-2*u*u+u)*h*slope(at(i-1),a,b,c)
  +(-2*u**3+3*u*u)*b[c]+(u**3-u*u)*h*slope(a,b,at(j+1),c));
}
const pos=b=>b.getWorldPosition(new T.Vector3());
function orient(b,child,target){
 const a=pos(b),dir=pos(child).sub(a).normalize(),want=target.clone().sub(a).normalize();
 const q=b.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromUnitVectors(dir,want));
 b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q));
 scene.updateMatrixWorld(true);
}
function pose(phi){
 pelvis.position.copy(base);wrap.position.y=1.0628;
 rig.apply(rig.sample(phi),1.15);scene.updateMatrixWorld(true);
 pelvis.position.y=base.y-.025-.0275*H*Math.cos(4*Math.PI*(phi-.15));
 scene.updateMatrixWorld(true);
 // Keep the stance target reachable with at least a small knee bend.
 let drop=0;
 for(const {s,thigh} of rig.sides){
  const p=(phi+(s<0?.5:0))%1;
  if(p>.36)continue;
  const pitch=p<.08?6*(1-smooth(p/.08)):p<.22?0:-40*smooth((p-.22)/.14);
  const off=V(.16,-.1028,0).applyAxisAngle(V(0,0,1),rad(pitch));
  const hip=pos(thigh),ballY=.21*Math.sin(rad(Math.max(0,pitch)));
  const ankle=V(pos(pelvis).x+.075*H+.16-speed*Tcycle*p,ballY,hip.z+.025*s).sub(off);
  const l1=.431,l2=.4103,reach=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(rad(10)));
  const dy=Math.sqrt(Math.max(0,reach*reach-(ankle.x-hip.x)**2-(ankle.z-hip.z)**2));
  drop=Math.max(drop,hip.y-(ankle.y+dy));
 }
 pelvis.position.y-=Math.max(0,drop);scene.updateMatrixWorld(true);
 const results=[];
 for(const {s,thigh,shin,foot} of rig.sides){
  const p=(phi+(s<0?.5:0))%1,[rawHip,rawKnee,rawAnkle]=sample(legKeys,p);
  const hipAngle=clamp(rawHip*1.10,-20,p<.05||p>.95?28:40);
  const kneeAngle=clamp(rawKnee*1.10,3,p>=.05&&p<=.30?45:100);
  const hip=pos(thigh),l1=.431,l2=.4103;
  const dir=a=>V(Math.sin(rad(a)),-Math.cos(rad(a)),0);
  orient(thigh,shin,hip.clone().add(dir(hipAngle)));
  orient(shin,foot,pos(shin).add(dir(hipAngle-kneeAngle)));
  const fkT=thigh.quaternion.clone(),fkS=shin.quaternion.clone();
  const fkPitch=hipAngle-kneeAngle+clamp(rawAnkle,-30,25);
  const stancePitch=p<.08?6*(1-smooth(p/.08)):p<.22?0:-40*smooth((p-.22)/.14);
  const pitch=p<=.36?stancePitch:fkPitch+( -40-fkPitch)*(1-smooth((p-.36)/.06));
  const footQ=new T.Quaternion().setFromAxisAngle(V(0,0,1),rad(pitch));
  const offset=V(.16,-.1028,0).applyQuaternion(footQ);
  const contact=pos(pelvis).x+.075*H+.16;
  let ballX,ballY=0;
  if(p<=.36){ballX=contact-speed*Tcycle*p;ballY=.21*Math.sin(rad(Math.max(0,pitch)));}
  else {const u=(p-.36)/.64;ballX=contact-speed*Tcycle*.36*(1-smooth(u));ballY=.24*H*Math.sin(Math.PI*u);}
  const ankle=V(ballX,ballY,hip.z+.025*s).sub(offset);
  const d=ankle.clone().sub(hip),len=d.length();d.normalize();
  const maxReach=Math.sqrt(l1*l1+l2*l2+2*l1*l2*Math.cos(rad(3)));
  const reach=clamp(len,Math.abs(l1-l2)+.0001,maxReach);
  const along=(l1*l1-l2*l2+reach*reach)/(2*reach);
  const pole=V(1,0,0).addScaledVector(d,-d.x).normalize();
  const knee=hip.clone().addScaledVector(d,along).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-along*along)));
  const w=p<=.30?1:p<.42?1-smooth((p-.30)/.12):p<.88?0:smooth((p-.88)/.12);
  orient(thigh,shin,knee);orient(shin,foot,ankle);
  const ikT=thigh.quaternion.clone(),ikS=shin.quaternion.clone();
  thigh.quaternion.copy(fkT).slerp(ikT,w);shin.quaternion.copy(fkS).slerp(ikS,w);
  scene.updateMatrixWorld(true);
  foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(footQ));
  scene.updateMatrixWorld(true);
  const angle=v=>deg(Math.atan2(v.x,-v.y)),a=pos(thigh),k=pos(shin),f=pos(foot);
  const th=angle(k.clone().sub(a)),sh=angle(f.clone().sub(k));
  const ball=V(.16,-.1028,0).applyQuaternion(footQ).add(f);
  const heel=V(-.05,-.1028,0).applyQuaternion(footQ).add(f);
  const neck=pos(rig.get('Neck'));
  results.push({s,thigh:th,knee:((th-sh+540)%360)-180,shin:sh,ankle:pitch-sh,footPitch:pitch,
   footXH:(f.x-pos(pelvis).x)/H,ballXH:(ball.x-pos(pelvis).x)/H,heelYH:heel.y/H,
   ballWorldX:ball.x,soleMinH:Math.min(heel.y,ball.y)/H,
   lean:deg(Math.atan2(neck.x-f.x,neck.y-f.y)),ikWeight:w});
 }
 const right=results.find(r=>r.s===1);
 const support=results.reduce((a,b)=>a.soleMinH<b.soleMinH?a:b);
 return {phi,...right,supportLean:support.lean};
}

return {pose,Tcycle,wrap,rig};
}
