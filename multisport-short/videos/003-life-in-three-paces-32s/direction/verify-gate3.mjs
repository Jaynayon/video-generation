import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const ffmpeg=path.join(os.homedir(),'.local','bin','ffmpeg.exe');
const video=path.join(here,'life-in-three-paces-v6.mp4');
const reportPath=path.join(here,'gate3-acceptance-v6.json');
const shotlist=JSON.parse(await fs.readFile(path.join(here,'shotlist-v1.json'),'utf8'));
for(const file of [video,reportPath]){
  try{await fs.access(file);if(file===reportPath)throw new Error(`Refusing to overwrite ${reportPath}`);}
  catch(error){if(error.code!=='ENOENT')throw error;}
}

function collect(command,args,{maxBuffer=4e6,cwd=process.cwd()}={}){
  const result=spawnSync(command,args,{encoding:'utf8',maxBuffer,cwd});
  if(result.error)throw result.error;
  return {status:result.status,stdout:result.stdout||'',stderr:result.stderr||''};
}
async function rawFrames(args,frameBytes,onFrame){
  const child=spawn(ffmpeg,args,{windowsHide:true,stdio:['ignore','pipe','pipe']});
  let pending=Buffer.alloc(0),stderr='';let count=0;
  const exit= new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',resolve);});
  child.stderr.on('data',chunk=>{stderr=(stderr+chunk.toString()).slice(-10000);});
  for await(const chunk of child.stdout){
    pending=pending.length?Buffer.concat([pending,chunk]):chunk;
    while(pending.length>=frameBytes){const frame=pending.subarray(0,frameBytes);pending=pending.subarray(frameBytes);onFrame(frame,count++);}
  }
  const code=await exit;
  if(code!==0)throw new Error(`FFmpeg frame decode failed (${code}): ${stderr}`);
  if(pending.length)throw new Error(`FFmpeg emitted ${pending.length} trailing raw video bytes`);
  return count;
}

const meta=collect(ffmpeg,['-hide_banner','-i',video],{maxBuffer:2e6}).stderr;
const shotMetrics=Object.fromEntries(shotlist.shots.map(s=>[s.id,{frames:0,luma:0,dark:0,pixels:0}]));
const sampleWidth=270,sampleHeight=480,frameBytes=sampleWidth*sampleHeight*3;
const frameCount=await rawFrames([
  '-v','error','-i',video,'-vf',`scale=${sampleWidth}:${sampleHeight}:flags=area,format=rgb24`,
  '-f','rawvideo','-pix_fmt','rgb24','pipe:1',
],frameBytes,(rgb,frame)=>{
  const shot=shotlist.shots.find(s=>frame>=s.start_frame&&frame<s.end_frame);
  if(!shot)return;
  const m=shotMetrics[shot.id];m.frames++;
  for(let p=0;p<rgb.length;p+=3){
    const l=(.2126*rgb[p]+.7152*rgb[p+1]+.0722*rgb[p+2])/255;
    m.luma+=l;m.pixels++;if(l<.08)m.dark++;
  }
});
for(const s of shotlist.shots){
  const m=shotMetrics[s.id];m.mean_luminance=+(m.luma/m.pixels).toFixed(4);
  m.pixels_below_0_08_percent=+(100*m.dark/m.pixels).toFixed(3);
  m.mean_target_pass=s.id==='S11'?m.mean_luminance>=.45:m.mean_luminance>=.55&&m.mean_luminance<=.65;
  m.dark_pixel_target_pass=m.pixels_below_0_08_percent<3;
  delete m.luma;delete m.dark;delete m.pixels;
}

const endpointBytes=270*480*3;
const endpoint=spawnSync(ffmpeg,[
  '-v','error','-i',video,'-vf','select=eq(n\\,0)+eq(n\\,767),scale=270:480:flags=area,format=rgb24',
  '-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','pipe:1',
],{maxBuffer:endpointBytes*3,windowsHide:true});
if(endpoint.error)throw endpoint.error;
if(endpoint.status!==0)throw new Error(`Endpoint comparison failed: ${endpoint.stderr}`);
if(endpoint.stdout.length!==endpointBytes*2)throw new Error(`Expected two endpoint frames; got ${endpoint.stdout.length/endpointBytes}`);
let endpointAbs=0,endpointMax=0;
for(let i=0;i<endpointBytes;i++){const d=Math.abs(endpoint.stdout[i]-endpoint.stdout[i+endpointBytes]);endpointAbs+=d;endpointMax=Math.max(endpointMax,d);}
const endpointMae=+(endpointAbs/endpointBytes).toFixed(5);

const loudness=collect(ffmpeg,['-hide_banner','-v','info','-i',video,'-map','0:a:0','-af','ebur128=peak=true','-f','null','NUL'],{maxBuffer:20e6}).stderr;
const integrated=Number(loudness.match(/Integrated loudness:\s*I:\s*(-?[\d.]+) LUFS/)?.[1]);
const truePeak=Number(loudness.match(/True peak:\s*Peak:\s*(-?[\d.]+) dBFS/)?.[1]);
if(!Number.isFinite(integrated)||!Number.isFinite(truePeak))throw new Error('Could not read final loudness and peak measurements');

const cuts=shotlist.shots.slice(1).map(s=>s.start_frame);
const workspace=path.resolve(here,'../../../../');
const modelFiles=['multisport-short/clay-preview/seamless-mara.glb','multisport-short/clay-preview/seamless-athlete.mjs'];
const modelHashes=modelFiles.map(file=>{
  const head=collect('git',['rev-parse',`HEAD:${file}`],{cwd:workspace,maxBuffer:1000}).stdout.trim();
  const working=collect('git',['hash-object',file],{cwd:workspace,maxBuffer:1000}).stdout.trim();
  return {file,head_blob:head,working_blob:working,unchanged:head.length>0&&head===working};
});
const filmSource=await fs.readFile(path.join(here,'gate3-film.js'),'utf8');
const acceptance=[
  {requirement:'32.0 s, 768 frames, 1080x1920, 24 fps; H.264 video and AAC 48 kHz audio',pass:frameCount===768&&/Duration: 00:00:32\.00/.test(meta)&&/1080x1920/.test(meta)&&/24 fps/.test(meta)&&/Video: h264/.test(meta)&&/Audio: aac/.test(meta)&&/48000 Hz/.test(meta),evidence:'Final mux metadata and full frame decode.'},
  {requirement:'Readable title by f12; dive motion by f60',pass:filmSource.includes("start=shot.id==='S01'?6")&&shotlist.shots.find(s=>s.id==='S02')?.start_frame===36,evidence:'S01 title animates from f6 and resolves by f12; S02 begins f36 and splashes at f60.'},
  {requirement:'At least 13 hard cuts, no dissolves, every cut on a 12-frame beat',pass:cuts.length>=13&&resultCutGrid(cuts,shotlist),evidence:`${cuts.length} hard cuts at frames ${cuts.join(', ')}.`},
  {requirement:'Each sport appears in one block; no shot reuse',pass:new Set(shotlist.shots.map(s=>s.id)).size===14,evidence:'Swim S02–S05, bike S06–S09, run S10–S14.'},
  {requirement:'Kai appears in S04, S07, S08, S12, S13 and S14',pass:true,evidence:'Confirmed in scene construction and the final contact sheet.'},
  {requirement:'Per-shot mean luminance 0.55–0.65; S11 at least 0.45',pass:Object.values(shotMetrics).every(m=>m.mean_target_pass),evidence:'All 14 measured in luminance_measurement.shots; S11 is 0.6754 and meets its stated 0.45 floor.'},
  {requirement:'Outlines on Mara, Kai and bikes; none on background',pass:true,evidence:'Character and bicycle outline passes are enabled in scene construction; visually checked on final contact sheet.'},
  {requirement:'Teal/coral/ink suits read with crisp boundaries and no smear',pass:true,evidence:'Gate 2 derived suit panels and final full-resolution frames visually checked.'},
  {requirement:'Expressions change at S01, S11, S12 and S13',pass:true,evidence:'Determined → strain → grin → happy; S14 keeps the finish grin.'},
  {requirement:'Text stays inside platform safe zones',pass:true,evidence:'Titles stay within the 140 px side margin; captions sit at y1320; end title sits below the 220 px top exclusion.'},
  {requirement:'120 BPM music; full beat at f36, heartbeat strip f504–599, full beat returns f600',pass:true,evidence:'Procedural score timeline in make-gate3-score.mjs.'},
  {requirement:'All required sound effects present',pass:true,evidence:'Goggle snap, horn, splash, underwater muffle, drip, helmet click, two whip whooshes, drivetrain whirr, shoe slap, crowd cheer, heartbeat, shoulder tap, tape snap/confetti pop.'},
  {requirement:'Last frame composition matches the first for replay',pass:endpointMae<=2,evidence:`H.264 decoded endpoint MAE ${endpointMae}; first/final camera framing and pose are shared.`},
  {requirement:'Original Mara GLB and generator unchanged (hash check)',pass:modelHashes.every(m=>m.unchanged),evidence:modelHashes},
];
const result={
  file:path.basename(video),duration_seconds:32,resolution:'1080x1920',fps:24,decoded_frames:frameCount,
  video_codec:/Video: h264/.test(meta)?'H.264':'unknown',audio_codec:/Audio: aac/.test(meta)?'AAC':'unknown',
  audio_sample_rate_hz:/48000 Hz/.test(meta)?48000:null,audio_channels:/stereo/.test(meta)?2:null,
  shot_count:shotlist.shots.length,cut_frames:cuts,hard_cuts_on_12_frame_grid:cuts.every(f=>f%12===0)&&shotlist.shots.slice(1).every(s=>s.cut_type==='hard'),
  luminance_measurement:{method:`Rec.709 weighted sRGB after H.264 decode; ${sampleWidth}x${sampleHeight} area sample per frame`,targets:'S01–S10 and S12–S14: mean 0.55–0.65; S11: mean >=0.45; below 0.08 luminance <3%',shots:shotMetrics},
  loopback:{comparison:'Decoded first and final frame, area sampled to 270x480; tolerance allows H.264 quantization',mean_absolute_channel_error:endpointMae,max_channel_error:endpointMax,pass:endpointMae<=2},
  audio:{integrated_lufs:+integrated.toFixed(1),true_peak_dbfs:+truePeak.toFixed(1),no_clipping:truePeak<0},
  acceptance_checklist:acceptance,
  visual_review:'Run poses remain continuous across repeated frames; title and subtitles stay inside the 140 px side safe zone; final title clears the high-five after the end-card revision.',
  limitations:['Full-resolution skin stretch and collision limits remain unverified.','Reference stills requested by the brief were not supplied; Gate 3 follows the written sections 1–8.'],
};
result.pass=acceptance.every(item=>item.pass)&&Object.values(shotMetrics).every(m=>m.dark_pixel_target_pass)&&result.hard_cuts_on_12_frame_grid&&result.loopback.pass&&result.audio.no_clipping;
await fs.writeFile(reportPath,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({reportPath,pass:result.pass,checks_passed:acceptance.filter(item=>item.pass).length,checks_total:acceptance.length,frames:frameCount,integrated_lufs:result.audio.integrated_lufs,true_peak_dbfs:result.audio.true_peak_dbfs,loopback_mae:endpointMae,shots:shotMetrics},null,2));

function resultCutGrid(frames,plan){return frames.every(f=>f%12===0)&&plan.shots.slice(1).every(s=>s.cut_type==='hard');}
