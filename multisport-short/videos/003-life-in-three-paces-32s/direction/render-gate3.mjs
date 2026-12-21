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
const picture=path.join(here,'picture-1080-v9.mp4');
const contact=path.join(here,'life-in-three-paces-contact-v9.png');
for(const output of [picture,contact]){
  try{await fs.access(output);throw new Error(`Refusing to overwrite Gate 3 output: ${output}`);}
  catch(error){if(error.code!=='ENOENT')throw error;}
}
const browserStatus=await ensureBrowser({chromeMode:'chrome-for-testing'});
if(!browserStatus.path)throw new Error('Chrome for Testing is unavailable');
const ffmpeg=path.join(os.homedir(),'.local','bin','ffmpeg.exe');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    const data=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'life-three-paces-gate3-'));
const chrome=spawn(browserStatus.path,[
  '--headless=new','--disable-breakpad','--disable-crash-reporter','--no-sandbox','--disable-background-networking','--no-first-run',
  '--disable-extensions','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist',
  '--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank',
],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let browserLog='',socket,encoder;
chrome.stderr.on('data',bytes=>{browserLog=(browserLog+bytes.toString()).slice(-8000);});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
try{
  let debugPort;
  for(let i=0;i<300;i++){
    try{debugPort=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{}
    if(chrome.exitCode!==null)throw new Error(`Chrome exited during startup: ${browserLog}`);
    await delay(200);
  }
  if(!debugPort)throw new Error(`Chrome did not start: ${browserLog}`);
  const page=await(await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`,{method:'PUT'})).json();
  socket=new WebSocket(page.webSocketDebuggerUrl);await once(socket,'open');
  let sequence=0;const pending=new Map();
  socket.addEventListener('message',event=>{
    const message=JSON.parse(event.data),request=pending.get(message.id);if(!request)return;pending.delete(message.id);
    message.error?request.reject(new Error(JSON.stringify(message.error))):request.resolve(message.result);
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
  await send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/videos/003-life-in-three-paces-32s/direction/gate3-film.html`});
  let ready=false;
  for(let i=0;i<600;i++){
    try{ready=await evaluate('Boolean(window.gate3Ready)');}catch{}
    if(ready)break;await delay(100);
  }
  if(!ready)throw new Error(`Gate 3 film failed to load: ${await evaluate('document.body.innerText')}; ${browserLog}`);
  encoder=spawn(ffmpeg,[
    '-y','-v','error','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','pipe:0','-frames:v','768',
    '-an','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-r','24','-movflags','+faststart',picture,
  ],{windowsHide:true,stdio:['pipe','ignore','pipe']});
  let ffmpegLog='';encoder.stderr.on('data',bytes=>{ffmpegLog+=bytes.toString();});
  const encodingDone=once(encoder,'exit');
  for(let frame=0;frame<768;frame++){
    const url=await evaluate(`window.renderGate3Frame(${frame})`);
    if(!url?.startsWith('data:image/jpeg'))throw new Error(`Invalid Gate 3 frame ${frame}`);
    if(frame%24===0)await evaluate(`window.captureGate3Contact(${frame})`);
    const buffer=Buffer.from(url.slice(url.indexOf(',')+1),'base64');
    if(!encoder.stdin.write(buffer))await once(encoder.stdin,'drain');
    if(frame%96===0)console.log(`Rendered ${frame}/768 frames`);
  }
  encoder.stdin.end();
  const [code]=await encodingDone;
  if(code!==0)throw new Error(`FFmpeg picture encode failed: ${ffmpegLog}`);
  const contactData=await evaluate('window.gate3ContactSheet()');
  if(!contactData?.startsWith('data:image/png'))throw new Error('Invalid 1 fps contact sheet');
  await fs.writeFile(contact,Buffer.from(contactData.slice(contactData.indexOf(',')+1),'base64'),{flag:'wx'});
  console.log(JSON.stringify({picture,contact,frames:768,fps:24},null,2));
  await send('Browser.close').catch(()=>{});
}finally{
  socket?.close();if(encoder&&encoder.exitCode===null)encoder.kill();if(chrome.exitCode===null)chrome.kill();server.close();
  if(path.dirname(profile)===os.tmpdir()&&path.basename(profile).startsWith('life-three-paces-gate3-'))
    await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:300}).catch(()=>{});
}
