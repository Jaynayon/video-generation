// Builds shotlist-v2.json from the approved narration v3 (narration-v3-24k.wav).
// The audio is locked: nothing here moves a spoken word. Shots cut on the frame the line or phrase
// they illustrate starts, so the caption changes on the cut. The film ends one second after the last word so the end title can hold.
//
// Caption chunks keep the grouping of narration-script.json (the film addresses chunks by index).
// narration-measurements-v3.json gives measured times for lines and phrases only, so a chunk boundary
// inside a phrase is ESTIMATED from letter counts. Boundaries that fall on a phrase or line start are measured.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here=path.dirname(fileURLToPath(import.meta.url));
const fps=24,tailFrames=24,minHoldFrames=27;
const read=async f=>JSON.parse(await fs.readFile(path.join(here,f),'utf8'));
const measured=await read('narration-measurements-v3.json'),script=await read('narration.json'),grouping=await read('narration-script.json');
const scriptMap=new Map(script.lines.map(l=>[l.id,l])),groupMap=new Map(grouping.lines.map(l=>[l.id,l]));
const F=t=>Math.round(t*fps);
// X2 is spoken as three separate words with pauses; give each its own caption so the acting can follow them.
const chunkWordCounts=id=>id==='X2'?[1,1,1]:groupMap.get(id).chunks.map(c=>c.split(/\s+/).length);
const weight=w=>w.replace(/[^A-Za-z']/g,'').length+(/[.,!?…]$/.test(w)?2:0)+1;

const lines=measured.lines.map(m=>{
  const s=scriptMap.get(m.id),phrases=m.phrases||[{text:s.text,start_s:m.start_s,end_s:m.end_s}];
  // Every word gets a start time: measured at a phrase start, estimated inside the phrase.
  const words=[];
  for(const p of phrases){
    const ws=p.text.split(/\s+/),total=ws.reduce((a,w)=>a+weight(w),0);let acc=0;
    ws.forEach((w,i)=>{words.push({text:w,start_s:p.start_s+(p.end_s-p.start_s)*acc/total,measured:i===0});acc+=weight(w);});
  }
  const counts=chunkWordCounts(m.id);
  if(counts.reduce((a,b)=>a+b,0)!==words.length)throw new Error(`${m.id}: caption grouping has ${counts.reduce((a,b)=>a+b,0)} words, narration v3 has ${words.length}`);
  let at=0;const chunks=counts.map((n,index)=>{const part=words.slice(at,at+n);at+=n;return {index,text:part.map(w=>w.text).join(' '),start_s:+part[0].start_s.toFixed(3),start_measured:part[0].measured,words:n};});
  return {...m,chunks};
});
// A caption holds until the next one starts. The last one ends a quarter second after the last word.
const flat=lines.flatMap(l=>l.chunks);
flat.forEach((c,i)=>{c.start_frame=F(c.start_s);});
flat.forEach((c,i)=>{c.end_frame=i+1<flat.length?flat[i+1].start_frame:F(measured.full_duration_s)+6;c.lowercase=c.text.toLowerCase();});
const lineMap=new Map(lines.map(l=>[l.id,l]));
const narrationFrames=Math.ceil(measured.full_duration_s*fps-1e-9),durationFrames=narrationFrames+tailFrames;

// Run speed for the motion plan, from the library's numbers (render/runtime.js RUN).
const RUN_SPEED=.9428*.95*(Math.sin(24*Math.PI/180)+Math.sin(16*Math.PI/180))/(.36*(120/172)),RUN_CYCLE_S=120/172;
const runPlan=(cycle,scale=.88)=>({cycle_frames:cycle,scale,speed_mps:+(RUN_SPEED*RUN_CYCLE_S*fps/cycle*scale).toFixed(3),steps_per_minute:Math.round(2*60*fps/cycle)});

// `at` is where the shot starts: a line, or [line, chunk index]. `run` is the stride for shots built on runAlong.
const shots=[
  {id:'H1',at:'H1',camera:'Waterline close-up; slow push-in',action:'Mid-panic in the swim: eyes wide, goggles askew, gasping; water and swimmers cross the foreground.',extras:'Hook title for the whole shot; captions.',motion:'Library swim stroke, in place. Open: no travel through the water, no splash or wake.'},
  {id:'H2',at:'H2',camera:'Side medium; camera travels with her',action:'Tease of item 4: Mara runs past the parked bike on the run course.',extras:'Captions.',run:runPlan(20),motion:'Library run (runAlong). Open: the knee buckle and wobble are not built.'},
  {id:'P1',at:'S1',camera:'Wide and low from the water toward the beach',action:'The swim pack charges in; Mara is in the middle.',extras:'Number card 1; counter 1/5; captions.',motion:'Library swim stroke; pack bobs. Open: no travel through the water.'},
  {id:'P2',at:['S1',2],camera:'Inside the pack at the waterline; slight shake',action:'One beat: arms and splashes crowd the lens around Mara.',extras:'Captions.',motion:'Library swim stroke; pack bobs.'},
  {id:'P3',at:'S2',camera:'Close-up, head up out of the water',action:'One beat: Mara gasps, bobbing up for air.',extras:'Keyword "the panic"; captions.',motion:'Library swim stroke with a vertical gasp bob.'},
  {id:'P4',at:'S3',camera:'Wide side at the field edge, then a close underwater side view on "breathe out"',action:'Mara starts wide of the pack; cut in to a long exhale of bubbles and a relaxed stroke.',extras:'Pills START WIDE and BREATHE OUT; captions.',motion:'Library swim stroke, travels 0.8 m; bubbles rise to the surface.'},
  {id:'W1',at:'W1',camera:'Grass near the beach; medium-wide, static',action:'Wetsuit stuck at the knee: wobble, topple, bounce, hold; Kai watches behind.',extras:'Number card 2; counter 2/5; captions.',motion:'Film-local gag. Open: the fall rotates the whole body rigidly; needs a library fall.'},
  {id:'W2',at:'W2',camera:'Front, static',action:'One beat: Mara misses the zip cord and spins a full turn.',extras:'Keyword "the wrestle"; captions.',motion:'Film-local spin about the vertical axis. Open: legs still use the run pose in place.'},
  {id:'W3',at:'W3-W4',camera:'Warm sunrise medium; slow push-in',action:'One beat: Mara stands calm, suit on and zipped; Kai beside her.',extras:'Pill PUT IT ON EARLY; captions.',motion:'Idle sway only.'},
  {id:'W4',at:['W3-W4',1],camera:'Front three-quarter; camera travels with her',action:'Mara runs out of the water pulling the zip; the suit peels to her waist.',extras:'Pill UNZIP ON THE RUN; captions.',run:runPlan(17),motion:'Library run (runAlong); hand solved to the zip cord. Open: no splash or drag in the shallows.'},
  {id:'X1',at:'X1',camera:'High crane over the transition rows; slow descent, travels with her',action:'Rows of near-identical racked bikes; Mara runs down the row.',extras:'Number card 3; counter 3/5; raised captions.',run:runPlan(17,.95),motion:'Library run (runAlong).'},
  {id:'X2',at:'X2',camera:'Ground-level slow orbit',action:'Lost among the bikes: looks left on "Where", right on "is", hops with a start on "mine?".',extras:'Keyword "the bike maze"; captions.',motion:'Film-local turns timed to the three spoken words.'},
  {id:'X3',at:'X3',camera:'Medium, race light; camera travels with her',action:'One beat: Mara runs up to the ROW D sign, her landmark.',extras:'Pill PICK A LANDMARK; captions.',run:runPlan(20),motion:'Library run (runAlong). Changed for the shorter line: the dawn-to-race light change is dropped.'},
  {id:'X4',at:'X4',camera:'Medium side; camera travels with her',action:'Helmet on and buckled, Mara runs her bike toward the mount line, hand on the saddle.',extras:'Pill HELMET FIRST; captions.',run:runPlan(20),motion:'Library run (runAlong), bike at a fixed offset, wheels rolled by distance (rollWheels), hand solved to the saddle. Open: film-local, not yet a library motion; hand misses by up to 3.6 cm.'},
  {id:'R1',at:'R1',camera:'Side at the dismount line; camera travels with her',action:'Mara leaves the racked bike and runs out onto the course.',extras:'Number card 4; counter 4/5; captions.',run:runPlan(17),motion:'Library run (runAlong). Open: racking the bike and wobbly first steps are not built.'},
  {id:'R2',at:'R2',camera:'Side medium, static',action:'Three beats on the three words: heavy stomps, wobbling knees, feet turned out with a baffled look down.',extras:'Keyword "brick legs"; music stops before each word; captions.',motion:'Film-local gag on the run pose in place. Open: not on runAlong; the feet do not travel.'},
  {id:'R3',at:'R3',camera:'Front three-quarter; camera travels with her',action:'One beat: the stride comes back, quick and light, toward the finish chute.',extras:'Pill SHORT, QUICK STEPS; metronome clicks; captions.',run:runPlan(14),motion:'Library run (runAlong) at a faster cadence. Open: the library has no short-step stride, so the step is not shorter.'},
  {id:'F1',at:'F1',camera:'Low wide in the finishing chute, static',action:'Crowd and GO MARA sign; Mara runs up the chute toward camera, arms up.',extras:'Number card 5; counter 5/5; captions.',run:runPlan(16),motion:'Library run (runAlong) with the celebrate arms. Open: arms are rigid.'},
  {id:'F2',at:'F2',camera:'Side along the barrier; camera travels with her',action:'Kids hold out hands as Mara runs past; each reacts as she passes.',extras:'Captions; hand-slap sounds as she passes each kid.',run:runPlan(16),motion:'Library run (runAlong); kids timed from her position. Open: no hand contact, the kids stand to the side of her path.'},
  {id:'F3',at:'F3',camera:'Low front; half-speed stride',action:'Arms in a V, Mara breaks the tape; Kai comes in for a hug.',extras:'Keyword "winning"; captions.',run:runPlan(34),motion:'Library run (runAlong) at half speed; tape splits when her chest reaches it. Open: Kai uses the old run call; arms rigid.'},
  {id:'B1',at:'B1',camera:'Medium on the grass after the race',action:'One beat: medal on, Mara scrolls her phone; Kai lies flat out.',extras:'Gold 6? card lands on "six?"; no counter.',motion:'Idle only; hand solved to the phone.'},
  {id:'B2',at:'B2',camera:'Phone over-shoulder, pulling back',action:'Race sign-up page; Mara taps REGISTER; Kai sits up and facepalms.',extras:'End title over the last 42 frames; captions.',motion:'Film-local. Open: Kai rises as a rigid body; needs a library stand-up.'},
];
const cue=at=>Array.isArray(at)?lineMap.get(at[0]).chunks[at[1]].start_frame:F(lineMap.get(at).start_s);
shots.forEach((s,i)=>{s.start_frame=i===0?0:cue(s.at);});
shots.forEach((s,i)=>{s.end_frame=i+1<shots.length?shots[i+1].start_frame:durationFrames;s.duration_frames=s.end_frame-s.start_frame;});
const tooShort=shots.filter(s=>s.duration_frames<minHoldFrames);
if(tooShort.length)throw new Error(`Shorter than the ${minHoldFrames}-frame minimum hold: ${tooShort.map(s=>`${s.id} ${s.duration_frames}`).join(', ')}`);

const output={
  title:grouping.title,stage:'Shot list v2 on narration v3',fps,
  duration_frames:durationFrames,duration_seconds:+(durationFrames/fps).toFixed(3),
  narration_frames:narrationFrames,tail_frames:tailFrames,
  resolution:'1080x1920',
  cut_policy:'Hard cuts on the frame the line or phrase each shot illustrates starts, so captions change on the cut; no dissolves.',
  minimum_hold_frames:minHoldFrames,
  minimum_hold_note:'Lowered from 36 frames for this video by the user on 2026-12-24, to keep all 22 shots on the 44.7 s narration. Shots under 36 frames carry one action.',
  narration_voice:measured.voice,narration_audio:measured.audio,
  caption_timing_note:'Chunk starts with start_measured=true are measured phrase or line starts. The others are estimated inside the phrase from letter counts and have not been checked by ear.',
  shots:shots.map(s=>({id:s.id,start_frame:s.start_frame,end_frame:s.end_frame,start_seconds:+(s.start_frame/fps).toFixed(3),end_seconds:+(s.end_frame/fps).toFixed(3),duration_frames:s.duration_frames,camera:s.camera,action:s.action,on_screen_extras:s.extras,
    motion_plan:s.motion,...(s.run?{run:{...s.run,travel_m:+(s.run.speed_mps*s.duration_frames/fps).toFixed(2)}}:{}),
    line_id:Array.isArray(s.at)?s.at[0]:s.at,start_anchor:Array.isArray(s.at)?{type:'chunk',line_id:s.at[0],chunk_index:s.at[1]}:{type:'line',line_id:s.at}})),
  narration_lines:lines.map(l=>({id:l.id,text:l.chunks.map(c=>c.text).join(' '),start_frame:F(l.start_s),end_frame:F(l.end_s),start_s:l.start_s,end_s:l.end_s,words:l.words,words_per_second:+(l.words/l.voiced_s).toFixed(3),voice_duration_s:l.voiced_s,gap_before_s:l.gap_before_s,number_card:groupMap.get(l.id).number_card??null,hook:Boolean(groupMap.get(l.id).hook),
    chunks:l.chunks.map(c=>({index:c.index,text:c.text,lowercase:c.lowercase,start_frame:c.start_frame,end_frame:c.end_frame,start_measured:c.start_measured,words:c.words}))})),
};
await fs.writeFile(path.join(here,'shotlist-v2.json'),JSON.stringify(output,null,2));
console.log(`frames ${durationFrames} (${output.duration_seconds} s), narration ${narrationFrames}`);
for(const s of output.shots)console.log(s.id.padEnd(3),String(s.start_frame).padStart(5),String(s.end_frame).padStart(5),String(s.duration_frames).padStart(4),s.run?`run ${s.run.speed_mps} m/s, ${s.run.travel_m} m`:'');
for(const l of output.narration_lines)console.log(l.id.padEnd(6),l.chunks.map(c=>`${c.start_frame}${c.start_measured?'':'~'} ${c.text}`).join(' | '));
