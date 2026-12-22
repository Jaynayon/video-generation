import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const here=path.dirname(fileURLToPath(import.meta.url));
const sourcePath=path.resolve(here,'../seamless-athlete.mjs');
const source=await fs.readFile(sourcePath,'utf8');

function replaceOnce(text,before,after,label){
  const count=text.split(before).length-1;
  if(count!==1)throw new Error(`${label}: expected one source match, found ${count}`);
  return text.replace(before,after);
}

const candidates=[
  {
    generator:'mara-rounded-torso-v1.mjs',
    model:'mara-rounded-torso-v1.glb',
    name:'MaraRoundedTorsoV1',
    edits(text){
      text=replaceOnce(text,'function field(x,y,z){',`function roundedCylinderY(x,y,z,cx,cy,rx,halfY,rz,r){
 const rr=Math.min(r,rx*.45,rz*.45,halfY*.45);
 const radial=(Math.hypot((x-cx)/(rx-rr),z/(rz-rr))-1)*Math.min(rx-rr,rz-rr);
 const axial=Math.abs(y-cy)-(halfY-rr);
 return Math.hypot(Math.max(radial,0),Math.max(axial,0))+Math.min(Math.max(radial,axial),0)-rr;
}
function field(x,y,z){`,'rounded cylinder helper');
      text=replaceOnce(text,'d=smoothMin(d,ell(.025,.25,0,.153,.32,.202),.075);',
        'd=smoothMin(d,roundedCylinderY(x,y,z,.025,.25,.153,.32,.202,.06),.075);','torso field');
      return text;
    },
  },
  {
    generator:'mara-soft-shoulder-root-v1.mjs',
    model:'mara-soft-shoulder-root-v1.glb',
    name:'MaraSoftShoulderRootV1',
    edits(text){
      return replaceOnce(text,'cap([.04,.46,s*.15],[.05,.43,s*.52],.091,.069);',
        'cap([.04,.46,s*.15],[.05,.43,s*.52],.081,.069);','proximal shoulder radius');
    },
  },
];

for(const candidate of candidates){
  const generatorPath=path.join(here,candidate.generator),modelPath=path.join(here,candidate.model);
  for(const file of [generatorPath,modelPath]){
    try{await fs.access(file);throw new Error(`Refusing to overwrite ${file}`);}
    catch(error){if(error.code!=='ENOENT')throw error;}
  }
  let text=candidate.edits(source);
  text=replaceOnce(text,"mesh.name='MaraContinuous';",`mesh.name='${candidate.name}';`,'mesh name');
  text=replaceOnce(text,
    "new URL(addClavicles?'./seamless-mara-clavicles.glb':'./seamless-mara.glb',import.meta.url)",
    `new URL('./${candidate.model}',import.meta.url)`,'model output');
  text=`// Review-only geometry candidate. The approved Mara source and GLB are unchanged.\n${text}`;
  await fs.writeFile(generatorPath,text,{flag:'wx'});
  const result=spawnSync(process.execPath,[generatorPath],{cwd:path.resolve(here,'..'),stdio:'inherit',windowsHide:true});
  if(result.error)throw result.error;
  if(result.status!==0)throw new Error(`${candidate.generator} exited with code ${result.status}`);
}
