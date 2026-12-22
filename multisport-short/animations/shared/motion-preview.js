import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
r.setSize(720,900);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;
document.body.appendChild(r.domElement);
const scene=new T.Scene();scene.background=new T.Color(0x687e7b);
scene.add(new T.HemisphereLight(0xffe6ca,0xa7cbd2,1.8));
const key=new T.DirectionalLight(0xffd5a0,2.5);key.position.set(3,4,3);scene.add(key);
const rim=new T.DirectionalLight(0xa9e9ff,1.3);rim.position.set(-3,2,-3);scene.add(rim);
const g=await new GLTFLoader().loadAsync('/characters/seamless-mara.glb');scene.add(g.scene);
const mixer=new T.AnimationMixer(g.scene);let action;
const cam=new T.PerspectiveCamera(34,720/900,.1,50);cam.position.set(2.1,1.1,4.4);cam.lookAt(0,0,0);
window.motionFrame=(name,t)=>{
 if(!action||action.getClip().name!==name){
  mixer.stopAllAction();action=mixer.clipAction(T.AnimationClip.findByName(g.animations,name));action.play();
 }
 mixer.setTime(t);r.render(scene,cam);r.getContext().finish();return r.domElement.toDataURL('image/jpeg',.95);
};
window.clayReady=true;
