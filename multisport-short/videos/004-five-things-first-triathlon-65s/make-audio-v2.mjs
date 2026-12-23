// Music bed and sound effects for shotlist-v2.json (narration v3). Same instruments as make-audio-v1.mjs;
// every cue is placed from the new shot list. Cues that follow the picture come from sfx-cues-v2.json,
// which is measured from the film page (see README).
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url)),sr=48000;
const shotlist=JSON.parse(await fs.readFile(path.join(here,'shotlist-v2.json'),'utf8'));
const cues=JSON.parse(await fs.readFile(path.join(here,'sfx-cues-v2.json'),'utf8'));
const lines=new Map(shotlist.narration_lines.map(x=>[x.id,x]));
const duration=shotlist.duration_frames/shotlist.fps,n=Math.ceil(duration*sr),music=new Float32Array(n),sfx=new Float32Array(n);
const beat=60/114,bar=beat*4,TAU=Math.PI*2;
function note(buf,start,duration,freq,amp=.1,wave='sine',pan=0){
  const a=Math.max(0,Math.floor(start*sr)),b=Math.min(n,Math.ceil((start+duration)*sr));
  for(let i=a;i<b;i++){
    const t=(i-a)/sr,rel=t/duration,attack=Math.min(1,t/.008),env=attack*Math.exp(-t*(wave==='pad'?1.7:5.5));
    const phase=TAU*freq*t;
    const v=wave==='triangle'?2/Math.PI*Math.asin(Math.sin(phase)):wave==='saw'?(2*(freq*t-Math.floor(.5+freq*t))):Math.sin(phase)+.18*Math.sin(phase*2)+.05*Math.sin(phase*3);
    buf[i]+=amp*env*v*(pan===0?1:pan<0?1:.82);
  }
}
function noise(buf,start,duration,amp=.1,seed=1,pan=0){
  let state=(seed|0)||1;const a=Math.max(0,Math.floor(start*sr)),b=Math.min(n,Math.ceil((start+duration)*sr));
  for(let i=a;i<b;i++){
    state^=state<<13;state^=state>>>17;state^=state<<5;
    const t=(i-a)/sr,env=Math.exp(-t*8)*(1-Math.exp(-t*160)),v=((state>>>0)/0xffffffff*2-1)*amp*env;
    buf[i]+=v*(pan===0?1:pan<0?1:.82);
  }
}
function addChord(t,root,quality){
  const semis=quality==='minor'?[0,3,7]:[0,4,7];
  for(const semitone of semis){const f=root*Math.pow(2,semitone/12);note(music,t,bar*.96,f,.018,'pad');}
}
const roots=[130.81,98,110,87.31],qualities=['major','major','minor','major'],melody=[523.25,587.33,659.25,783.99,659.25,587.33,523.25,392];
for(let b=0;b<Math.ceil(duration/bar);b++){
  const start=b*bar,idx=b%4,root=roots[idx];addChord(start,root,qualities[idx]);
  note(music,start,beat*1.8,root,.07,'triangle');
  for(let q=0;q<4;q++){
    const t=start+q*beat,scale=[0,4,7,12][(q+b)%4],f=root*4*Math.pow(2,scale/12);
    note(music,t,beat*.42,f,.065,'triangle');
    if(q%2===1)noise(music,t,.055,.018,b*13+q,1);
  }
  for(let eighth=0;eighth<8;eighth++){
    if((eighth+b)%2===0){const f=melody[(eighth+b*2)%melody.length];note(music,start+eighth*beat/2,beat*.34,f,.032,'sine');}
  }
}
// Apply a measured 12 dB narration duck, returning to full bed level in gaps.
const intervals=shotlist.narration_lines.flatMap(l=>l.chunks.map(c=>[c.start_frame/shotlist.fps,c.end_frame/shotlist.fps])).sort((a,b)=>a[0]-b[0]);
const musicStops=[];
for(const chunk of lines.get('R2').chunks)musicStops.push([Math.max(0,chunk.start_frame/shotlist.fps-.5),chunk.start_frame/shotlist.fps]);
const six=lines.get('B1').chunks[1];musicStops.push([Math.max(0,six.start_frame/shotlist.fps-.5),six.start_frame/shotlist.fps]);
let active=0,stopIndex=0,intervalIndex=0;
for(let i=0;i<n;i++){
  const t=i/sr;
  while(intervalIndex<intervals.length&&intervals[intervalIndex][1]<=t)intervalIndex++;
  const speaking=intervalIndex<intervals.length&&t>=intervals[intervalIndex][0]&&t<intervals[intervalIndex][1];
  while(stopIndex<musicStops.length&&musicStops[stopIndex][1]<=t)stopIndex++;
  const stopped=stopIndex<musicStops.length&&t>=musicStops[stopIndex][0]&&t<musicStops[stopIndex][1];
  music[i]*=stopped?0:speaking?.251:1;
}

function at(id,chunk=0){return lines.get(id).chunks[chunk].start_frame/shotlist.fps;}
const shot=(id,local=0)=>shotlist.shots.find(x=>x.id===id).start_frame/shotlist.fps+local;
function click(t,amp=.16){noise(sfx,t,.045,amp,Math.floor(t*10000)+21);note(sfx,t,.025,1800,amp*.42,'sine');}
function thud(t,f=95,amp=.22){note(sfx,t,.16,f,amp,'sine');noise(sfx,t,.09,amp*.45,Math.floor(t*9000)+4);}
function whoosh(t,d=.45,amp=.12){noise(sfx,t,d,amp,Math.floor(t*2400)+8);}
// Swim start horn, pack splash and panicked heartbeat.
note(sfx,shot('P1')+.06,.72,392,.14,'saw');note(sfx,shot('P1')+.06,.72,523,.11,'saw');
for(let i=0;i<8;i++){const t=shot('P2')+.12+i*.22;noise(sfx,t,.20,.12,i+11);}
for(let i=0;i<3;i++){const t=at('S2')+i*.42;thud(t,56,.14);thud(t+.11,48,.11);}
whoosh(shot('P4')+.05,.35,.12);for(let i=0;i<12;i++)note(sfx,shot('P4')+.8+i*.08,.14,700+i*95,.018,'sine');
// Wetsuit gag, miss-and-spin, zip and transition clicks.
note(sfx,shot('W1')+.25,.42,670,.075,'saw');thud(shot('W1')+cues.w1_land_frame/24,76,.24);note(sfx,shot('W1')+cues.w1_land_frame/24,.28,190,.16,'sine');
whoosh(shot('W2')+.12,.72,.14);note(sfx,shot('W2')+.9,.24,460,.05,'sine');
note(sfx,shot('W4')+.18,.3,520,.12,'saw');click(at('X4',0)+.12,.2);
// Transition room tone and the R2 three-beat comedy accents.
noise(sfx,shot('X1'),shotlist.shots.find(x=>x.id==='X1').duration_frames/24,.012,401);
thud(at('R2',0),72,.24);note(sfx,at('R2',1),.34,160,.17,'sine');note(sfx,at('R2',1)+.09,.26,118,.12,'sine');note(sfx,at('R2',2),.25,780,.13,'saw');
for(let t=at('R3',0);t<shot('F1');t+=.34)click(t,.065);
// Finish crowd, hand slaps, finish beep, record scratch and phone/laugh accents.
for(let i=0;i<18;i++){const t=shot('F1')+i*.19;noise(sfx,t,.16,.035,i+501);}
for(const contactFrame of cues.f2_pass_frames)click(shot('F2')+contactFrame/24,.23);
note(sfx,shot('F3')+cues.f3_tape_frame/24,.34,980,.12,'sine');note(sfx,shot('F3')+cues.f3_tape_frame/24,.34,1230,.10,'sine');
whoosh(shot('B1')+.05,.35,.1);for(let i=0;i<7;i++)note(sfx,shot('B1')+.04+i*.06,.18,900+i*180,.022,'sine');
click(at('B2',2)+.1,.16);for(let i=0;i<4;i++)note(sfx,at('B2',2)+.25+i*.12,.09,270+i%2*80,.035,'triangle');

function wavStereo(data){
  const pcm=Buffer.alloc(data.length*4);for(let i=0;i<data.length;i++){
    const v=Math.max(-.95,Math.min(.95,data[i]));const s=Math.round(v*32767);pcm.writeInt16LE(s,i*4);pcm.writeInt16LE(s,i*4+2);
  }
  const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+pcm.length,4);h.write('WAVE',8);h.write('fmt ',12);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(sr,24);h.writeUInt32LE(sr*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);return Buffer.concat([h,pcm]);
}
await fs.writeFile(path.join(here,'music-ducked-v2.wav'),wavStereo(music));
await fs.writeFile(path.join(here,'sfx-v2.wav'),wavStereo(sfx));
console.log(JSON.stringify({duration_seconds:duration,bpm:114,voice_duck_db:-12,music:path.join(here,'music-ducked-v2.wav'),sfx:path.join(here,'sfx-v2.wav')},null,2));
