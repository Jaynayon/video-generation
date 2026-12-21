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
const mode=process.argv[2]||'board';
if(!['board','front','full-front','goggles-front','goggles-board'].includes(mode))throw new Error('Use mode "board", "front", "full-front", "goggles-front", or "goggles-board"');
const outputs={
  board:'swim-cap-coverage-v9.png',
  front:'swim-cap-mara-front-v9.png',
  'full-front':'default-athlete-swim-cap-front-v1.png',
  'goggles-front':'default-athlete-swim-goggles-front-v1.png',
  'goggles-board':'swim-goggles-coverage-v1.png',
};
const output=path.join(here,outputs[mode]);
try{await fs.access(output);throw new Error(`Refusing to overwrite review image: ${output}`);}catch(error){if(error.code!=='ENOENT')throw error;}

const browserStatus=await ensureBrowser({chromeMode:'chrome-for-testing'});
if(!browserStatus.path)throw new Error('Chrome for Testing is unavailable');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
    const data=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);
  }catch{res.writeHead(404).end();}
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const port=server.address().port,profile=await fs.mkdtemp(path.join(os.tmpdir(),'life-three-paces-cap-review-'));
const browser=spawn(browserStatus.path,[
  '--headless=new','--disable-breakpad','--disable-crash-reporter','--no-sandbox','--disable-background-networking','--no-first-run',
  '--disable-extensions','--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist',
  '--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank',
],{windowsHide:true,stdio:['ignore','ignore','pipe']});
let browserLog='',socket;
browser.stderr.on('data',chunk=>{browserLog=(browserLog+chunk.toString()).slice(-7000);});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
try{
  let debugPort;
  for(let i=0;i<300;i++){
    try{debugPort=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{}
    if(browser.exitCode!==null)throw new Error(`Chrome exited during startup: ${browserLog}`);
    await delay(200);
  }
  if(!debugPort)throw new Error(`Chrome did not start: ${browserLog}`);
  const page=await(await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`,{method:'PUT'})).json();
  socket=new WebSocket(page.webSocketDebuggerUrl);await once(socket,'open');
  let sequence=0;const pending=new Map();
  socket.addEventListener('message',event=>{
    const message=JSON.parse(event.data);
    if(!message.id)return;
    const request=pending.get(message.id);if(!request)return;pending.delete(message.id);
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
  await send('Page.navigate',{url:`http://127.0.0.1:${port}/videos/003-life-in-three-paces-32s/direction/lookdev.html`});
  let ready=false;
  for(let i=0;i<300;i++){
    try{ready=await evaluate('Boolean(window.lookdevReady)');}catch{}
    if(ready)break;
    await delay(200);
  }
  if(!ready)throw new Error(`Lookdev scene failed to load: ${await evaluate('document.body.innerText')}; ${browserLog}`);
  const data=mode==='front'
    ?(await evaluate('window.renderLookdev("swimcap-mara-front")'))?.data
    :mode==='full-front'||mode==='goggles-front'
      ?(await evaluate('window.renderLookdev("swimcap-fullfront-mara")'))?.data
      :await evaluate(`window.renderLookdevBoard("${mode==='goggles-board'?'swim-goggles':'swim-cap'}")`);
  if(!data?.startsWith('data:image/png'))throw new Error('Swim accessory review did not return a PNG');
  await fs.writeFile(output,Buffer.from(data.split(',')[1],'base64'),{flag:'wx'});
  console.log(`Wrote ${output}`);
  socket.send(JSON.stringify({id:++sequence,method:'Browser.close'}));await delay(400);
}finally{
  socket?.close();if(browser.exitCode===null)browser.kill();server.close();await delay(500);
  if(path.dirname(profile)===os.tmpdir()&&path.basename(profile).startsWith('life-three-paces-cap-review-'))
    await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:300}).catch(()=>{});
}
