// Shared light setups for multisport films: five times of day, each with a warm key, a rim from
// the sun's side, a cool fill, a sky gradient and a haze colour. Moved here from Video 004's
// look layer so every film and the shared venue (venue.js) use the same light.
// Colours are linear and pass through the scene's tone mapping. sky is [horizon, middle, top].
export const LIGHT_MODES={
  dawn:{hemi:[0xcfe3e6,0x7fb3b0,1.0],key:[0xffd2b0,2.2],rim:[0xffc0a0,2.6],fill:[0x9fd0e0,.6],
    sky:['1.0,0.62,0.50','0.60,0.74,0.80','0.20,0.48,0.58'],haze:[.80,.72,.70],water:0x2a94a2,hill:[0x7fa9a4,0x6a9a98],cloud:0xffd9cc},
  morning:{hemi:[0xf4e2c4,0xc9a57a,1.0],key:[0xffc58a,2.9],rim:[0xffd49a,2.5],fill:[0xbfe3ea,.55],
    sky:['1.0,0.70,0.42','0.86,0.82,0.68','0.36,0.64,0.70'],haze:[.90,.80,.64],water:0x2ba3aa,hill:[0xa8c9a4,0x8fb894],cloud:0xffe9cf},
  gold:{hemi:[0xffdcae,0xe39a66,1.05],key:[0xffb469,3.5],rim:[0xffd08a,2.6],fill:[0xbfe3ea,.5],
    sky:['1.0,0.56,0.24','1.0,0.72,0.38','0.34,0.64,0.70'],haze:[.98,.70,.42],water:0x2ba9ad,hill:[0xa8c9a4,0x8fb894],cloud:0xffe6c8},
  coral:{hemi:[0xffd2b4,0xe08a66,1.0],key:[0xff9a62,3.3],rim:[0xffc27a,2.8],fill:[0xb9d3ee,.55],
    sky:['1.0,0.46,0.30','0.99,0.66,0.46','0.38,0.55,0.70'],haze:[.98,.62,.44],water:0x2ba9ad,hill:[0xb9bf96,0x9fb08c],cloud:0xffd8be},
  dusk:{hemi:[0xe2c8dc,0xb98f86,.95],key:[0xff9470,2.4],rim:[0xffb98a,2.2],fill:[0xa9b9e8,.7],
    sky:['0.98,0.50,0.42','0.62,0.52,0.72','0.18,0.26,0.46'],haze:[.76,.52,.58],water:0x2a8f9c,hill:[0x8f9fa4,0x7b8f98],cloud:0xf2c4c8},
};
// Light directions for cameras that look from +z toward -z: a low key from camera-left,
// a rim from the sun's side behind the subject, and a cool fill from the right.
const OFFSETS={key:[-4.5,3.0,5.5],rim:[-3.5,3.2,-6],fill:[5,1.6,2.5]};

export function createLook(R){
  const T=R.THREE,skyCache=new Map(),MODES=LIGHT_MODES;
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
  // Sets the scene's lights, sky and haze for a mode. Safe to call on any frame; it does nothing if the mode is unchanged.
  // haze is the distance at which the haze is complete; pass 0 for a scene with no distant background.
  function applyLight(ctx,mode,focus=[0,1,0],{haze=300}={}){
    if(ctx.lightMode===mode)return;
    const m=MODES[mode],s=ctx.scene,hemi=s.children.find(o=>o.isHemisphereLight),[key,rim,fill]=s.children.filter(o=>o.isDirectionalLight);
    hemi.color.set(m.hemi[0]);hemi.groundColor.set(m.hemi[1]);hemi.intensity=m.hemi[2];
    for(const [light,name] of [[key,'key'],[rim,'rim'],[fill,'fill']]){
      light.color.set(m[name][0]);light.intensity=m[name][1];
      light.position.set(focus[0]+OFFSETS[name][0],focus[1]+OFFSETS[name][1],focus[2]+OFFSETS[name][2]);light.target.position.set(...focus);s.add(light.target);
    }
    if(!ctx.lightMode){const cam=key.shadow.camera;cam.left=-8;cam.right=8;cam.top=8;cam.bottom=-8;cam.far=40;cam.updateProjectionMatrix();key.shadow.mapSize.set(4096,4096);}
    s.userData.background.material=skyMaterial(mode);
    if(haze){if(!s.fog)s.fog=new T.Fog(0xffffff,20,haze);s.fog.color.setRGB(...m.haze);}
    const water=s.getObjectByName('WaterSurface');if(water)water.material.color.set(m.water);
    for(const cloud of ctx.lookClouds||[])cloud.material.color.set(m.cloud);
    for(const [i,hill] of (ctx.lookHills||[]).entries())hill.material.color.set(m.hill[i%2]);
    ctx.lightMode=mode;
  }
  // Tints the shared venue's water, clouds and sun for a mode. The venue is one object moved
  // between scenes, so call this whenever the scene being drawn or its mode changes.
  function tintVenue(venue,mode){
    const m=MODES[mode];venue.water.material.color.set(m.water);venue.water.material.emissive.set(m.water).multiplyScalar(.3); // a little self-colour keeps it teal under warm lightvenue.clouds.material.color.set(m.cloud);
    venue.sun.material.color.set(m.key[0]).multiplyScalar(1.9);
  }
  // Two hill layers and a line of trees behind a set. For films that do not use the shared venue.
  function addDepth(ctx,{trees=true,z=-7.5}={}){
    ctx.lookHills=[];
    for(const [dz,y,amp,phase] of [[-.6,1.5,.5,1.2],[0,.85,.35,0]]){
      const hill=R.hillLayer(ctx.scene,z+dz,y,0xa8c9a4,amp,phase);hill.material=hill.material.clone();hill.scale.x=2.4;hill.castShadow=false;hill.receiveShadow=false;ctx.lookHills.push(hill);
    }
    if(trees)for(let i=0;i<14;i++)R.addTree(ctx.scene,-9+i*1.4+(i%3)*.2,z+.9,i+2,1.25+(i%3)*.2);
  }
  return {applyLight,tintVenue,addDepth,MODES};
}
