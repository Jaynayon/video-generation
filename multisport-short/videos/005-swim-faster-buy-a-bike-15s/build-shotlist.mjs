// Writes shotlist-<version>.json from the narration timings (narration-measurements-<version>.json) and the shot
// list (shotlist-<version>.md). Shot boundaries sit on measured line times. In v1 the S2/S3 cut sat inside line 2
// (frame 94); from v2 it sits at the end of line 2, so the bike is not seen until the sentence is finished.
// Caption phrases: each line is split into phrases of up to three words; a phrase's time inside its line is
// shared out by letter count, because the narration tool measures lines, not words.
// Run from multisport-short/:  node videos/005-swim-faster-buy-a-bike-15s/build-shotlist.mjs v2
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)),fps=24,F=s=>Math.round(s*fps),version=process.argv[2]||'v2';
const m=JSON.parse(await fs.readFile(path.join(here,`narration-measurements-${version}.json`),'utf8'));
const line=id=>m.lines.find(l=>l.id===id),total=Math.ceil(m.full_duration_s*fps);
const cuts=[0,F((line('L01').end_s+line('L02').start_s)/2),version==='v1'?94:F(line('L02').end_s),F(line('L03').start_s),F(line('L04').start_s),F((line('L04').end_s+line('L05').start_s)/2),total];
const meta=[['S1','lake','Side medium-wide: Mara swims front crawl'],['S2','lake','Waterline close-up, a breath toward camera'],['S3','studio','Slow reveal: light sweeps along the bike frame'],
  ['S4','studio','Lights on: the whole bike, title'],['S5','lake','High top-down: Mara small in the lake'],['S6','lake','Microscope mask, bacteria']];
const shots=meta.map(([id,set,action],i)=>({id,set,action,start_frame:cuts[i],end_frame:cuts[i+1],duration_frames:cuts[i+1]-cuts[i]}));
const narration_lines=m.lines.map(l=>{
  const words=l.text.split(/\s+/),groups=[];for(let i=0;i<words.length;i+=3)groups.push(words.slice(i,i+3));
  if(groups.length>1&&groups.at(-1).length===1)groups.at(-2).push(...groups.pop()); // no one-word tail
  const letters=groups.map(g=>g.join('').length),sum=letters.reduce((a,b)=>a+b,0);let at=l.start_s;
  const chunks=groups.map((g,index)=>{const start=at;at+=l.duration_s*letters[index]/sum;return {index,text:g.join(' '),lowercase:g.join(' ').toLowerCase().replace(/[.,?]$/,''),start_frame:F(start),end_frame:F(at)};});
  return {id:l.id,text:l.text,start_s:l.start_s,end_s:l.end_s,start_frame:F(l.start_s),end_frame:F(l.end_s),chunks};
});
await fs.writeFile(path.join(here,`shotlist-${version}.json`),JSON.stringify({video:'005',version,narration:`narration-measurements-${version}.json`,narration_audio:`narration-${version}-24k.wav`,fps,duration_frames:total,minimum_hold_frames:27,shots,narration_lines},null,1)+'\n');
console.log(shots.map(s=>`${s.id} ${s.start_frame}-${s.end_frame} (${s.duration_frames})`).join('\n'));
console.log(narration_lines.flatMap(l=>l.chunks.map(c=>`${c.start_frame}-${c.end_frame} ${c.lowercase}`)).join('\n'));
