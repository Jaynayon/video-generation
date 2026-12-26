// Video 005, Swim Faster - Buy a Bike: this film's own scenes. Characters, motions, sets, light and text come from
// the shared folders. Shots are built one at a time; a shot that is not built yet refuses to draw.
//   window.film.renderFrame(frame) -> JPEG data URL      window.film.still(frame) -> PNG data URL
import * as R from '../../render/runtime.js';
import {createLook} from '../../render/look.js';
import {buildVenue} from '../../render/venue.js';
import {addSwimWater,keepOutlineOverWater,createSwimRipples} from '../../render/swim-water.js';
import {createBacteria} from '../../render/props/bacteria.js';
import {drawMicroscopeMask} from '../../render/overlays.js';
import {buildStudio} from '../../render/studio.js';
import {PAINTED_SCENERY} from '../../render/painted-style.js';
import {captionAt,drawCaption} from '../../render/captions.js';
import {drawKeyword,TEXT_COLORS} from '../../render/text-graphics.js';
import {buildBike} from '../../animations/cycling/bikes.js';
const T=R.THREE,{W,H,C}=R,look=createLook(R);
// ?shotlist=v1 draws the first timeline (bike tease from 3.9 s); the default is v2 (bike after line 2, 3 s reveal).
const shotlist=await (await fetch(new URL(`./shotlist-${new URLSearchParams(location.search).get('shotlist')||'v2'}.json`,import.meta.url))).json(),fps=shotlist.fps;
const shotAt=frame=>shotlist.shots.find(s=>frame>=s.start_frame&&frame<s.end_frame)||shotlist.shots.at(-1);

// --- Lake: the shared venue's swim bay, morning light ------------------------------------------------------------
const LEVEL=-.16,SWIM_START=[-25,7],MARA_SCALE=.88; // the venue's lake height; where the swim starts on the venue map
const lake=R.setupScene({cameraPosition:[-24,.5,13],target:[-24,0,7],fov:34,exposure:1.12});
lake.camera.far=600;lake.camera.updateProjectionMatrix();
const visualStyle=new URLSearchParams(location.search).get('visual')==='current'?'current':'painted';
const venue=buildVenue(lake.scene,{bikes:false,crowd:false,sceneryStyle:visualStyle});venue.water.visible=false;
const visualStyleReport=venue.sceneryStyleReport;
addSwimWater(lake.scene,{level:LEVEL});
look.applyLight(lake,'morning',[SWIM_START[0]+1.5,0,SWIM_START[1]]);look.tintVenue(venue,'morning');
const mara=R.addPerson(lake,'mara',{pose:'swim',gear:'swim',scale:MARA_SCALE,position:[SWIM_START[0],0,SWIM_START[1]]});
keepOutlineOverWater(mara);
// One swim clock for the whole film, so the stroke carries across cuts.
const ripples=createSwimRipples(lake.scene,{level:LEVEL});
const OPEN_START=-52; // S5 and S6 cut to open water, far from the shore, on the same swim clock
const swim=(frame,startX=SWIM_START[0])=>{const s=R.swimAlong(mara,frame/fps,{startX,waterLevel:LEVEL});ripples.update(mara,frame/fps,{startX});return s;};
// Bacteria for S6, laid out around where Mara is in that shot; hidden in every other shot.
const S6=shotlist.shots.find(s=>s.id==='S6'),S6_MID_X=OPEN_START+R.SWIM.speed*MARA_SCALE*(S6.start_frame+S6.duration_frames/2)/fps;
const bacteria=createBacteria(lake.scene,{count:16,center:[S6_MID_X,SWIM_START[1]],area:[8.5,14],y:LEVEL+.05,size:1.0,seed:11,keepClear:0,keepLane:{halfLength:2.6,halfWidth:1.25}});bacteria.group.visible=false;
const topDown=(x,height)=>{lake.camera.fov=34;lake.camera.up.set(0,0,-1);lake.camera.position.set(x,LEVEL+height,SWIM_START[1]+.001);lake.camera.lookAt(x,LEVEL,SWIM_START[1]);};

// --- Studio: the bike ------------------------------------------------------------------------------------------
const studioCtx=R.setupScene({cameraPosition:[2.2,.6,2.8],target:[0,.55,0],fov:30,exposure:1.1});
const studio=buildStudio(studioCtx);
const bike=buildBike('tt');R.addBikeOutline(bike.group);
const bikeHolder=new T.Group();bikeHolder.add(bike.group);studioCtx.scene.add(bikeHolder);bikeHolder.updateMatrixWorld(true);
const bikeBox=new T.Box3().setFromObject(bikeHolder);bike.group.position.y-=bikeBox.min.y;bike.group.position.x-=(bikeBox.min.x+bikeBox.max.x)/2; // tyres on the floor, centred
bikeHolder.updateMatrixWorld(true);
const BIKE={length:bikeBox.max.x-bikeBox.min.x,height:bikeBox.max.y-bikeBox.min.y,seatTop:bike.frame.localToWorld(bike.joints.ST_top.clone()),headTop:bike.frame.localToWorld(bike.joints.TT_head.clone())};
bikeHolder.traverse(o=>{if(o.isMesh&&!o.userData.isOutlineHull&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true;}});

// --- Shots -----------------------------------------------------------------------------------------------------
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const SHOTS={
  // Side medium-wide. The camera travels at the swim's speed, so the far shore and buoys drift back.
  S1(frame){
    const s=swim(frame),cx=s.x+.1;lake.camera.up.set(0,1,0);bacteria.group.visible=false; // the root sits near the hips, so this is about the middle of the stretched-out body
    lake.camera.fov=34;lake.camera.position.set(cx+.6,LEVEL+1.05,SWIM_START[1]+9.5);lake.camera.lookAt(cx,LEVEL-.25,SWIM_START[1]);
    return lake;
  },
  // Waterline close-up on the head and shoulder; the breath turns the face to this side near the end of the shot.
  S2(frame){
    const s=swim(frame),head=R.swimProbe(mara).head;lake.camera.up.set(0,1,0);bacteria.group.visible=false;
    const hx=s.x+.72*MARA_SCALE; // travel with the swim, not the head joint, so the head's own movement stays visible
    lake.camera.fov=26;lake.camera.position.set(hx+1.3,LEVEL+.3,SWIM_START[1]+3.9);lake.camera.lookAt(hx-.2,LEVEL-.22,SWIM_START[1]);
    return lake;
  },
  // The tease: lights off, edge glints only, a highlight travelling along the top tube while the camera slides.
  S3(frame,local,shot){
    const u=local/(shot.duration_frames-1),a=BIKE.seatTop,b=BIKE.headTop;
    studio.setLevel(0);
    // The highlight crosses in the first 87% of the shot and has faded by 93%, whatever the shot's length.
    const sweep=Math.min(1,u/.87),p=a.clone().lerp(b,-.15+1.3*sweep);studio.setSweep([p.x,p.y+.3,p.z+.45],.55*Math.sin(Math.PI*Math.min(1,u/.93)));
    const mid=a.clone().lerp(b,.62),slide=-.15+.3*ease(u);
    studioCtx.camera.fov=24;studioCtx.camera.position.set(mid.x+slide,mid.y+.1,mid.z+1.7);studioCtx.camera.lookAt(mid.x+slide*.6,mid.y-.04,mid.z);
    return studioCtx;
  },
  // Lights snap on over six frames, then a slow push-in on the whole bike.
  S4(frame,local,shot){
    studio.setLevel(ease((local+1)/6));studio.setSweep([0,1,0],0);
    const push=ease(local/(shot.duration_frames-1)),d=BIKE.length*(3.5-.45*push); // low three-quarter from the front; the bike fills about three quarters of the width
    studioCtx.camera.fov=30;studioCtx.camera.position.set(.6*d,BIKE.height*.42,.8*d);studioCtx.camera.lookAt(0,BIKE.height*.56,0);
    return studioCtx;
  },
  // High top-down: Mara small in a big empty lake, swimming toward screen right. Static camera.
  S5(frame,local,shot){
    swim(frame,OPEN_START);bacteria.group.visible=false;
    topDown(OPEN_START+R.SWIM.speed*MARA_SCALE*(shot.start_frame+shot.duration_frames/2)/fps,20);
    return lake;
  },
  // The same view from further out, through a microscope: she is a speck among wriggling bacteria.
  S6(frame,local){
    swim(frame,OPEN_START);bacteria.group.visible=true;bacteria.update(local/fps);
    topDown(S6_MID_X,30);
    return lake;
  },
};
const screen=document.createElement('canvas');screen.width=W;screen.height=H;const g=screen.getContext('2d');
function drawText(shot,frame,local){
  if(shot.id==='S4'){const pop=ease(Math.min(1,(local-4)/5));if(local>=4)drawKeyword(g,{text:'BUY A NEW BIKE',color:TEXT_COLORS.gold,scale:.9+.1*pop,alpha:pop});}
  if(shot.id==='S6')drawMicroscopeMask(g,{open:ease(local/8)});
  const cap=captionAt(shotlist.narration_lines,frame);
  if(cap)drawCaption(g,cap.text,{frame,startFrame:cap.start_frame,y:shot.id==='S4'||shot.id==='S6'?1440:undefined}); // S4: below the wheels; S6: in the mask's dark surround. 1440 keeps the text out of the bottom 420 px
}
let lastCtx=null;
function draw(frame){
  const shot=shotAt(frame),local=frame-shot.start_frame,build=SHOTS[shot.id];
  if(!build)throw new Error(`Shot ${shot.id} is not built yet`);
  const ctx=build(frame,local,shot);lastCtx=ctx;ctx.camera.updateProjectionMatrix();ctx.scene.updateMatrixWorld(true);
  R.renderer.toneMappingExposure=ctx.scene.userData.exposure;R.renderer.render(ctx.scene,ctx.camera);
  g.clearRect(0,0,W,H);g.drawImage(R.renderer.domElement,0,0,W,H);drawText(shot,frame,local);
  return shot;
}
R.renderer.domElement.style.display='none';document.body.appendChild(screen);
function contact(frames,cols=4,tw=360){
  const th=tw*H/W,label=34,rows=Math.ceil(frames.length/cols),c=document.createElement('canvas');c.width=cols*tw;c.height=rows*(th+label);const x=c.getContext('2d');x.fillStyle='#264653';x.fillRect(0,0,c.width,c.height);
  frames.forEach((f,i)=>{const shot=draw(f),cx=(i%cols)*tw,cy=Math.floor(i/cols)*(th+label);x.drawImage(screen,cx,cy+label,tw,th);x.fillStyle='#fff4e0';x.font='600 20px "Trebuchet MS", Arial, sans-serif';x.textBaseline='middle';x.fillText(`${shot.id}  frame ${f}  ${(f/fps).toFixed(2)} s`,cx+10,cy+label/2);});
  return c.toDataURL('image/png');
}
// Motion measurements, taken from the posed scene on every frame of every shot. Limits are stated beside each check.
function measure(){
  const v=new T.Vector3(),out=[],S=R.SWIM,s=MARA_SCALE,r4=n=>+n.toFixed(4);
  const check=(shot,name,value,unit,limit,pass)=>out.push({shot,check:name,value:typeof value==='number'?r4(value):value,unit,limit,pass});
  let prev=null;
  for(const shot of shotlist.shots){
    const rows=[];
    for(let f=shot.start_frame;f<shot.end_frame;f++){
      draw(f);const cam=lastCtx.camera.position.clone(),row={f,cam,phase:f/fps/S.cycleSeconds};
      if(shot.set==='lake'){const p=R.swimProbe(mara);Object.assign(row,{x:mara.position.x,chest:p.chest.clone(),head:p.head.clone(),right:p.right.clone(),left:p.left.clone(),rings:lake.scene.getObjectByName('SwimRipples').children.map(m=>({x:m.position.x,z:m.position.z,o:m.material.opacity}))});}
      else{bikeHolder.updateMatrixWorld(true);const box=new T.Box3().setFromObject(bike.frame);row.bike=bike.frame.getWorldPosition(v).clone();row.bikeMinY=box.min.y;row.wheel=bike.wheels?.[0]?.rotation?.z??0;}
      if(shot.id==='S6')row.bact=bacteria.items.map(b=>({x:b.root.position.x,z:b.root.position.z,yaw:b.root.rotation.y,head:b.blobs[0].getWorldPosition(v).clone(),tail:b.blobs.at(-1).getWorldPosition(v).clone()}));
      rows.push(row);
    }
    const n=rows.length,dt=(n-1)/fps,first=rows[0],last=rows.at(-1);
    if(shot.set==='lake'){
      const speed=(last.chest.x-first.chest.x)/dt,stepMax=Math.max(...rows.slice(1).map((r,i)=>Math.abs((r.x-rows[i].x)*fps-S.speed*s)));
      check(shot.id,'distance swum in the shot',last.x-first.x,'m','reported',true);
      check(shot.id,'swim speed (root, worst frame) against declared '+r4(S.speed*s)+' m/s',stepMax,'m/s error','0.01',stepMax<=.01);
      const depth=Math.max(...rows.map(r=>Math.abs((LEVEL-r.chest.y)-S.depthOverChest*s)));check(shot.id,'depth of chest under the surface, error',depth*1000,'mm','1',depth<=.001);
      // Hand slip: for each hand, over the part of its pull that falls inside the shot, how far it moves back through the water.
      for(const [hand,offset] of [['right',0],['left',.5]]){
        // Split into separate pulls (a shot can hold the end of one pull and the start of the next).
        const pulls=[];let run=null;
        for(const r of rows){const p=((r.phase-offset)%1+1)%1,inside=p>=S.pullPhase[0]&&p<=S.pullPhase[1];if(inside){if(!run)pulls.push(run=[]);run.push(r);}else run=null;}
        pulls.filter(q=>q.length>2).forEach((q,i)=>{
          // During a pull the hand should stay near one place in the water. The approved motion's hand wanders
          // S.handRange through a whole pull (measured in its own check), so no part of a pull may wander further.
          const xs=q.map(r=>r[hand].x),range=Math.max(...xs)-Math.min(...xs),limit=S.handRange*s+.005;
          check(shot.id,`${hand} hand, pull ${i+1} (${q.length} frames): range in the water`,range,'m',`<= ${r4(limit)}`,range<=limit);
        });
      }
      // Rings stay where the hand went in: while a ring is visible it must not move.
      let ringMove=0;for(let i=1;i<n;i++)rows[i].rings.forEach((q,k)=>{const a=rows[i-1].rings[k];if(q.o>.02&&a.o>.02&&q.o<a.o)ringMove=Math.max(ringMove,Math.hypot(q.x-a.x,q.z-a.z));});
      check(shot.id,'water ring movement while visible',ringMove*1000,'mm','1',ringMove<=.001);
      const camTravel=last.cam.x-first.cam.x,camSpeed=camTravel/dt;
      if(shot.id==='S1'||shot.id==='S2')check(shot.id,'camera speed against swim speed (camera travels with her)',Math.abs(camSpeed-S.speed*s),'m/s error','0.01',Math.abs(camSpeed-S.speed*s)<=.01);
      else check(shot.id,'camera movement (static camera)',last.cam.distanceTo(first.cam)*1000,'mm','1',last.cam.distanceTo(first.cam)<=.001);
      if(prev&&prev.set==='lake'){const d=first.phase-prev.lastPhase-1/fps/S.cycleSeconds;check(shot.id,'stroke phase carries across the cut from '+prev.id,Math.abs(d),'cycles','0.0001',Math.abs(d)<=1e-4);}
      if(prev&&prev.set==='lake'&&(shot.id==='S2'))check(shot.id,'position carries across the cut from '+prev.id,Math.abs(first.x-prev.lastX-S.speed*s/fps)*1000,'mm','1',Math.abs(first.x-prev.lastX-S.speed*s/fps)<=.001);
    }else{
      const moved=Math.max(...rows.map(r=>r.bike.distanceTo(first.bike))),turned=Math.max(...rows.map(r=>Math.abs(r.wheel-first.wheel)));
      check(shot.id,'bike movement (it stands still)',moved*1000,'mm','0',moved===0);check(shot.id,'wheel turn (still bike, still wheels)',turned,'rad','0',turned===0);
      check(shot.id,'lowest point of the bike above the floor',first.bikeMinY*1000,'mm','0 to 5',first.bikeMinY>=-.0005&&first.bikeMinY<=.005);
      const travel=last.cam.distanceTo(first.cam),steps=rows.slice(1).map((r,i)=>r.cam.distanceTo(rows[i].cam)*fps);
      check(shot.id,'camera travel over the shot',travel,'m','reported',true);check(shot.id,'camera top speed',Math.max(...steps),'m/s','reported',true);
      const jumps=steps.slice(1).map((q,i)=>Math.abs(q-steps[i])*fps);check(shot.id,'camera largest change of speed between frames',Math.max(...jumps),'m/s2','reported',true);
    }
    if(shot.id==='S6'){
      let slide=0,creep=[],clear=Infinity,amp=[];
      rows[0].bact.forEach((b0,i)=>{
        const b1=last.bact[i],dx=b1.x-b0.x,dz=b1.z-b0.z,dist=Math.hypot(dx,dz),item=bacteria.items[i];creep.push(dist/dt/item.len);
        // Sideways slide: travel direction against the direction the body points (mean yaw).
        const yaw=rows.reduce((a,r)=>a+r.bact[i].yaw,0)/n,hx=Math.cos(-yaw),hz=Math.sin(-yaw),along=dx*hx+dz*hz;slide=Math.max(slide,Math.sqrt(Math.max(0,dist*dist-along*along)));
        const sides=rows.map(r=>{const q=r.bact[i],tx=q.tail.x-q.x,tz=q.tail.z-q.z;return Math.abs(-tx*Math.sin(-q.yaw)+tz*Math.cos(-q.yaw));});amp.push(Math.max(...sides)/item.len);
        for(const r of rows){const q=r.bact[i],nx=Math.max(r.x-.85,Math.min(r.x+1.0,q.x));clear=Math.min(clear,Math.hypot(q.x-nx,q.z-SWIM_START[1])-item.len/2);} // gap between the bacterium's reach and the line of her body, toes to fingertips
      });
      check('S6','bacteria creep, slowest to fastest',`${r4(Math.min(...creep))} to ${r4(Math.max(...creep))}`,'body lengths/s','reported',true);
      check('S6','bacteria tail swing, smallest to largest',`${r4(Math.min(...amp))} to ${r4(Math.max(...amp))}`,'body lengths','reported',true);
      check('S6','bacteria sideways slide over the shot (worst)',slide*1000,'mm','20',slide<=.02);
      check('S6','smallest gap between any bacterium and the line of her body',clear,'m','>= 0.35 (an arm\'s sweep to the side)',clear>=.35);
    }
    prev={id:shot.id,set:shot.set,lastPhase:last.phase,lastX:last.x};
  }
  return {frames:shotlist.duration_frames,fps,results:out,passed:out.every(r=>r.pass)};
}
window.film={measure,contact,bacteria,shotlist,built:Object.keys(SHOTS),draw,renderFrame:frame=>{draw(frame);return screen.toDataURL('image/jpeg',.9);},still:frame=>{draw(frame);return screen.toDataURL('image/png');},
  scenes:{lake,studioCtx},BIKE,mara,bikeHolder,studio,visualStyle,visualStyleReport,paintedStyle:PAINTED_SCENERY};
draw(Number(new URLSearchParams(location.search).get('frame')||23));document.title='film ready';
