import fs from 'node:fs/promises';
const src=await fs.readFile('clay-preview/corrected-run.js','utf8');
const body=src.slice(src.indexOf('const H='),src.indexOf("const sheet="));
const header=`import * as T from 'three';
import {setupRig} from '../clay-preview/mara-static-rig.js';
export function prepareRun(model,scene){
const V=(x,y,z)=>new T.Vector3(x,y,z),rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
const clamp=T.MathUtils.clamp,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const wrap=new T.Group();scene.add(wrap);wrap.add(model);
const rig=setupRig(model),pelvis=rig.get('Pelvis'),base=pelvis.position.clone();
`;
await fs.writeFile('film-45/run-pose.js',header+body+'\nreturn {pose,Tcycle,wrap,rig};\n}\n');
