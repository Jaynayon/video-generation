// Mixes narration v3 with the v2 music and effects, then normalises loudness and writes audio/first-tri-mix-v3.m4a.
// The narration is not moved or stretched; the film runs one second past its last word.
import fs from 'node:fs/promises';
import os from 'node:os';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url)),sr=48000;
function readPcm(file){return fs.readFile(file).then(b=>({buffer:b,sampleRate:b.readUInt32LE(24),channels:b.readUInt16LE(22),samples:b.readUInt32LE(40)/(b.readUInt16LE(34)/8)/(b.readUInt16LE(22))}));}
const [voice,music,sfx,shotlist]=await Promise.all([
  readPcm(path.join(here,'narration-v3-24k.wav')),
  readPcm(path.join(here,'music-ducked-v2.wav')),
  readPcm(path.join(here,'sfx-v2.wav')),
  fs.readFile(path.join(here,'shotlist-v2.json'),'utf8').then(JSON.parse),
]);
if(music.sampleRate!==sr||sfx.sampleRate!==sr||music.channels!==2||sfx.channels!==2)throw new Error('Music/SFX WAV layout mismatch');
const frames=shotlist.duration_frames,total=frames*sr/shotlist.fps;
const out=new Float32Array(total*2);
const voiceBytes=voice.buffer;
for(let i=0;i<total;i++){
  const src=i/2,idx=Math.floor(src),frac=src-idx;
  const a=idx<voice.samples?voiceBytes.readInt16LE(44+idx*2)/32768:0,b=idx+1<voice.samples?voiceBytes.readInt16LE(44+(idx+1)*2)/32768:0; // silence after the last word
  const v=a+(b-a)*frac;
  const ml=music.buffer.readInt16LE(44+i*4)/32768,mr=music.buffer.readInt16LE(46+i*4)/32768;
  const sl=sfx.buffer.readInt16LE(44+i*4)/32768,srgt=sfx.buffer.readInt16LE(46+i*4)/32768;
  const left=Math.tanh(1.15*(v*1.12+ml*.78+sl*.8))/Math.tanh(1.15);
  const right=Math.tanh(1.15*(v*1.12+mr*.78+srgt*.8))/Math.tanh(1.15);
  out[i*2]=Math.max(-.98,Math.min(.98,left));out[i*2+1]=Math.max(-.98,Math.min(.98,right));
}
const pcm=Buffer.alloc(out.length*2);for(let i=0;i<out.length;i++)pcm.writeInt16LE(Math.round(out[i]*32767),i*2);
const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+pcm.length,4);h.write('WAVE',8);h.write('fmt ',12);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(sr,24);h.writeUInt32LE(sr*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
await fs.writeFile(path.join(here,'mix-v2-preloudnorm.wav'),Buffer.concat([h,pcm]));
// Loudness: -14 LUFS integrated, the level of the earlier mixes (first-tri-mix-v2.m4a measures -13.9).
const root=path.resolve(here,'../..'),candidates=[process.env.FFMPEG_PATH,path.join(os.homedir(),'.local','bin','ffmpeg.exe'),path.join(root,'node_modules','@remotion','compositor-win32-x64-msvc','ffmpeg.exe'),'ffmpeg'].filter(Boolean);
const ffmpeg=candidates.find(c=>{const r=spawnSync(c,['-version'],{windowsHide:true});return !r.error&&r.status===0;});
if(!ffmpeg)throw new Error('FFmpeg not found. Set FFMPEG_PATH.');
const final=path.join(here,'audio','first-tri-mix-v3.m4a');
const enc=spawnSync(ffmpeg,['-y','-v','error','-i',path.join(here,'mix-v2-preloudnorm.wav'),'-af','loudnorm=I=-14:TP=-1:LRA=7','-ar','48000','-c:a','aac','-b:a','192k','-t',String(frames/shotlist.fps),'-f','mp4',final],{encoding:'utf8',windowsHide:true});
if(enc.error||enc.status!==0)throw new Error(`Loudness pass failed: ${enc.stderr||enc.error}`);
console.log(JSON.stringify({final,loudness_target_lufs:-14,duration_seconds:frames/shotlist.fps,sample_rate:sr,channels:2,voice_source:'narration-v3-24k.wav',music_source:'music-ducked-v2.wav',sfx_source:'sfx-v2.wav',output:'mix-v2-preloudnorm.wav'},null,2));
