import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {ensureBrowser} from '@remotion/renderer';

const here=path.dirname(fileURLToPath(import.meta.url)),root=path.dirname(here);
const output=path.join(here,'review-candidates','mara-broader-shoulders-v1-review.png');
const status=await ensureBrowser({chromeMode:'chrome-for-testing'});
if(!status.path)throw Error('Chrome for Testing is unavailable');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{try{
  const url=new URL(req.url,'http://127.0.0.1');const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);
}catch(error){if(!res.headersSent)res.writeHead(404).end();console.error(req.url,error.message);}});
server.listen(0,'127.0.0.1');await once(server,'listening');
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'shoulder-review-'));
const browser=spawn(status.path,['--headless=new','--disable-breakpad','--disable-crash-reporter','--no-sandbox','--disable-background-networking','--no-first-run',
  '--disable-extensions','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist',
  '--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let log='',socket;
browser.stderr.on('data',data=>{log=(log+data.toString()).slice(-6000);});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
try{
  let port;
  for(let i=0;i<300;i++){
    try{port=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{}
    if(browser.exitCode!==null)throw Error('Chrome exited: '+log);await delay(200);
  }
  if(!port)throw Error('Chrome did not start: '+log);
  const tab=await(await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'})).json();
  socket=new WebSocket(tab.webSocketDebuggerUrl);await once(socket,'open');
  let seq=0;const pending=new Map();
  socket.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(!msg.id)return;const item=pending.get(msg.id);if(!item)return;pending.delete(msg.id);msg.error?item.reject(Error(JSON.stringify(msg.error))):item.resolve(msg.result);});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const response=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(response.exceptionDetails)throw Error(response.exceptionDetails.exception?.description||response.exceptionDetails.text);return response.result.value;};
  await send('Runtime.enable');await send('Page.enable');
  await send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/characters/review-candidates/shoulder-review.html`});
  let ready=false;for(let i=0;i<300;i++){try{ready=await evaluate('Boolean(window.shoulderReviewReady)');}catch{}if(ready)break;await delay(200);}
  if(!ready)throw Error('Review page did not load: '+await evaluate('document.body.innerText'));
  const image=await evaluate('window.captureShoulderReview()');
  await fs.writeFile(output,Buffer.from(image.split(',')[1],'base64'));
  console.log(`Saved ${output}`);
}finally{
  socket?.close();if(browser.exitCode===null)browser.kill();server.close();await delay(500);
  if(path.dirname(profile)===os.tmpdir()&&path.basename(profile).startsWith('shoulder-review-'))await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:300}).catch(()=>{});
}
