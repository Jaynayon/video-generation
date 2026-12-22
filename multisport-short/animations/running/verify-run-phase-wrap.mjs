import * as THREE from 'three';
import {setupRig} from '../shared/mara-static-rig.js';

function makeModel(){
  const root=new THREE.Group(),body=new THREE.Group(),bones=[];
  body.isSkinnedMesh=true;root.add(body);
  const add=(name,parent,position)=>{
    const bone=new THREE.Bone();bone.name=name;bone.position.set(...position);parent.add(bone);bones.push(bone);return bone;
  };
  const pelvis=add('Pelvis',body,[0,0,0]);
  const chest=add('Chest',pelvis,[0,.22,0]);
  const neck=add('Neck',chest,[0,.28,0]);add('Head',neck,[0,.13,0]);
  for(const side of [-1,1]){
    const clavicle=add(`Clavicle${side}`,chest,[0,.20,side*.08]);
    const upper=add(`UpperArm${side}`,clavicle,[0,0,side*.17]);
    const fore=add(`Forearm${side}`,upper,[0,-.28,side*.03]);
    add(`Hand${side}`,fore,[0,-.25,0]);
    const thigh=add(`Thigh${side}`,pelvis,[0,-.08,side*.11]);
    const shin=add(`Shin${side}`,thigh,[0,-.43,side*.02]);
    add(`Foot${side}`,shin,[.02,-.41,0]);
  }
  body.skeleton={bones};root.updateMatrixWorld(true);return root;
}

function poseAt(phi){
  const model=makeModel(),rig=setupRig(model);rig.apply(rig.sample(phi),1.15);model.updateMatrixWorld(true);
  return Object.fromEntries(['UpperArm-1','Forearm-1','Hand-1','UpperArm1','Forearm1','Hand1']
    .map(name=>[name,rig.get(name).quaternion.clone()]));
}

const reference=poseAt(.14),phases=[1.14,2.14,-.86];let maxAngle=0;
for(const phase of phases){
  const result=poseAt(phase);
  for(const name of Object.keys(reference))maxAngle=Math.max(maxAngle,reference[name].angleTo(result[name]));
}
if(maxAngle>1e-6)throw new Error(`Run pose differs across equivalent cycle phases: ${maxAngle} rad`);
console.log(JSON.stringify({status:'pass',reference_phase:.14,compared_phases:phases,max_arm_bone_angle_error_rad:maxAngle},null,2));
