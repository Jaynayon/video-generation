import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {ensureBrowser} from '@remotion/renderer';

const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..');
const swimTest=process.argv.includes('--swim-test');
const output=path.join(here,'triathlon-short');await fs.mkdir(output,{recursive:true});
const browserStatus=await ensureBrowser({chromeMode:'chrome-for-testing'});
if(!browserStatus.path)throw Error('Chrome for Testing is unavailable');
const chrome=browserStatus.path;
const ffmpeg=path.join(os.homedir(),'.local','bin','ffmpeg.exe');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{try{
  const url=new URL(req.url,'http://127.0.0.1');
  const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);
}catch{res.writeHead(404).end();}});
server.listen(0,'127.0.0.1');await once(server,'listening');
const port=server.address().port;
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'characters-'));
const browser=spawn(chrome,['--headless=new','--disable-breakpad','--disable-crash-reporter','--no-sandbox','--disable-background-networking','--no-first-run',
  '--disable-extensions','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',
  '--enable-webgl','--ignore-gpu-blocklist','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],
  {windowsHide:true,stdio:['ignore','ignore','pipe']});
let browserLog='';browser.stderr.on('data',b=>{browserLog=(browserLog+b.toString()).slice(-6000);});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let socket,encoder;
try{
  let debugPort;
  for(let i=0;i<300;i++){
    try{debugPort=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{}
    if(browser.exitCode!==null)throw Error('Chrome exited: '+browserLog);await delay(200);
  }
  if(!debugPort)throw Error('Chrome did not start: '+browserLog);
  const page=await (await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`,{method:'PUT'})).json();
  socket=new WebSocket(page.webSocketDebuggerUrl);await once(socket,'open');
  let seq=0;const pending=new Map();
  socket.addEventListener('message',ev=>{const m=JSON.parse(ev.data);if(m.method==='Runtime.exceptionThrown')console.error(JSON.stringify(m.params.exceptionDetails));if(m.method==='Log.entryAdded')console.error(m.params.entry.text);if(!m.id)return;
    const p=pending.get(m.id);if(!p)return;pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);});
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++seq;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
    return r.result.value;};
  await send('Runtime.enable');await send('Page.enable');await send('Log.enable');
  await send('Page.navigate',{url:`http://127.0.0.1:${port}/animations/swimming/swim-review.html`});
  let ready=false;for(let i=0;i<300;i++){
    try{ready=await evaluate('Boolean(window.clayReady)');}catch{}if(ready)break;await delay(200);
  }
  if(!ready)throw Error('Scene failed to load: '+await evaluate('document.body.innerText'));
  const url=await evaluate('window.reviewImage()');
  if(!url?.startsWith('data:image/png'))throw Error('Invalid prototype image');
  await fs.writeFile(path.join(here,'mara-swim-contact-sheet.png'),Buffer.from(url.split(',')[1],'base64'));
  const close=await evaluate('window.closeupImage()');
  await fs.writeFile(path.join(here,'mara-swim-closeups.png'),Buffer.from(close.split(',')[1],'base64'));
  const stress=await evaluate('window.stressImage()');
  await fs.writeFile(path.join(here,'mara-swim-rig-stress.png'),Buffer.from(stress.split(',')[1],'base64'));
  const checks=await evaluate('window.swimMeasurements');
  await fs.writeFile(path.join(here,'swim-pose-measurements.json'),JSON.stringify(checks,null,2));
  console.log('Swim sheets saved');
  socket.send(JSON.stringify({id:++seq,method:'Browser.close'}));await delay(500);
}finally{
  socket?.close();if(encoder&&encoder.exitCode===null)encoder.kill();
  if(browser.exitCode===null)browser.kill();server.close();
  await delay(1000);
  if(path.dirname(profile)===os.tmpdir()&&path.basename(profile).startsWith('characters-')){
    await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:300}).catch(()=>{});
  }
}
