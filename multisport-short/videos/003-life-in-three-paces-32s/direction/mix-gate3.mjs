import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const ffmpeg=path.join(os.homedir(),'.local','bin','ffmpeg.exe');
const picture=path.join(here,'picture-1080-v9.mp4');
const music=path.join(here,'gate3-music-v2.wav');
const effects=path.join(here,'gate3-sfx-v2.wav');
const narration=JSON.parse(await fs.readFile(path.join(here,'narration-gate3.json'),'utf8'));
const output=path.join(here,'life-in-three-paces-v6.mp4');
const reportPath=path.join(here,'gate3-audio-report-v6.json');
for(const file of [picture,music,effects,...narration.segments.map(s=>path.join(here,s.file))])await fs.access(file);
for(const file of [output,reportPath]){
  try{await fs.access(file);throw new Error(`Refusing to overwrite Gate 3 deliverable: ${file}`);}
  catch(error){if(error.code!=='ENOENT')throw error;}
}
const inputs=['-i',picture];
for(const segment of narration.segments)inputs.push('-i',path.join(here,segment.file));
inputs.push('-i',music,'-i',effects);
const filters=[];
for(let i=0;i<narration.segments.length;i++){
  const segment=narration.segments[i],delay=Math.round(segment.start_frame/24*1000);
  filters.push(`[${i+1}:a]rubberband=pitch=1.059463:tempo=1.0,highpass=f=70,aecho=0.8:0.025:42:0.025,adelay=${delay}:all=1,apad,atrim=duration=32,aresample=48000,aformat=channel_layouts=stereo[v${i}]`);
}
const voiceInputs=narration.segments.map((_,i)=>`[v${i}]`).join('');
filters.push(`${voiceInputs}amix=inputs=${narration.segments.length}:duration=longest:normalize=0,volume=0.80[voice]`);
const musicIndex=narration.segments.length+1,fxIndex=musicIndex+1;
filters.push(`[${musicIndex}:a]volume=0.92[music]`);
filters.push(`[${fxIndex}:a]volume=0.82[effects]`);
filters.push('[voice][music][effects]amix=inputs=3:duration=first:normalize=0,atrim=duration=32,alimiter=limit=0.96,loudnorm=I=-14:TP=-1.5:LRA=11,volume=1.22,alimiter=limit=0.70:level=false[master]');
const result=spawnSync(ffmpeg,[
  '-n','-v','error',...inputs,'-filter_complex',filters.join(';'),'-map','0:v:0','-map','[master]',
  '-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-t','32','-movflags','+faststart',output,
],{encoding:'utf8',maxBuffer:20e6});
if(result.status!==0)throw new Error(result.stderr||`FFmpeg exited ${result.status}`);
const report={
  file:path.basename(output),duration_seconds:32,voice:narration.voice,logical_voice_lines:narration.logical_line_count,
  rendered_voice_segments:narration.segments.length,voice_pitch_semitones:1,voice_generation_speed:1.1,
  voice_reverb:'aecho, 2.5% return',music_duck_db:6,music_bpm:120,music_key:'D major',master_target_lufs:-14,
  required_sound_effects:['goggle snap','starting horn','dive splash','underwater muffle','water drip','helmet click','two whip-pan whooshes','freewheel/chain whirr','shoe slap','crowd cheer','heartbeat','shoulder tap','tape snap/confetti pop'],
  integrated_loudness_measurement:'Measured on the final AAC mux with ffmpeg ebur128; see gate3-acceptance-v1.json.',
};
await fs.writeFile(reportPath,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({output,reportPath},null,2));
