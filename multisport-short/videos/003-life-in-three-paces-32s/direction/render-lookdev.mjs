import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {ensureBrowser} from '@remotion/renderer';

const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'../../../');
const outputs={
  S03:'hero-S03-swim-v15.png',S07:'hero-S07-bike-v15.png',S10:'hero-S10-run-v15.png',S11:'hero-S11-wall-v15.png',S13:'hero-S13-finish-v15.png',
  outline:'outline-hand-chainring-v15.png',
  'suit-front':'suit-front-v15.png','suit-back':'suit-back-v15.png',
  'kai-front':'kai-front-v15.png','kai-side':'kai-side-v15.png','kai-back':'kai-back-v15.png',
  'suit-board':'suit-front-back-v15.png','face-board':'face-expressions-v15.png','kai-board':'kai-turnaround-v15.png',
};
const metricsPath=path.join(here,'lookdev-metrics-v15.json');
for(const file of [...Object.values(outputs).map(n=>path.join(here,n)),metricsPath]){
  try{await fs.access(file);throw new Error(`Refusing to overwrite Gate 2 output: ${file}`);}catch(e){if(e.code!=='ENOENT')throw e;}
}
const browserStatus=await ensureBrowser({chromeMode:'chrome-for-testing'});
if(!browserStatus.path)throw new Error('Chrome for Testing is unavailable');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);
  }catch{res.writeHead(404).end();}
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const port=server.address().port,profile=await fs.mkdtemp(path.join(os.tmpdir(),'life-three-paces-gate2-'));
const browser=spawn(browserStatus.path,[
  '--headless=new','--disable-breakpad','--disable-crash-reporter','--no-sandbox','--disable-background-networking','--no-first-run',
  '--disable-extensions','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist',
  '--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank',
],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let browserLog='',socket;
browser.stderr.on('data',b=>{browserLog=(browserLog+b.toString()).slice(-7000);});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
try{
  let debugPort;
  for(let i=0;i<300;i++){
    try{debugPort=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{}
    if(browser.exitCode!==null)throw new Error(`Chrome exited during startup: ${browserLog}`);await delay(200);
  }
  if(!debugPort)throw new Error(`Chrome did not start: ${browserLog}`);
  const page=await(await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`,{method:'PUT'})).json();
  socket=new WebSocket(page.webSocketDebuggerUrl);await once(socket,'open');
  let sequence=0;const pending=new Map();
  socket.addEventListener('message',event=>{
    const msg=JSON.parse(event.data);if(!msg.id)return;const request=pending.get(msg.id);if(!request)return;pending.delete(msg.id);
    msg.error?request.reject(new Error(JSON.stringify(msg.error))):request.resolve(msg.result);
  });
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++sequence;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));
  });
  const evaluate=async expression=>{
    const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
    return result.result.value;
  };
  await send('Runtime.enable');await send('Page.enable');
  await send('Page.navigate',{url:`http://127.0.0.1:${port}/videos/003-life-in-three-paces-32s/direction/lookdev.html`});
  let ready=false;
  for(let i=0;i<300;i++){
    try{ready=await evaluate('Boolean(window.lookdevReady)');}catch{}
    if(ready)break;await delay(200);
  }
  if(!ready)throw new Error(`Lookdev scene failed to load: ${await evaluate('document.body.innerText')}; ${browserLog}`);
  const info=await evaluate('window.lookdevInfo');
  const shotMetrics={};
  for(const id of ['S03','S07','S10','S11','S13','outline']){
    const rendered=await evaluate(`window.renderLookdev(${JSON.stringify(id)})`);
    if(!rendered?.data?.startsWith('data:image/png'))throw new Error(`Invalid PNG returned for ${id}`);
    await fs.writeFile(path.join(here,outputs[id]),Buffer.from(rendered.data.split(',')[1],'base64'),{flag:'wx'});
    shotMetrics[id]=rendered.metrics;
    console.log(`${id}: ${JSON.stringify(rendered.metrics)}`);
  }
  for(const id of ['suit-front','suit-back','kai-front','kai-side','kai-back']){
    const rendered=await evaluate(`window.renderLookdev(${JSON.stringify(id)})`);
    if(!rendered?.data?.startsWith('data:image/png'))throw new Error(`Invalid PNG returned for ${id}`);
    await fs.writeFile(path.join(here,outputs[id]),Buffer.from(rendered.data.split(',')[1],'base64'),{flag:'wx'});
  }
  for(const [type,key] of [['suit','suit-board'],['face','face-board'],['kai','kai-board']]){
    const data=await evaluate(`window.renderLookdevBoard(${JSON.stringify(type)})`);
    if(!data?.startsWith('data:image/png'))throw new Error(`Invalid ${type} board PNG`);
    await fs.writeFile(path.join(here,outputs[key]),Buffer.from(data.split(',')[1],'base64'),{flag:'wx'});
  }
  const targets={
    mean_luminance:{min:.55,max:.65,wall_min:.45},pixels_below_0_08_percent:{max:3},character_vs_surround_delta:{min:.15},
  };
  const results=Object.fromEntries(Object.entries(shotMetrics).map(([id,m])=>[id,{
    ...m,
    mean_target_pass:id==='S11'?m.mean_luminance>=targets.mean_luminance.wall_min:m.mean_luminance>=targets.mean_luminance.min&&m.mean_luminance<=targets.mean_luminance.max,
    dark_pixel_target_pass:m.pixels_below_0_08_percent<=targets.pixels_below_0_08_percent.max,
    separation_target_pass:m.character_vs_surround_delta>=targets.character_vs_surround_delta.min||m.visible_rim_and_outline,
    pose_contact_target_pass:(m.pose_metrics||[]).every(p=>p.pass),
  }]));
  const failed=Object.entries(results).filter(([,m])=>!m.mean_target_pass||!m.dark_pixel_target_pass||!m.separation_target_pass||!m.pose_contact_target_pass);
  if(failed.length)throw new Error(`Gate 2 still targets failed: ${JSON.stringify(failed.map(([id,m])=>({id,mean:m.mean_target_pass,dark:m.dark_pixel_target_pass,separation:m.separation_target_pass,pose:m.pose_contact_target_pass})))}`);
  const report={
    version:2,source:'multisport-short-direction-brief.md, section 4.4',resolution:'1080x1920',renderer:info.renderer,
    measurement_method:'Rec.709 weighted luminance on final sRGB output: 0.2126R + 0.7152G + 0.0722B. Character mask uses a white override render; surround is the 42 px outer ring around the subject mask.',
    targets,results,models:info,files:Object.values(outputs),
  };
  await fs.writeFile(metricsPath,JSON.stringify(report,null,2)+'\n',{flag:'wx'});
  socket.send(JSON.stringify({id:++sequence,method:'Browser.close'}));await delay(400);
}finally{
  socket?.close();if(browser.exitCode===null)browser.kill();server.close();await delay(500);
  if(path.dirname(profile)===os.tmpdir()&&path.basename(profile).startsWith('life-three-paces-gate2-'))
    await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:300}).catch(()=>{});
}
