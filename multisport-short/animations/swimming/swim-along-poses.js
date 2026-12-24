// Key poses for the proposed swimAlong library motion (front crawl with travel). Stills and numbers only.
// ?travel=<m per cycle>&depth=<m the water surface sits above the chest joint>
// window.swimAlongPoses.sheet() draws six phases; .metrics() measures the pulling hand against the water.
import * as R from '../../render/runtime.js';
import {createLook} from '../../render/look.js';
const T=R.THREE,{W,H,C}=R,params=new URLSearchParams(location.search);
const TRAVEL=Number(params.get('travel')||2.0),DEPTH=Number(params.get('depth')||.10),LEVEL=.68,SWIM={roll:45,glide:.6,kickAmp:1.1,breath:true};
const ctx=R.setupScene({cameraPosition:[0,1.5,5],target:[0,.6,0],fov:22,exposure:1.1});
const {scene,camera}=ctx;createLook(R).applyLight(ctx,'morning',[0,.7,0],{haze:0});
const mara=R.addPerson(ctx,'mara',{pose:'swim',phase:0,position:[0,0,0],gear:'swim'});
const rig=mara.userData.swimRig,chest=rig.get('Chest'),head=rig.get('Head'),hands=[rig.get('Hand-1'),rig.get('Hand1')];
const wp=o=>o.getWorldPosition(new T.Vector3());
// Lake bed with a ruler: a tick every 0.5 m, so travel can be read against the world.
const bed=new T.Mesh(new T.PlaneGeometry(40,12),R.material(0x1f6f78,.9));bed.rotation.x=-Math.PI/2;bed.position.y=-.6;scene.add(bed);
for(let i=-20;i<=20;i++){const tick=new T.Mesh(new T.BoxGeometry(i%2?.03:.06,.02,i%2?.5:1.2),R.material(i%2?C.cream:C.gold));tick.position.set(i*.5,-.585,0);scene.add(tick);}
const water=new T.Mesh(new T.PlaneGeometry(40,12),new T.MeshStandardMaterial({color:0x2ba3aa,roughness:.4,transparent:true,opacity:.5,side:T.DoubleSide}));
water.rotation.x=-Math.PI/2;water.position.y=LEVEL;scene.add(water);
const marker=new T.Mesh(new T.SphereGeometry(.06,16,12),new T.MeshBasicMaterial({color:0xff3b1f,depthTest:false,transparent:true}));marker.renderOrder=10;scene.add(marker);
// Place the body: phase and travel are set together. rootY puts the water surface DEPTH above the chest joint.
function place(phase){
  mara.position.set(TRAVEL*phase,0,0);rig.pose(phase,SWIM);mara.updateMatrixWorld(true);
  mara.position.y+=LEVEL-DEPTH-wp(chest).y;mara.updateMatrixWorld(true);
}
function render(phase,{follow=true,catchMark=null}={}){
  place(phase);const x=follow?wp(chest).x-.5:0;
  camera.position.set(x+2,2.5,12);camera.fov=27;camera.updateProjectionMatrix();camera.lookAt(x,.45,0);marker.visible=Boolean(catchMark);if(catchMark)marker.position.copy(catchMark);
  scene.updateMatrixWorld(true);R.renderer.toneMappingExposure=scene.userData.exposure;R.renderer.render(scene,camera);return R.renderer.domElement;
}
// Right arm (side 1) runs on the base phase; the catch is at about .144 and the exit at about .648.
const KEYS=[[0,'0.00 right hand enters, left mid-pull'],[.144,'0.14 right catch'],[.33,'0.33 right mid-pull'],[.5,'0.50 left hand enters'],[.648,'0.65 right exit'],[.74,'0.74 breath, right recovery']];
function sheet(){
  place(.144);const mark=wp(hands[1]);
  const tw=900,th=560,label=44,c=document.createElement('canvas');c.width=tw*2;c.height=(th+label)*3;const g=c.getContext('2d');
  g.fillStyle='#264653';g.fillRect(0,0,c.width,c.height);
  KEYS.forEach(([phase,text],i)=>{
    const el=render(phase,{catchMark:phase>=.144&&phase<=.648?mark:null}),col=i%2,row=i>>1,sh=W*th/tw;
    g.drawImage(el,0,(H-sh)/2,W,sh,col*tw,row*(th+label)+label,tw,th);
    g.fillStyle='#fff4e0';g.font='600 24px "Trebuchet MS", Arial, sans-serif';g.textBaseline='middle';g.fillText('phase '+text,col*tw+14,row*(th+label)+label/2);
  });
  return c;
}
// Measured from the posed scene: where each hand is in the world through its pull, and what sits above the water.
function metrics(steps=200){
  const out={travel_per_cycle_m:TRAVEL,water_level:LEVEL,depth_over_chest_m:DEPTH,scale:mara.scale.x};
  for(const [side,offset] of [[1,0],[0,.5]]){
    const xs=[],ys=[];for(let i=0;i<=steps;i++){const p=.144+(.648-.144)*i/steps;place(p+offset);const h=wp(hands[side]);xs.push(h.x);ys.push(h.y);}
    out[side?'right':'left']={hand_world_x_at_catch:+xs[0].toFixed(3),at_exit:+xs.at(-1).toFixed(3),net_slip_m:+(xs.at(-1)-xs[0]).toFixed(3),
      range_m:+(Math.max(...xs)-Math.min(...xs)).toFixed(3),deepest_below_surface_m:+(LEVEL-Math.min(...ys)).toFixed(3)};
    // The same pull with the body held still: how far the hand moves back along the body.
    const rel=[];for(let i=0;i<=steps;i++){const p=.144+(.648-.144)*i/steps;place(p+offset);rel.push(wp(hands[side]).x-mara.position.x);}
    out[side?'right':'left'].pull_length_along_body_m=+(rel[0]-rel.at(-1)).toFixed(3);
  }
  const above=[];for(let i=0;i<40;i++){place(i/40);above.push({phase:i/40,head_top:+(wp(head).y-LEVEL).toFixed(3),hands:hands.map(h=>+(wp(h).y-LEVEL).toFixed(3))});}
  out.head_joint_above_surface_m=[Math.min(...above.map(a=>a.head_top)),Math.max(...above.map(a=>a.head_top))];
  out.hand_highest_above_surface_m=Math.max(...above.flatMap(a=>a.hands));
  return out;
}
const show=canvas=>{canvas.style.cssText='position:fixed;left:0;top:0;max-width:100vw;max-height:100vh;z-index:9';document.getElementById('view')?.remove();canvas.id='view';document.body.appendChild(canvas);return [canvas.width,canvas.height];};
const post=async(canvas,name)=>{const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const res=await fetch('/__save/'+name,{method:'POST',body:blob});return res.status+' '+blob.size;};
let last;
window.swimAlongPoses={metrics,render,place,mara,sheet:()=>{last=sheet();return show(last);},save:name=>post(last,name)};
R.renderer.domElement.style.display='none';window.swimAlongPoses.sheet();document.title='swim-along-poses ready';
