import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const rate=48000,seconds=32,frames=rate*seconds;
const musicPath=path.join(here,'gate3-music-v2.wav'),fxPath=path.join(here,'gate3-sfx-v2.wav');
for(const output of [musicPath,fxPath]){
  try{await fs.access(output);throw new Error(`Refusing to overwrite audio output: ${output}`);}
  catch(error){if(error.code!=='ENOENT')throw error;}
}
const chords=[
  [73.416,110,146.832,185.0],
  [55.0,82.407,110,138.591],
  [61.735,92.499,123.471,155.563],
  [49.0,73.416,98.0,123.471],
];
const voiceWindows=[[.18,1.25],[1.63,2.85],[9.57,12.3],[18.08,20.8],[21.08,23.7],[24.08,25.9],[29.08,31.4]];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let seed=0x39a17f2d;
function random(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296*2-1;}
function smooth(x){x=clamp(x,0,1);return x*x*(3-2*x);}
function wavBuffer(){const data=Buffer.alloc(44+frames*4);data.write('RIFF',0);data.writeUInt32LE(36+frames*4,4);data.write('WAVE',8);data.write('fmt ',12);data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(2,22);data.writeUInt32LE(rate,24);data.writeUInt32LE(rate*4,28);data.writeUInt16LE(4,32);data.writeUInt16LE(16,34);data.write('data',36);data.writeUInt32LE(frames*4,40);return data;}
const music=wavBuffer(),effects=wavBuffer();
const events=[
  {t:8/24,type:'click',amp:.18,pan:-.12},
  {t:30/24,type:'horn',amp:.28,pan:0},
  {t:60/24,type:'splash',amp:.30,pan:.12},
  {t:132/24,type:'underwater',amp:.20,pan:-.08},
  {t:162/24,type:'underwater',amp:.12,pan:.08},
  {t:184/24,type:'drip',amp:.11,pan:-.2},
  {t:216/24,type:'click',amp:.18,pan:.14},
  {t:222/24,type:'whoosh',amp:.18,pan:.1},
  {t:426/24,type:'whoosh',amp:.17,pan:-.08},
  {t:420/24,type:'foot',amp:.18,pan:0},
  {t:588/24,type:'tap',amp:.11,pan:.1},
  {t:660/24,type:'finish',amp:.24,pan:0},
];
for(let frame=0;frame<frames;frame++){
  const t=frame/rate,beat=t/.5,beatIndex=Math.floor(beat),beatPhase=beat%1,barBeat=beatIndex%4;
  const chordIndex=Math.floor(t/2)%4,n=chords[chordIndex];
  let duck=1;for(const [a,b] of voiceWindows){const fade=.06;const inFade=smooth((t-a)/fade),outFade=smooth((b-t)/fade);if(t>=a&&t<=b)duck=Math.min(duck,.501);else if(t>a-fade&&t<a)duck=Math.min(duck,1-.499*inFade);else if(t>b&&t<b+fade)duck=Math.min(duck,.501+.499*outFade);}
  const stripped=t>=21&&t<25;
  let ml=0,mr=0;
  if(t<1.5){
    const rise=smooth(t/1.5),noise=random();ml+=noise*.016*rise;mr+=noise*.014*rise;
    const sweep=45+rise*980;const tone=Math.sin(2*Math.PI*sweep*t)*.025*rise;ml+=tone;mr+=tone;
  }
  if(!stripped&&t>=1.5){
    const root=Math.sin(2*Math.PI*n[0]*t)*.040;
    const fifth=Math.sin(2*Math.PI*n[1]*t)*.018;
    const pluckPhase=t%1;
    const pluck=(Math.sin(2*Math.PI*n[2]*t)+.35*Math.sin(2*Math.PI*n[3]*t))*Math.exp(-pluckPhase*4)*.040;
    ml+=root+fifth+pluck;mr+=root*.98+fifth+pluck*.92;
    if(beatPhase<.12){
      const age=beatPhase*.5,env=Math.exp(-age*25),kick=Math.sin(2*Math.PI*(72-29*age)*age)*env*.16;
      ml+=kick;mr+=kick;
    }
    if(barBeat===1||barBeat===3){
      const age=beatPhase*.5,env=Math.exp(-age*34),clap=(random()*.6+Math.sin(2*Math.PI*1450*age)*.4)*env*.035;ml+=clap;mr+=clap;
    }
    const eighth=t%.25;if(eighth<.018){const hat=random()*Math.exp(-eighth*160)*.012;ml+=hat;mr-=hat*.35;}
  }else if(stripped&&beatPhase<.12){
    const age=beatPhase*.5,env=Math.exp(-age*18),kick=Math.sin(2*Math.PI*(55-18*age)*age)*env*.15;ml+=kick;mr+=kick;
  }
  if(t>=29){const outro=smooth((t-29)/.8);ml*=1-.12*outro;mr*=1-.12*outro;}
  ml*=duck;mr*=duck;
  let fxL=0,fxR=0;
  if(t>=21&&t<25){
    const beatLocal=(t-21)%0.5;if(beatLocal<.20){const env=Math.exp(-beatLocal*12);const heart=Math.sin(2*Math.PI*(52-18*beatLocal)*beatLocal)*env*.10;fxL+=heart;fxR+=heart;}
  }
  if(t>=9.5&&t<17){const phase=(t-9.5)*19;const whirr=(Math.sin(phase*2*Math.PI)+.35*Math.sin(phase*4*Math.PI))*.018;fxL+=whirr;fxR+=whirr*.92;}
  for(const [i,event] of events.entries()){
    const age=t-event.t;if(age<0||age>.9)continue;
    const env=event.type==='horn'?Math.exp(-age*2.2):event.type==='underwater'?Math.exp(-age*1.8):Math.exp(-age*8);
    let sound=0;
    if(event.type==='click'||event.type==='tap')sound=(random()*.7+Math.sin(2*Math.PI*(event.type==='tap'?280:1700)*age)*.3)*env;
    else if(event.type==='horn')sound=(Math.sin(2*Math.PI*196*age)+.7*Math.sin(2*Math.PI*246.94*age)+.4*Math.sin(2*Math.PI*293.66*age))*env;
    else if(event.type==='underwater')sound=(Math.sin(2*Math.PI*54*age)+.45*Math.sin(2*Math.PI*86*age+.4)+random()*.06)*env;
    else if(event.type==='splash'||event.type==='whoosh'||event.type==='drip')sound=random()*env*(event.type==='drip'?.3:1);
    else if(event.type==='foot')sound=(random()*.5+Math.sin(2*Math.PI*95*age)*.5)*env;
    else sound=(random()*.65+Math.sin(2*Math.PI*420*age)*.35)*env;
    fxL+=sound*event.amp*(1-event.pan)*.5;fxR+=sound*event.amp*(1+event.pan)*.5;
  }
  for(const [start,end] of [[18,21],[26,29]]){
    const local=t-start;if(local>=0&&local<end-start){
      const fade=Math.min(smooth(local/.28),smooth((end-start-local)/.38));
      const crowd=(Math.sin(2*Math.PI*330*t)+.55*Math.sin(2*Math.PI*418*t+1.1)+.35*Math.sin(2*Math.PI*560*t+2.2))*.018+(random()*.018);
      fxL+=crowd*fade;fxR+=crowd*fade*(.92+.08*Math.sin(t*2));
    }
  }
  const offset=44+frame*4;
  music.writeInt16LE(Math.round(clamp(Math.tanh(ml*1.8),-1,1)*32767),offset);
  music.writeInt16LE(Math.round(clamp(Math.tanh(mr*1.8),-1,1)*32767),offset+2);
  effects.writeInt16LE(Math.round(clamp(Math.tanh(fxL),-1,1)*32767),offset);
  effects.writeInt16LE(Math.round(clamp(Math.tanh(fxR),-1,1)*32767),offset+2);
}
// Blend the last 200 ms into the first 200 ms so the musical loop has no hard edge.
const cross=rate*.2;
for(let i=0;i<cross;i++)for(const data of [music,effects]){
  const a=i/cross,tail=44+(frames-cross+i)*4,head=44+i*4;
  for(let channel=0;channel<2;channel++){
    const value=data.readInt16LE(tail+channel*2)*(1-a)+data.readInt16LE(head+channel*2)*a;
    data.writeInt16LE(Math.round(value),tail+channel*2);
  }
}
await fs.writeFile(musicPath,music,{flag:'wx'});await fs.writeFile(fxPath,effects,{flag:'wx'});
console.log(JSON.stringify({music:musicPath,effects:fxPath,duration_seconds:seconds,sample_rate:rate,bpm:120},null,2));
