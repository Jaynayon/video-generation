// Video 004 look layer: chapter lighting, sky, background depth and the per-shot camera table.
// It carries the look approved on the X-sequence test (x-test/look-frame-t6-v2.png) into the film.
// The staging, action and timing of each shot stay in gate3-film.js.

// Which light each shot sits in. Swim is a teal dawn, the wetsuit section early morning,
// transition gold, the run and finish coral, the bonus scene dusk.
export function lightMode(id){
  if(id==='H1'||id[0]==='P')return 'dawn';
  if(id[0]==='W')return 'morning';
  if(id[0]==='X'||id==='H2')return 'gold';
  if(id[0]==='R'||id[0]==='F')return 'coral';
  return 'dusk';
}

// Colours are linear and pass through the scene's tone mapping. sky is [horizon, middle, top].
const MODES={
  dawn:{hemi:[0xcfe3e6,0x7fb3b0,1.0],key:[0xffd2b0,2.2],rim:[0xffc0a0,2.6],fill:[0x9fd0e0,.6],
    sky:['1.0,0.62,0.50','0.60,0.74,0.80','0.20,0.48,0.58'],water:0x2a94a2,hill:[0x7fa9a4,0x6a9a98],cloud:0xffd9cc},
  morning:{hemi:[0xf4e2c4,0xc9a57a,1.0],key:[0xffc58a,2.9],rim:[0xffd49a,2.5],fill:[0xbfe3ea,.55],
    sky:['1.0,0.70,0.42','0.86,0.82,0.68','0.36,0.64,0.70'],water:0x2ba3aa,hill:[0xa8c9a4,0x8fb894],cloud:0xffe9cf},
  gold:{hemi:[0xffdcae,0xe39a66,1.05],key:[0xffb469,3.5],rim:[0xffd08a,2.6],fill:[0xbfe3ea,.5],
    sky:['1.0,0.56,0.24','1.0,0.72,0.38','0.34,0.64,0.70'],water:0x2ba9ad,hill:[0xa8c9a4,0x8fb894],cloud:0xffe6c8},
  coral:{hemi:[0xffd2b4,0xe08a66,1.0],key:[0xff9a62,3.3],rim:[0xffc27a,2.8],fill:[0xb9d3ee,.55],
    sky:['1.0,0.46,0.30','0.99,0.66,0.46','0.38,0.55,0.70'],water:0x2ba9ad,hill:[0xb9bf96,0x9fb08c],cloud:0xffd8be},
  dusk:{hemi:[0xe2c8dc,0xb98f86,.95],key:[0xff9470,2.4],rim:[0xffb98a,2.2],fill:[0xa9b9e8,.7],
    sky:['0.98,0.50,0.42','0.62,0.52,0.72','0.18,0.26,0.46'],water:0x2a8f9c,hill:[0x8f9fa4,0x7b8f98],cloud:0xf2c4c8},
};
// Light directions for cameras that look from +z toward -z: a low key from camera-left,
// a rim from the sun's side behind the subject, and a cool fill from the right.
const OFFSETS={key:[-4.5,3.0,5.5],rim:[-3.5,3.2,-6],fill:[5,1.6,2.5]};

export function createLook(R){
  const T=R.THREE,V=(x,y,z)=>new T.Vector3(x,y,z),skyCache=new Map();
  function skyMaterial(mode){
    if(!skyCache.has(mode)){
      const [low,mid,high]=MODES[mode].sky;
      skyCache.set(mode,new T.ShaderMaterial({depthTest:false,depthWrite:false,
        vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.999,1.0);}',
        fragmentShader:`varying vec2 uv0;void main(){
          vec3 low=vec3(${low}),mid=vec3(${mid}),high=vec3(${high});
          vec3 c=mix(low,mid,smoothstep(0.10,0.42,uv0.y));c=mix(c,high,smoothstep(0.44,1.0,uv0.y));
          gl_FragColor=vec4(c,1.0);}`}));
    }
    return skyCache.get(mode);
  }
  // Sets the scene's lights and sky for a mode. Safe to call on any frame; it does nothing if the mode is unchanged.
  function applyLight(ctx,mode,focus=[0,1,0]){
    if(ctx.lightMode===mode)return;
    const m=MODES[mode],s=ctx.scene,hemi=s.children.find(o=>o.isHemisphereLight),[key,rim,fill]=s.children.filter(o=>o.isDirectionalLight);
    hemi.color.set(m.hemi[0]);hemi.groundColor.set(m.hemi[1]);hemi.intensity=m.hemi[2];
    for(const [light,name] of [[key,'key'],[rim,'rim'],[fill,'fill']]){
      light.color.set(m[name][0]);light.intensity=m[name][1];
      light.position.set(focus[0]+OFFSETS[name][0],focus[1]+OFFSETS[name][1],focus[2]+OFFSETS[name][2]);light.target.position.set(...focus);s.add(light.target);
    }
    if(!ctx.lightMode){const cam=key.shadow.camera;cam.left=-8;cam.right=8;cam.top=8;cam.bottom=-8;cam.far=40;cam.updateProjectionMatrix();key.shadow.mapSize.set(4096,4096);}
    s.userData.background.material=skyMaterial(mode);
    const water=s.getObjectByName('WaterSurface');if(water)water.material.color.set(m.water);
    for(const cloud of ctx.lookClouds||[])cloud.material.color.set(m.cloud);
    for(const [i,hill] of (ctx.lookHills||[]).entries())hill.material.color.set(m.hill[i%2]);
    ctx.lightMode=mode;
  }
  // Two hill layers and a line of trees behind the set, so low cameras see depth instead of a bare horizon.
  function addDepth(ctx,{trees=true,z=-7.5}={}){
    ctx.lookHills=[];
    for(const [dz,y,amp,phase] of [[-.6,1.5,.5,1.2],[0,.85,.35,0]]){
      const hill=R.hillLayer(ctx.scene,z+dz,y,0xa8c9a4,amp,phase);hill.material=hill.material.clone();hill.scale.x=2.4;hill.castShadow=false;hill.receiveShadow=false;ctx.lookHills.push(hill);
    }
    if(trees)for(let i=0;i<14;i++)R.addTree(ctx.scene,-9+i*1.4+(i%3)*.2,z+.9,i+2,1.25+(i%3)*.2);
  }
  return {applyLight,addDepth,MODES};
}

// Per-shot camera: position, target, lens, depth of field, and one simple move.
// move.dp and move.dt are the total travel of the camera and its target across the shot;
// the listed position is the shot's midpoint. Shots whose camera is driven in updateShot
// (X1's crane, P4's close view, B2's pull-back) still read their base position from here.
export const SHOT_LOOK={
  H1:{cam:[3.1,1.0,4.2],target:[.3,.95,.1],fov:30,aperture:.0008,move:{dp:[-.35,0,-.45]}},            // waterline, slow push-in
  H2:{cam:[3.4,.7,3.6],target:[0,1.15,0],fov:38,aperture:.0005,move:{dp:[.3,0,-.2]}},                  // low three-quarter front
  P1:{cam:[3.0,.95,4.2],target:[0,.9,-.3],fov:36,aperture:.0004,move:{dp:[-.4,0,-.4]}},              // wide and low over the water
  P2:{cam:[2.2,.92,3.6],target:[0,.9,0],fov:34,aperture:.0008},                                        // inside the pack at the waterline
  P3:{cam:[2.5,.98,3.2],target:[.75,.95,.1],fov:26,aperture:.0012,move:{dp:[-.2,0,-.3]}},                // close on the head
  P4:{cam:[3.8,2.6,5.6],target:[.1,.8,0],fov:34,aperture:.0003,move:{dp:[.3,-.3,0]}},                  // high wide at the field's edge
  W1:{cam:[2.8,.9,5.4],target:[-.1,.95,0],fov:36,aperture:.0003},                                      // low medium-wide, static for the topple
  W2:{cam:[4.2,1.15,3.8],target:[-.05,1.2,0],fov:34,aperture:.0005,move:{dp:[.35,0,.2]}},              // front, tracking backwards
  W3:{cam:[2.3,1.2,4.4],target:[-.35,1.15,0],fov:32,aperture:.0008,move:{dp:[-.3,0,-.5]}},              // medium, slow push-in
  W4:{cam:[4.4,1.0,3.2],target:[-.2,1.2,0],fov:36,aperture:.0005,move:{dp:[.3,0,.15]}},                // front tracking out of the water
  X1:{cam:[0,4.4,8],target:[0,.85,0],fov:42,aperture:.0002},                                           // crane, driven in updateShot
  X2:{cam:[2.0,.75,5.0],target:[0,1.15,0],fov:38,aperture:.0004},                                      // low, with the orbit from updateShot
  X3:{cam:[2.8,1.0,5.2],target:[.15,1.15,-.2],fov:36,aperture:.0005,move:{dp:[-.25,0,-.3]}},           // low medium, sign above
  X4:{cam:[3.4,.85,4.6],target:[.5,1.1,-.1],fov:38,aperture:.0005,move:{dp:[.4,0,0],dt:[.4,0,0]}},    // low three-quarter tracking
  R1:{cam:[3.0,.8,5.0],target:[.1,1.1,0],fov:36,aperture:.0004,move:{dp:[-.5,.1,-.5]}},                // low side, slow move in
  R2:{cam:[2.4,.8,5.4],target:[0,1.05,0],fov:34,aperture:.0004,move:{dp:[.25,0,0]}},                    // low, legs prominent
  R3:{cam:[4.2,1.1,3.0],target:[0,1.2,0],fov:34,aperture:.0006,move:{dp:[.4,0,.3]}},                   // front three-quarter, dolly back
  F1:{cam:[5.0,.9,2.4],target:[-1.1,1.35,.1],fov:38,aperture:.0004,move:{dp:[-.3,0,0]}},                // low wide in the chute
  F2:{cam:[1.2,1.0,4.8],target:[-1.2,1.0,-.3],fov:34,aperture:.0005,move:{dp:[.3,0,0],dt:[.3,0,0]}},   // side tracking along the barrier
  F3:{cam:[6.9,.6,1.2],target:[2.3,1.35,-.15],fov:40,aperture:.0005,move:{dp:[-.4,0,0]}},                 // low front at the line
  B1:{cam:[2.6,.9,5.2],target:[.3,.85,.1],fov:34,aperture:.0006,move:{dp:[-.2,0,-.2]}},                // low medium on the bench
  B2:{cam:[2.8,1.1,5.6],target:[.45,.9,.2],fov:35,aperture:.0005},                                     // pull-back, driven in updateShot
};
