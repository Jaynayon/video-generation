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
import {applyPaintedScenery} from './painted-style.js';
import {addTree,addTreeClump,addRidgePines} from '../environments/vegetation/trees.js';
import {addReeds,addGrassTufts} from '../environments/vegetation/shore-plants.js';
import {RIDGES,ridgeHeight,addLakesideWaterAndLand,addLakesideRidges} from '../environments/terrain/lakeside.js';
import {addTownHouse,addTownHouseAttic,addChurchAndTower,addWaterTower,addBoathouse} from '../environments/buildings/lakeside-buildings.js';
import {
  addBarrier,addFeatherFlag,addTent,addBunting,addPole,addRidgePylons,
  addSwimExitArch,addLifeguardChair,addParasol,addRackRail,addRoadDash,addFinishArch,addBleachers,addTransitionCrates,
} from '../environments/structures/lakeside-race-course.js';
import {addSwimBuoys,addJetty} from '../environments/waterfront/lakeside-dressing.js';
import {addSailboats,addRowboats} from '../props/watercraft.js';
import {buildRackedBike} from '../props/sports-equipment/racked-bike.js';
import {addLakesideClouds,addLakesideSun} from '../environments/sky/lakeside-sky.js';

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

  // --- Water, shore and terrain ------------------------------------------------
  const {water,shorePoints}=addLakesideWaterAndLand({T,group:g,plane});
  const ridges=addLakesideRidges({T,group:g});
  addRidgePines(far,{ridges:RIDGES,ridgeHeight,rr,pick});
  addRidgePylons(far,ridgeHeight,RIDGES[1]);

  // --- Vegetation families -----------------------------------------------------
  const clump=(b,cx,cz,n,spread,kinds,s0,s1)=>addTreeClump(b,cx,cz,n,spread,kinds,s0,s1,{pick,rr,greens:GREENS});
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
  for(let x=-150;x<=160;x+=3.4)if(rng()<.55)addTree(far,rng()<.7?'poplar':'round',x+rr(-.6,.6),-47.2+rr(-.5,.5),rr(1.9,2.8),0,{pick,greens:GREENS});
  for(let i=0;i<120;i++)addTree(far,pick(['round','round','pine','poplar','bush']),rr(-150,160),rr(-49,-65),rr(1.6,3.0),0,{pick,greens:GREENS});

  // --- Town on the far shore ---------------------------------------------------
  for(const z of [-49.5,-54,-59])for(let x=-70;x<=95;x+=6.6){
    if(rng()<.22)continue;
    const w=rr(3.2,5.6),d=rr(3.2,5),h=rr(2.6,4.8),hx=x+rr(-1.4,1.4),hz=z+rr(-1,1),turned=rng()<.5,rh=rr(1.3,2.1);
    const wallColor=pick(WALLS),roofColor=pick(ROOFS);
    addTownHouse(far,{w,d,h,x:hx,z:hz,turned,roofHeight:rh,wallColor,roofColor,paintedDetails});
    if(rng()<.4)addTownHouseAttic(far,{x:hx,z:hz,w,h,roofHeight:rh,chimneyColor:0xc9a58a});
  }
  addChurchAndTower(far);
  addWaterTower(far);

  // --- On the lake: sailboats, swim buoys, jetty and rowboats -----------------
  addSailboats(far,C);
  addSwimBuoys(near,C);
  addJetty(near,0xb98a62);
  addRowboats(near,C);
  // Reeds in clusters along the back shore.
  addReeds({shorePoints,near,rng,rr,pick});
  // Boathouse by the jetty.
  addBoathouse(near,{roofColor:C.coral,teal:C.teal,ink:C.ink});

  // --- Race dressing ----------------------------------------------------------
  const barrier=(x,z,color)=>addBarrier(near,x,z,color,C.ink);
  const feather=(x,z,color)=>addFeatherFlag(near,x,z,color,C.ink);
  const tent=(x,z,color)=>addTent(near,x,z,color,C.cream);
  const bunting=(a,b,n)=>addBunting({T,R,group:g,near,a,b,count:n,dress:DRESS});
  const pole=(x,z,h)=>addPole(near,x,z,h,C.ink);

  // Beach: swim exit arch, runner carpet, lifeguard chair, parasols.
  plane(6.2,1.8,0x3f8f9a,[-8.1,.0,0]);
  addSwimExitArch({near,sign,teal:C.teal});
  addLifeguardChair(near,{cream:C.cream,coral:C.coral});
  for(const [x,z,color] of [[-8.3,-6.3,C.gold],[-7.2,-3.4,C.coral]])addParasol(near,x,z,color,{ink:C.ink,cream:C.cream});
  for(const [x,z,color] of [[-10.2,-2.4,C.coral],[-10.4,2.6,C.gold]])feather(x,z,color);

  // Transition: carpet aisle, three rack rows with row signs, back fence, tents, bunting.
  plane(16,2.2,0xdd8a68,[2.9,.004,0]);
  const pitch=.62*bikeScale,perRow=24,x0=-2.4,barY=1.0*bikeScale,metal=R.material(0xcdd8d4,.5,.3);let rackedBikes=0;
  ['D','E','F','G','H'].forEach((name,row)=>{
    const z=-1.75-row*1.7,x1=x0+(perRow-1)*pitch;
    addRackRail({R,group:g,x0,x1,barY,z,metal});
    if(bikes)for(let i=0;i<perRow;i++){
      if(rng()<.12)continue; // a few empty slots
      const dir=i%2?1:-1,bike=buildRackedBike(bikeScale);bike.position.set(x0+i*pitch,0,z+dir*.17*bikeScale);bike.rotation.y=dir>0?-Math.PI/2:Math.PI/2;g.add(bike);rackedBikes++;
    }
    pole(x0-.8,z,2.5);sign('ROW '+name,[x0-.8,2.5,z+.02],{w:1.0,h:.34});
  });
  for(let i=0;i<8;i++)barrier(-3.2+i*2.0,-10.4,DRESS[i%4]);
  sign('LAKESIDE TRI',[2.8,.56,-10.36],{w:1.8,h:.45,bg:C.ink});sign('TRISCRIPT',[-1.2,.56,-10.36],{w:1.8,h:.45,bg:C.coral});
  tent(-1.2,-11.0,C.cream);tent(7.4,-10.9,C.coral);
  for(const x of [-4.4,3,10.4])pole(x,-10.4,3.4);
  bunting([-4.4,3.35,-10.4],[3,3.35,-10.4],15);bunting([3,3.35,-10.4],[10.4,3.35,-10.4],15);
  addTransitionCrates(near,{teal:C.teal,water:0x3f8f9a});

  // Road and finish chute.
  plane(31,3.4,C.road,[25.5,.006,0]);plane(13,3.4,0xe07a5a,[33.5,.012,0]);
  for(let x=11;x<26.5;x+=1.6)addRoadDash(near,x,C.cream);
  for(let i=0;i<16;i++)barrier(11.2+i*2.0,-1.95,DRESS[(i+1)%4]);
  sign('LAKESIDE TRI',[19.2,.56,-1.91],{w:1.8,h:.45,bg:C.ink});sign('TRISCRIPT',[29.2,.56,-1.91],{w:1.8,h:.45,bg:C.teal});sign('TRISCRIPT',[37.2,.56,-1.91],{w:1.8,h:.45,bg:C.coral});
  for(let i=0;i<9;i++)feather(11.5+i*3.6,-3.3,DRESS[i%3]);
  addFinishArch({near,sign,coral:C.coral,ink:C.ink});
  for(const x of [26,30,34])pole(x,-1.95,3.0);
  bunting([26,2.95,-1.95],[30,2.95,-1.95],9);bunting([30,2.95,-1.95],[34,2.95,-1.95],9);
  addBleachers(near);
  tent(40.5,-5.6,C.gold);tent(24.8,-5.0,C.teal);tent(32.5,8.6,C.cream);tent(22,8.2,C.coral);
  for(let i=0;i<5;i++)feather(20+i*4.4,7.2,DRESS[(i+1)%3]);
  if(crowd){
    R.addCrowd(g,{count:36,z:-2.45,centerX:25,spacing:.42});
    [[-3.9,.78],[-4.5,1.38],[-5.1,1.98]].forEach(([z,y],i)=>R.addCrowd(g,{count:[13,15,11][i],z,baseY:y,centerX:31+[.1,-.15,.2][i],spacing:[.47,.4,.55][i]})); // uneven spacing, so the tiers do not line up into columns
    R.addCrowd(g,{count:14,z:-10.9,centerX:3.4,spacing:.5});
  }

  // Grass tufts near the course, clear of the carpets and road.
  addGrassTufts({near,rr,pick});

  // --- Sky objects ------------------------------------------------------------
  addLakesideClouds(cloudBatch,rr);
  const sun=addLakesideSun(T,g);

  for(const b of Object.values(near))b.build(g);for(const b of Object.values(far))b.build(g);
  const clouds=cloudBatch.build(g);clouds.material=new T.MeshBasicMaterial({color:new T.Color(1.0,.92,.8),fog:false}); // unlit, so they stay pale
  for(const m of ridges){m.castShadow=false;m.receiveShadow=false;}
  const sceneryStyleReport=paintedDetails?applyPaintedScenery(g):{meshes:0,preset:'current'};
  return {group:g,water,ridges,clouds,sun,rackedBikes,zones:VENUE_ZONES,sceneryStyle,sceneryStyleReport};
}
