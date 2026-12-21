import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {ensureBrowser} from '@remotion/renderer';

const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..');
const route='/'+path.relative(root,here).split(path.sep).join('/')+'/index.html';
const outDir=path.join(here,'direction'),click=path.join(outDir,'click-track.wav');
if(!(await fs.stat(click).catch(()=>null)))throw Error('Run make-click-track.mjs first');
const chrome=(await ensureBrowser({chromeMode:'chrome-for-testing'})).path;
if(!chrome)throw Error('Chrome unavailable');
const ff=path.join(os.homedir(),'.local','bin','ffmpeg.exe');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://127.0.0.1'),file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(await fs.readFile(file));
}catch{if(!res.headersSent)res.writeHead(404);res.end();}});
server.listen(0,'127.0.0.1');await once(server,'listening');
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'triathlon-animatic-'));
const browser=spawn(chrome,['--headless=new','--no-sandbox','--no-first-run','--disable-background-networking','--disable-extensions','--disable-breakpad','--disable-crash-reporter','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let log='';browser.stderr.on('data',b=>log=(log+b).slice(-4000));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let socket,encoder;
try{
 let port;
 for(let i=0;i<300;i++){try{port=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{}
  if(browser.exitCode!==null)throw Error(log);await delay(200);}
 if(!port)throw Error('Browser startup failed '+log);
 const page=await (await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'})).json();
 socket=new WebSocket(page.webSocketDebuggerUrl);await once(socket,'open');
 let seq=0;const pending=new Map();
 socket.addEventListener('message',ev=>{const m=JSON.parse(ev.data),p=pending.get(m.id);if(!p)return;pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
 await send('Runtime.enable');await send('Page.enable');
 await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+route});
 let ready=false;for(let i=0;i<300;i++){try{ready=await evaluate('Boolean(window.animaticReady)');}catch{}if(ready)break;await delay(100);}
 if(!ready)throw Error('Animatic failed to load: '+await evaluate('document.body.innerText'));
 console.log('Audit',JSON.stringify(await evaluate('window.animaticAudit()')));
 const contact=await evaluate('window.animaticContact()');
 await fs.writeFile(path.join(outDir,'animatic-contact.png'),Buffer.from(contact.split(',')[1],'base64'));
 encoder=spawn(ff,['-y','-v','error','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','pipe:0','-i',click,
  '-frames:v','768','-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p',
  '-c:a','aac','-b:a','96k','-ar','48000','-ac','1','-t','32','-movflags','+faststart',path.join(outDir,'animatic-v1.mp4')],
  {windowsHide:true,stdio:['pipe','ignore','pipe']});
 let err='';encoder.stderr.on('data',b=>err+=b);const done=once(encoder,'exit');
 for(let frame=0;frame<768;frame++){
  const url=await evaluate('window.animaticFrame('+frame/24+')');
  if(!url?.startsWith('data:image/jpeg'))throw Error('Invalid frame '+frame);
  if(!encoder.stdin.write(Buffer.from(url.split(',')[1],'base64')))await once(encoder.stdin,'drain');
  if(frame%96===0)console.log('Frame',frame,'/ 768');
 }
 encoder.stdin.end();const [code]=await done;if(code!==0)throw Error(err);console.log('Gate 1 animatic saved.');
 await send('Browser.close').catch(()=>{});
}finally{
 socket?.close();if(encoder&&encoder.exitCode===null)encoder.kill();if(browser.exitCode===null)browser.kill();server.close();
}
