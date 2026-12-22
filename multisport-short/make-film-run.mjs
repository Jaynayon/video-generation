import fs from 'node:fs/promises';
const src=await fs.readFile('animations/running/corrected-run.js','utf8');
const body=src.slice(src.indexOf('const H='),src.indexOf("const sheet="));
const header=`import * as T from 'three';
import {setupRig} from '../../animations/shared/mara-static-rig.js';
export function prepareRun(model,scene){
const V=(x,y,z)=>new T.Vector3(x,y,z),rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
const clamp=T.MathUtils.clamp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const wrap=new T.Group();scene.add(wrap);wrap.add(model);
const rig=setupRig(model),pelvis=rig.get('Pelvis'),base=pelvis.position.clone();
`;
const out=process.argv[2]||'videos/001-what-is-a-triathlon-45s/run-pose.js';
await fs.writeFile(out,header+body+'\nreturn {pose,Tcycle,wrap,rig};\n}\n');
console.log('Wrote',out);
