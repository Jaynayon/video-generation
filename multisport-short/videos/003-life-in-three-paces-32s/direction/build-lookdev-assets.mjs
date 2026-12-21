import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const sourcePath = path.resolve(here, '../../../clay-preview/seamless-athlete.mjs');
const source = await fs.readFile(sourcePath, 'utf8');
const triColorPass = `
// Gate 2 short-term suit fix: one opaque color per triangle, so no zone-border interpolation.
const suitTeal=new T.Color(0x2a9d8f),suitCoral=new T.Color(0xe76f51),suitInk=new T.Color(0x264653),suitCream=new T.Color(0xfff4e0),suitGold=new T.Color(0xe9c46a);
for(let tri=0;tri<count;tri+=3){
 let x=0,y=0,z=0;
 for(let q=0;q<3;q++){
  const vi=tri+q;x+=positions[vi*3]/3;y+=positions[vi*3+1]/3;z+=positions[vi*3+2]/3;
 }
 let c;
 // Bind-pose masks make garment coverage independent of changing joint weights.
 // The horizontal hem and short leg bands follow the continuous body surface.
 if(y>-.055&&y<.61&&Math.abs(z)<.32){
  c=__TORSO__;
  if(Math.abs(z)>.17&&y<.48)c=suitCoral;
  if(x>.125&&y>.285&&y<.345&&Math.abs(z)<.16)c=__ACCENT__;
 }else if(y<=-.055&&y>-.58&&Math.abs(z)<.22)c=suitInk;
 else if(y<-.95&&x>-.04){
  c=suitCream;
  if(x>.105&&Math.abs(z)<.065)c=suitCoral;
 }
 if(c)for(let q=0;q<3;q++)colors.set([c.r,c.g,c.b],(tri+q)*3);
}
`;

function replaceOnce(text, before, after, label) {
  const count = text.split(before).length - 1;
  if (count !== 1) throw new Error(`${label}: expected one occurrence, found ${count}`);
  return text.replace(before, after);
}

function derive({name, output, modelName, kai = false}) {
  let text = source;
  text = replaceOnce(
    text,
    "colors.set([c.r,c.g,c.b],i*3);\n}\nconst geo=new T.BufferGeometry();",
    `colors.set([c.r,c.g,c.b],i*3);\n}\n${triColorPass}\nconst geo=new T.BufferGeometry();`,
    'triangle palette insertion',
  );
  text = replaceOnce(text, "mesh.name='MaraContinuous';", `mesh.name='${modelName}';${kai ? 'mesh.scale.y=1.05;' : ''}`, 'model name');
  text = replaceOnce(
    text,
    "const out=new URL(addClavicles?'./seamless-mara-clavicles.glb':'./seamless-mara.glb',import.meta.url);",
    `const out=new URL('./${output}',import.meta.url);`,
    'derived output path',
  );
  if (kai) {
    text = replaceOnce(text, 'skin=new T.Color(0xa96340)', 'skin=new T.Color(0x7c4b35)', 'Kai skin tone');
    text = replaceOnce(text, 'ell(.025,.25,0,.153,.32,.202)', 'ell(.025,.25,0,.153,.32,.214)', 'Kai shoulder width');
    text = replaceOnce(text, "joint('UpperArm'+s,clav,[.04,.46,s*.19]", "joint('UpperArm'+s,clav,[.04,.46,s*.21]", 'Kai shoulder joint');
    text = replaceOnce(text, 'cap([.04,.46,s*.15],[.05,.43,s*.52],.091,.069);', 'cap([.04,.46,s*.17],[.05,.43,s*.52],.091,.069);', 'Kai shoulder surface');
    text = text.replaceAll('__TORSO__', 'suitInk').replaceAll('__ACCENT__', 'suitTeal');
  } else {
    text = text.replaceAll('__TORSO__', 'suitTeal').replaceAll('__ACCENT__', 'suitCoral');
  }
  return `// Gate 2 derived copy of clay-preview/seamless-athlete.mjs. Do not edit the approved source.\n${text}`;
}

const jobs = [
  {name: 'mara-gate2-generator-v4.mjs', output: 'mara-gate2-v4.glb', modelName: 'MaraContinuousGate2V4'},
  {name: 'kai-gate2-generator-v4.mjs', output: 'kai-gate2-v4.glb', modelName: 'KaiContinuousGate2V4', kai: true},
];
for (const job of jobs) {
  const generatorPath = path.join(here, job.name);
  const modelPath = path.join(here, job.output);
  await fs.access(generatorPath).then(() => { throw new Error(`Refusing to overwrite ${job.name}`); }, error => { if (error.code !== 'ENOENT') throw error; });
  await fs.access(modelPath).then(() => { throw new Error(`Refusing to overwrite ${job.output}`); }, error => { if (error.code !== 'ENOENT') throw error; });
  await fs.writeFile(generatorPath, derive(job), {flag: 'wx'});
}
for (const job of jobs) execFileSync(process.execPath, [path.join(here, job.name)], {stdio: 'inherit'});
console.log(JSON.stringify({models: jobs.map(job => path.join(here, job.output))}, null, 2));
