import fs from 'node:fs/promises';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {buildBike} from '../../../animations/cycling/bikes.js';
import {createFit} from '../../../animations/cycling/fit.js';

const assetUrl=new URL('./kai-gate2-v4.glb',import.meta.url);
const bytes=await fs.readFile(assetUrl);
const source=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const variants={
  current_mesh_y105:model=>{},
  root_y105:model=>{const mesh=model.getObjectByProperty('isSkinnedMesh',true);mesh.scale.set(1,1,1);model.scale.set(1,1.05,1);},
  root_uniform105:model=>{const mesh=model.getObjectByProperty('isSkinnedMesh',true);mesh.scale.set(1,1,1);model.scale.setScalar(1.05);},
  baseline_unscaled:model=>{const mesh=model.getObjectByProperty('isSkinnedMesh',true);mesh.scale.set(1,1,1);model.scale.set(1,1,1);},
};
const output=[];
for(const [name,apply] of Object.entries(variants)){
  const model=cloneSkeleton(source.scene);apply(model);
  const bike=buildBike('tt');
  const fit=createFit(model,bike);
  let best=null;
  for(let phase=0;phase<360;phase+=5){
    const pose=fit.pose('tt',phase),hand=Math.max(...pose.sides.map(side=>side.handError)),pedal=Math.max(...pose.sides.map(side=>side.pedalError));
    const score=Math.max(hand/(.005*2.1668),pedal/(.001*2.1668));
    if(!best||score<best.score)best={phase,hand,pedal,score};
  }
  output.push({name,best_phase_degrees:best.phase,max_hand_error_m:+best.hand.toFixed(6),max_pedal_error_m:+best.pedal.toFixed(6),normalized_worst_error:+best.score.toFixed(3),pass:best.score<=1});
}
console.log(JSON.stringify(output,null,2));
