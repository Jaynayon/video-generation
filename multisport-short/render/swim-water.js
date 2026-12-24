// Water a swimmer is drawn through: a see-through surface with a sandy bed under it. The shared venue's own lake is
// an opaque plane, which would hide everything below the waterline, so swim shots hide it (venue.water.visible=false)
// and use this at the same height. Taken from Video 004's film-local swim water.
import * as R from './runtime.js';
const T=R.THREE;
export function addSwimWater(scene,{level=-.16,depth=1.3,opacity=.86,color=0x2ba3aa,size=700}={}){
  const g=new T.Group();g.name='SwimWater';scene.add(g);
  const bed=new T.Mesh(new T.PlaneGeometry(size,size),R.material(0xd9c796,.96));bed.rotation.x=-Math.PI/2;bed.position.y=level-depth;g.add(bed);
  const surface=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false}));
  surface.rotation.x=-Math.PI/2;surface.position.y=level;surface.name='WaterSurface';g.add(surface);
  return {group:g,surface,bed,level};
}

// The ink outline is a shell drawn without depth, and the see-through water is drawn after it, so the water paints
// over the outline wherever water lies behind the swimmer (found on Video 005's look frame: no rim on the back and
// cap). Letting the shell write depth keeps the rim in front of the water. Call once for each swimmer.
export function keepOutlineOverWater(person){
  let count=0;person.traverse(o=>{if(o.userData.isOutlineHull){o.material.depthWrite=true;count++;}});return count;
}

// Water reaction for a swimAlong swimmer: a ring where each hand enters, widening and fading, and a pale wake behind
// the feet. Everything is worked out from the swim's own clock, so any frame can be drawn on its own.
// update(model, seconds, {startX}) takes the same seconds and startX given to swimAlong.
export function createSwimRipples(scene,{level=-.16,rings=6,life=1.5}={}){
  const g=new T.Group();g.name='SwimRipples';scene.add(g);
  const ringMat=()=>new T.MeshBasicMaterial({color:0xeafaf6,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
  const pool=Array.from({length:rings},()=>{const m=new T.Mesh(new T.RingGeometry(.82,1,40),ringMat());m.rotation.x=-Math.PI/2;m.position.y=level+.012;m.renderOrder=2;g.add(m);return m;});
  const wake=new T.Mesh(new T.CircleGeometry(1,32),ringMat());wake.rotation.x=-Math.PI/2;wake.position.y=level+.01;wake.renderOrder=2;g.add(wake);
  function update(model,seconds,{startX=0}={}){
    const S=R.SWIM,s=model.scale.x,half=S.cycleSeconds/2,z=model.position.z,latest=Math.floor(seconds/half);
    pool.forEach((ring,i)=>{
      const k=latest-i,t=seconds-k*half; // entry k happened at k half-cycles: even k is the right hand, odd the left
      if(k<0||t>life){ring.material.opacity=0;return;}
      const side=k%2?-1:1,rootX=startX+S.speed*s*k*half,u=t/life,r=(.12+.75*Math.sqrt(u))*s;
      ring.position.x=rootX+1.1*s;ring.position.z=z+side*.2*s;ring.scale.set(r,r,1);ring.material.opacity=.55*(1-u)*(1-u);
    });
    wake.position.x=model.position.x-1.15*s;wake.position.z=z;wake.scale.set(.75*s,.24*s,1);wake.material.opacity=.22;
  }
  return {group:g,update};
}
