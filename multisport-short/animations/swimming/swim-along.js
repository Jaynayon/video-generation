// Front crawl with travel: the library swim motion that owns the swimmer's root.
// Brief and key poses: swim-along-brief.md (poses approved 2026-12-24).
import * as T from 'three';
import {prepareSwim} from './swim-rig.js';

// Declared numbers for a full-size body (scale 1). Distances scale with the character.
// pullPhase is the part of the cycle, on each arm's own clock, from catch to exit; the left arm runs half a cycle later.
// handSlip is how far a hand moves backwards through the water over one pull at this travel (a hand held perfectly
// still would need 2.5 m per cycle). handRange is the hand's whole wander through one pull, from swim-along-check-v1.json.
export const SWIM={cycleSeconds:2,travelPerCycle:2,speed:1,depthOverChest:.10,pullPhase:[.144,.648],handSlip:.24,handRange:.335,
  stroke:{roll:45,glide:.6,kickAmp:1.1,breath:true}};

// Give it the time since the swim started. It sets the stroke phase, the distance travelled and the depth together,
// so the pulling hand stays near one place in the water. The swim goes along +X from startX, with the water surface
// at waterLevel. `rate` plays the same stroke faster or slower (speed scales with it). The model keeps its own z.
// The model must be a swim-posed character (addPerson with pose 'swim'), or any model lying along +X; its rig is
// prepared on first use. Returns what it set.
export function swimAlong(model,seconds,{startX=0,phase0=0,waterLevel=.68,rate=1,stroke={}}={}){
  const rig=model.userData.swimRig||(model.userData.swimRig=prepareSwim(model));
  const s=model.scale.x,phase=phase0+seconds*rate/SWIM.cycleSeconds,speed=SWIM.speed*rate*s,x=startX+speed*seconds;
  model.position.x=x;rig.pose(phase,{...SWIM.stroke,...stroke});model.updateMatrixWorld(true);
  model.position.y+=waterLevel-SWIM.depthOverChest*s-rig.get('Chest').getWorldPosition(new T.Vector3()).y;model.updateMatrixWorld(true);
  return {phase,x,speed,scale:s,waterLevel};
}

// World positions of the hands, chest and head after a swim pose, for the slip and depth checks.
export function swimProbe(model){
  const rig=model.userData.swimRig;if(!rig)return null;
  model.updateMatrixWorld(true);const p=name=>rig.get(name).getWorldPosition(new T.Vector3());
  return {right:p('Hand1'),left:p('Hand-1'),chest:p('Chest'),head:p('Head')};
}
