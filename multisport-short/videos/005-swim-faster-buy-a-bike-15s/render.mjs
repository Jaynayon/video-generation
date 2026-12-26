// Renders Video 005.
//   node videos/005-swim-faster-buy-a-bike-15s/render.mjs --preview [--version=v1] [--mix=v3] [--scenery-style=painted|current]
//                                                                                   540x960 preview; painted scenery is the default
//   node videos/005-swim-faster-buy-a-bike-15s/render.mjs --version=v1 [--mix=v3] [--scenery-style=painted|current]
//                                                                                   full 1080x1920 export; refuses to overwrite
//   node videos/005-swim-faster-buy-a-bike-15s/render.mjs --motion-check=v1          a clip and a frame strip per shot, and the measurements, into qc/motion-check-<version>/
// Frames are drawn on the graphics card when Chrome can use one; --software forces software drawing.
// The film page draws shot list v2 (narration v2). --version names the output files only.
// Sound: the narration only, unless --mix=v1 names a mix made by make-audio.mjs (audio/swim-bike-mix-v1.m4a: narration, music and effects).
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {openPage,encodeFrames,findFfmpeg} from '../../render/page-capture.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),arg=name=>process.argv.find(a=>a.startsWith(`--${name}=`))?.split('=')[1];
const preview=process.argv.includes('--preview'),motion=arg('motion-check'),version=arg('version')||motion||'v1',software=process.argv.includes('--software'),mix=arg('mix'),sceneryStyle=arg('scenery-style')||'painted';
if(!/^v\d+$/.test(version))throw new Error(`Invalid version: ${version}`);
if(!['painted','current'].includes(sceneryStyle))throw new Error(`Invalid scenery style: ${sceneryStyle}. Use painted or current.`);
const exists=file=>fs.access(file).then(()=>true,()=>false),ffmpeg=await findFfmpeg();
const run=args=>{const r=spawnSync(ffmpeg,args,{encoding:'utf8',windowsHide:true,maxBuffer:4e6});if(r.error)throw r.error;if(r.status!==0)throw new Error(`FFmpeg failed: ${r.stderr}`);};
const p=await openPage(`videos/005-swim-faster-buy-a-bike-15s/film.html?visual=${encodeURIComponent(sceneryStyle)}`,{ready:'document.title==="film ready"',software});
console.log(`Drawing frames with: ${p.graphics}; scenery style: ${sceneryStyle}`);
try{
  const shotlist=await p.evaluate('window.film.shotlist'),frame=i=>p.evaluate(`window.film.renderFrame(${i})`);
  const audio=mix?path.join(here,'audio',`swim-bike-mix-${mix}.m4a`):path.join(here,shotlist.narration_audio); // a named mix, or the narration the shot list was built from
  if(motion){
    const dir=path.join(here,'qc',`motion-check-${version}`);if(await exists(dir))throw new Error(`Refusing to overwrite ${dir}`);await fs.mkdir(dir,{recursive:true});
    for(const shot of shotlist.shots){
      const raw=path.join(dir,`${shot.id}-full.tmp.mp4`),clip=path.join(dir,`${shot.id}-motion-check.mp4`);
      await encodeFrames(raw,shot.duration_frames,i=>frame(shot.start_frame+i));
      run(['-y','-v','error','-i',raw,'-vf','scale=540:960','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',clip]);await fs.rm(raw);
      const frames=Array.from({length:8},(_,i)=>shot.start_frame+Math.round(i*(shot.duration_frames-1)/7));
      const strip=await p.evaluate(`window.film.contact(${JSON.stringify(frames)},8,270)`);await fs.writeFile(path.join(dir,`${shot.id}-strip.png`),Buffer.from(strip.split(',')[1],'base64'));
      console.log(`${shot.id}: ${shot.duration_frames} frames`);
    }
    const m=await p.evaluate('window.film.measure()');await fs.writeFile(path.join(dir,'motion-measurements.json'),JSON.stringify(m,null,1)+'\n');
    for(const r of m.results)console.log(`${r.pass?(r.limit==='reported'?'    ':'pass'):'FAIL'}  ${r.shot}  ${r.check}: ${r.value} ${r.unit}${r.limit==='reported'?'':` (limit ${r.limit})`}`);
    console.log(m.passed?'All measured checks pass.':'Some measured checks FAIL.');
  }else{
    const out=preview?path.join(here,'qc',`swim-bike-preview-${version}.mp4`):path.join(here,`swim-bike-${version}.mp4`),picture=preview?path.join(here,'qc',`swim-bike-preview-picture-${version}.mp4`):path.join(here,`swim-bike-picture-${version}.mp4`);
    if(!preview&&(await exists(out)||await exists(picture)))throw new Error(`Refusing to overwrite an export: ${out}`);
    await fs.mkdir(path.join(here,'qc'),{recursive:true});await fs.access(audio);
    const raw=picture.replace('.mp4','.tmp.mp4');
    await encodeFrames(raw,shotlist.duration_frames,async i=>{if(i%48===0)console.log(`Rendered ${i}/${shotlist.duration_frames} frames`);return frame(i);});
    if(preview){run(['-y','-v','error','-i',raw,'-vf','scale=540:960','-c:v','libx264','-crf','21','-pix_fmt','yuv420p',picture]);await fs.rm(raw);}else await fs.rename(raw,picture);
    run(['-y','-v','error','-i',picture,'-i',audio,'-map','0:v:0','-map','1:a:0','-c:v','copy',...(mix?['-c:a','copy']:['-c:a','aac','-b:a','160k']),'-movflags','+faststart',out]);
    if(preview)await fs.rm(picture);
    console.log(JSON.stringify({[preview?'preview':'export']:out,size:preview?'540x960':'1080x1920',frames:shotlist.duration_frames,fps:shotlist.fps,sound:path.basename(audio)},null,1));
    if(preview)console.log(`Full render, from multisport-short/:\n  node videos/005-swim-faster-buy-a-bike-15s/render.mjs --version=${version}${mix?` --mix=${mix}`:""} --scenery-style=${sceneryStyle}`);
  }
}finally{await p.close();}
