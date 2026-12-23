import * as T from 'three';
const V=(x,y,z=0)=>new T.Vector3(x,y,z),rad=d=>d*Math.PI/180;
const Lt=.430987238790199,k=Lt/430;
const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.86,side:T.DoubleSide});
const ink=mat(0x2b394d),teal=mat(0x17b0a4),coral=mat(0xf9604b),gold=mat(0xffc85a);
export const specs={
 road:{BB:[0,0],RA:[-404,69],FA:[585,69],ST_top:[-138,465],SS_top:[-108,364],
 HT_bot:[432,416],HT_top:[390,552],TT_head:[392,545],DT_head:[425,440],Crown:[435,407],
 seatAngle:73.5,saddle:720,top:[48,34],down:[80,38],seat:[72,34],stay:[28,24],chain:[32,26],head:58,fork:[52,28],post:[64,30]},
 tt:{BB:[0,0],RA:[-400,64.5],FA:[580,64.5],ST_top:[-123,578],SS_top:[-69,323],
 HT_bot:[426,399],HT_top:[398,489],TT_head:[401,480],DT_head:[421,417],Crown:[428,391],
 seatAngle:78,saddle:730,top:[58,34],down:[88,40],seat:[84,36],stay:[26,22],chain:[32,26],head:64,fork:[76,26],post:[74,34]}
};
function add(p,g,m,at=V(0,0)){const o=new T.Mesh(g,m);p.add(o);o.position.copy(at);return o;}
function tube(p,a,b,depth,width,m=ink){
 const axis=b.clone().sub(a),len=axis.length();axis.normalize();
 const lateral=Math.abs(axis.z)>.9?V(0,1,0):V(0,0,1);
 const side=lateral.clone().cross(axis).normalize();
 const lat=axis.clone().cross(side).normalize();
 const bevel=Math.min(3,width/8);
 const s=new T.Shape(),d=depth/2-bevel,w=width/2-bevel;
 s.moveTo(-d,0);s.bezierCurveTo(-d,-w*.85,-d*.35,-w,d*.82,-w*.55);
 s.quadraticCurveTo(d,-w*.35,d,0);s.quadraticCurveTo(d,w*.35,d*.82,w*.55);
 s.bezierCurveTo(-d*.35,w,-d,w*.85,-d,0);
 const o=add(p,new T.ExtrudeGeometry(s,{depth:len,bevelEnabled:true,bevelThickness:bevel,
  bevelSize:bevel,bevelSegments:3,curveSegments:16}),m,a);
 o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(side,lat,axis));return o;
}
function rod(p,a,b,r,m=ink){
 const d=b.clone().sub(a),o=add(p,new T.CylinderGeometry(r,r,d.length(),32),m,a.clone().add(b).multiplyScalar(.5));
 o.quaternion.setFromUnitVectors(V(0,1),d.normalize());return o;
}
function curved(p,points,r,m){
 return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),64,r,16,false),m);
}
function rounded(p,at,length,width,height,m){
 const s=new T.Shape(),x=length/2,z=width/2,r=Math.min(x,z)*.35;
 s.moveTo(-x+r,-z);s.lineTo(x-r,-z);s.quadraticCurveTo(x,-z,x,-z+r);
 s.lineTo(x,z-r);s.quadraticCurveTo(x,z,x-r,z);s.lineTo(-x+r,z);
 s.quadraticCurveTo(-x,z,-x,z-r);s.lineTo(-x,-z+r);s.quadraticCurveTo(-x,-z,-x+r,-z);
 const g=new T.ExtrudeGeometry(s,{depth:height,bevelEnabled:true,bevelSize:3,bevelThickness:3,bevelSegments:3});
 g.rotateX(-Math.PI/2);return add(p,g,m,at);
}
function saddle(p,at,tt){
 {const a=new T.Object3D();a.name='SaddleAnchor';a.position.copy(at);p.add(a);} // where a hand holds a pushed bike
 const s=new T.Shape(),nose=tt?145:130,back=tt?95:110;
 s.moveTo(nose,0);s.quadraticCurveTo(nose,16,75,19);
 s.bezierCurveTo(10,20,-8,75,-65,72);s.quadraticCurveTo(-back,68,-back,0);
 s.quadraticCurveTo(-back,-68,-65,-72);s.bezierCurveTo(-8,-75,10,-20,75,-19);
 s.quadraticCurveTo(nose,-16,nose,0);
 const g=new T.ExtrudeGeometry(s,{depth:22,bevelEnabled:true,bevelSize:7,bevelThickness:6,bevelSegments:5,curveSegments:24});
 g.rotateX(-Math.PI/2);add(p,g,coral,at);
}
function wheel(p,at,disc,depth){
 const g=new T.Group();p.add(g);g.position.copy(at);const R=335.4;g.name='Wheel';g.userData.wheelRadius=R;
 add(g,new T.TorusGeometry(R-13,13,20,120),ink);
 const rim=add(g,new T.CylinderGeometry(R-20,R-20,34,120,1,true),teal);rim.rotation.x=Math.PI/2;
 for(const z of [-17,17]){
  add(g,new T.RingGeometry(disc?25:R*(1-depth),R-20,120),teal,V(0,0,z));
  for(const a of [0,Math.PI])add(g,new T.RingGeometry(disc?28:R*(1-depth)+2,R-22,32,1,a,.42),coral,V(0,0,z+Math.sign(z)));
 }
 const hub=add(g,new T.CylinderGeometry(26,26,90,32),ink);hub.rotation.x=Math.PI/2;
 if(!disc)for(let i=0;i<2;i++){
  const a=i*Math.PI;
  tube(g,V(25*Math.cos(a),25*Math.sin(a)),V((R*(1-depth)+3)*Math.cos(a),(R*(1-depth)+3)*Math.sin(a)),32,20,ink);
 }
 return g;
}
// Frame members are constructed exclusively from named joints.
export function buildFrame(spec){
 const group=new T.Group(),joints=Object.fromEntries(
  ['BB','RA','FA','ST_top','SS_top','HT_bot','HT_top','TT_head','DT_head','Crown'].map(k=>[k,V(...spec[k])]));
 const j=n=>joints[n];
 tube(group,j('ST_top'),j('TT_head'),...spec.top);
 tube(group,j('BB'),j('DT_head'),...spec.down);
 tube(group,j('HT_bot'),j('HT_top'),spec.head,spec.head);
 // A shaped seat tube with a rear face following the tire envelope.
 const a=j('BB'),b=j('ST_top'),ra=j('RA'),dir=b.clone().sub(a).normalize();
 const normal=V(dir.y,-dir.x),half=spec.seat[0]/2,points=[];
 for(let i=0;i<=80;i++){
  const p=a.clone().lerp(b,i/80).addScaledVector(normal,-half);
  const dy=p.y-ra.y,rad=335.4+8;
  if(Math.abs(dy)<rad)p.x=Math.max(p.x,ra.x+Math.sqrt(rad*rad-dy*dy));
  points.push(p);
 }
 const shape=new T.Shape();shape.moveTo(points[0].x,points[0].y);
 for(const p of points.slice(1))shape.lineTo(p.x,p.y);
 for(let i=80;i>=0;i--){const p=a.clone().lerp(b,i/80).addScaledVector(normal,half);shape.lineTo(p.x,p.y);}
 shape.closePath();
 const sg=new T.ExtrudeGeometry(shape,{depth:spec.seat[1]-6,bevelEnabled:true,bevelSize:2,bevelThickness:3,bevelSegments:3});
 add(group,sg,ink,V(0,0,-(spec.seat[1]-6)/2));
 const sd=V(-Math.cos(rad(spec.seatAngle)),Math.sin(rad(spec.seatAngle)));
 joints.Saddle=sd.clone().multiplyScalar(spec.saddle);
 joints.SaddleNose=joints.Saddle.clone().add(V(130,0));
 const seatAssembly=new T.Group();group.add(seatAssembly);
 function setSaddle(distance){
  seatAssembly.clear();
  joints.Saddle=sd.clone().multiplyScalar(distance);
  joints.SaddleNose=joints.Saddle.clone().add(V(130,0));
  tube(seatAssembly,j('ST_top'),j('Saddle'),...spec.post);
  saddle(seatAssembly,j('Saddle'),spec===specs.tt);
 }
 setSaddle(spec.saddle);
 const tt=spec===specs.tt;
 for(const s of [-1,1]){
  for(const [from,to,sec] of [['BB','RA',spec.chain],['RA','SS_top',spec.stay],['Crown','FA',spec.fork]]){
   const offsets=from==='BB'?[32,65]:from==='RA'?[65,24]:[30,tt?52:50];
   const p=j(from).clone(),q=j(to).clone();p.z=s*offsets[0];q.z=s*offsets[1];
   tube(group,p,q,...sec);
  }
 }
 tube(group,j('HT_bot'),j('Crown'),tt?64:58,tt?90:58);
 return {group,joints,setSaddle};
}
// Roll a bike's wheels for a distance travelled along its own forward (+X) direction: each wheel turns by
// distance / radius, so the tyre does not slip on the ground (animations/MOTION-STANDARDS.md). Works on a
// built bike or a clone of one, at any scale. Returns the angle in radians.
export function rollWheels(root,distance){
 let angle=0;root.updateMatrixWorld(true);
 root.traverse(o=>{if(o.name!=='Wheel')return;const radius=o.userData.wheelRadius*o.getWorldScale(new T.Vector3()).x;angle=-distance/radius;o.rotation.z=angle;});
 return angle;
}
export function buildBike(kind,frameSpec=null){
 const tt=kind==='tt',spec=frameSpec||specs[kind],{group,joints:j,setSaddle}=buildFrame(spec),anchors={};
 const bb=j.BB,ra=j.RA,fa=j.FA;
 const wheels=[wheel(group,ra,tt,.24),wheel(group,fa,false,tt?.24:.18)];
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');
  const grad=ctx.createRadialGradient(64,64,1,64,64,63);
  grad.addColorStop(0,'rgba(43,57,77,.24)');grad.addColorStop(1,'rgba(43,57,77,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
  for(const p of [ra,fa]){
   const shadow=add(group,new T.PlaneGeometry(220,100),material,V(p.x,spec.RA[1]-335.4+.7,p.z));
   shadow.rotation.x=-Math.PI/2;
  }
 }
 const ring=add(group,new T.CylinderGeometry(116,116,16,64),ink,bb.clone().add(V(0,0,52)));ring.rotation.x=Math.PI/2;
 const crankParts=[];
 for(const s of [-1,1]){
  const crank=new T.Group();group.add(crank);crank.position.copy(bb);
  rod(crank,V(0,0,s*119),V(0,s*172,s*119),15,gold);
  const pedal=new T.Group();crank.add(pedal);pedal.position.set(0,s*172,s*119);
  rounded(pedal,V(0,0,0),90,60,14,ink);crankParts.push({s,crank,pedal});
 }
 function setCrank(psi){
  for(const {s,crank,pedal} of crankParts){
   const a=psi*Math.PI/180;
   crank.rotation.z=-a;pedal.rotation.z=a;
  }
 }
 anchors.BB=bb;anchors.saddleSeat=j.Saddle;anchors.saddleNose=j.SaddleNose;
 const cockpit=new T.Group(),connector=new T.Group(),padAssembly=new T.Group();group.add(cockpit,connector);cockpit.add(padAssembly);
 let connectorStart,connectorEnd,baseTT;
 function makePads(pads,grips){
  padAssembly.clear();
  for(const s of [-1,1]){
   const pad=pads[s],end=grips[s],bend=end.clone().add(V(-45,-10,0));
   rod(padAssembly,baseTT.clone().add(V(0,0,s*108)),pad,16);
   rounded(padAssembly,pad,172,90,18,coral);
   curved(padAssembly,[pad.clone().add(V(30,-22,0)),bend,end.clone().add(V(0,10,0))],12,ink);
   rounded(padAssembly,end.clone().add(V(0,10,0)),45,27,24,coral);
  }
 }
 if(tt){
  const base=j.HT_top.clone().add(V(45,-32));baseTT=base;
  connectorStart=base.clone();
  tube(cockpit,base.clone().add(V(0,0,-204)),base.clone().add(V(0,0,204)),55,20);
  for(const s of [-1,1]){
   const tip=base.clone().add(V(70,0,s*204));rod(cockpit,base.clone().add(V(0,0,s*204)),tip,12);
   const pad=base.clone().add(V(20,95,s*108));
   const end=pad.clone().add(V(301,0,-s*10.5));
   anchors['pad'+s]=pad;anchors['grip'+s]=end;
  }
  makePads(Object.fromEntries([-1,1].map(s=>[s,anchors['pad'+s]])),Object.fromEntries([-1,1].map(s=>[s,anchors['grip'+s]])));
 }else{
  const steer=V(-Math.cos(rad(73)),Math.sin(rad(73)));
  const start=j.HT_top.clone().addScaledVector(steer,25);
  const c0=start.clone().add(V(120*Math.cos(rad(17)),120*Math.sin(rad(17))));
  connectorStart=start.clone();connectorEnd=c0.clone();
  tube(cockpit,c0.clone().add(V(0,0,-160)),c0.clone().add(V(0,0,160)),34,20);
  for(const s of [-1,1]){
   const bar=c0.clone().add(V(0,0,s*200));
   rod(cockpit,c0.clone().add(V(0,0,s*160)),bar,15);
   const hood=bar.clone().add(V(82,5,0));
   curved(cockpit,[bar,bar.clone().add(V(58,0,0)),hood.clone().add(V(12,-32,0)),
    hood.clone().add(V(-10,-105,0)),hood.clone().add(V(-65,-125,0))],15,ink);
   rounded(cockpit,hood.clone().add(V(0,0,0)),112,39,33,coral);
   rod(cockpit,hood.clone().add(V(30,-10,0)),hood.clone().add(V(12,-72,0)),8,ink);
   anchors['grip'+s]=hood;
  }
 }
 const nominal=Object.fromEntries(Object.entries(anchors).filter(([n])=>/grip|pad/.test(n)).map(([n,v])=>[n,v.clone()]));
 function setCockpitOffset(offset){
  cockpit.position.copy(offset);connector.clear();
  if(tt)tube(connector,j.HT_top,connectorStart.clone().add(offset),65,55);
  else{
   tube(connector,j.HT_top,connectorStart,40,40);
   tube(connector,connectorStart,connectorEnd.clone().add(offset),40,40);
  }
  for(const [n,v] of Object.entries(nominal))anchors[n].copy(v).add(offset);
 }
 function setPads(pads){
  if(!tt)return;
  const localPads={},localGrips={};
  for(const s of [-1,1]){
   anchors['pad'+s].copy(pads[s]);localPads[s]=pads[s].clone().sub(cockpit.position);
   localGrips[s]=anchors['grip'+s].clone().sub(cockpit.position);
  }
  makePads(localPads,localGrips);
 }
 function setRoadStem(length,angle,spacer){
  if(tt)return;
  connectorStart=j.HT_top.clone().addScaledVector(V(-Math.cos(rad(73)),Math.sin(rad(73))),spacer);
  const end=connectorStart.clone().add(V(length*Math.cos(rad(17+angle)),length*Math.sin(rad(17+angle))));
  setCockpitOffset(end.sub(connectorEnd));
 }
 setCockpitOffset(V(0,0)); const overlay=new T.Group();group.add(overlay);overlay.visible=false;
 const lines=[];
 for(let x=-800;x<=800;x+=50)lines.push(V(x,-270,-120),V(x,700,-120));
 for(let y=-250;y<=700;y+=50)lines.push(V(-800,y,-120),V(800,y,-120));
 const grid=new T.LineSegments(new T.BufferGeometry().setFromPoints(lines),new T.LineBasicMaterial({color:0x879b9b,transparent:true,opacity:.45}));
 overlay.add(grid);
 const edges=[['BB','ST_top'],['ST_top','TT_head'],['BB','DT_head'],['HT_bot','HT_top'],['HT_bot','Crown'],['Crown','FA'],['BB','RA'],['RA','SS_top'],['ST_top','Saddle']];
 for(const [a,b] of edges)overlay.add(new T.Line(new T.BufferGeometry().setFromPoints([j[a],j[b]]),new T.LineBasicMaterial({color:0xffc85a})));
 for(const [name,p] of Object.entries(j)){
  add(overlay,new T.SphereGeometry(8,16,12),gold,p);
  if(typeof document!=='undefined'){
   const c=document.createElement('canvas');c.width=256;c.height=48;const ctx=c.getContext('2d');
   ctx.font='bold 26px Arial';ctx.fillStyle='#2b394d';ctx.fillRect(0,0,256,48);ctx.fillStyle='#f8f2e4';ctx.fillText(name,6,32);
   const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}));
   label.position.copy(p).add(V(45,20,0));label.scale.set(110,21,1);overlay.add(label);
  }
 }
 const raw=new T.Group();raw.add(group);
 group.position.y=335.4-spec.RA[1];raw.scale.setScalar(k);
 const delta=fa.clone().sub(ra),head=j.HT_top.clone().sub(j.HT_bot);
 const groundY=spec.RA[1]-335.4;
 const steerX=j.HT_top.x+(groundY-j.HT_top.y)*head.x/head.y;
 const audit={kind,scale:k,units:'reference mm at Lt=430',seatAngle:Math.atan2(j.ST_top.y,-j.ST_top.x)*180/Math.PI,
 headAngle:Math.atan2(head.y,-head.x)*180/Math.PI,wheelbase:delta.x,stack:j.HT_top.y-spec.BB[1],
 reach:j.HT_top.x,trail:steerX-fa.x,topSlope:Math.atan2(j.TT_head.y-j.ST_top.y,j.TT_head.x-j.ST_top.x)*180/Math.PI,
 joints:spec,anchors:Object.fromEntries(Object.entries(anchors).map(([n,v])=>[n,v.toArray()]))};
 function setSize(size){raw.scale.setScalar(k*size);raw.updateMatrixWorld(true);raw.fitSize=size;}
 raw.fitSize=1;
 return {group:raw,frame:group,anchors,wheels,audit,joints:j,debug:overlay,setSaddle,setCrank,setCockpitOffset,setPads,setRoadStem,nominal,setSize,
  stemInfo:()=>tt?null:{length:connectorEnd.clone().add(cockpit.position).distanceTo(connectorStart),
   angle:Math.atan2(connectorEnd.y+cockpit.position.y-connectorStart.y,connectorEnd.x+cockpit.position.x-connectorStart.x)*180/Math.PI-17}};
}

