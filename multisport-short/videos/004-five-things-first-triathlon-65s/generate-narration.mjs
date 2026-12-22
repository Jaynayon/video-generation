import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {KokoroTTS} from 'kokoro-js';

const here=path.dirname(fileURLToPath(import.meta.url));
const script=JSON.parse(await fs.readFile(path.join(here,'narration-script.json'),'utf8'));
const model=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'cpu'});
const sr=24000,fps=24,baseGapFrames=6,numberGapFrames=8;
const textWords=s=>s.match(/[A-Za-z0-9]+(?:['’][A-Za-z]+)?|…/g)||[];
const silence=seconds=>new Float32Array(Math.max(0,Math.round(seconds*sr)));
function wav(samples,sampleRate){
  const pcm=Buffer.alloc(samples.length*2);
  for(let i=0;i<samples.length;i++){
    const x=Math.max(-1,Math.min(1,samples[i]));
    pcm.writeInt16LE(Math.round(x<0?x*32768:x*32767),i*2);
  }
  const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(36+pcm.length,4);h.write('WAVE',8);h.write('fmt ',12);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(1,22);h.writeUInt32LE(sampleRate,24);h.writeUInt32LE(sampleRate*2,28);h.writeUInt16LE(2,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);return Buffer.concat([h,pcm]);
}
const measurements=[];
const audioSections=[];
const lineAudioParts=[];
await fs.mkdir(path.join(here,'voice-lines'),{recursive:true});
let cursorSamples=0;

for(let lineIndex=0;lineIndex<script.lines.length;lineIndex++){
  const line=script.lines[lineIndex];
  const gapBeforeSeconds=lineIndex===0?0:Math.max(line.number_card?numberGapFrames/fps:baseGapFrames/fps,line.pause_before||0);
  const gapSamples=Math.round(gapBeforeSeconds*sr);
  if(gapSamples){audioSections.push({type:'pause',line_id:line.id,reason:line.pause_before?'marked pause / minimum line gap':'minimum inter-line gap',samples:silence(gapBeforeSeconds),duration_s:gapBeforeSeconds});cursorSamples+=gapSamples;}
  const startSamples=cursorSamples;
  const speed=line.tts_speed??1;
  const chunks=[];
  const currentLineParts=[];
  let voicedSamples=0,internalPauseSamples=0;
  for(let i=0;i<line.chunks.length;i++){
    const text=line.chunks[i];
    const generated=await model.generate(text,{voice:script.voice,speed});
    if(generated.sampling_rate!==sr)throw new Error(`Unexpected sample rate ${generated.sampling_rate} for ${line.id}`);
    const samples=generated.audio;
    const seconds=samples.length/sr,words=textWords(text).length;
    const chunk={index:i,text,words,start_s:+(cursorSamples/sr).toFixed(3),end_s:+((cursorSamples+samples.length)/sr).toFixed(3),duration_s:+seconds.toFixed(3),words_per_second:+(words/seconds).toFixed(3)};
    chunks.push(chunk);audioSections.push({type:'speech',line_id:line.id,chunk_index:i,text,words,samples,duration_s:seconds});currentLineParts.push(samples);
    cursorSamples+=samples.length;voicedSamples+=samples.length;
    const pause=line.pauses_after?.[String(i)]||0;
    if(pause){const pauseAudio=silence(pause),pauseSamples=pauseAudio.length;audioSections.push({type:'pause',line_id:line.id,after_chunk:i,reason:'marked pause/beat',samples:pauseAudio,duration_s:pause});currentLineParts.push(pauseAudio);cursorSamples+=pauseSamples;internalPauseSamples+=pauseSamples;}
  }
  const lineSampleCount=currentLineParts.reduce((sum,s)=>sum+s.length,0),lineAudio=new Float32Array(lineSampleCount);let lineAt=0;
  for(const part of currentLineParts){lineAudio.set(part,lineAt);lineAt+=part.length;}
  const lineFile=`${line.id}.wav`;await fs.writeFile(path.join(here,'voice-lines',lineFile),wav(lineAudio,sr));
  lineAudioParts.push({id:line.id,file:`voice-lines/${lineFile}`,samples:lineSampleCount});
  const words=line.chunks.reduce((sum,chunk)=>sum+textWords(chunk).length,0);
  measurements.push({id:line.id,start_s:+(startSamples/sr).toFixed(3),end_s:+(cursorSamples/sr).toFixed(3),gap_before_s:+gapBeforeSeconds.toFixed(3),voice_duration_s:+(voicedSamples/sr).toFixed(3),marked_internal_pause_s:+(internalPauseSamples/sr).toFixed(3),duration_s:+((cursorSamples-startSamples)/sr).toFixed(3),wav:`voice-lines/${lineFile}`,words,words_per_second:+(words/(voicedSamples/sr)).toFixed(3),tts_speed:speed,number_card:line.number_card??null,surprise_card:Boolean(line.surprise_card),chunks});
}

const totalSamples=audioSections.reduce((sum,section)=>sum+section.samples.length,0);
const mixed=new Float32Array(totalSamples);let at=0;
for(const section of audioSections){mixed.set(section.samples,at);at+=section.samples.length;}

await fs.writeFile(path.join(here,'narration-v1-24k.wav'),wav(mixed,sr));
await fs.writeFile(path.join(here,'narration-measurements-v1.json'),JSON.stringify({voice:script.voice,sample_rate:sr,fps,lines:measurements,full_duration_s:+(totalSamples/sr).toFixed(3),note:'Measured from generated Kokoro WAV samples. WPS excludes explicit pauses and inter-line gaps.'},null,2));
console.log(JSON.stringify({audio:path.join(here,'narration-v1-24k.wav'),measurements:measurements.map(m=>({id:m.id,start_s:m.start_s,end_s:m.end_s,duration_s:m.duration_s,words_per_second:m.words_per_second})),full_duration_s:+(totalSamples/sr).toFixed(3)},null,2));
