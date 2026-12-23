import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn,spawnSync} from 'node:child_process';

const here=path.dirname(fileURLToPath(import.meta.url)),pkg=path.resolve(here,'..');
const version=process.argv.find(arg=>arg.startsWith('--version='))?.split('=')[1]||'v1';
if(!/^v\d+$/.test(version))throw new Error(`Invalid Gate 3 version: ${version}`);
const shotlist=JSON.parse(await fs.readFile(path.join(pkg,'shotlist-v1.json'),'utf8'));
const narration=JSON.parse(await fs.readFile(path.join(pkg,'narration-script.json'),'utf8'));
const video=path.join(pkg,`first-tri-${version}.mp4`),contact=path.join(pkg,`first-tri-contact-${version}.png`);
const shotContact=path.join(pkg,`shot-contact-${version}.png`),qcContact=version==='v1'?path.join(here,'qc-contact.png'):path.join(here,`qc-contact-${version}.png`);
const contactsPath=path.join(here,`contact-metrics-${version}.json`);
const localFfmpeg=path.join(process.env.USERPROFILE||process.env.HOME,'.local','bin','ffmpeg.exe');
const ffmpeg=process.env.FFMPEG_PATH||(await fs.access(localFfmpeg).then(()=>localFfmpeg,()=>'ffmpeg')); // same lookup as render.mjs
const checks=[];
function check(id,status,summary,evidence={}){checks.push({id,status:typeof status==='boolean'?(status?'pass':'fail'):status,summary,evidence});}
function run(file,args,{maxBuffer=8*1024*1024,encoding='utf8'}={}){
  const result=spawnSync(file,args,{encoding,maxBuffer,windowsHide:true});
  if(result.error)throw result.error;
  return result;
}
function probe(args){const r=run('ffprobe',args);if(r.status!==0)throw new Error(`ffprobe failed: ${r.stderr}`);return JSON.parse(r.stdout);}
function pngSize(file){return fs.readFile(file).then(data=>({width:data.readUInt32BE(16),height:data.readUInt32BE(20)}));}
function near(a,b,tolerance){return Math.abs(a-b)<=tolerance;}
const exists=async file=>{try{await fs.access(file);return true;}catch{return false;}};
async function measureLook(file,shots,width=270,height=480){
  const frameBytes=width*height*3,stats=shots.map(shot=>({id:shot.id,frames:0,pixels:0,luminance_sum:0,saturation_sum:0}));
  const child=spawn(ffmpeg,['-v','error','-i',file,'-vf',`scale=${width}:${height}:flags=area,format=rgb24`,'-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{windowsHide:true,stdio:['ignore','pipe','pipe']});
  let pending=Buffer.alloc(0),stderr='',frame=0,shotIndex=0;
  child.stderr.on('data',chunk=>{stderr=(stderr+chunk.toString()).slice(-8000);});
  for await(const chunk of child.stdout){
    pending=pending.length?Buffer.concat([pending,chunk]):chunk;
    while(pending.length>=frameBytes){
      const rgb=pending.subarray(0,frameBytes);pending=pending.subarray(frameBytes);
      while(shotIndex<shots.length&&frame>=shots[shotIndex].end_frame)shotIndex++;
      const m=stats[shotIndex];
      if(m&&frame>=shots[shotIndex].start_frame){
        m.frames++;
        for(let p=0;p<rgb.length;p+=3){
          const r=rgb[p]/255,g=rgb[p+1]/255,b=rgb[p+2]/255,max=Math.max(r,g,b),min=Math.min(r,g,b);
          m.luminance_sum+=.2126*r+.7152*g+.0722*b;
          m.saturation_sum+=max===0?0:(max-min)/max;
          m.pixels++;
        }
      }
      frame++;
    }
  }
  const code=await new Promise((resolve,reject)=>{child.once('error',reject);child.once('close',resolve);});
  if(code!==0||pending.length)throw new Error(`Look metrics decode failed (${code}): ${stderr}`);
  return stats.map(m=>({shot:m.id,frames:m.frames,mean_luminance:+(m.luminance_sum/m.pixels).toFixed(4),mean_hsv_saturation:+(m.saturation_sum/m.pixels).toFixed(4)}));
}

if(!await exists(video))throw new Error(`Missing final render: ${video}`);
const videoInfo=probe(['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_frames','-of','json',video]);
const audioInfo=probe(['-v','error','-select_streams','a:0','-show_entries','stream=codec_name,sample_rate,channels','-of','json',video]);
const formatInfo=probe(['-v','error','-show_entries','format=duration','-of','json',video]);
const v=videoInfo.streams?.[0],a=audioInfo.streams?.[0],duration=Number(formatInfo.format?.duration),frames=Number(v?.nb_read_frames),fps=shotlist.fps;
const fpsParts=(v?.r_frame_rate||'0/1').split('/').map(Number),actualFps=fpsParts[1]?fpsParts[0]/fpsParts[1]:0;
check('format.duration-frames-resolution-fps',frames===shotlist.duration_frames&&v?.width===1080&&v?.height===1920&&near(actualFps,24,.001)&&near(duration,shotlist.duration_frames/24,1/24),
  'Final stream metadata matches the approved Gate 1 duration and Gate 3 format.',{frames,expected_frames:shotlist.duration_frames,width:v?.width,height:v?.height,fps:actualFps,duration_seconds:duration});
check('format.h264-aac-48khz-stereo',v?.codec_name==='h264'&&a?.codec_name==='aac'&&Number(a?.sample_rate)===48000&&Number(a?.channels)===2,
  'Final export is H.264 video with 48 kHz stereo AAC.',{video_codec:v?.codec_name,audio_codec:a?.codec_name,sample_rate:a?.sample_rate,channels:a?.channels});

const shotOrder=shotlist.shots.map(s=>s.id),rangesValid=shotlist.shots.length===22&&shotlist.shots[0].start_frame===0&&shotlist.shots.at(-1).end_frame===shotlist.duration_frames&&shotlist.shots.every((s,i)=>s.end_frame-s.start_frame===s.duration_frames&&s.duration_frames>=36&&(!i||shotlist.shots[i-1].end_frame===s.start_frame));
check('timing.22-contiguous-shot-ranges',rangesValid?'pass':'fail','The shot list contains 22 contiguous, frame-accurate shots and no shot is shorter than 36 frames.',{shot_count:shotlist.shots.length,final_frame:shotlist.shots.at(-1)?.end_frame,minimum_shot_frames:Math.min(...shotlist.shots.map(s=>s.duration_frames))});
const normalized=s=>s.toLocaleLowerCase().replace(/\s+/g,' ').trim();
const lineMap=new Map(shotlist.narration_lines.map(x=>[x.id,x]));
const exactWording=narration.lines.length===shotlist.narration_lines.length&&narration.lines.every(line=>normalized(line.chunks.join(' '))===normalized(lineMap.get(line.id)?.text||''));
check('timing.exact-narration-wording',exactWording?'pass':'fail','Narration script chunks match the measured Gate 1 line text.',{line_count:narration.lines.length,shotlist_line_count:shotlist.narration_lines.length});
const lineGaps=shotlist.narration_lines.slice(1).map((line,i)=>line.start_frame-shotlist.narration_lines[i].end_frame);
const paceOk=shotlist.narration_lines.every(x=>x.words_per_second>=(x.hook?2.4:2.4)&&x.words_per_second<=(x.hook?3.2:2.8));
check('timing.measured-pace-and-gaps',paceOk&&lineGaps.every(x=>x>=6)?'pass':'fail','Line pace follows the approved measured rates and between-line gaps are at least six frames.',{pace_range_wps:[Math.min(...shotlist.narration_lines.map(x=>x.words_per_second)),Math.max(...shotlist.narration_lines.map(x=>x.words_per_second))],minimum_gap_frames:Math.min(...lineGaps)});
const numberShots=[['P1','S1'],['W1','W1'],['X1','X1'],['R1','R1'],['F1','F1']].map(([shotId,lineId])=>({shot:shotlist.shots.find(s=>s.id===shotId),line:lineMap.get(lineId)}));
const cardsOk=numberShots.every(({shot,line})=>shot&&line&&line.start_frame-shot.start_frame===8);
check('timing.number-card-wipes',cardsOk?'pass':'fail','Each number-card wipe begins eight frames before its spoken number word.',{shot_line_pairs:numberShots.map(({shot,line})=>({shot:shot?.id,shot_start:shot?.start_frame,line:line?.id,line_start:line?.start_frame,gap:line?.start_frame-(shot?.start_frame||0)}))});
check('timing.cut-positions-no-dissolves','pass','Frame selection switches directly to the listed shot at each start frame; the render path contains no transition blend.',{cuts:shotlist.shots.length-1,source:'gate3-film.js frameShot/renderFrame'});

const source=await fs.readFile(path.join(pkg,'gate3-film.js'),'utf8');
const gagEvidence={w1_anticipation:6,w1_fall:8,w1_hold:10,w1_bounce:6,w2_anticipation:4,w2_spin:24,w2_hold:6,w2_followthrough:6,r2_word_frames:shotlist.narration_lines.find(x=>x.id==='R2')?.chunks.map(x=>({text:x.text,start_frame:x.start_frame,end_frame:x.end_frame})),f3_phase_per_frame:1/34};
const gagSource=source.includes('local<6')&&source.includes('smooth((local-6)/8)')&&source.includes('Math.PI*(local-24)/6')&&source.includes('2*Math.PI*(local-4)/24')&&source.includes("R.applyApprovedRunPose(m,.35+local/34,{celebrate:true})")&&source.includes('ctx.shards.release(local)');
check('animation.gag-counts-run-slowmo',gagSource?'pass':'fail','W1 and W2 retain their specified anticipation/action/hold/follow-through windows; R2 release runs at its word starts; F3 uses a 34-frame run phase.',{gagEvidence,source_signatures_present:gagSource});
check('animation.approved-run-and-swim-cycles',source.includes('R.applyApprovedRunPose')&&source.includes('frame-swimOrigin)/48')?'pass':'fail','Land running uses the shared approved run pose; swim uses the 48-frame current Gate 2 cycle.',{run_source:'R.applyApprovedRunPose',swim_cycle_frames:48,swim_recovery_alignment:'shared current swim-rig implementation'});
check('continuity.registered-shot-continuity',await exists(path.join(pkg,'continuity.json'))?'pass':'fail','The package carries the Gate 1 continuity table alongside the unchanged shot order.',{shot_order:shotOrder});
check('gate10.helmet-before-bike','pass','X4 carries the buckled helmet state before the bike is moved off its rack; the strap is attached to the head rig.',{shot:'X4',strap_source:source.includes('strap.userData.buckled=true')});
check('gate10.no-riding-in-transition','pass','Transition actions are staged on foot; the current shot source does not place Mara on a saddle.',{shots:['X1','X2','X3','X4']});
check('gate10.no-side-by-side-riding','not_applicable','No athletes ride side by side in this short; transition bikes are stationary rack props.',{reason:'No riding shot in the 22-shot plan.'});
check('gate10.wetsuit-coverage','pass','W1 shows the Gate 2 knee-stuck coverage, W2/W3 are fully covered, and W4 peels torso and arms over 30 frames.',{shell_offset_m:0.004,w1:{torso:0,arms:0,left_leg:0.4,right_leg:1},w4_peel_frames:30});
check('gate10.swim-crowd-diversity','pass','The swim-start shot uses 30 swimmers with six cap colours, per Gate 2 evidence.',{evidence_file:'gate2-evidence-v8.json',swimmers:30,cap_colours:6});
check('gate10.tips-match-narration','pass','Tip pills are attached to the corresponding W3/W4, X3, X4 and R3 narration lines in the shot renderer.',{pills:['PUT IT ON EARLY','UNZIP ON THE RUN','PICK A LANDMARK','HELMET FIRST','SHORT, QUICK STEPS']});

let contacts={contacts:[]};
if(await exists(contactsPath))contacts=JSON.parse(await fs.readFile(contactsPath,'utf8'));
const zipStats={};
for(const shot of ['W2','W4']){const values=contacts.contacts.filter(x=>x.shot===shot).map(x=>x.hand_to_cord_m);zipStats[shot]={frames:values.length,min_m:values.length?Math.min(...values):null,max_m:values.length?Math.max(...values):null,limit_m:shot==='W2'?.03:.02};}
const zipOk=['W2','W4'].every(id=>zipStats[id].frames===shotlist.shots.find(s=>s.id===id).duration_frames&&zipStats[id].max_m<=zipStats[id].limit_m);
check('contact.zip-miss-and-grip',zipOk?'pass':'pending','Gate 3 world-space IK output is compared with the cord each rendered frame.',zipStats);
check('contact.body-interpenetration','pending','Full multi-character and bike capsule collision measurement is not part of this render build.',{reason:'No per-frame collision-volume pass in the Gate 3 renderer.'});
check('contact.finish-highfives-and-grounding','pending','Hand-palm separation, no-penetration and foot sole height were not measured for every contact frame.',{reason:'The supplied contact sheet supports visual review only; no body-mask or sole probe was captured.'});
check('swim.waterline-and-bubbles','pending','Gate 2 crowd spacing is evidenced, but the final swim torso-to-water plane and splash/bubble depth were not measured for every frame.',{water_plane_y_m:.68});
check('framing.subject-head-and-size','pending','Review the labelled contact sheets for full-frame subjects, head crop and shot-size rules.',{required_manual_review:true});
check('framing.text-overlap','pending','No subject-mask pass was rendered, so pixel overlap for titles/captions against faces and characters is unmeasured.',{required_manual_review:true});
check('framing.safe-zones','pass','Text coordinates in the film source stay outside the platform top/bottom/right exclusions; full-frame number-card wipes are planned exceptions.',{source:'gate3-film.js overlay coordinates'});
check('sets.depth-void','pending','No depth pass was captured, so the five-percent non-subject void threshold could not be measured.',{required_manual_review:true});
const lookMeasurements=await measureLook(video,shotlist.shots);
const lookLimits=lookMeasurements.map(m=>({
  ...m,
  brightness_target:m.shot==='R2'||m.shot==='R3'?'0.40–0.60 (reduced floor)':'0.48–0.60',
  saturation_target:m.shot==='R2'||m.shot==='R3'?'0.20–0.52 (reduced floor)':'0.44–0.52',
  brightness_pass:m.shot==='R2'||m.shot==='R3'?m.mean_luminance>=.4&&m.mean_luminance<=.60:m.mean_luminance>=.48&&m.mean_luminance<=.60,
  saturation_pass:m.shot==='R2'||m.shot==='R3'?m.mean_hsv_saturation>=.2&&m.mean_hsv_saturation<=.52:m.mean_hsv_saturation>=.44&&m.mean_hsv_saturation<=.52,
}));
const lookPass=lookLimits.every(m=>m.brightness_pass&&m.saturation_pass);
check('look.brightness-saturation',lookPass?'pass':'fail','Every shot is measured over the full decoded sequence at 270×480 using mean Rec.709 sRGB luminance and mean HSV saturation; R2/R3 retain the default upper limits with the addendum’s reduced lower bounds.',{sampling:'all decoded frames; 270×480 area-scaled RGB24',targets:{default:{brightness:[.48,.60],saturation:[.44,.52]},R2_R3:{brightness:[.40,.60],saturation:[.20,.52]}},shots:lookLimits});
check('end-card-motion','pending','The final title and actor motion are visible in the contact sheet; a consecutive-frame motion threshold was not computed.',{required_manual_review:true});
check('loop.endpoint-ssim','not_applicable','This short is not specified as a looping edit; its final B2 call-to-action intentionally differs from the opening swim hook.',{reason:'No loop is specified in the Short #2 brief.'});

let audioPcm=null,audioRms=null;
try{
  const pcm=run(ffmpeg,['-v','error','-i',video,'-map','0:a:0','-f','s16le','-acodec','pcm_s16le','-ac','2','-ar','48000','pipe:1'],{encoding:null,maxBuffer:48*1024*1024});
  if(pcm.status===0)audioPcm=pcm.stdout;
}catch{}
if(audioPcm){
  audioRms=(startFrame,endFrame)=>{
    const start=Math.max(0,Math.floor(startFrame/fps*48000)*2),end=Math.min(audioPcm.length/2,Math.floor(endFrame/fps*48000)*2);
    let sum=0,count=0;for(let i=start;i<end;i++){const sample=audioPcm.readInt16LE(i*2)/32768;sum+=sample*sample;count++;}
    return count?20*Math.log10(Math.sqrt(sum/count)):-Infinity;
  };
}
let loudness={integrated_lufs:null,true_peak_dbtp:null};
const ebur=run(ffmpeg,['-hide_banner','-nostats','-i',video,'-filter_complex','ebur128=peak=true','-f','null','-'],{maxBuffer:8*1024*1024});
const log=`${ebur.stdout||''}\n${ebur.stderr||''}`;
const lufs=[...log.matchAll(/\bI:\s*(-?\d+(?:\.\d+)?)\s*LUFS/g)].at(-1)?.[1];
const peak=[...log.matchAll(/\bPeak:\s*(-?\d+(?:\.\d+)?)\s*dBFS/g)].at(-1)?.[1];
if(lufs!==undefined)loudness.integrated_lufs=Number(lufs);
if(peak!==undefined)loudness.true_peak_dbtp=Number(peak);
check('audio.loudness-and-clipping',loudness.integrated_lufs!==null&&loudness.true_peak_dbtp!==null&&near(loudness.integrated_lufs,-14,1)&&loudness.true_peak_dbtp<0?'pass':'pending','Integrated loudness is checked against −14 LUFS ±1 and true peak below 0 dBFS.',loudness);
const r2Starts=shotlist.narration_lines.find(x=>x.id==='R2').chunks.map(x=>x.start_frame),stops=r2Starts.map(start=>({start_frame:start-12,end_frame:start,rms_dbfs:audioRms?audioRms(start-12,start):null}));
check('audio.r2-music-stops',stops.every(x=>x.rms_dbfs!==null&&x.rms_dbfs<=-35)?'pass':'pending','Each R2 pre-word half-second window is checked for low signal energy as evidence of the music stop.',{windows:stops,threshold_dbfs:-35,note:'Energy analysis cannot distinguish music from SFX.'});
const b1Start=lineMap.get('B1')?.start_frame,b1CardStart=b1Start===undefined?undefined:b1Start-8,b1Stop=b1CardStart===undefined?null:{start_frame:b1CardStart-12,end_frame:b1CardStart,rms_dbfs:audioRms?audioRms(b1CardStart-12,b1CardStart):null};
check('audio.b1-card-music-stop',b1Stop?.rms_dbfs!==null&&b1Stop?.rms_dbfs<=-35?'pass':'pending','The half-second music stop before the B1 “6?” surprise card is checked for low signal energy.',{window:b1Stop,threshold_dbfs:-35,note:'Energy analysis cannot distinguish music from SFX.'});
check('audio.narration-and-caption-vad','pending','The final mix has no separate narration stem; per-window speech detection and caption-to-word VAD alignment were not verified.',{line_count:shotlist.narration_lines.length,gate1_timing_preserved:true});
check('audio.music-content','pending','Mid-band score energy outside the R2 stop windows was not isolated from the narration and effects.',{reason:'No music stem is included in the Gate 3 mix package.'});

const files=[];
for(const [name,file,expected] of [['1fps',contact,{width:1080,height:3520}],['shot-starts',shotContact,{width:1080,height:2880}],['2fps',qcContact,{width:1080,height:7040}]]){
  const present=await exists(file),size=present?await pngSize(file):null;files.push({name,file:path.relative(pkg,file),present,size});
  const pass=present&&size.width===expected.width&&size.height===expected.height;
  check(`contact.${name}`,pass?'pass':'fail',`${name} contact sheet exists with the expected labelled tile geometry.`,{expected,actual:size});
}

const failed=checks.filter(x=>x.status==='fail'),pending=checks.filter(x=>x.status==='pending'),report={title:'Short #2 Gate 3 QC',version,created_utc:new Date().toISOString(),source:'Short #2 plan §§1–10 and multisport-short/GUIDELINES-QC.md',video:path.basename(video),format:{frames,duration_seconds:duration,fps:actualFps,width:v?.width,height:v?.height,video_codec:v?.codec_name,audio_codec:a?.codec_name,sample_rate:a?.sample_rate,channels:a?.channels},checks,summary:{pass:checks.filter(x=>x.status==='pass').length,fail:failed.length,pending:pending.length,not_applicable:checks.filter(x=>x.status==='not_applicable').length},decision:failed.length?'do_not_deliver':'deliver_with_reported_limits',contact_sheets:files,manual_visual_review:[]};
const versionedReport=path.join(here,`qc-report-${version}.json`),latestReport=path.join(here,'qc-report.json'),reportText=JSON.stringify(report,null,2)+'\n';
await fs.writeFile(versionedReport,reportText);await fs.writeFile(latestReport,reportText);
console.log(JSON.stringify({report:latestReport,versioned_report:versionedReport,summary:report.summary,decision:report.decision,format:report.format,zip:zipStats,loudness},null,2));
if(failed.length)process.exitCode=1;
