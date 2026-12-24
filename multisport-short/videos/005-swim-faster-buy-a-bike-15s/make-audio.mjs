// Music bed, sound effects and final mix for Video 005, placed from the shot list (default shotlist-v2.json).
//   node videos/005-swim-faster-buy-a-bike-15s/make-audio.mjs v1     writes audio/swim-bike-mix-v1.m4a and its report; refuses to overwrite
// Everything is synthesised here; no outside recordings. The narration is not moved or stretched.
// Plan: one music bed that plays through the whole film (120 beats a minute, so the 2 s stroke cycle is one bar):
// bouncy under the swim (S1, S2), thinned to bass and a soft tick with a low swell through the reveal (S3), full with a
// showroom chord when the lights come on (S4), and turned minor and downward for the last two shots (S5, S6).
// Effects: lapping water on the lake shots, a clunk on the lights, a whoosh and click as the microscope closes in.
// Rule (PROJECT-DIRECTION.md, "Narration and sound"): music and effects stay well under the narrator. The script
// measures that and exits with an error if the mix breaks it.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {findFfmpeg} from '../../render/page-capture.mjs';

const here=path.dirname(fileURLToPath(import.meta.url)),version=process.argv[2]||'v1',shotlistVersion=process.argv[3]||'v2',sr=48000,TAU=Math.PI*2;
if(!/^v\d+$/.test(version))throw new Error(`Invalid version: ${version}`);
const final=path.join(here,'audio',`swim-bike-mix-${version}.m4a`),reportFile=path.join(here,'audio',`swim-bike-mix-${version}.json`);
if(await fs.access(final).then(()=>true,()=>false))throw new Error(`Refusing to overwrite ${final}`);
const shotlist=JSON.parse(await fs.readFile(path.join(here,`shotlist-${shotlistVersion}.json`),'utf8'));
const fps=shotlist.fps,duration=shotlist.duration_frames/fps,n=Math.round(duration*sr);
const shot=id=>{const s=shotlist.shots.find(x=>x.id===id);return {start:s.start_frame/fps,end:s.end_frame/fps,length:s.duration_frames/fps};};
const S1=shot('S1'),S2=shot('S2'),S3=shot('S3'),S4=shot('S4'),S5=shot('S5'),S6=shot('S6');
const music=new Float32Array(n),sfx=new Float32Array(n);

function note(buf,start,length,freq,amp,{wave='sine',decay=5.5,attack=.008,bend=0}={}){
  const a=Math.max(0,Math.floor(start*sr)),b=Math.min(n,Math.ceil((start+length)*sr));let phase=0;
  for(let i=a;i<b;i++){
    const t=(i-a)/sr,f=freq*Math.pow(2,bend*t/length/12);phase+=TAU*f/sr;
    const env=Math.min(1,t/attack)*Math.exp(-t*decay)*Math.min(1,(length-t)/.02);
    const v=wave==='triangle'?2/Math.PI*Math.asin(Math.sin(phase)):wave==='bright'?Math.sin(phase)+.45*Math.sin(2*phase)+.3*Math.sin(3*phase)+.15*Math.sin(4*phase):Math.sin(phase)+.18*Math.sin(2*phase);
    buf[i]+=amp*env*v;
  }
}
function rng(seed){let s=(seed|0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/0xffffffff*2-1;};}
// Noise through a one-pole low-pass (cutoff in Hz), shaped by an envelope function of time within the sound (0 to 1).
function wash(buf,start,length,amp,cutoff,envelope,seed=7){
  const r=rng(seed),a=Math.max(0,Math.floor(start*sr)),b=Math.min(n,Math.ceil((start+length)*sr)),k=1-Math.exp(-TAU*cutoff/sr);let y=0;
  for(let i=a;i<b;i++){const t=(i-a)/sr;y+=k*(r()-y);buf[i]+=amp*y*envelope(t,t/length);}
}
const edge=(t,length,fade=.06)=>Math.min(1,t/fade,(length-t)/fade);

// --- Music -------------------------------------------------------------------------------------------------------
const beat=.5,major=[130.81,174.61,196,130.81],minor=[110,146.83,164.81,110];
const up=[659.25,783.99,880,783.99,659.25,587.33,659.25,523.25],down=[440,392,349.23,329.63,293.66,261.63,246.94,220];
const section=t=>t<S3.start?'swim':t<S4.start?'reveal':t<S5.start?'bike':'sink';
for(let b=0;b*beat<duration-.1;b++){
  const t=b*beat,sec=section(t),bar=Math.floor(b/4)%4,root=(sec==='sink'?minor:major)[bar];
  if(b%2===0)note(music,t,beat*1.6,root,.09,{wave:'triangle',decay:4});
  if(sec==='reveal'){note(music,t,beat*.2,root*8,.02,{decay:22});continue;} // the bed holds its pulse but empties out
  note(music,t+beat/2,beat*.4,root*2*Math.pow(2,(b%2?7:sec==='sink'?3:4)/12),.045,{wave:'triangle',decay:9});
  note(music,t,beat*.45,(sec==='sink'?down:up)[b%8],.04,{decay:8,bend:sec==='sink'?-.5:0});
}
// A low fifth swells under the thinned bed through the reveal.
wash(music,S3.start,S3.length,.14,90,(t,u)=>u*u*edge(t,S3.length,.03),3);
for(const [f,a] of [[55,.05],[82.41,.032],[110,.014]]){
  const start=Math.floor(S3.start*sr),end=Math.floor(S3.end*sr);
  for(let i=start;i<end;i++){const t=(i-start)/sr,u=t/S3.length;music[i]+=a*(.15+.85*u*u)*Math.min(1,t/.4,(S3.length-t)/.03)*Math.sin(TAU*f*t);}
}
// Showroom chord on the lights: an open major chord that rings through S4 over the bed.
for(const [semi,a] of [[0,.06],[7,.045],[12,.045],[16,.04],[19,.03],[24,.02]])note(music,S4.start+.02,S4.length-.04,130.81*Math.pow(2,semi/12),a,{wave:'bright',decay:1.1,attack:.004});

// Drop the music 12 dB under speech, with a short glide so the change is not heard as a click.
const speech=shotlist.narration_lines.map(l=>[l.start_s,l.end_s]);
{let g=1;const k=1-Math.exp(-1/(.04*sr));for(let i=0;i<n;i++){const t=i/sr,target=speech.some(([a,b])=>t>=a-.03&&t<b+.05)?.251:1;g+=k*(target-g);music[i]*=g;}}

// --- Effects (kept small: accents, never as loud as the voice) ---------------------------------------------------------
// Lapping water under the lake shots. One swell a second: the stroke puts a hand in the water once a second.
const lap=(level,phase)=>(t,u)=>level*(.55+.45*Math.sin(TAU*(t+phase)))*(.8+.2*Math.sin(TAU*.31*t));
const water=new Float32Array(n); // kept apart so its level against the voice can be reported
wash(water,S1.start,S2.end-S1.start,.15,900,(t,u)=>lap(1,0)(t,u)*edge(t,S2.end-S1.start,.04),11);
wash(water,S5.start,duration-S5.start,.1,500,(t,u)=>lap(1,.3)(t,u)*edge(t,duration-S5.start,.05),12); // seen from high above: quieter and duller
for(let i=0;i<n;i++)sfx[i]+=water[i];
// Lights on: a relay clunk at the first frame of S4.
note(sfx,S4.start,.22,62,.2,{decay:14,attack:.002});wash(sfx,S4.start,.06,.2,3000,(t,u)=>Math.exp(-t*60),21);
// Microscope closes in over the first 8 frames of S6: a falling whoosh, then a small click as it seats.
wash(sfx,S6.start,.36,.3,1600,(t,u)=>Math.sin(Math.PI*Math.min(1,u))**2,31);note(sfx,S6.start,.34,520,.025,{decay:3,bend:-14});
note(sfx,S6.start+8/fps,.03,1700,.035,{decay:40,attack:.001});wash(sfx,S6.start+8/fps,.03,.12,4000,(t,u)=>Math.exp(-t*90),32);

// --- Mix ---------------------------------------------------------------------------------------------------------
const wav=await fs.readFile(path.join(here,shotlist.narration_audio));
if(wav.readUInt16LE(22)!==1||wav.readUInt16LE(34)!==16)throw new Error('Narration must be 16-bit mono');
const voiceRate=wav.readUInt32LE(24),dataAt=wav.indexOf('data',12)+8,voiceCount=wav.readUInt32LE(dataAt-4)/2;
const voice=new Float32Array(n);
for(let i=0;i<n;i++){const src=i*voiceRate/sr,k=Math.floor(src),f=src-k,a=k<voiceCount?wav.readInt16LE(dataAt+k*2)/32768:0,b=k+1<voiceCount?wav.readInt16LE(dataAt+(k+1)*2)/32768:0;voice[i]=a+(b-a)*f;}
const MUSIC=.8,SFX=.8,pcm=Buffer.alloc(n*4);
for(let i=0;i<n;i++){const v=Math.max(-.98,Math.min(.98,Math.tanh(1.15*(voice[i]+music[i]*MUSIC+sfx[i]*SFX))/Math.tanh(1.15))),s=Math.round(v*32767);pcm.writeInt16LE(s,i*4);pcm.writeInt16LE(s,i*4+2);}
const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+pcm.length,4);h.write('WAVE',8);h.write('fmt ',12);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(sr,24);h.writeUInt32LE(sr*4,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
const pre=path.join(here,`mix-${version}-preloudnorm.wav`);await fs.mkdir(path.join(here,'audio'),{recursive:true});await fs.writeFile(pre,Buffer.concat([h,pcm]));
const ffmpeg=await findFfmpeg();
const ff=args=>{const r=spawnSync(ffmpeg,args,{encoding:'utf8',windowsHide:true,maxBuffer:4e6});if(r.error)throw r.error;if(r.status!==0)throw new Error(`FFmpeg failed: ${r.stderr}`);return r.stderr;};
const loudness=file=>JSON.parse(ff(['-hide_banner','-i',file,'-af','loudnorm=I=-14:TP=-1:LRA=11:print_format=json','-f','null','-']).match(/\{[\s\S]*\}/)[0]);
// Two passes: measure, then apply one fixed gain (linear), so the balance and the quiet build-up are kept as mixed.
const m=loudness(pre);
ff(['-y','-v','error','-i',pre,'-af',`loudnorm=I=-14:TP=-1:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`,'-ar','48000','-c:a','aac','-b:a','192k','-t',String(duration),'-f','mp4',final]);
const out=loudness(final);
// How far the bed sits under the voice while someone is speaking, and how loud it is in the gaps.
const db=x=>+(20*Math.log10(Math.max(x,1e-9))).toFixed(1);
function rms(get,windows){let s=0,c=0;for(const [a,b] of windows)for(let i=Math.floor(a*sr);i<Math.min(n,Math.floor(b*sr));i++){const v=get(i);s+=v*v;c++;}return Math.sqrt(s/Math.max(1,c));}
const bed=i=>music[i]*MUSIC+sfx[i]*SFX;
const report={mix:path.basename(final),shotlist:`shotlist-${shotlistVersion}.json`,narration:shotlist.narration_audio,duration_seconds:+duration.toFixed(3),
  integrated_lufs:+out.input_i,true_peak_db:+out.input_tp,loudness_range:+out.input_lra,target_lufs:-14,loudness_pass:Math.abs(+out.input_i+14)<=1,
  before_normalising:{integrated_lufs:+m.input_i,true_peak_db:+m.input_tp},
  voice_rms_db_in_speech:db(rms(i=>voice[i],speech)),bed_rms_db_in_speech:db(rms(bed,speech)),
  bed_rms_db_by_shot:Object.fromEntries(shotlist.shots.map(s=>[s.id,db(rms(bed,[[s.start_frame/fps,s.end_frame/fps]]))])),
  cues:{music:'whole film',reveal_swell_s:[+S3.start.toFixed(3),+S3.end.toFixed(3)],lights_clunk_s:+S4.start.toFixed(3),microscope_whoosh_s:+S6.start.toFixed(3),microscope_click_s:+(S6.start+8/fps).toFixed(3)}};
report.voice_over_bed_db=+(report.voice_rms_db_in_speech-report.bed_rms_db_in_speech).toFixed(1);
// The narrator-in-front rule, measured on what is mixed (before the one overall gain, which moves voice and bed alike).
const peak=get=>{let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(get(i)));return m;};
const win=Math.round(.4*sr),hop=Math.round(.05*sr);let loud=0,loudAt=0;
for(let a=0;a+win<=n;a+=hop){const r=rms(bed,[[a/sr,(a+win)/sr]]);if(r>loud){loud=r;loudAt=a/sr;}}
const music400=(()=>{let m=0;for(let a=0;a+win<=n;a+=hop)m=Math.max(m,rms(i=>music[i]*MUSIC,[[a/sr,(a+win)/sr]]));return m;})(),sfx400=(()=>{let m=0;for(let a=0;a+win<=n;a+=hop)m=Math.max(m,rms(i=>sfx[i]*SFX,[[a/sr,(a+win)/sr]]));return m;})();
report.rule={
  bed_under_voice_while_speaking_db:{value:report.voice_over_bed_db,limit:'>= 12',pass:report.voice_over_bed_db>=12},
  loudest_0_4s_of_music_and_effects_under_voice_db:{value:+(report.voice_rms_db_in_speech-db(loud)).toFixed(1),at_s:+loudAt.toFixed(2),limit:'>= 8',pass:report.voice_rms_db_in_speech-db(loud)>=8},
  loudest_0_4s_of_effects_alone_under_voice_db:{value:+(report.voice_rms_db_in_speech-db(sfx400)).toFixed(1),limit:'>= 10',pass:report.voice_rms_db_in_speech-db(sfx400)>=10},
  loudest_0_4s_of_music_alone_under_voice_db:{value:+(report.voice_rms_db_in_speech-db(music400)).toFixed(1),limit:'reported'},
  peak_of_music_and_effects_under_voice_peak_db:{value:+(db(peak(i=>voice[i]))-db(peak(bed))).toFixed(1),limit:'>= 6',pass:db(peak(i=>voice[i]))-db(peak(bed))>=6}};
report.water_under_voice_while_speaking_db=+(report.voice_rms_db_in_speech-db(rms(i=>water[i]*SFX,speech.filter(([a])=>a<S3.start||a>=S5.start)))).toFixed(1);
report.rule_pass=Object.values(report.rule).every(r=>r.pass!==false);
await fs.writeFile(reportFile,JSON.stringify(report,null,1)+'\n');await fs.rm(pre);
console.log(JSON.stringify(report,null,1));
if(!report.rule_pass||!report.loudness_pass){await fs.rename(final,final.replace('.m4a','.failed.m4a'));throw new Error('The mix breaks the loudness rule or target; it was kept as .failed.m4a for listening only. Fix the levels at their source and run again.');}
