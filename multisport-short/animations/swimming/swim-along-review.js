// Review page for the swimAlong library motion: frames for the review clip, a frame strip, and the self-check.
// ?scale=<character scale> (default 1). window.swimAlongReview.frame(f,view), .strip(view), .check().
import * as R from '../../render/runtime.js';
import {createLook} from '../../render/look.js';
const T=R.THREE,{C,SWIM,swimAlong,swimProbe}=R,params=new URLSearchParams(location.search);
const VW=1280,VH=720,FPS=24,LEVEL=.68,SCALE=Number(params.get('scale')||1);
R.renderer.setSize(VW,VH,false);
const ctx=R.setupScene({cameraPosition:[0,2,10],target:[0,.5,0],fov:27,exposure:1.1});
const {scene,camera}=ctx;camera.aspect=VW/VH;camera.updateProjectionMatrix();createLook(R).applyLight(ctx,'morning',[0,.7,0],{haze:0});
const mara=R.addPerson(ctx,'mara',{pose:'swim',phase:0,position:[0,0,0],gear:'swim',scale:SCALE});
// Fixed things in the world, so travel can be seen: a ruler on the lake bed (a tick every 0.5 m, gold every metre)
// and a line of buoys floating behind the swimmer every 2 m.
const bed=new T.Mesh(new T.PlaneGeometry(160,160),R.material(0x1f6f78,.9));bed.rotation.x=-Math.PI/2;bed.position.set(20,-.6,0);scene.add(bed);
for(let i=-20;i<=120;i++){const tick=new T.Mesh(new T.BoxGeometry(i%2?.03:.06,.02,i%2?.5:1.2),R.material(i%2?C.cream:C.gold));tick.position.set(i*.5,-.585,0);scene.add(tick);}
for(let i=-5;i<=30;i++){const buoy=new T.Mesh(new T.SphereGeometry(.14,20,14),R.material(i%2?C.coral:C.gold,.6));buoy.position.set(i*2,LEVEL+.04,-1.6);scene.add(buoy);}
const water=new T.Mesh(new T.PlaneGeometry(160,160),new T.MeshStandardMaterial({color:0x2ba3aa,roughness:.4,transparent:true,opacity:.5,side:T.DoubleSide}));
water.rotation.x=-Math.PI/2;water.position.set(20,LEVEL,0);scene.add(water);
// Cameras travel with the swimmer at the swim's own speed (not locked to a joint, so body roll and bob stay visible).
const VIEWS={
  side:{offset:[.6,1.7,9],look:[.6,.45,0],fov:27,label:'Side'},
  threequarter:{offset:[4.6,2.3,6.2],look:[.9,.45,0],fov:27,label:'Three-quarter, from ahead'},
  top:{offset:[.6,9,.01],look:[.6,.45,0],fov:27,label:'Top-down'},
};
function pose(frame){return swimAlong(mara,frame/FPS,{startX:0,waterLevel:LEVEL});}
function draw(frame,view='side'){
  const set=pose(frame),v=VIEWS[view],s=SCALE,cx=set.x+.5*s; // the root is near the hips; the body's middle is about half a metre ahead
  camera.position.set(cx+v.offset[0],v.offset[1],v.offset[2]);camera.fov=v.fov;camera.updateProjectionMatrix();
  if(view==='top')camera.up.set(0,0,-1);else camera.up.set(0,1,0);
  camera.lookAt(cx+v.look[0],v.look[1],v.look[2]);scene.updateMatrixWorld(true);
  R.renderer.toneMappingExposure=scene.userData.exposure;R.renderer.render(scene,camera);return R.renderer.domElement;
}
const out=document.createElement('canvas');out.width=VW;out.height=VH;const g2=out.getContext('2d');
function frame(f,view='side'){
  g2.drawImage(draw(f,view),0,0);g2.fillStyle='rgba(38,70,83,.8)';g2.fillRect(0,0,VW,44);g2.fillStyle='#fff4e0';g2.font='600 22px "Trebuchet MS", Arial, sans-serif';g2.textBaseline='middle';
  g2.fillText(`swimAlong  ${VIEWS[view].label}  frame ${f}  phase ${((f/FPS/SWIM.cycleSeconds)%1).toFixed(2)}  travelled ${(SWIM.speed*SCALE*f/FPS).toFixed(2)} m  scale ${SCALE}`,14,22);
  return out.toDataURL('image/jpeg',.93);
}
// Eight frames across one cycle, for a view.
function strip(view='side',frames=[0,6,12,18,24,30,36,42]){
  const tw=640,th=360,c=document.createElement('canvas');c.width=tw*4;c.height=th*2;const g=c.getContext('2d');
  frames.forEach((f,i)=>{frame(f,view);g.drawImage(out,(i%4)*tw,(i>>2)*th,tw,th);});return c.toDataURL('image/jpeg',.92);
}
// Self-check, measured from the posed scene over two cycles. Limits are stated here and are not tuned to pass.
function check(){
  const s=SCALE,n=96,rows=[];for(let f=0;f<=n;f++){const set=pose(f),p=swimProbe(mara);rows.push({f,set,p});}
  const cycle=FPS*SWIM.cycleSeconds,results=[];
  const add=(name,value,limit,pass,unit)=>results.push({check:name,value:+value.toFixed(4),limit,unit,pass});
  // 1. Speed over the water: the chest's world travel across each whole cycle against the declared speed.
  const speeds=[0,cycle].map(a=>(rows[a+cycle].p.chest.x-rows[a].p.chest.x)/SWIM.cycleSeconds),want=SWIM.speed*s;
  const speedErr=Math.max(...speeds.map(v=>Math.abs(v-want)/want));add('speed error over a cycle',speedErr*100,'1',speedErr<=.01,'%');
  // 2. Phase and travel move together: root x equals travel per cycle times phase on every frame.
  const coupling=Math.max(...rows.map(r=>Math.abs(r.set.x-SWIM.travelPerCycle*s*r.set.phase)));add('root x against phase',coupling*1000,'1',coupling<=.001,'mm');
  // 3. Depth: the water surface sits the declared distance above the chest joint on every frame.
  const depth=Math.max(...rows.map(r=>Math.abs((LEVEL-r.p.chest.y)-SWIM.depthOverChest*s)));add('depth error',depth*1000,'1',depth<=.001,'mm');
  // 4. Hand slip per pull: each hand's world x at its catch against its exit, sampled finely. Declared slip plus or minus 2 cm.
  for(const [hand,offset] of [['right',0],['left',.5]]){
    const xs=[];for(let i=0;i<=200;i++){const ph=SWIM.pullPhase[0]+(SWIM.pullPhase[1]-SWIM.pullPhase[0])*i/200+offset;swimAlong(mara,ph*SWIM.cycleSeconds,{waterLevel:LEVEL});xs.push(swimProbe(mara)[hand].x);}
    const slip=xs[0]-xs.at(-1),err=Math.abs(slip-SWIM.handSlip*s);add(`${hand} hand slip per pull`,slip,`${(SWIM.handSlip*s).toFixed(3)} +/- 0.020`,err<=.02,'m');
    add(`${hand} hand range during pull`,Math.max(...xs)-Math.min(...xs),'reported','reported','m');
  }
  // 5. Head: the head joint stays under the surface and within a 5 cm band (no bobbing).
  const heads=rows.map(r=>r.p.head.y-LEVEL),band=Math.max(...heads)-Math.min(...heads);add('head joint height band',band,'0.05',band<=.05&&Math.max(...heads)<0,'m');
  // 6. The two cycles are the same motion: hands at frame f and f+48 differ only by the travel.
  const repeat=Math.max(...rows.slice(0,cycle+1).map((r,i)=>Math.abs(rows[i+cycle].p.right.x-r.p.right.x-SWIM.travelPerCycle*s)+Math.abs(rows[i+cycle].p.right.y-r.p.right.y)));add('cycle repeats',repeat*1000,'1',repeat<=.001,'mm');
  return {motion:'swimAlong',scale:s,declared:SWIM,frames:n,fps:FPS,results,passed:results.every(r=>r.pass===true||r.pass==='reported')};
}
window.swimAlongReview={frame,strip,check,views:Object.keys(VIEWS),mara};
R.renderer.domElement.style.display='none';document.body.appendChild(out);frame(12,params.get('view')||'side');document.title='swim-along-review ready';
