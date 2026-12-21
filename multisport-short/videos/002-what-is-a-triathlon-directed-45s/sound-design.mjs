import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// Original, low-level music pulse and short movement accents; no borrowed audio.
const dir=path.dirname(fileURLToPath(import.meta.url));
const rate=48000,seconds=45,count=rate*seconds,beat=60/108,bar=beat*8;
const chords=[[130.81,196,261.63,329.63],[110,164.81,220,261.63],[87.31,130.81,174.61,220],[98,146.83,196,246.94]];
const events=[
 {at:5.05,d:.55,type:'splash',amp:.105,pan:-.18},
 {at:11.18,d:.18,type:'click',amp:.045,pan:.12},
 {at:13.38,d:.16,type:'click',amp:.04,pan:.18},
 ...[19.45,20.05,20.65,21.25,29.9,30.5,31.1,31.7,32.3,32.9].map(at=>({at,d:.18,type:'foot',amp:.065,pan:0})),
 {at:44.0,d:.65,type:'finish',amp:.09,pan:.08}
];
const noiseState={value:0,seed:0x4a39b70d};
const random=()=>{let x=noiseState.seed;x^=x<<13;x^=x>>>17;x^=x<<5;noiseState.seed=x>>>0;return (noiseState.seed/0xffffffff)*2-1;};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const pcm=Buffer.alloc(44+count*4);
pcm.write('RIFF',0);pcm.writeUInt32LE(36+count*4,4);pcm.write('WAVE',8);pcm.write('fmt ',12);
pcm.writeUInt32LE(16,16);pcm.writeUInt16LE(1,20);pcm.writeUInt16LE(2,22);
pcm.writeUInt32LE(rate,24);pcm.writeUInt32LE(rate*4,28);pcm.writeUInt16LE(4,32);pcm.writeUInt16LE(16,34);
pcm.write('data',36);pcm.writeUInt32LE(count*4,40);
for(let i=0;i<count;i++){
 const t=i/rate,segment=Math.floor(t/bar)%chords.length,within=t%bar,notes=chords[segment];
 const env=clamp(Math.min(within/.7,(bar-within)/.7),0,1),breathe=.82+.18*Math.sin(t*.44);
 const endFade=clamp((seconds-t)/1.4,0,1);
 const pad=(.018*Math.sin(2*Math.PI*notes[0]*t)+.010*Math.sin(2*Math.PI*notes[1]*t)+
  .008*Math.sin(2*Math.PI*notes[2]*t)+.006*Math.sin(2*Math.PI*notes[3]*t))*env*breathe*endFade;
 const beatPhase=t%beat,pluckFreq=[392,440,523.25,440][Math.floor(t/beat)%4];
 const pluck=.012*Math.exp(-beatPhase*15)*Math.sin(2*Math.PI*pluckFreq*beatPhase)*endFade;
 const kick=.018*Math.exp(-beatPhase*26)*Math.sin(2*Math.PI*(66-22*beatPhase)*beatPhase)*endFade;
 let left=pad+pluck+kick,right=pad+pluck*.92+kick;
 for(const e of events){
  const local=t-e.at;if(local<0||local>=e.d)continue;
  const phase=local/e.d,noise=random(),fade=Math.exp(-local*(e.type==='splash'?6:13));
  noiseState.value+=.22*(noise-noiseState.value);
  let hit;
  if(e.type==='click')hit=(.75*Math.sin(2*Math.PI*1700*local)+.25*noise)*fade;
  else if(e.type==='foot')hit=(.7*Math.sin(2*Math.PI*(86-34*phase)*local)+.3*noise)*fade;
  else if(e.type==='finish')hit=(.55*noise+.45*noiseState.value+.24*Math.sin(2*Math.PI*420*local))*fade;
  else hit=(.45*noise+.55*noiseState.value+.18*Math.sin(2*Math.PI*180*local))*fade;
  const v=hit*e.amp;left+=v*(1-e.pan)*.5;right+=v*(1+e.pan)*.5;
 }
 const offset=44+i*4;
 pcm.writeInt16LE(Math.round(clamp(Math.tanh(left*2.2),-1,1)*32767),offset);
 pcm.writeInt16LE(Math.round(clamp(Math.tanh(right*2.2),-1,1)*32767),offset+2);
}
await fs.writeFile(path.join(dir,'sound-design.wav'),pcm);
console.log('Wrote original 45-second score and movement accents.');
