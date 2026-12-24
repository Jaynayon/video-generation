// Renders the swimAlong review: a clip (side, three-quarter, top-down; two stroke cycles each at real speed),
// a frame strip per view, and the self-check report at scale 1 and at the film Mara's 0.88.
// Run from multisport-short/:  node animations/swimming/render-swim-along-review.mjs v1
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {openPage,encodeFrames} from '../../render/page-capture.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),version=process.argv[2]||'v1';
if(!/^v\d+$/.test(version))throw new Error('Version must look like v1');
const clip=path.join(here,`swim-along-review-${version}.mp4`),report=path.join(here,`swim-along-check-${version}.json`);
for(const file of [clip,report]){try{await fs.access(file);throw new Error(`Refusing to overwrite ${file}`);}catch(error){if(error.code!=='ENOENT')throw error;}}
const page='animations/swimming/swim-along-review.html',ready='document.title==="swim-along-review ready"';
const checks=[];
{
  const p=await openPage(page,{ready});console.log('Drawing with:',p.graphics);
  try{
    const views=await p.evaluate('window.swimAlongReview.views'),per=96;
    await encodeFrames(clip,views.length*per,i=>p.evaluate(`window.swimAlongReview.frame(${i%per},${JSON.stringify(views[Math.floor(i/per)])})`));
    for(const view of views){const data=await p.evaluate(`window.swimAlongReview.strip(${JSON.stringify(view)})`);await fs.writeFile(path.join(here,`swim-along-strip-${view}-${version}.jpg`),Buffer.from(data.split(',')[1],'base64'),{flag:'wx'});}
    checks.push(await p.evaluate('window.swimAlongReview.check()'));
  }finally{await p.close();}
}
{
  const p=await openPage(page+'?scale=0.88',{ready});
  try{checks.push(await p.evaluate('window.swimAlongReview.check()'));}finally{await p.close();}
}
await fs.writeFile(report,JSON.stringify({checks,passed:checks.every(c=>c.passed)},null,1)+'\n',{flag:'wx'});
for(const c of checks){console.log(`scale ${c.scale}: ${c.passed?'PASS':'FAIL'}`);for(const r of c.results)console.log(`  ${r.pass===true?'pass':r.pass===false?'FAIL':'    '}  ${r.check}: ${r.value} ${r.unit} (limit ${r.limit})`);}
console.log(clip);
