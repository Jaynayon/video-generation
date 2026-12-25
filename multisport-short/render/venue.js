// Shared lakeside race venue: one connected place for every multisport film to shoot inside.
// Look frame v1 (venue-look-frame-v1.png) approved 2026-12-23. Video 004 uses it (see `venueSpot` in its `gate3-look.js`). The venue has changed since the look frame was approved (five rack rows, lower arch, matte water), so the frame no longer matches exactly. `look.js` holds the five shared light setups.
//
// Map (metres). Athletes face +X, cameras sit at +Z and look toward -Z.
//   x < -11        swim bay (the lake comes round to the camera side here)
//   -11 .. -6      beach and swim exit arch
//   -4 .. 10       transition area: carpet aisle at z = 0, five rows of bike racks behind it
//   10 .. 27       road
//   27 .. 40       finish chute, arch at x = 34
// Behind all of it (z < -9) the lake runs the whole length, with a far shore, a small
// town, and four hazy ridges. The camera side (z > 3) is kept clear.
import * as R from './runtime.js';
import {buildBike} from '../animations/cycling/bikes.js';
import {applyPaintedScenery} from './painted-style.js';

const T=R.THREE,{C}=R;
export const VENUE_ZONES={swim:[-22,0,0],beach:[-8.5,0,0],transition:[3,0,0],road:[18,0,0],finish:[33,0,0]};
const GREENS=[0x87b9a6,0x70aa94,0x95c6ad,0x76a88e,0x9cc08a,0x6f9f7c];
const WALLS=[0xfff4e0,0xf6dcb4,0xf2c9a0,0xf0d28a,0xf7e6c8];
const ROOFS=[0xe76f51,0xd97856,0xc75f47,0x3f6672,0xe9a07a];
const DRESS=[C.coral,C.teal,C.gold,C.cream];
const css=hex=>'#'+new T.Color(hex).getHexString();
const rngFrom=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

// Many copies of one shape drawn as a single instanced mesh, each with its own colour.
class Batch{
  constructor(geometry,{shadow=false,fog=true,side=T.FrontSide,roughness=.9,surface='plaster'}={}){this.geometry=geometry;this.shadow=shadow;this.surface=surface;this.items=[];this.material=new T.MeshStandardMaterial({color:0xffffff,roughness,fog,side});}
  add(pos,scale,color,rotY=0,rotZ=0){this.items.push({pos,scale,color,rotY,rotZ});}
  build(parent){
    if(!this.items.length)return null;
    const mesh=new T.InstancedMesh(this.geometry,this.material,this.items.length),o=new T.Object3D(),col=new T.Color();
    this.items.forEach((it,i)=>{o.position.set(...it.pos);o.scale.set(...it.scale);o.rotation.set(0,it.rotY,it.rotZ);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,col.set(it.color));});
    mesh.castShadow=this.shadow;mesh.receiveShadow=this.shadow;mesh.frustumCulled=false;mesh.userData.scenerySurface=this.surface;parent.add(mesh);return mesh;
  }
}
function shapes(){
  const prism=new T.Shape();prism.moveTo(-1,0);prism.lineTo(1,0);prism.lineTo(0,1);prism.closePath();
  const roof=new T.ExtrudeGeometry(prism,{depth:1,bevelEnabled:false});roof.translate(0,0,-.5);          // gable roof, ridge along z
  const pyramid=new T.ConeGeometry(1,1,4);pyramid.rotateY(Math.PI/4);                                      // tent roof
  const flag=new T.Shape();flag.moveTo(0,0);flag.quadraticCurveTo(.75,.4,.6,1.6);flag.quadraticCurveTo(.45,2.5,0,2.6);flag.closePath();
  const tri=new T.Shape();tri.moveTo(-.11,0);tri.lineTo(.11,0);tri.lineTo(0,-.28);tri.closePath();
  return {sphere:new T.SphereGeometry(1,14,10),cone:new T.ConeGeometry(1,1,8),cyl:new T.CylinderGeometry(1,1,1,10),box:new T.BoxGeometry(1,1,1),roof,pyramid,
    flag:new T.ShapeGeometry(flag),tri:new T.ShapeGeometry(tri)};
}
let bikeTemplate=null;
function rackedBike(scale){
  if(!bikeTemplate){
    const bike=buildBike('road');R.addBikeOutline(bike.group);
    const holder=new T.Group();holder.add(bike.group);holder.updateMatrixWorld(true);
    bike.group.position.y-=new T.Box3().setFromObject(holder).min.y; // tyres on the ground
    holder.traverse(o=>{if(o.isMesh&&!o.userData.isOutlineHull&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true;}});
    bikeTemplate=holder;
  }
  const copy=bikeTemplate.clone();copy.scale.setScalar(scale);return copy;
}

// Ridge silhouette height at x. Ridges are flat cut-outs facing the camera side.
const RIDGES=[
  {z:-66,base:4,amp:3,seed:1.3,color:0x9cc29a},
  {z:-82,base:8,amp:5,seed:4.1,color:0x8fb8a0},
  {z:-102,base:13,amp:7,seed:7.7,color:0x86aeaa},
  {z:-130,base:19,amp:9,seed:2.2,color:0x8aa9b8},
];
const ridgeHeight=(r,x)=>Math.max(.6,r.base+r.amp*(.55*Math.sin(x*.021+r.seed)+.3*Math.sin(x*.047+r.seed*1.7)+.15*Math.sin(x*.11+r.seed*2.9)));

// Water's edge and grass edge as [x,z] points, west to east. Sand lies between them.
const SHORE=[[-15,40],[-14,22],[-12.5,12],[-11,4],[-11.5,-3],[-9,-9],[-2,-13.2],[8,-13],[14,-11],[20,-10.5],[34,-9.5],[50,-11],[95,-10]];
const GRASS=[[-9,40],[-8.5,22],[-7.5,12],[-6.5,4],[-6,-2],[-4,-7.5],[0,-11.6],[8,-11.4],[14,-9.4],[20,-9],[34,-8],[50,-9.5],[95,-8.5]];

export function buildVenue(scene,{bikes=true,crowd=true,bikeScale=.82,sceneryStyle='painted'}={}){
  if(sceneryStyle!=='painted'&&sceneryStyle!=='current')throw new Error(`Unknown sceneryStyle: ${sceneryStyle}`);
  const paintedDetails=sceneryStyle==='painted';
  const g=new T.Group();g.name='Venue';scene.add(g);
  const rng=rngFrom(20261223),rr=(a,b)=>a+(b-a)*rng(),pick=a=>a[Math.floor(rng()*a.length)];
  const G=shapes();
  const set=shadow=>({trunk:new Batch(G.cyl,{shadow,surface:'bark'}),blob:new Batch(G.sphere,{shadow,surface:'foliage'}),cone:new Batch(G.cone,{shadow,surface:'clay'}),box:new Batch(G.box,{shadow,surface:'plaster'}),
    roof:new Batch(G.roof,{shadow,surface:'roof'}),pyramid:new Batch(G.pyramid,{shadow,surface:'fabric'}),flag:new Batch(G.flag,{shadow,side:T.DoubleSide,surface:'fabric'}),tri:new Batch(G.tri,{shadow,side:T.DoubleSide,surface:'foliage'})});
  const near=set(true),far=set(false),cloudBatch=new Batch(G.sphere,{fog:false,roughness:1,surface:null});
  const plane=(w,d,color,pos,rough=.95)=>{const m=new T.Mesh(new T.PlaneGeometry(w,d),R.material(color,rough));m.rotation.x=-Math.PI/2;m.position.set(...pos);m.receiveShadow=true;g.add(m);return m;};
  const sign=(text,pos,{w=1.2,h=.3,bg=C.ink,fg=C.cream,rotY=0}={})=>{
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:R.labelTexture(text,{fg:css(fg),bg:css(bg)}),roughness:.8}));m.position.set(...pos);m.rotation.y=rotY;g.add(m);return m;};

  // --- Water and land ---------------------------------------------------------
  const water=plane(700,520,0x2ba3aa,[0,-.16,-60],.75);water.name='VenueWater'; // matte, so low cameras do not see it as a white glare
  const land=(points,close,color,y)=>{
    const pts=new T.SplineCurve(points.map(([x,z])=>new T.Vector2(x,-z))).getPoints(160),s=new T.Shape();
    s.moveTo(pts[0].x,pts[0].y);for(const p of pts.slice(1))s.lineTo(p.x,p.y);for(const [x,z] of close)s.lineTo(x,-z);s.closePath();
    const m=new T.Mesh(new T.ShapeGeometry(s),R.material(color,.96));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;g.add(m);return m;};
  land(SHORE,[[95,40]],0xe9d3a4,-.03);          // sand
  land(GRASS,[[95,40]],0x93b47e,-.02);          // grass
  const shore3=new T.CatmullRomCurve3(SHORE.map(([x,z])=>new T.Vector3(x,-.13,z)));
  const foam=new T.Mesh(new T.TubeGeometry(shore3,200,.11,6,false),R.material(0xfff8ea,.9));g.add(foam); // wet edge
  const shorePts=shore3.getPoints(500);

  // Far shore with an earth bank, then the land behind it.
  const farEdge=[];for(let x=-260;x<=260;x+=10)farEdge.push([x,-44+1.6*Math.sin(x*.05)+.8*Math.sin(x*.13+1)]);
  land(farEdge.map(([x,z])=>[x,z+1.3]),[[260,-300],[-260,-300]],0xc9a877,-.1);
  land(farEdge,[[260,-300],[-260,-300]],0x9bbf8f,-.04);

  // --- Ridges, with pines on the nearer two and pylons on the second -----------
  const ridges=RIDGES.map(r=>{
    const s=new T.Shape();s.moveTo(-300,-2);for(let x=-300;x<=300;x+=4)s.lineTo(x,ridgeHeight(r,x));s.lineTo(300,-2);s.closePath();
    const m=new T.Mesh(new T.ShapeGeometry(s),R.material(r.color,.98));m.position.z=r.z;m.userData.scenerySurface='plaster';g.add(m);return m;});
  // The same silhouettes close the west and east ends, so cameras that look along the course still see hills.
  for(const [ri,x,turn] of [[1,-150,1],[2,-185,1],[1,165,-1],[2,200,-1]]){const side=ridges[ri].clone();side.position.set(x,0,-40);side.rotation.y=turn*Math.PI/2;g.add(side);ridges.push(side);}
  for(const [ri,count] of [[0,46],[1,30]])for(let i=0;i<count;i++){
    const r=RIDGES[ri],x=rr(-150,150),y=ridgeHeight(r,x)-.5,s=rr(1.2,2.3),color=pick([0x5f9484,0x6a9d88,0x74a590]);
    far.cone.add([x,y+1.1*s,r.z+.2],[.7*s,2.2*s,.7*s],color);far.cone.add([x,y+2.0*s,r.z+.2],[.5*s,1.6*s,.5*s],color);
  }
  for(const x of [-95,-55,-15,25,65,105]){
    const r=RIDGES[1],y=ridgeHeight(r,x),z=r.z+.3,steel=0x6f8a94;
    far.trunk.add([x-.7,y+3.5,z],[.09,7.2,.09],steel,0,-.19);far.trunk.add([x+.7,y+3.5,z],[.09,7.2,.09],steel,0,.19);
    far.box.add([x,y+6.3,z],[3.4,.12,.12],steel);far.box.add([x,y+5.1,z],[2.4,.12,.12],steel);
  }

  // --- Trees: four shapes, in clumps ------------------------------------------
  function tree(b,kind,x,z,s,y=0){
    const a=pick(GREENS),c=pick(GREENS),trunk=0x98795e;
    if(kind==='bush'){b.blob.add([x,y+.32*s,z],[.55*s,.42*s,.5*s],a);b.blob.add([x+.4*s,y+.26*s,z+.1*s],[.4*s,.32*s,.4*s],c);b.blob.add([x-.35*s,y+.22*s,z-.1*s],[.34*s,.28*s,.34*s],c);return;}
    b.trunk.add([x,y+.5*s,z],[.075*s,1.0*s,.075*s],trunk);
    if(kind==='round'){b.blob.add([x,y+1.55*s,z],[.78*s,.86*s,.76*s],a);b.blob.add([x+.34*s,y+1.25*s,z+.2*s],[.5*s,.52*s,.5*s],c);b.blob.add([x-.3*s,y+1.2*s,z-.1*s],[.44*s,.46*s,.44*s],a);}
    else if(kind==='poplar')b.blob.add([x,y+2.0*s,z],[.42*s,1.5*s,.42*s],a);
    else{b.cone.add([x,y+1.35*s,z],[.75*s,1.3*s,.75*s],a);b.cone.add([x,y+2.0*s,z],[.58*s,1.1*s,.58*s],a);b.cone.add([x,y+2.6*s,z],[.4*s,.9*s,.4*s],c);}
  }
  const clump=(b,cx,cz,n,spread,kinds,s0,s1)=>{for(let i=0;i<n;i++)tree(b,pick(kinds),cx+rr(-spread,spread),cz+rr(-spread*.35,spread*.35),rr(s0,s1));};
  // Near back shore: loose groups with gaps so the lake shows between them.
  clump(near,-5.2,-6.6,3,1.2,['round','bush'],1.3,1.9);
  clump(near,11.6,-7.6,3,1.3,['round','bush'],1.2,1.6);
  clump(near,24.5,-8.0,3,1.4,['pine','pine','bush'],1.4,2.0);
  clump(far,49.5,-8.4,4,2.2,['round','poplar'],1.6,2.4);
  clump(far,58,-8.2,5,3,['pine','round','bush'],1.5,2.5);
  clump(far,76,-7.6,5,3,['round','poplar','pine'],1.6,2.6);
  // Camera side of the road and finish: trees and tents set back behind where cameras stand (z of 8 and more).
  clump(near,9,6.9,3,1.0,['poplar','round','bush'],1.5,2.1);clump(near,17,9.5,3,1.6,['round','bush'],1.5,2.1);clump(near,27,10.5,4,2.2,['poplar','round'],1.7,2.4);clump(near,38,9.8,4,2.2,['pine','round','bush'],1.5,2.3);clump(far,50,11,5,3,['round','poplar','pine'],1.7,2.6);
  // Far shore: a broken poplar row at the water and mixed trees through the town.
  for(let x=-150;x<=160;x+=3.4)if(rng()<.55)tree(far,rng()<.7?'poplar':'round',x+rr(-.6,.6),-47.2+rr(-.5,.5),rr(1.9,2.8));
  for(let i=0;i<120;i++)tree(far,pick(['round','round','pine','poplar','bush']),rr(-150,160),rr(-49,-65),rr(1.6,3.0));

  // --- Town on the far shore ---------------------------------------------------
  for(const z of [-49.5,-54,-59])for(let x=-70;x<=95;x+=6.6){
    if(rng()<.22)continue;
    const w=rr(3.2,5.6),d=rr(3.2,5),h=rr(2.6,4.8),hx=x+rr(-1.4,1.4),hz=z+rr(-1,1),turned=rng()<.5,rh=rr(1.3,2.1);
    far.box.add([hx,h/2,hz],[w,h,d],pick(WALLS));
    far.roof.add([hx,h,hz],turned?[d*.58,rh,w*1.08]:[w*.58,rh,d*1.08],pick(ROOFS),turned?Math.PI/2:0);
    if(paintedDetails){
      const wy=Math.max(1.05,h*.53),wz=hz+d*.5+.035;
      for(const side of (w>4.2?[-1,1]:[-.55])){
        const wx=hx+side*w*.25;
        far.box.add([wx,wy,wz],[.48,.58,.045],0x42666a);
        far.trunk.add([wx,wy,wz+.03],[.035,.58,.035],0xe4bd7a);
        far.trunk.add([wx,wy,wz+.04],[.48,.035,.035],0xe4bd7a);
      }
    }
    if(rng()<.4)far.box.add([hx+w*.22,h+rh*.7,hz],[.45,1.1,.45],0xc9a58a);
  }
  far.box.add([14,5.5,-53],[3.2,11,3.2],0xfff4e0);far.cone.add([14,14.4,-53],[2.3,6.8,2.3],0xc75f47);   // church tower and spire
  far.box.add([19.5,2.4,-53],[8,4.8,4],0xfff4e0);far.roof.add([19.5,4.8,-53],[2.4,2.2,8.4],0xc75f47,Math.PI/2);
  for(const [dx,dz] of [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]])far.trunk.add([-30+dx,5,-56+dz],[.16,10,.16],0x7d9299); // water tower
  far.trunk.add([-30,11.4,-56],[2.5,3,2.5],0xf0d28a);far.cone.add([-30,13.6,-56],[2.7,1.4,2.7],0x3f6672);

  // --- On the lake: sailboats, swim buoys, jetty and rowboats -----------------
  for(const [x,z,color] of [[-6,-24,C.cream],[28,-27,C.coral],[52,-21,C.gold],[-38,-34,C.cream],[70,-36,C.coral]]){
    far.box.add([x,.18,z],[2.4,.45,.75],0xfff4e0);far.trunk.add([x,1.9,z],[.04,3.4,.04],0x7a6654);far.cone.add([x+.45,2.0,z],[.85,3.0,.05],color);
  }
  for(let x=-17.4;x>=-52;x-=3.4){near.blob.add([x,.02,3.6],[.22,.22,.22],C.coral);near.blob.add([x,.02,-6.4],[.22,.22,.22],C.coral);}
  for(const [x,z] of [[-30,-16],[-48,-10]]){near.cone.add([x,.55,z],[.55,1.4,.55],C.gold);near.trunk.add([x,-.08,z],[.62,.16,.62],C.ink);}
  const wood=0xb98a62;
  near.box.add([16.2,.24,-14.2],[1.5,.1,8.8],wood);for(let z=-10.4;z>=-18.4;z-=2)for(const dx of [-.65,.65])near.trunk.add([16.2+dx,.02,z],[.07,.7,.07],0x8a6a4c);
  near.blob.add([14.6,-.02,-15.4],[1.25,.3,.5],C.coral);near.blob.add([17.9,-.02,-13.2],[1.25,.3,.5],C.teal);near.blob.add([17.9,-.02,-17],[1.25,.3,.5],C.cream);
  // Reeds in clusters along the back shore.
  for(const p of shorePts){
    if(p.x<-3||(p.x>40.5&&p.x<47.5)||rng()>.5||Math.sin(p.x*.9)+Math.sin(p.x*.31+2)<.15)continue;
    for(let k=0;k<3;k++){const h=rr(.7,1.5),x=p.x+rr(-.3,.3),z=p.z+rr(-.5,.3);near.cone.add([x,h/2-.12,z],[.045,h,.045],pick([0x8aa870,0x7d9c6c,0xa3ad6c]));if(rng()<.3)near.trunk.add([x,h-.2,z],[.035,.22,.035],0x9a6f4a);}
  }
  // Boathouse by the jetty.
  near.box.add([21,1.6,-7.4],[5,3.2,3],0xfff4e0);near.roof.add([21,3.2,-7.4],[1.75,1.5,5.4],C.coral,Math.PI/2);near.box.add([21,1.1,-5.88],[2,2.2,.06],C.teal);
  near.box.add([19.2,2.0,-5.88],[.7,.7,.06],C.ink);near.box.add([22.8,2.0,-5.88],[.7,.7,.06],C.ink);

  // --- Race dressing ----------------------------------------------------------
  const barrier=(x,z,color)=>{near.box.add([x,.56,z],[1.9,.82,.05],color);near.box.add([x-.8,.07,z],[.06,.14,.5],C.ink);near.box.add([x+.8,.07,z],[.06,.14,.5],C.ink);};
  const feather=(x,z,color)=>{near.trunk.add([x,1.4,z],[.02,2.8,.02],C.ink);near.flag.add([x+.02,.65,z],[.8,.8,.8],color);};
  const tent=(x,z,color)=>{
    for(const [dx,dz] of [[-1.35,-1.35],[1.35,-1.35],[-1.35,1.35],[1.35,1.35]])near.trunk.add([x+dx,1.1,z+dz],[.035,2.2,.035],C.cream);
    near.box.add([x,2.2,z],[2.95,.26,2.95],color);near.pyramid.add([x,2.85,z],[2.1,1.05,2.1],color);near.box.add([x,.42,z-.4],[1.9,.84,.7],C.cream);};
  const bunting=(a,b,n)=>{
    const mid=[(a[0]+b[0])/2,Math.min(a[1],b[1])-.32,(a[2]+b[2])/2],curve=new T.QuadraticBezierCurve3(new T.Vector3(...a),new T.Vector3(mid[0],mid[1]-.32,mid[2]),new T.Vector3(...b));
    const line=new T.Mesh(new T.TubeGeometry(curve,24,.008,5,false),R.mat.ink);g.add(line);
    const rotY=-Math.atan2(b[2]-a[2],b[0]-a[0]);
    for(let i=0;i<n;i++){const p=curve.getPoint((i+.5)/n);near.tri.add([p.x,p.y,p.z],[1,1,1],DRESS[i%3],rotY);}};
  const pole=(x,z,h)=>near.trunk.add([x,h/2,z],[.03,h,.03],C.ink);

  // Beach: swim exit arch, runner carpet, lifeguard chair, parasols.
  plane(6.2,1.8,0x3f8f9a,[-8.1,.0,0]);
  for(const z of [-1.55,1.55])near.trunk.add([-7.6,1.35,z],[.3,2.7,.3],C.teal);
  near.box.add([-7.6,2.95,0],[.62,.62,3.72],C.teal);
  sign('SWIM EXIT',[-7.28,2.95,0],{w:2.2,h:.42,bg:C.teal,rotY:Math.PI/2});sign('SWIM EXIT',[-7.92,2.95,0],{w:2.2,h:.42,bg:C.teal,rotY:-Math.PI/2});
  for(const [dx,dz] of [[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]])near.trunk.add([-9.3+dx,.8,-4.6+dz],[.035,1.6,.035],C.cream);
  near.box.add([-9.3,1.62,-4.6],[.95,.08,.95],C.cream);near.box.add([-9.3,2.0,-5.02],[.95,.7,.06],C.coral);
  for(const [x,z,color] of [[-8.3,-6.3,C.gold],[-7.2,-3.4,C.coral]]){near.trunk.add([x,1.0,z],[.025,2.0,.025],C.ink);near.cone.add([x,2.05,z],[1.1,.45,1.1],color);near.box.add([x+.3,.02,z+.6],[.8,.03,1.5],C.cream);}
  for(const [x,z,color] of [[-10.2,-2.4,C.coral],[-10.4,2.6,C.gold]])feather(x,z,color);

  // Transition: carpet aisle, three rack rows with row signs, back fence, tents, bunting.
  plane(16,2.2,0xdd8a68,[2.9,.004,0]);
  const pitch=.62*bikeScale,perRow=24,x0=-2.4,barY=1.0*bikeScale,metal=R.material(0xcdd8d4,.5,.3);let rackedBikes=0;
  ['D','E','F','G','H'].forEach((name,row)=>{
    const z=-1.75-row*1.7,x1=x0+(perRow-1)*pitch;
    R.rod(g,[x0-.35,barY,z],[x1+.35,barY,z],.026,metal);
    for(let k=0;k<=4;k++){const x=x0-.35+k*(x1-x0+.7)/4;for(const s of [-1,1])R.rod(g,[x,0,z+s*.4],[x,barY,z],.022,metal);}
    if(bikes)for(let i=0;i<perRow;i++){
      if(rng()<.12)continue; // a few empty slots
      const dir=i%2?1:-1,bike=rackedBike(bikeScale);bike.position.set(x0+i*pitch,0,z+dir*.17*bikeScale);bike.rotation.y=dir>0?-Math.PI/2:Math.PI/2;g.add(bike);rackedBikes++;
    }
    pole(x0-.8,z,2.5);sign('ROW '+name,[x0-.8,2.5,z+.02],{w:1.0,h:.34});
  });
  for(let i=0;i<8;i++)barrier(-3.2+i*2.0,-10.4,DRESS[i%4]);
  sign('LAKESIDE TRI',[2.8,.56,-10.36],{w:1.8,h:.45,bg:C.ink});sign('TRISCRIPT',[-1.2,.56,-10.36],{w:1.8,h:.45,bg:C.coral});
  tent(-1.2,-11.0,C.cream);tent(7.4,-10.9,C.coral);
  for(const x of [-4.4,3,10.4])pole(x,-10.4,3.4);
  bunting([-4.4,3.35,-10.4],[3,3.35,-10.4],15);bunting([3,3.35,-10.4],[10.4,3.35,-10.4],15);
  for(let i=0;i<4;i++){near.box.add([12.6+i*1.05,1.05,-6.4],[.9,2.1,.9],i%2?C.teal:0x3f8f9a);near.box.add([12.6+i*1.05,2.16,-6.4],[.98,.12,.98],C.cream);}

  // Road and finish chute.
  plane(31,3.4,C.road,[25.5,.006,0]);plane(13,3.4,0xe07a5a,[33.5,.012,0]);
  for(let x=11;x<26.5;x+=1.6)near.box.add([x,.014,0],[.7,.012,.08],C.cream);
  for(let i=0;i<16;i++)barrier(11.2+i*2.0,-1.95,DRESS[(i+1)%4]);
  sign('LAKESIDE TRI',[19.2,.56,-1.91],{w:1.8,h:.45,bg:C.ink});sign('TRISCRIPT',[29.2,.56,-1.91],{w:1.8,h:.45,bg:C.teal});sign('TRISCRIPT',[37.2,.56,-1.91],{w:1.8,h:.45,bg:C.coral});
  for(let i=0;i<9;i++)feather(11.5+i*3.6,-3.3,DRESS[i%3]);
  for(const z of [-2.05,2.05])near.box.add([34,1.5,z],[.5,3.0,.5],C.coral);
  near.box.add([34,3.2,0],[.56,.8,4.6],0xc94f3a);near.box.add([34,3.83,0],[.24,.42,1.2],C.ink);
  sign('FINISH',[33.7,3.2,0],{w:3.2,h:.56,bg:0xc94f3a,rotY:-Math.PI/2});sign('FINISH',[34.3,3.2,0],{w:3.2,h:.56,bg:0xc94f3a,rotY:Math.PI/2});
  for(const x of [26,30,34])pole(x,-1.95,3.0);
  bunting([26,2.95,-1.95],[30,2.95,-1.95],9);bunting([30,2.95,-1.95],[34,2.95,-1.95],9);
  [[-3.9,.6],[-4.5,1.2],[-5.1,1.8]].forEach(([z,h])=>near.box.add([31,h/2,z],[7,h,.6],0xead9b8)); // bleachers
  tent(40.5,-5.6,C.gold);tent(24.8,-5.0,C.teal);tent(32.5,8.6,C.cream);tent(22,8.2,C.coral);
  for(let i=0;i<5;i++)feather(20+i*4.4,7.2,DRESS[(i+1)%3]);
  if(crowd){
    R.addCrowd(g,{count:36,z:-2.45,centerX:25,spacing:.42});
    [[-3.9,.78],[-4.5,1.38],[-5.1,1.98]].forEach(([z,y],i)=>R.addCrowd(g,{count:[13,15,11][i],z,baseY:y,centerX:31+[.1,-.15,.2][i],spacing:[.47,.4,.55][i]})); // uneven spacing, so the tiers do not line up into columns
    R.addCrowd(g,{count:14,z:-10.9,centerX:3.4,spacing:.5});
  }

  // Grass tufts near the course, clear of the carpets and road.
  for(let i=0;i<420;i++){
    const x=rr(-5,48),z=rr(-6.4,7);if(Math.abs(z)<1.9||(x<10.5&&z<-1.2))continue;
    const h=rr(.1,.22),color=pick([0x7fa56e,0x86ad74,0x9dbb78]),turn=rr(0,3.1);
    for(const lean of [-.4,0,.4])near.cone.add([x,h/2-.02,z],[.016,h*(lean?.85:1),.016],color,turn,lean); // three splayed blades
  }

  // --- Sky objects ------------------------------------------------------------
  for(let i=0;i<8;i++){
    const x=-170+i*48+rr(-12,12),y=rr(30,66),s=rr(.8,1.4);
    cloudBatch.add([x,y,-210],[12*s,2.6*s,3],0xffffff);cloudBatch.add([x+7*s,y+1.4*s,-209],[8*s,2.2*s,3],0xffffff);cloudBatch.add([x-6*s,y-.8*s,-209],[7*s,1.8*s,3],0xffffff);
  }
  const sun=new T.Mesh(new T.SphereGeometry(7.5,28,18),new T.MeshBasicMaterial({color:new T.Color(1.9,1.45,.8),fog:false}));sun.position.set(-62,40,-230);sun.name='VenueSun';g.add(sun);

  for(const b of Object.values(near))b.build(g);for(const b of Object.values(far))b.build(g);
  const clouds=cloudBatch.build(g);clouds.material=new T.MeshBasicMaterial({color:new T.Color(1.0,.92,.8),fog:false}); // unlit, so they stay pale
  for(const m of ridges){m.castShadow=false;m.receiveShadow=false;}
  const sceneryStyleReport=paintedDetails?applyPaintedScenery(g):{meshes:0,preset:'current'};
  return {group:g,water,ridges,clouds,sun,rackedBikes,zones:VENUE_ZONES,sceneryStyle,sceneryStyleReport};
}
