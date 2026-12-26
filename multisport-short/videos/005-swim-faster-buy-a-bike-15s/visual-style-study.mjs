// Build a matched scenery comparison from Video 005's approved shot geometry.
// Run from multisport-short/: node videos/005-swim-faster-buy-a-bike-15s/visual-style-study.mjs
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {openPage,encodeFrames,findFfmpeg} from '../../render/page-capture.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const out=path.join(here,'qc','visual-style-study-v9');
await fs.mkdir(out,{recursive:true});
if((await fs.readdir(out)).length)throw new Error(`Refusing to overwrite study files in ${out}`);
const ffmpeg=await findFfmpeg();
const run=args=>{
  const result=spawnSync(ffmpeg,args,{encoding:'utf8',windowsHide:true,maxBuffer:4e6});
  if(result.error)throw result.error;
  if(result.status!==0)throw new Error(`FFmpeg failed: ${result.stderr}`);
};
const frames=[{shot:'S1',frame:23},{shot:'S2',frame:76}];
const versions=[];
let defaultBuildCheck=null;

for(const variant of ['current','painted']){
  const query=variant==='painted'?'?shotlist=v2&visual=painted':'?shotlist=v2&visual=current';
  const page=await openPage(`videos/005-swim-faster-buy-a-bike-15s/visual-style-study.html${query}`,{ready:'document.title==="film ready"||document.title==="film error"'});
  try{
    const pageError=await page.evaluate('document.body.dataset.error||""');
    if(pageError)throw new Error(`Film page failed for ${variant}: ${pageError}`);
    if(variant==='current'){
      defaultBuildCheck=await page.evaluate(`(async()=>{const {buildVenue}=await import('/render/venue.js');const Scene=window.film.scenes.lake.scene.constructor;const venue=buildVenue(new Scene(),{bikes:false,crowd:false});const result={style:venue.sceneryStyle,meshes:venue.sceneryStyleReport.meshes,preset:venue.sceneryStyleReport.preset};venue.group.removeFromParent();return result;})()`);
      if(defaultBuildCheck.style!=='painted')throw new Error(`New venue default is ${defaultBuildCheck.style}, expected painted`);
    }
    const style=await page.evaluate('({name:window.film.visualStyle,report:{meshes:window.film.visualStyleReport.meshes,preset:window.film.visualStyleReport.preset}})');
    for(const item of frames){
      const name=`${variant}-${item.shot}-f${String(item.frame).padStart(3,'0')}.png`;
      const data=await page.evaluate(`window.film.still(${item.frame})`);
      await fs.writeFile(path.join(out,name),Buffer.from(data.split(',')[1],'base64'));
    }
    const shot=await page.evaluate('window.film.shotlist.shots.find(s=>s.id==="S2")');
    const clip=path.join(out,`${variant}-S2-camera-track.mp4`);
    await encodeFrames(clip,shot.duration_frames,i=>page.evaluate(`window.film.renderFrame(${shot.start_frame+i})`),{fps:24,crf:20});
    versions.push({variant,...style,shot:'S2',startFrame:shot.start_frame,endFrame:shot.end_frame-1,frames:shot.duration_frames,fps:24,clip:path.basename(clip)});
    console.log(`${variant}: saved two stills and ${shot.duration_frames}-frame S2 camera track`);
  }finally{await page.close();}
}

for(const shot of frames){
  const left=path.join(out,`current-${shot.shot}-f${String(shot.frame).padStart(3,'0')}.png`);
  const right=path.join(out,`painted-${shot.shot}-f${String(shot.frame).padStart(3,'0')}.png`);
  const board=path.join(out,`compare-${shot.shot}-f${String(shot.frame).padStart(3,'0')}.png`);
  run(['-y','-v','error','-i',left,'-i',right,'-filter_complex','hstack=inputs=2','-frames:v','1',board]);
}

const motionSheet=path.join(out,'motion-samples-S2.png');
const currentClip=path.join(out,'current-S2-camera-track.mp4');
const paintedClip=path.join(out,'painted-S2-camera-track.mp4');
run(['-y','-v','error','-i',currentClip,'-i',paintedClip,'-filter_complex',"[0:v]select='eq(n,0)+eq(n,32)+eq(n,65)',scale=540:960,tile=1x3[left];[1:v]select='eq(n,0)+eq(n,32)+eq(n,65)',scale=540:960,tile=1x3[right];[left][right]hstack=inputs=2[out]",'-map','[out]','-frames:v','1',motionSheet]);

const report={
  title:'Multisport painted scenery comparison',
  preset:'render/painted-style.js, painted-scenery-study-v1',
  ordering:'Comparison stills place the current render on the left and painted scenery on the right.',
  views:frames.map(x=>({shot:x.shot,frame:x.frame})),
  motion:'The two S2 clips use the same shot list, camera path, athlete animation, lighting and framing. The painted version adds venue texture and bump maps, contour shells, and far-town window details.',
  motionSamples:{file:path.basename(motionSheet),frames:[0,32,65],ordering:'Each row shows current on the left and painted on the right.'},
  defaultBuildCheck,
  existingMotionChecks:'Video 005 motion-check-v2 remains the source for swim, camera and contact measurements. This style pass changes neither character geometry nor animation.',
  limitations:['Water and transparent materials are excluded from the painted treatment.','Surface patterns are applied by venue batch category.','Scenery outlines use expanded geometry shells, so the moving clip is needed to judge line stability.'],
  versions,
};
await fs.writeFile(path.join(out,'README.md'),`${JSON.stringify(report,null,2)}\n`);
console.log(`Study files: ${out}`);
