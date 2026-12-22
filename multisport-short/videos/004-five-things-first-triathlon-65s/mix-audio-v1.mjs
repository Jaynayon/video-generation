import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url)),sr=48000;
function readPcm(file){return fs.readFile(file).then(b=>({buffer:b,sampleRate:b.readUInt32LE(24),channels:b.readUInt16LE(22),samples:b.readUInt32LE(40)/(b.readUInt16LE(34)/8)/(b.readUInt16LE(22))}));}
const [voice,music,sfx,shotlist]=await Promise.all([
  readPcm(path.join(here,'narration-v1-24k.wav')),
  readPcm(path.join(here,'music-ducked-v1.wav')),
  readPcm(path.join(here,'sfx-v1.wav')),
  fs.readFile(path.join(here,'shotlist-v1.json'),'utf8').then(JSON.parse),
]);
if(music.sampleRate!==sr||sfx.sampleRate!==sr||music.channels!==2||sfx.channels!==2)throw new Error('Music/SFX WAV layout mismatch');
const frames=shotlist.duration_frames,total=frames*sr/shotlist.fps;
const out=new Float32Array(total*2);
const voiceBytes=voice.buffer;
for(let i=0;i<total;i++){
  const src=i/2,idx=Math.floor(src),frac=src-idx;
  const a=voiceBytes.readInt16LE(44+idx*2)/32768,b=voiceBytes.readInt16LE(44+Math.min(idx+1,voice.samples-1)*2)/32768;
  const v=a+(b-a)*frac;
  const ml=music.buffer.readInt16LE(44+i*4)/32768,mr=music.buffer.readInt16LE(46+i*4)/32768;
  const sl=sfx.buffer.readInt16LE(44+i*4)/32768,srgt=sfx.buffer.readInt16LE(46+i*4)/32768;
  const left=Math.tanh(1.15*(v*1.12+ml*.78+sl*.8))/Math.tanh(1.15);
  const right=Math.tanh(1.15*(v*1.12+mr*.78+srgt*.8))/Math.tanh(1.15);
  out[i*2]=Math.max(-.98,Math.min(.98,left));out[i*2+1]=Math.max(-.98,Math.min(.98,right));
}
const pcm=Buffer.alloc(out.length*2);for(let i=0;i<out.length;i++)pcm.writeInt16LE(Math.round(out[i]*32767),i*2);
const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+pcm.length,4);h.write('WAVE',8);h.write('fmt ',12);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(sr,24);h.writeUInt32LE(sr*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
await fs.writeFile(path.join(here,'mix-v1-preloudnorm.wav'),Buffer.concat([h,pcm]));
console.log(JSON.stringify({duration_seconds:frames/shotlist.fps,sample_rate:sr,channels:2,voice_source:'narration-v1-24k.wav',music_source:'music-ducked-v1.wav',sfx_source:'sfx-v1.wav',output:'mix-v1-preloudnorm.wav'},null,2));
