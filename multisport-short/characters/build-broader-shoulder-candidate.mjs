import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const here=path.dirname(fileURLToPath(import.meta.url));
const outputDir=path.join(here,'review-candidates');
const sourcePath=path.join(here,'seamless-athlete.mjs');
const generatorPath=path.join(outputDir,'mara-broader-shoulders-v1.mjs');
const modelPath=path.join(outputDir,'mara-broader-shoulders-v1.glb');
await fs.mkdir(outputDir,{recursive:true});
for(const file of [generatorPath,modelPath]){
  try{await fs.access(file);throw new Error(`Refusing to overwrite ${file}`);}
  catch(error){if(error.code!=='ENOENT')throw error;}
}

let source=await fs.readFile(sourcePath,'utf8');
const replacements=[
  ['ell(.025,.25,0,.153,.32,.202)','ell(.025,.25,0,.153,.32,.214)'],
  ["joint('UpperArm'+s,clav,[.04,.46,s*.19]","joint('UpperArm'+s,clav,[.04,.46,s*.21]"],
  ['cap([.04,.46,s*.15],[.05,.43,s*.52],.091,.069);','cap([.04,.46,s*.17],[.05,.43,s*.52],.091,.069);'],
  ["mesh.name='MaraContinuous';","mesh.name='MaraBroaderShouldersV1';"],
  ["new URL(addClavicles?'./seamless-mara-clavicles.glb':'./seamless-mara.glb',import.meta.url)","new URL('./mara-broader-shoulders-v1.glb',import.meta.url)"],
];
for(const [before,after] of replacements){
  const count=source.split(before).length-1;
  if(count!==1)throw new Error(`Expected one source match, found ${count}: ${before}`);
  source=source.replace(before,after);
}
source=`// Review candidate only. Based on the approved generator; mirrors the shoulder width edits used for Video 003 Kai.\n${source}`;
await fs.writeFile(generatorPath,source,{flag:'wx'});
const result=spawnSync(process.execPath,[generatorPath],{cwd:here,stdio:'inherit',windowsHide:true});
if(result.error)throw result.error;
if(result.status!==0)throw new Error(`Candidate generation exited with code ${result.status}`);
console.log(`Saved ${modelPath}`);
