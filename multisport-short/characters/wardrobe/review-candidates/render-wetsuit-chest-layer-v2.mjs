import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {ensureBrowser} from '@remotion/renderer';

const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../../..');
const status=await ensureBrowser({chromeMode:'chrome-for-testing'});
if(!status.path)throw new Error('Chrome for Testing is unavailable');
const types={'.html':'text/html','.js':'text/javascript','.glb':'model/gltf-binary'};
const server=http.createServer(async(req,res)=>{try{
  const url=new URL(req.url,'http://127.0.0.1'),file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);
}catch{res.writeHead(404).end();}});
server.listen(0,'127.0.0.1');await once(server,'listening');
const profile=await fs.mkdtemp(path.join(os.tmpdir(),'wetsuit-chest-review-'));
const chrome=spawn(status.path,['--headless=new','--disable-breakpad','--disable-crash-reporter','--no-sandbox','--disable-background-networking','--no-first-run','--disable-extensions','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let log='',socket;chrome.stderr.on('data',bytes=>{log=(log+bytes.toString()).slice(-6000);});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
try{
  let port;for(let i=0;i<300;i++){try{port=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{}if(chrome.exitCode!==null)throw new Error(`Chrome exited: ${log}`);await delay(200);}
  if(!port)throw new Error(`Chrome did not start: ${log}`);
  const page=await(await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'})).json();
  socket=new WebSocket(page.webSocketDebuggerUrl);await once(socket,'open');
  let seq=0;const pending=new Map(),browserErrors=[];socket.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.method==='Runtime.exceptionThrown')browserErrors.push(msg.params.exceptionDetails.exception?.description||msg.params.exceptionDetails.text);if(msg.method==='Runtime.consoleAPICalled'&&msg.params.type==='error')browserErrors.push(msg.params.args.map(x=>x.value||x.description||'').join(' '));if(!msg.id)return;const item=pending.get(msg.id);if(!item)return;pending.delete(msg.id);msg.error?item.reject(new Error(JSON.stringify(msg.error))):item.resolve(msg.result);});
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(result.exceptionDetails)throw new Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);return result.result.value;};
  await send('Runtime.enable');await send('Page.enable');
  await send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/characters/wardrobe/review-candidates/wetsuit-chest-layer-v2.html`});
  let ready=false;for(let i=0;i<300;i++){try{ready=await evaluate('Boolean(window.wetsuitChestReady)');}catch{}if(ready)break;await delay(100);}
  if(!ready)throw new Error(`Wetsuit chest review failed to load: ${await evaluate('document.body.dataset.reviewError||document.body.innerText')}; ${browserErrors.join(' | ')}; ${log}`);
  const png=await evaluate('window.wetsuitChestPngV2');
  const output=path.join(here,'wetsuit-chest-layer-v2.png');await fs.writeFile(output,Buffer.from(png.split(',')[1],'base64'));
  console.log(`Saved ${output}`);
  await send('Browser.close').catch(()=>{});
}finally{
  socket?.close();if(chrome.exitCode===null)chrome.kill();server.close();
  if(path.dirname(profile)===os.tmpdir()&&path.basename(profile).startsWith('wetsuit-chest-review-'))await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:300}).catch(()=>{});
}
