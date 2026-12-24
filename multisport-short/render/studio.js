// A dark product studio for hero shots of an object (first used for the bike in Video 005): a near-black backdrop,
// a dark floor with a pool of light, palette-coloured edge lights, and a small light that sweeps along the subject
// the way a highlight travels over a car in a commercial.
// setLevel(0) is the tease (edge glints and the sweep only); setLevel(1) is lights on. setSweep moves the highlight.
import * as R from './runtime.js';
const T=R.THREE,C=R.C;
export function buildStudio(ctx,{focus=[0,.55,0]}={}){
  const scene=ctx.scene,g=new T.Group();g.name='Studio';scene.add(g);
  scene.userData.background.material=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uLevel:{value:0}},
    vertexShader:'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.999,1.0);}',
    fragmentShader:`uniform float uLevel;varying vec2 uv0;void main(){
      float glow=smoothstep(0.75,0.0,distance(uv0,vec2(0.5,0.46)));
      vec3 dark=vec3(0.012,0.022,0.028),lit=mix(vec3(0.02,0.045,0.055),vec3(0.085,0.20,0.215),glow);
      gl_FragColor=vec4(mix(dark,lit,uLevel),1.0);}`});
  const floor=new T.Mesh(new T.CircleGeometry(30,64),new T.MeshStandardMaterial({color:0x04090b,roughness:.85,metalness:0}));
  floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;g.add(floor);
  // The scene's own lights (from setupScene) are re-used so shadows keep working.
  const hemi=scene.children.find(o=>o.isHemisphereLight),[key,rim,fill]=scene.children.filter(o=>o.isDirectionalLight);
  hemi.color.set(0x9fc4cc);hemi.groundColor.set(0x0a1418);
  key.color.set(0xfff0dc);key.position.set(focus[0]+2.2,focus[1]+4.2,focus[2]+3.0);key.target.position.set(...focus);scene.add(key.target);
  rim.color.set(C.teal);rim.position.set(focus[0]-3.5,focus[1]+1.6,focus[2]-3.5);rim.target.position.set(...focus);scene.add(rim.target);
  fill.color.set(C.coral);fill.position.set(focus[0]+3.8,focus[1]+1.0,focus[2]-3.0);fill.target.position.set(...focus);scene.add(fill.target);
  const pool=new T.SpotLight(0xffe8c8,0,12,.5,.8,1.2);pool.position.set(focus[0],focus[1]+5,focus[2]+.5);pool.target.position.set(focus[0],0,focus[2]);g.add(pool,pool.target);
  const sweep=new T.PointLight(0xffffff,0,2.6,1.6);g.add(sweep);
  function setLevel(k){
    hemi.intensity=.1+.45*k;key.intensity=.3+2.7*k;rim.intensity=1.8+.7*k;fill.intensity=1.0+.55*k;pool.intensity=40*k;
    scene.userData.background.material.uniforms.uLevel.value=k;
  }
  // position is a world point near the subject's surface; strength 0 switches the highlight off.
  function setSweep(position,strength=1){sweep.position.set(...position);sweep.intensity=9*strength;}
  setLevel(1);
  return {group:g,floor,setLevel,setSweep,lights:{hemi,key,rim,fill,pool,sweep}};
}
