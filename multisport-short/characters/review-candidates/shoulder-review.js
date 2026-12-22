import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {buildBike} from '../../animations/cycling/bikes.js';
import {addBikeOutline,addCharacterOutline} from '../outlines.js';

const [baseline,candidate]=await Promise.all([
  new GLTFLoader().loadAsync('/characters/seamless-mara.glb'),
  new GLTFLoader().loadAsync('/characters/review-candidates/mara-broader-shoulders-v1.glb'),
]);
const scene=new THREE.Scene();scene.background=new THREE.Color(0xf0e7d5);
scene.add(new THREE.HemisphereLight(0xfff0d8,0x8faaa0,2.2));
for(const [color,intensity,x,y,z] of [[0xffdfb0,2.7,3,5,4],[0xb6e9ed,1.25,-4,3,-3]]){
  const light=new THREE.DirectionalLight(color,intensity);light.position.set(x,y,z);scene.add(light);
}
const baselineRoot=baseline.scene,candidateRoot=candidate.scene;
addCharacterOutline(baselineRoot);addCharacterOutline(candidateRoot);
scene.add(baselineRoot,candidateRoot);
const bike=buildBike('road');addBikeOutline(bike.group);bike.group.visible=false;scene.add(bike.group);
const camera=new THREE.PerspectiveCamera(27,720/450,.1,30);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(720,450);renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const sheet=document.createElement('canvas');sheet.width=1440;sheet.height=1510;
const ctx=sheet.getContext('2d');ctx.fillStyle='#f0e7d5';ctx.fillRect(0,0,sheet.width,sheet.height);
const views=[
  {name:'Front',position:[5.4,1.05,0],target:[0,1.05,0]},
  {name:'Three-quarter',position:[4.4,1.35,4.4],target:[0,1.05,0]},
];
window.captureShoulderReview=()=>{
  ctx.fillStyle='#243d45';ctx.font='bold 28px Arial';ctx.fillText('SHOULDER DEFAULT REVIEW',24,38);
  const columns=[{root:baselineRoot,label:'CURRENT APPROVED MODEL'},{root:candidateRoot,label:'BROADER SHOULDER CANDIDATE V1'}];
  for(let col=0;col<columns.length;col++){
    const x=col*720;
    ctx.fillStyle='#243d45';ctx.fillRect(x,54,720,36);ctx.fillStyle='#fff4e0';ctx.font='bold 18px Arial';ctx.fillText(columns[col].label,x+16,79);
    columns[col].root.visible=true;
    for(let row=0;row<views.length;row++){
      baselineRoot.visible=columns[col].root===baselineRoot;
      candidateRoot.visible=columns[col].root===candidateRoot;
      const view=views[row];camera.position.set(...view.position);camera.lookAt(...view.target);camera.updateProjectionMatrix();
      renderer.render(scene,camera);ctx.drawImage(renderer.domElement,x,row*475+100,720,450);
      ctx.fillStyle='rgba(36,61,69,.9)';ctx.fillRect(x,row*475+100,160,28);
      ctx.fillStyle='#fff4e0';ctx.font='bold 15px Arial';ctx.fillText(view.name.toUpperCase(),x+10,row*475+120);
    }
  }
  baselineRoot.visible=false;candidateRoot.visible=false;bike.group.visible=true;
  camera.position.set(0,1.0,4.7);camera.lookAt(0,.55,0);camera.updateProjectionMatrix();renderer.render(scene,camera);
  ctx.fillStyle='#243d45';ctx.fillRect(0,1050,1440,36);ctx.fillStyle='#fff4e0';ctx.font='bold 18px Arial';ctx.fillText('SHARED BIKE OUTLINE',16,1075);
  ctx.drawImage(renderer.domElement,360,1090,720,450);
  baselineRoot.visible=true;candidateRoot.visible=true;bike.group.visible=false;
  return sheet.toDataURL('image/png');
};
window.shoulderReviewReady=true;
