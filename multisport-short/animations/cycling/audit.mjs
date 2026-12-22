import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import fs from 'node:fs/promises';
import {setupRig} from '../shared/mara-static-rig.js';
const data=await fs.readFile(new URL('../../characters/seamless-mara.glb',import.meta.url));
const g=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
const r=setupRig(g.scene),p=n=>r.get(n).getWorldPosition(new T.Vector3());
const mid=n=>p(n+'1').add(p(n+'-1')).multiplyScalar(.5);
const dist=(a,b)=>p(a).distanceTo(p(b));
const dataOut={thigh:dist('Thigh1','Shin1'),shin:dist('Shin1','Foot1'),
 upperArm:dist('UpperArm1','Forearm1'),forearm:dist('Forearm1','Hand1'),
 torso:mid('Thigh').distanceTo(mid('UpperArm')),shoulderHalfWidth:dist('UpperArm1','UpperArm-1')/2,
 hipHalfWidth:dist('Thigh1','Thigh-1')/2,footBallVectorEstimate:[.1633,-.0471,0],
 ankleSoleEstimate:.1028,headSizeEstimate:[.47,.49,.45],wristGripEstimate:.12,
 signs:r.probes,stress:r.stress(),limitations:['Foot ball, sole, head and grip dimensions are estimates from source geometry.','Stress ratios are coarse samples; visual skin caps remain unverified.','No separate lumbar or thoracic bones.']};
await fs.writeFile(new URL('./rig-audit.json',import.meta.url),JSON.stringify(dataOut,null,2));
console.log(JSON.stringify(dataOut,null,2));
