import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const fps=24,sr=24000,samplesPerFrame=sr/fps,minShotFrames=36,targetFrames=64*fps,maxFrames=68*fps;
const spec=JSON.parse(await fs.readFile(path.join(here,'narration-script.json'),'utf8'));
// Source metadata retains the measured per-line WAV filenames; the published
// measurements file is rewritten below with the final frame-snapped schedule.
const measurement=JSON.parse(await fs.readFile(path.join(here,'narration-source-measurements-v1.json'),'utf8'));
const lineSpec=new Map(spec.lines.map(x=>[x.id,x]));
const measured=new Map(measurement.lines.map(x=>[x.id,x]));
const lineSamples=new Map();
for(const line of spec.lines){
  const file=path.join(here,measured.get(line.id).wav);
  const wav=await fs.readFile(file);
  if(wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE')throw new Error(`Invalid line audio: ${file}`);
  lineSamples.set(line.id,wav.readUInt32LE(40)/2);
}

const oldRanges={
  H1:[0,60],H2:[60,120],P1:[120,168],P2:[168,240],P3:[240,300],P4:[300,384],
  W1:[384,444],W2:[444,516],W3:[516,588],W4:[588,648],X1:[648,720],X2:[720,792],
  X3:[792,852],X4:[852,912],R1:[912,984],R2:[984,1056],R3:[1056,1176],
  F1:[1176,1248],F2:[1248,1320],F3:[1320,1392],B1:[1392,1464],B2:[1464,1536],
};

const shots=[
  {id:'H1',line:'H1',camera:'Waterline ECU; slow push-in',action:'Mid-panic, eyes wide, goggles askew, mouth gasping; water and swimmers flick through foreground.',extras:'Hook title from frame 0; panic acting; caption chunks.'},
  {id:'H2',line:'H2',camera:'Side medium; slight dolly',action:'Tease item 4: Mara runs off the bike, knees buckle, she wobbles and looks down baffled.',extras:'Hook title fades; captions.'},
  {id:'P1',line:'S1',startOffsetFrames:-8,endChunk:['S1',2],camera:'Wide, low from water toward beach',action:'Horn; the swim pack charges in; Mara is in the middle.',extras:'Number card 1; counter 1/5; first two narration chunks.'},
  {id:'P2',startChunk:['S1',2],endLine:'S2',camera:'Inside pack at waterline; handheld ±3 px',action:'Arm across lens on “Arms”; foot splash on “Feet”; Mara shivers on “Cold water”.',extras:'Captions; repeated splash/arm beats.'},
  {id:'P3',line:'S2',camera:'ECU, head up out of water',action:'Three gasping chest beats; eyes dart; foggy goggles; heartbeat accent.',extras:'Keyword “the panic”; captions.'},
  {id:'P4',line:'S3',camera:'Wide side at field edge, then underwater side view',action:'Rewind scrub; Mara waits aside and starts easy; internal cut to long exhale bubbles and relaxed stroke.',extras:'Pills START WIDE and BREATHE OUT; captions.'},
  {id:'W1',line:'W1',startOffsetFrames:-8,camera:'Grass near beach; medium-wide, static',action:'Wetsuit stuck at knee; wobble, topple, hold, bounce; Kai laughs behind.',extras:'Number card 2; counter 2/5; captions.'},
  {id:'W2',line:'W2',camera:'Front tracking backwards',action:'Mara misses zip cord and spins one full turn, then dizzy sway.',extras:'Keyword “the wrestle”; captions.'},
  {id:'W3',line:'W3-W4',endChunk:['W3-W4',1],camera:'Warm sunrise medium; slow push-in',action:'Calm early wetsuit routine; smooths shoulders and zips; Kai thumbs up.',extras:'Pill PUT IT ON EARLY; 0.6 s pause; captions.'},
  {id:'W4',startChunk:['W3-W4',1],endLine:'X1',endOffsetFrames:-8,camera:'Front tracking as she exits water',action:'Pulls zip while running; suit peels to waist mid-stride.',extras:'Pill UNZIP ON THE RUN; captions.'},
  {id:'X1',line:'X1',startOffsetFrames:-8,endLine:'X2',endOffsetFrames:-12,camera:'High crane over transition rows; slow descent',action:'120+ near-identical racked bikes; Mara jogs down the wrong row.',extras:'Number card 3; counter 3/5; captions.'},
  {id:'X2',startLine:'X2',startOffsetFrames:-12,endLine:'X3',camera:'Ground-level slow 360° orbit',action:'Lost among similar bikes; left, right, hands on head.',extras:'Keyword “the bike maze”; 0.6 s marked pause; captions.'},
  {id:'X3',line:'X3',camera:'Medium at dawn then race-time match cut',action:'Mara lays coral towel, points to ROW D, then spots the sign in race grade.',extras:'Pill PICK A LANDMARK; captions.'},
  {id:'X4',line:'X4',endLine:'R1',endOffsetFrames:-8,camera:'Chin-strap insert into medium tracking',action:'Buckle click, then lifts bike and runs toward mount line.',extras:'Pill HELMET FIRST; no riding in transition; captions.'},
  {id:'R1',line:'R1',startOffsetFrames:-8,endLine:'R2',endOffsetFrames:-12,camera:'Side at dismount line',action:'Racks bike, starts running; first steps alien and wobbly.',extras:'Number card 4; counter 4/5; captions.'},
  {id:'R2',startLine:'R2',startOffsetFrames:-12,endLine:'R3',camera:'Side tracking, camera slows as Mara drifts back',action:'Heavy brick legs; wobbly knees; duck-foot turn-out and disbelief. Preserve each §7 beat.',extras:'Keyword brick legs; three distinct music-stop beats; captions.'},
  {id:'R3',line:'R3',endLine:'F1',endOffsetFrames:-8,camera:'Front 3/4 tracking; slow dolly back',action:'Shorter, quicker cadence; clay cracks away; normal stride and smile return.',extras:'Pill SHORT, QUICK STEPS; metronome; captions.'},
  {id:'F1',line:'F1',startOffsetFrames:-8,camera:'Low wide in finishing chute',action:'Crowd, GO MARA sign and bib; Mara reaches finish with arms up.',extras:'Number card 5; counter 5/5; captions.'},
  {id:'F2',line:'F2',camera:'Side tracking along barrier',action:'Kids hold out hands; Mara high-fives three hands in rhythm.',extras:'Captions; high-five contacts.'},
  {id:'F3',line:'F3',camera:'Low front; 0.5x slow-motion line crossing',action:'Arms in V, tape break, medal, Kai towel and hug.',extras:'Keyword winning; captions; slow motion.'},
  {id:'B1',line:'B1',startOffsetFrames:-6,camera:'Medium on grass after race',action:'Medal on; Mara scrolls phone; Kai lies flat, exhausted.',extras:'Gold 6? card lands on “six”; record scratch and sparkle; no progress counter.'},
  {id:'B2',line:'B2',camera:'Phone over-shoulder then pull back',action:'Generic race sign-up page; Mara taps REGISTER; Kai sits, laughs and facepalms.',extras:'End title; final frame holds in a moving composition; captions.'},
];

// Leave 20 full frames for the final R2 "Wrong" gag beat: 2 anticipation,
// 6-foot turn-out, and 12-frame look-down hold from the plan's §7.
const extraGapBefore=new Map([['R3',4]]);
function schedule(){
  const lines=[];let prevEndSample=0;
  for(let i=0;i<spec.lines.length;i++){
    const line=spec.lines[i],m=measured.get(line.id),samples=lineSamples.get(line.id);
    let gapFrames=i===0?0:Math.max(line.number_card?8:6,Math.ceil((line.pause_before||0)*fps));
    gapFrames+=extraGapBefore.get(line.id)||0;
    const startFrame=i===0?0:Math.ceil(prevEndSample/samplesPerFrame+gapFrames-1e-9);
    const startSample=startFrame*samplesPerFrame,endSample=startSample+samples;
    const chunks=m.chunks.map(c=>{
      const startOffsetFrames=Math.round((c.start_s-m.start_s)*fps),endOffsetFrames=Math.round((c.end_s-m.start_s)*fps);
      return {...c,start_frame:startFrame+startOffsetFrames,end_frame:startFrame+endOffsetFrames,start_offset_frames:startOffsetFrames,end_offset_frames:endOffsetFrames};
    });
    lines.push({...m,start_frame:startFrame,end_frame:Math.ceil(endSample/samplesPerFrame-1e-9),start_sample:startSample,end_sample:endSample,gap_before_frames:gapFrames,chunks});
    prevEndSample=endSample;
  }
  return new Map(lines.map(x=>[x.id,x]));
}
function getCue(ref,lineMap){
  if(!ref)return null;
  if(ref.line){const l=lineMap.get(ref.line);return l.start_frame+(ref.offsetFrames||0);}
  if(ref.startLine){const l=lineMap.get(ref.startLine);return l.start_frame+(ref.offsetFrames||0);}
  if(ref.startChunk){return lineMap.get(ref.startChunk[0]).chunks[ref.startChunk[1]].start_frame+(ref.offsetFrames||0);}
  if(ref.endLine){const l=lineMap.get(ref.endLine);return l.start_frame+(ref.endOffsetFrames||0);}
  if(ref.endChunk){return lineMap.get(ref.endChunk[0]).chunks[ref.endChunk[1]].start_frame+(ref.endOffsetFrames||0);}
  return null;
}
function calculate(lineMap,durationFrames){
  const starts=shots.map(s=>getCue({line:s.line,startLine:s.startLine,startChunk:s.startChunk,offsetFrames:s.startOffsetFrames},lineMap));
  return shots.map((s,index)=>{
    const start=starts[index];
    const end=s.endChunk?lineMap.get(s.endChunk[0]).chunks[s.endChunk[1]].start_frame+(s.endOffsetFrames||0):s.endLine?lineMap.get(s.endLine).start_frame+(s.endOffsetFrames||0):index+1<starts.length?starts[index+1]:durationFrames;
    const [oldStart,oldEnd]=oldRanges[s.id];
    return {...s,start_frame:start,end_frame:end,old_start_frame:oldStart,old_end_frame:oldEnd};
  });
}

let lineMap=schedule();
let durationFrames=Math.max(targetFrames,...[...lineMap.values()].map(l=>l.end_frame));
let current=calculate(lineMap,durationFrames);
for(let iteration=0;iteration<spec.lines.length+1;iteration++){
  const short=current.find(s=>s.end_frame-s.start_frame<minShotFrames);
  if(!short)break;
  const nextIndex=current.findIndex(s=>s.id===short.id)+1;
  const nextShot=current[nextIndex];
  const nextLine=short.endLine||nextShot?.line||nextShot?.startLine||nextShot?.startChunk?.[0];
  if(!nextLine)throw new Error(`${short.id} is shorter than 36 frames and needs an internal phrase hold.`);
  const deficit=minShotFrames-(short.end_frame-short.start_frame);
  extraGapBefore.set(nextLine,(extraGapBefore.get(nextLine)||0)+deficit);
  lineMap=schedule();durationFrames=Math.max(targetFrames,...[...lineMap.values()].map(l=>l.end_frame));current=calculate(lineMap,durationFrames);
}
if(current.some(s=>s.end_frame-s.start_frame<minShotFrames))throw new Error(`Shot shorter than 36 frames: ${current.filter(s=>s.end_frame-s.start_frame<minShotFrames).map(s=>s.id).join(', ')}`);
durationFrames=Math.max(targetFrames,...[...lineMap.values()].map(l=>l.end_frame));
if(durationFrames>maxFrames)throw new Error(`Narration timeline is ${durationFrames} frames, above the 68 second limit.`);
current.at(-1).end_frame=durationFrames;
for(const s of current){if(s.end_frame<=s.start_frame)throw new Error(`Invalid frame range for ${s.id}`);s.start_seconds=+(s.start_frame/fps).toFixed(3);s.end_seconds=+(s.end_frame/fps).toFixed(3);s.duration_frames=s.end_frame-s.start_frame;}

const finalLines=[...lineMap.values()].map(l=>({id:l.id,text:lineSpec.get(l.id).chunks.join(' '),start_frame:l.start_frame,end_frame:l.end_frame,words:l.words,words_per_second:+l.words_per_second.toFixed(3),voice_duration_s:l.voice_duration_s,marked_internal_pause_s:l.marked_internal_pause_s,gap_before_frames:l.gap_before_frames,number_card:l.number_card,hook:Boolean(lineSpec.get(l.id).hook),chunks:l.chunks.map(c=>({text:c.text,lowercase:c.text.toLowerCase(),start_frame:c.start_frame,end_frame:c.end_frame,words:c.words}))}));
const output={title:spec.title,gate:'Gate 1 animatic',fps,duration_frames:durationFrames,duration_seconds:+(durationFrames/fps).toFixed(3),resolution:'1080x1920',cut_policy:'Hard cuts on phrase boundaries; number cards wipe in over 8 frames; no dissolves.',narration_voice:spec.voice,narration_audio:'narration-v1-24k.wav',shots:current.map(s=>({id:s.id,start_frame:s.start_frame,end_frame:s.end_frame,start_seconds:s.start_seconds,end_seconds:s.end_seconds,duration_frames:s.duration_frames,old_start_frame:s.old_start_frame,old_end_frame:s.old_end_frame,camera:s.camera,action:s.action,on_screen_extras:s.extras,line_id:s.line??s.startLine??s.startChunk?.[0]??null,start_anchor:s.line?{type:'line',line_id:s.line}:s.startLine?{type:'line',line_id:s.startLine}:s.startChunk?{type:'chunk',line_id:s.startChunk[0],chunk_index:s.startChunk[1]}:null,start_offset_frames:s.startOffsetFrames??0,end_anchor:s.endChunk?{type:'chunk',line_id:s.endChunk[0],chunk_index:s.endChunk[1],offset_frames:s.endOffsetFrames??0}:s.endLine?{type:'line',line_id:s.endLine,offset_frames:s.endOffsetFrames??0}:null})),narration_lines:finalLines,extra_gap_frames:Object.fromEntries(extraGapBefore)};

// Rebuild a frame-snapped narration WAV from each measured line, preserving its generated timing and all explicit pauses.
const totalSamples=durationFrames*samplesPerFrame;
const finalAudio=new Int16Array(totalSamples);
for(const line of lineMap.values()){
  const wav=await fs.readFile(path.join(here,line.wav));
  const sampleCount=wav.readUInt32LE(40)/2;
  const outOffset=line.start_sample;
  for(let i=0;i<sampleCount;i++)finalAudio[outOffset+i]=wav.readInt16LE(44+i*2);
}
const pcm=Buffer.alloc(finalAudio.length*2);for(let i=0;i<finalAudio.length;i++)pcm.writeInt16LE(finalAudio[i],i*2);
const header=Buffer.alloc(44);header.write('RIFF',0);header.writeUInt32LE(36+pcm.length,4);header.write('WAVE',8);header.write('fmt ',12);header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22);header.writeUInt32LE(sr,24);header.writeUInt32LE(sr*2,28);header.writeUInt16LE(2,32);header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(pcm.length,40);
await fs.writeFile(path.join(here,'narration-v1-24k.wav'),Buffer.concat([header,pcm]));
await fs.writeFile(path.join(here,'shotlist-v1.json'),JSON.stringify(output,null,2));
measurement.lines=finalLines;measurement.full_duration_s=output.duration_seconds;measurement.duration_frames=durationFrames;measurement.note='Final line-level measurements from generated Kokoro WAV samples. WPS is words divided by voiced duration, excluding marked pauses and inter-line gaps.';
await fs.writeFile(path.join(here,'narration-measurements-v1.json'),JSON.stringify(measurement,null,2));
console.log(JSON.stringify({duration_frames:durationFrames,duration_seconds:output.duration_seconds,extra_gap_frames:output.extra_gap_frames,shots:current.map(s=>({id:s.id,start:s.start_frame,end:s.end_frame,duration:s.duration_frames})),lines:finalLines.map(l=>({id:l.id,start:l.start_frame,end:l.end_frame,wps:l.words_per_second}))},null,2));
