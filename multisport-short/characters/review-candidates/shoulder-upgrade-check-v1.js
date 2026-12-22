// Check of the shoulder upgrade (characters/shoulders.js) on the film
// characters, posed through the shared runtime exactly as a film poses them.
//   ?sheet=land   standing, running and finish-line arms (default)
//   ?sheet=swim   four points of the stroke, from above and from below
//   ?sheet=bike   fitted time-trial position
// Add &original-shoulders to render the stored bodies for comparison.
// window.shoulderCheck holds the measurements; saveSheet(name) stores the PNG.
import * as R from '../../render/runtime.js';
const T=R.THREE,params=new URLSearchParams(location.search);
const sheetName=params.get('sheet')||'land',original=params.has('original-shoulders');
const CELL=480,LABEL_H=44;
R.renderer.setSize(CELL,CELL,false);
const bodyOf=root=>root.getObjectByProperty('isSkinnedMesh',true);
function shoot(ctx,subject,dir,{fov=24,pad=.22,up=[0,1,0]}={}){
  ctx.scene.updateMatrixWorld(true);
  const box=new T.Box3(),p=new T.Vector3();
  subject.traverse(o=>{if(!o.isBone)return;box.expandByPoint(o.getWorldPosition(p));if(o.name==='Head')box.expandByPoint(o.localToWorld(p.set(0,.38,0)));});
  const centre=box.getCenter(new T.Vector3()),radius=box.getSize(new T.Vector3()).length()/2+pad;
  const cam=ctx.camera;cam.fov=fov;cam.aspect=1;cam.up.set(...up);
  cam.position.copy(centre).addScaledVector(new T.Vector3(...dir).normalize(),radius/Math.sin(fov*Math.PI/360));
  cam.lookAt(centre);cam.updateProjectionMatrix();
  R.renderer.render(ctx.scene,cam);
  const copy=document.createElement('canvas');copy.width=CELL;copy.height=CELL;copy.getContext('2d').drawImage(R.renderer.domElement,0,0);
  return copy;
}
const shoulderWidth=root=>{
  root.updateMatrixWorld(true);const a=new T.Vector3(),b=new T.Vector3();
  root.getObjectByName('UpperArm1').getWorldPosition(a);root.getObjectByName('UpperArm-1').getWorldPosition(b);
  return +(a.distanceTo(b)/root.getWorldScale(new T.Vector3()).x).toFixed(4);
};
const report={sheet:sheetName,original,shoulders:{},rows:[]},rows=[];
const KINDS=[['mara','Mara'],['kai','Kai']];
if(sheetName==='land'){
  for(const [kind,label] of KINDS){
    const cells=[];
    const stand=()=>{const ctx=R.setupScene();const m=R.addPerson(ctx,kind,{pose:'rest'});R.setupRig(m);return {ctx,m};};
    let s=stand();report.shoulders[kind]={width:shoulderWidth(s.m),upgrade:bodyOf(s.m).userData.shoulders||null};
    cells.push(['Standing, front',shoot(s.ctx,s.m,[1,.05,0],{fov:20})]);
    cells.push(['Standing, chest',shoot(s.ctx,s.m.getObjectByName('Chest'),[1,.1,.25],{fov:20,pad:.12})]);
    cells.push(['Standing, back',shoot(s.ctx,s.m,[-1,.05,0],{fov:20})]);
    for(const phase of [.1,.6]){const ctx=R.setupScene();const m=R.addPerson(ctx,kind,{pose:'run',phase});cells.push([`Run ${phase}, three-quarter`,shoot(ctx,m,[1,.15,.9],{fov:20})]);}
    {const ctx=R.setupScene();const m=R.addPerson(ctx,kind,{pose:'run',phase:.35,celebrate:true,expression:'happy'});
      cells.push(['Finish arms, front',shoot(ctx,m,[1,.05,0],{fov:20})]);
      cells.push(['Finish arms, three-quarter',shoot(ctx,m.getObjectByName('Chest'),[1,.1,.45],{fov:20,pad:.1})]);
      cells.push(['Finish arms, back',shoot(ctx,m,[-1,.1,.3],{fov:20})]);}
    rows.push([label,cells]);
  }
}else if(sheetName==='swim'){
  const phases=[.05,.3,.55,.8];
  for(const [kind,label] of KINDS)for(const [view,dir,up] of [['from above',[0,1,.25],[1,0,0]],['from below',[.15,-1,.45],[1,0,0]]]){
    const cells=[];
    for(const phase of phases){
      const ctx=R.setupScene();const m=R.addPerson(ctx,kind,{pose:'swim',phase,gear:'swim'});
      const hands=[1,-1].map(side=>{const h=new T.Vector3(),u=new T.Vector3();m.getObjectByName('Hand'+side).getWorldPosition(h);m.getObjectByName('UpperArm'+side).getWorldPosition(u);return {side,hand:h.toArray().map(x=>+x.toFixed(3)),shoulder:u.toArray().map(x=>+x.toFixed(3)),lift:+T.MathUtils.radToDeg(2*Math.asin(Math.min(1,Math.abs(m.getObjectByName('Clavicle'+side)?.quaternion.x||0)))).toFixed(1)};});
      if(view==='from above')report.rows.push({kind,phase,hands});
      cells.push([`Stroke ${phase}`,shoot(ctx,m,dir,{fov:20,up,pad:.3})]);
    }
    rows.push([`${label}, ${view}`,cells]);
  }
}else{
  for(const [kind,label] of KINDS){
    const cells=[];const ctx=R.setupScene();const rider=R.addFittedCyclist(ctx,kind,{phase:120,scale:1});
    const fit=rider.fit.pose('tt',rider.poseMetrics.selectedPhaseDegrees);
    report.shoulders[kind]={width:shoulderWidth(rider.model)};
    report.rows.push({kind,runtime:rider.poseMetrics,torsoDegrees:+fit.torso.toFixed(2),saddleMm:+fit.saddleMm.toFixed(1),cockpitOffset:fit.cockpitOffset.map(x=>+x.toFixed(1)),
      sides:fit.sides.map(s=>({elbowInterior:+s.elbowInterior.toFixed(1),forearmPitch:+s.forearmPitch.toFixed(1),upperTilt:+s.upperTilt.toFixed(1),handError:+s.handError.toFixed(5),pedalError:+s.pedalError.toFixed(5),padError:+s.padError.toFixed(4),elbowZ:+s.elbow[2].toFixed(3)}))});
    const top=rider.model.getObjectByName('Chest');
    cells.push(['Right side',shoot(ctx,rider.group,[0,.1,1],{fov:22,pad:.45})]);
    cells.push(['Front three-quarter',shoot(ctx,rider.group,[1,.35,.7],{fov:22,pad:.45})]);
    cells.push(['Front',shoot(ctx,top,[1,.12,0],{fov:22,pad:.55})]);
    cells.push(['From above',shoot(ctx,top,[.02,1,0],{fov:22,pad:.6,up:[1,0,0]})]);
    cells.push(['Arms and pads',shoot(ctx,rider.model.getObjectByName('Forearm1'),[.6,.5,1],{fov:22,pad:.5})]);
    rows.push([label,cells]);
  }
}
// ?part=1 or 2 keeps the first or second four columns, so a sheet stays readable.
const part=Number(params.get('part')||0);if(part)for(const row of rows)row[1]=row[1].slice((part-1)*4,part*4);
const cols=Math.max(...rows.map(r=>r[1].length));
const sheet=document.createElement('canvas');sheet.id='sheet';sheet.width=CELL*cols;sheet.height=LABEL_H+CELL*rows.length;
const g=sheet.getContext('2d');g.fillStyle='#1d2329';g.fillRect(0,0,sheet.width,sheet.height);
g.fillStyle='#f4f1ea';g.font='600 18px "Segoe UI",Arial,sans-serif';g.textBaseline='middle';
g.fillText(`Shoulder check, ${sheetName}: ${original?'stored bodies (before)':'collarbone, tighter skin, shoulders 0.04 wider (after)'}`,12,LABEL_H/2);
rows.forEach(([label,cells],r)=>cells.forEach(([name,image],c)=>{
  g.drawImage(image,c*CELL,LABEL_H+r*CELL);
  g.fillStyle='rgba(29,35,41,.78)';g.fillRect(c*CELL,LABEL_H+r*CELL,CELL,26);
  g.fillStyle='#e8ecef';g.font='14px "Segoe UI",Arial,sans-serif';g.fillText(`${label}: ${name}`,c*CELL+8,LABEL_H+r*CELL+13);
}));
document.body.appendChild(sheet);
window.shoulderCheck=report;
window.saveSheet=async name=>{
  const blob=await new Promise(done=>sheet.toBlob(done,'image/png'));
  return (await fetch('/__save/'+name,{method:'POST',body:blob})).status;
};
window.previewReady=true;
