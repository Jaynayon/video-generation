// Clay bacteria for a microscope gag (first used in Video 005): rod and bean shapes that squirm and drift.
// Each one is a chain of soft blobs; a wave travels down the chain, so the body wriggles side to side while it creeps
// along its heading. Positions come from a seed and the time alone, so any frame can be drawn on its own.
// createBacteria(scene,{count,center:[x,z],area:[w,d],y,size,seed,keepClear}) -> {group, update(seconds)}
// keepClear is a radius around the centre left empty (for the subject); keepLane {halfLength,halfWidth} leaves a
// lane along x empty instead, for a subject that travels through the shot. The wriggle is declared in WRIGGLE.
import * as R from '../runtime.js';
const T=R.THREE,C=R.C;
export const WRIGGLE={cyclesPerSecond:1.4,amplitude:.16,wavelength:1.6,creep:.12,turn:.06}; // amplitude and creep in body lengths (creep per second); turn is the body's small yaw wobble in radians
export function createBacteria(scene,{count=14,center=[0,0],area=[10,16],y=0,size=1,seed=5,keepClear=1.6,keepLane=null}={}){
  let a=seed>>>0;const rng=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296;};
  const g=new T.Group();g.name='Bacteria';scene.add(g);
  const colours=[C.coral,C.gold,0xf3e3c2,0x8fd0c2,0xd98a6a],blob=new T.SphereGeometry(1,18,12),items=[];
  for(let i=0;i<count;i++){
    // No two start closer than 1.3 body sizes, so they do not lie on top of each other.
    const crowded=()=>items.some(o=>Math.hypot(o.home.x-center[0]-x,o.home.z-center[1]-z)<1.3*size);
    let x,z,tries=0;do{x=(rng()-.5)*area[0];z=(rng()-.5)*area[1];}while((crowded()||Math.hypot(x,z)<keepClear||(keepLane&&Math.abs(x)<keepLane.halfLength&&Math.abs(z)<keepLane.halfWidth))&&++tries<200);
    const n=4+Math.floor(rng()*3),len=(.55+.6*rng())*size,width=len*(.2+.08*rng()),mat=R.material(colours[i%colours.length],.85);
    const root=new T.Group();root.position.set(center[0]+x,y,center[1]+z);g.add(root);
    const blobs=Array.from({length:n},()=>{const m=new T.Mesh(blob,mat);root.add(m);return m;});
    // A pale core dot, like a stained cell.
    const core=new T.Mesh(blob,R.material(0x264653,.9));root.add(core);
    items.push({root,blobs,core,n,len,width,heading:rng()*Math.PI*2,phase:rng()*6.28,rate:.75+.5*rng(),spin:(rng()-.5)*2,home:root.position.clone()});
  }
  function update(seconds){
    for(const b of items){
      const w=WRIGGLE,t=seconds*b.rate,heading=b.heading+w.turn*Math.sin(t*.7+b.phase)*b.spin;
      b.root.position.x=b.home.x+Math.cos(b.heading)*w.creep*b.len*seconds*b.rate;b.root.position.z=b.home.z+Math.sin(b.heading)*w.creep*b.len*seconds*b.rate;
      b.root.rotation.y=-heading;
      b.blobs.forEach((m,i)=>{
        const u=i/(b.n-1)-.5,taper=1-.45*Math.abs(u)*2*Math.abs(u)*2; // fatter in the middle
        const side=w.amplitude*b.len*Math.sin(2*Math.PI*(w.cyclesPerSecond*t-u/w.wavelength)+b.phase)*(.4+.6*(u+.5)); // tail swings more than head
        m.position.set(-u*b.len,0,side);m.scale.set(b.len/b.n*.95,b.width*.7*taper,b.width*taper);
      });
      b.core.position.copy(b.blobs[Math.floor(b.n/2)].position);b.core.position.y+=b.width*.55;b.core.scale.setScalar(b.width*.35);
    }
  }
  update(0);return {group:g,items,update};
}
