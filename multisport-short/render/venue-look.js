// Look frame for the proposed shared lakeside venue (venue.js). Stills only.
// ?view=establishing|beach|transition|finish shows one view; window.venueLook.sheet() draws all four.
// The light here is the "morning" setup from Video 004's look layer, copied for this page only.
// If the venue is approved, the five light setups should move into render/ and be shared.
import * as R from './runtime.js';
import {buildVenue} from './venue.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {BokehPass} from 'three/addons/postprocessing/BokehPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';

const T=R.THREE,{W,H,C}=R,params=new URLSearchParams(location.search);
const css=hex=>'#'+new T.Color(hex).getHexString();

const VIEWS={
  establishing:{label:'Establishing, crane over transition',cam:[4,9,18],target:[2.5,.4,-14],fov:44,focus:[3,0,-2],aperture:.00012},
  beach:{label:'Swim exit, low camera',cam:[-1.6,.95,3.8],target:[-6.0,1.3,-.8],fov:40,focus:[-5.2,0,0],aperture:.0004},
  transition:{label:'Transition, low camera',cam:[5.6,.95,5.0],target:[2.6,1.2,-.3],fov:36,focus:[2.6,0,0],aperture:.0004},
  finish:{label:'Finish line, through the arch',cam:[39.5,.6,1.2],target:[33.2,1.9,-.2],fov:44,focus:[33.2,0,0],aperture:.0004},
};

const ctx=R.setupScene({cameraPosition:VIEWS.establishing.cam,target:VIEWS.establishing.target,fov:42,exposure:1.15});
const {scene,camera}=ctx;camera.far=600;camera.updateProjectionMatrix();
const venue=buildVenue(scene,{sceneryStyle:'current'}); // preserve the approved look-frame reference

// Morning light: warm low key from camera-left, rim from the sun's side, cool fill, haze toward the horizon.
const hemi=scene.children.find(o=>o.isHemisphereLight),[key,rim,fill]=scene.children.filter(o=>o.isDirectionalLight);
hemi.color.set(0xf4e2c4);hemi.groundColor.set(0xc9a57a);hemi.intensity=1.0;
key.color.set(0xffc58a);key.intensity=2.9;rim.color.set(0xffd49a);rim.intensity=2.5;fill.color.set(0xbfe3ea);fill.intensity=.55;
const OFFSETS=new Map([[key,[-4.5,3.0,5.5]],[rim,[-3.5,3.2,-6]],[fill,[5,1.6,2.5]]]);
{const cam=key.shadow.camera;cam.left=-16;cam.right=16;cam.top=16;cam.bottom=-16;cam.far=60;cam.updateProjectionMatrix();key.shadow.mapSize.set(4096,4096);}
function aimLights(focus){for(const [light,o] of OFFSETS){light.position.set(focus[0]+o[0]*2,focus[1]+o[1]*2,focus[2]+o[2]*2);light.target.position.set(...focus);scene.add(light.target);}}
scene.fog=new T.Fog(new T.Color(.90,.80,.64),20,300);
scene.userData.background.material=new T.ShaderMaterial({depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.999,1.0);}',
  fragmentShader:`varying vec2 uv0;void main(){
    vec3 low=vec3(1.0,0.72,0.46),mid=vec3(0.86,0.82,0.68),high=vec3(0.36,0.64,0.70);
    vec3 c=mix(low,mid,smoothstep(0.10,0.42,uv0.y));c=mix(c,high,smoothstep(0.44,1.0,uv0.y));gl_FragColor=vec4(c,1.0);}`});

// One Mara per zone for scale.
const maras={
  beach:R.addPerson(ctx,'mara',{pose:'run',phase:.3,position:[-5.2,0,0],gear:'swim'}),
  transition:R.addPerson(ctx,'mara',{pose:'run',phase:.58,position:[2.6,0,0],gear:'run'}),
  finish:R.addPerson(ctx,'mara',{pose:'run',phase:.3,position:[33.2,0,0],gear:'run',celebrate:true,expression:'happy'}),
};

const target=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4});
const composer=new EffectComposer(R.renderer,target),renderPass=new RenderPass(scene,camera),bokeh=new BokehPass(scene,camera,{focus:6,aperture:.0003,maxblur:.008});
// The chain must end with OutputPass, or the picture renders dark and oversaturated.
composer.addPass(renderPass);if(params.get('bokeh')!=='0')composer.addPass(bokeh);composer.addPass(new OutputPass());composer.setSize(W,H);

const screen=document.createElement('canvas');screen.width=W;screen.height=H;const s2=screen.getContext('2d');
function render(name='establishing',override={}){
  const v={...VIEWS[name],...override};
  camera.position.set(...v.cam);camera.fov=v.fov;camera.updateProjectionMatrix();camera.lookAt(...v.target);aimLights(v.focus);
  for(const [zone,m] of Object.entries(maras))m.visible=name==='establishing'?zone==='transition':zone===name;
  scene.updateMatrixWorld(true);
  bokeh.uniforms.focus.value=camera.position.distanceTo(new T.Vector3(v.focus[0],1,v.focus[2]));bokeh.uniforms.aspect.value=camera.aspect;bokeh.uniforms.aperture.value=v.aperture;
  bokeh.uniforms.nearClip.value=camera.near;bokeh.uniforms.farClip.value=camera.far;
  R.renderer.toneMappingExposure=scene.userData.exposure;composer.render(1/24);
  s2.clearRect(0,0,W,H);s2.drawImage(R.renderer.domElement,0,0,W,H);return screen;
}
function sheet(names=Object.keys(VIEWS),tile=540){
  const th=tile*H/W,label=40,c=document.createElement('canvas');c.width=names.length*tile;c.height=th+label;const g=c.getContext('2d');
  g.fillStyle=css(C.ink);g.fillRect(0,0,c.width,c.height);
  names.forEach((name,i)=>{render(name);g.drawImage(screen,i*tile,label,tile,th);g.fillStyle=css(C.cream);g.font='600 24px "Trebuchet MS", Arial, sans-serif';g.textBaseline='middle';g.fillText(VIEWS[name].label,i*tile+12,label/2);});
  return c;
}
const show=canvas=>{canvas.id='view';canvas.style.cssText='position:fixed;left:0;top:0;height:auto;width:auto;max-height:100vh;max-width:100vw;z-index:9';document.getElementById('view')?.remove();document.body.appendChild(canvas);return [canvas.width,canvas.height];};
const post=async(canvas,name)=>{const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));const res=await fetch('/__save/'+name,{method:'POST',body:blob});return res.status+' '+blob.size;};
R.renderer.domElement.style.display='none';document.body.appendChild(screen);
render(params.get('view')||'establishing');
window.venueLook={views:Object.keys(VIEWS),venue,scene,camera,render:(name,override)=>{render(name,override);return show(screen);},
  sheet:(names,tile)=>{const c=sheet(names,tile);window.venueLook.lastSheet=c;return show(c);},
  save:name=>post(screen,name),saveSheet:name=>post(window.venueLook.lastSheet,name),info:()=>R.renderer.info.render};
document.title='venue-look ready';
