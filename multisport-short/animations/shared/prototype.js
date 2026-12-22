import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
r.setSize(1800,760);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;
document.body.appendChild(r.domElement);
const gltf=await new GLTFLoader().loadAsync('/characters/seamless-mara.glb');
for(let i=0;i<3;i++){
 const scene=new T.Scene();scene.background=new T.Color(0x687e7b);
 scene.add(new T.HemisphereLight(0xffe6ca,0xa7cbd2,1.8));
 const key=new T.DirectionalLight(0xffd5a0,2.5);key.position.set(3,4,3);scene.add(key);
 const rim=new T.DirectionalLight(0xa9e9ff,1.3);rim.position.set(-3,2,-3);scene.add(rim);
 const athlete=clone(gltf.scene);scene.add(athlete);
 const mixer=new T.AnimationMixer(athlete);
 mixer.clipAction(gltf.animations.find(c=>c.name===['run','swim','cycle'][i])).play();mixer.setTime(.5);
 const camera=new T.PerspectiveCamera(34,600/760,.1,50);
 camera.position.set(2.1,1.1,4.4);camera.lookAt(0,0,0);
 r.setScissorTest(true);r.setViewport(i*600,0,600,760);r.setScissor(i*600,0,600,760);r.render(scene,camera);
}
r.getContext().finish();
window.prototypeImage=()=>r.domElement.toDataURL('image/png');
window.clayReady=true;
