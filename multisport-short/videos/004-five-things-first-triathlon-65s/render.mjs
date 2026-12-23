import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {ensureBrowser} from '@remotion/renderer';

const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..');
const shotlist=JSON.parse(await fs.readFile(path.join(here,'shotlist-v2.json'),'utf8'));
// --preview builds the whole film at 540x960 with sound into qc/ for review: same frame loop as the export, no contact
// sheets, and it replaces an earlier preview of the same version. --smoke renders a short sample. Neither writes the export.
const preview=process.argv.includes('--preview');
// Frames are drawn on the graphics card when Chrome can use one, which is many times faster. Chrome falls back to
// software drawing by itself when it cannot. --software forces software drawing (how every export up to v3 was made).
const software=process.argv.includes('--software');
const smoke=process.argv.includes('--smoke'),version=process.argv.find(arg=>arg.startsWith('--version='))?.split('=')[1]||'v4',smokePath=path.join(here,'qc',`gate3-smoke-${version}.mp4`);
if(!/^v\d+$/.test(version))throw new Error(`Invalid Gate 3 version: ${version}`);
const picture=smoke?smokePath:preview?path.join(here,'qc',`first-tri-preview-picture-${version}.mp4`):path.join(here,`first-tri-picture-${version}.mp4`),final=preview?path.join(here,'qc',`first-tri-preview-${version}.mp4`):path.join(here,`first-tri-${version}.mp4`),shotContact=path.join(here,`shot-contact-${version}.png`),contact1=path.join(here,`first-tri-contact-${version}.png`),qcContact=path.join(here,'qc',`qc-contact-${version}.png`),contactMetrics=path.join(here,'qc',`contact-metrics-${version}.json`),audio=path.join(here,'audio','first-tri-mix-v3.m4a');
if(smoke&&preview)throw new Error('Use --smoke or --preview, not both.');
if(!smoke&&!preview)for(const output of [picture,final,shotContact,contact1,qcContact,contactMetrics]){try{await fs.access(output);throw new Error(`Refusing to overwrite Gate 3 output: ${output}`);}catch(error){if(error.code!=='ENOENT')throw error;}}
await fs.access(audio);
const browserStatus=await ensureBrowser({chromeMode:'chrome-for-testing'});
if(!browserStatus.path)throw new Error('Chrome for Testing is unavailable');
// FFmpeg: FFMPEG_PATH if set, else the project's usual ~/.local/bin/ffmpeg.exe, else whatever 'ffmpeg' is on PATH.
const localFfmpeg=path.join(os.homedir(),'.local','bin','ffmpeg.exe');
const bundledFfmpeg=path.join(root,'node_modules','@remotion','compositor-win32-x64-msvc','ffmpeg.exe'); // ships with the project's dependencies
const ffmpeg=process.env.FFMPEG_PATH||(await fs.access(localFfmpeg).then(()=>localFfmpeg,()=>fs.access(bundledFfmpeg).then(()=>bundledFfmpeg,()=>'ffmpeg')));
{const check=spawnSync(ffmpeg,['-version'],{encoding:'utf8',windowsHide:true});if(check.error||check.status!==0)throw new Error('FFmpeg not found. Install it, or set FFMPEG_PATH to ffmpeg.exe.');}
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{
  try{const url=new URL(req.url,'http://127.0.0.1'),file=path.resolve(root,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);}
  catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'first-tri-gate3-'));
const chrome=spawn(browserStatus.path,['--headless=new','--disable-breakpad','--disable-crash-reporter','--no-sandbox','--disable-background-networking','--no-first-run','--disable-extensions','--use-gl=angle',...(software?['--use-angle=swiftshader']:['--enable-gpu']),'--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let browserLog='',socket,encoder;
chrome.stderr.on('data',bytes=>{browserLog=(browserLog+bytes.toString()).slice(-10000);});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
try{
  let port;
  for(let i=0;i<300;i++){try{port=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{}if(chrome.exitCode!==null)throw new Error(`Chrome exited: ${browserLog}`);await delay(200);}
  if(!port)throw new Error(`Chrome did not start: ${browserLog}`);
  const page=await(await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'})).json();
  socket=new WebSocket(page.webSocketDebuggerUrl);await once(socket,'open');
  let sequence=0;const pending=new Map();
  socket.addEventListener('message',event=>{const m=JSON.parse(event.data),p=pending.get(m.id);if(!p)return;pending.delete(m.id);m.error?p.reject(new Error(JSON.stringify(m.error))):p.resolve(m.result);});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++sequence;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);return result.result.value;};
  await send('Runtime.enable');await send('Page.enable');
  await send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/videos/004-five-things-first-triathlon-65s/gate3-film.html`});
  let ready=false;for(let i=0;i<900;i++){try{ready=await evaluate('Boolean(window.gate3Ready)');}catch{}if(ready)break;await delay(100);}
  const graphics=await evaluate(`(()=>{const gl=document.createElement('canvas').getContext('webgl2')||document.createElement('canvas').getContext('webgl');if(!gl)return 'none';const info=gl.getExtension('WEBGL_debug_renderer_info');return info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);})()`).catch(()=>'unknown');
  const drawnBy=/swiftshader|llvmpipe|software/i.test(graphics)?'software':'graphics card';
  console.log(`Drawing frames with: ${graphics} (${drawnBy}${software?', forced by --software':''})`);const startedAt=Date.now();
  if(!ready)throw new Error(`Gate 3 film failed: ${await evaluate('document.body.innerText')}; ${browserLog}`);
  const smokeFrames=shotlist.shots.filter((s,i)=>i%2===0).concat(shotlist.shots.at(-1)).map(s=>s.start_frame+Math.floor(s.duration_frames/2));
  const frameCount=smoke?48:shotlist.duration_frames;
  encoder=spawn(ffmpeg,['-y','-v','error','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','pipe:0','-frames:v',String(frameCount),'-an',...(preview?['-vf','scale=540:960']:[]),'-c:v','libx264','-preset','medium','-crf',preview?'21':'19','-pix_fmt','yuv420p','-r','24','-movflags','+faststart',picture],{windowsHide:true,stdio:['pipe','ignore','pipe']});
  let ffmpegLog='';encoder.stderr.on('data',bytes=>{ffmpegLog+=bytes.toString();});const done=once(encoder,'exit');
  const shotStarts=new Map(shotlist.shots.map((s,i)=>[s.start_frame,i]));let contactIndex=0,qcIndex=0;
  for(let frame=0;frame<frameCount;frame++){
    const data=await evaluate(`window.renderGate3Frame(${frame})`);if(!data?.startsWith('data:image/jpeg'))throw new Error(`Invalid rendered frame ${frame}`);
    if(shotStarts.has(frame))await evaluate(`window.captureGate3Shot(${frame},${shotStarts.get(frame)})`);
    if(frame%24===0){await evaluate(`window.captureGate3Qc(${frame},${contactIndex})`);contactIndex++;}
    if(frame%12===0)await evaluate(`window.captureGate3Qc2(${frame},${qcIndex++})`);
    const image=Buffer.from(data.slice(data.indexOf(',')+1),'base64');if(!encoder.stdin.write(image))await once(encoder.stdin,'drain');
    if(frame%24===0)console.log(`Rendered ${frame}/${frameCount} frames`);
  }
  if(smoke){for(const [index,frame]of smokeFrames.entries()){await evaluate(`window.renderGate3Frame(${frame})`);await evaluate(`window.captureGate3Qc2(${frame},${index})`);}console.log('Representative wetsuit, zip, transition, brick-gag and finish frames rendered.');}
  encoder.stdin.end();const [code]=await done;if(code!==0)throw new Error(`FFmpeg video encode failed: ${ffmpegLog}`);
  if(smoke){const data=await evaluate('window.gate3ProbeContact()'),probePath=path.join(here,'qc',`gate3-smoke-probes-${version}.png`);await fs.writeFile(probePath,Buffer.from(data.split(',')[1],'base64'));console.log(JSON.stringify({smoke:true,picture,probePath,frames:frameCount,fps:shotlist.fps,duration_seconds:frameCount/shotlist.fps},null,2));}
  else{
    if(!preview){
    const [shotPng,contactPng,qcPng]=await Promise.all([evaluate('window.gate3ShotContact()'),evaluate('window.gate3QcContact()'),evaluate('window.gate3QcContact2()')]);
    await fs.writeFile(shotContact,Buffer.from(shotPng.split(',')[1],'base64'),{flag:'wx'});
    await fs.writeFile(contact1,Buffer.from(contactPng.split(',')[1],'base64'),{flag:'wx'});
    await fs.writeFile(qcContact,Buffer.from(qcPng.split(',')[1],'base64'),{flag:'wx'});
    const metrics=await evaluate('window.gate3ContactMetrics()');
    await fs.writeFile(contactMetrics,JSON.stringify({source:'Gate 3 frame update after zip IK',contacts:metrics},null,2)+'\n',{flag:'wx'});
    }
    const mux=spawnSync(ffmpeg,['-y','-v','error','-i',picture,'-i',audio,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','copy','-shortest','-movflags','+faststart',final],{encoding:'utf8',windowsHide:true,maxBuffer:4e6});
    if(mux.error)throw mux.error;if(mux.status!==0)throw new Error(`Gate 3 audio mux failed: ${mux.stderr}`);
    if(preview){await fs.rm(picture,{force:true});console.log(JSON.stringify({preview:final,size:'540x960',frames:shotlist.duration_frames,fps:shotlist.fps,duration_seconds:shotlist.duration_seconds,drawn_by:drawnBy,graphics,build_seconds:Math.round((Date.now()-startedAt)/1000)},null,2));
      // Tell the person how to build the full film themselves; it needs no assistant.
      let next=version;for(let n=Number(version.slice(1));;n++){next=`v${n}`;try{await fs.access(path.join(here,`first-tri-${next}.mp4`));}catch{break;}}
      console.log(`\nPreview: ${final}\n\nTo build the full 1080x1920 film yourself, run this in a terminal from the multisport-short folder:\n\n  node videos/${path.basename(here)}/render.mjs --version=${next}\n\nIt writes first-tri-${next}.mp4 into the package and never overwrites an earlier version. Add --software if the picture looks wrong on this machine's graphics card.`);}
    else console.log(JSON.stringify({picture,final,shotContact,contact1,qcContact,contactMetrics,frames:shotlist.duration_frames,fps:shotlist.fps,duration_seconds:shotlist.duration_seconds,drawn_by:drawnBy,graphics,build_seconds:Math.round((Date.now()-startedAt)/1000)},null,2));
  }
  await send('Browser.close').catch(()=>{});
}finally{
  socket?.close();if(encoder&&encoder.exitCode===null)encoder.kill();if(chrome.exitCode===null)chrome.kill();server.close();
  if(path.dirname(profile)===os.tmpdir()&&path.basename(profile).startsWith('first-tri-gate3-'))await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:300}).catch(()=>{});
}
