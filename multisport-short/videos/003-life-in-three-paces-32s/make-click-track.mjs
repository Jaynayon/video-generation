import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.join(path.dirname(fileURLToPath(import.meta.url)),'direction');
const rate=48000,seconds=32,count=rate*seconds,pcm=Buffer.alloc(44+count*2);
pcm.write('RIFF',0);pcm.writeUInt32LE(36+count*2,4);pcm.write('WAVE',8);pcm.write('fmt ',12);
pcm.writeUInt32LE(16,16);pcm.writeUInt16LE(1,20);pcm.writeUInt16LE(1,22);pcm.writeUInt32LE(rate,24);
pcm.writeUInt32LE(rate*2,28);pcm.writeUInt16LE(2,32);pcm.writeUInt16LE(16,34);pcm.write('data',36);pcm.writeUInt32LE(count*2,40);
const beat=rate/2;
for(let i=0;i<count;i++){
 const phase=i%beat;
 let value=0;
 if(phase<Math.floor(rate*.045)){
  const t=phase/rate,decay=Math.exp(-t*70),freq=phase===0?1550:1250;
  value=.28*decay*Math.sin(2*Math.PI*freq*t);
 }
 pcm.writeInt16LE(Math.round(value*32767),44+i*2);
}
await fs.writeFile(path.join(dir,'click-track.wav'),pcm);
console.log('Wrote 64 beats at 120 BPM over 32 seconds.');
