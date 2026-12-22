import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {ensureBrowser} from '@remotion/renderer';

const here=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(here,'../..');
const suit=process.argv[2],slug=(process.argv[3]||suit||'').toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'');
const output=process.argv[4]?path.resolve(process.argv[4]):path.join(root,'animations/cycling');
if(!suit||!slug)throw Error('Usage: node characters/wardrobe/render-trisuit-review.mjs <suit-id> <unique-export-slug> [output-directory]');
await fs.mkdir(output,{recursive:true});
const files=Object.fromEntries(['side.png','threequarter.png','front.png','preview.mp4'].map(suffix=>[suffix,path.join(output,`mara-cycle-tt-${slug}-${suffix}`)]));
for(const file of Object.values(files))try{await fs.access(file);throw Error(`Refusing to overwrite existing review export: ${file}`);}catch(error){if(error.code!=='ENOENT')throw error;}

const browserStatus=await ensureBrowser({chromeMode:'chrome-for-testing'});
if(!browserStatus.path)throw Error('Chrome for Testing is unavailable');
const chrome=browserStatus.path,ffmpeg=path.join(os.homedir(),'.local','bin','ffmpeg.exe');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.wasm':'application/wasm'};
const server=http.createServer(async(req,res)=>{try{
  const url=new URL(req.url,'http://127.0.0.1');
  const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);
}catch{res.writeHead(404).end();}});
server.listen(0,'127.0.0.1');await once(server,'listening');
const port=server.address().port,profile=await fs.mkdtemp(path.join(os.tmpdir(),'trisuit-review-'));
const browser=spawn(chrome,['--headless=new','--disable-breakpad','--disable-crash-reporter','--no-sandbox','--disable-background-networking','--no-first-run',
  '--disable-extensions','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',
  '--enable-webgl','--ignore-gpu-blocklist','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],
  {windowsHide:true,stdio:['ignore','ignore','pipe']});
let browserLog='',socket,encoder;
browser.stderr.on('data',b=>{browserLog=(browserLog+b.toString()).slice(-6000);});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
try{
  let debugPort;
  for(let i=0;i<300;i++){
    try{debugPort=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);break;}catch{}
    if(browser.exitCode!==null)throw Error('Chrome exited: '+browserLog);await delay(200);
  }
  if(!debugPort)throw Error('Chrome did not start: '+browserLog);
  const page=await(await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`,{method:'PUT'})).json();
  socket=new WebSocket(page.webSocketDebuggerUrl);await once(socket,'open');
  let seq=0;const pending=new Map();
  socket.addEventListener('message',event=>{const message=JSON.parse(event.data);if(!message.id)return;
    const request=pending.get(message.id);if(!request)return;pending.delete(message.id);
    message.error?request.reject(Error(JSON.stringify(message.error))):request.resolve(message.result);});
  const send=(method,params={})=>new Promise((resolve,reject)=>{
    const id=++seq;pending.set(id,{resolve,reject});socket.send(JSON.stringify({id,method,params}));});
  const evaluate=async expression=>{const result=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
    return result.result.value;};
  await send('Runtime.enable');await send('Page.enable');
  const query=new URLSearchParams({pos:'tt',view:'side',suit});
  await send('Page.navigate',{url:`http://127.0.0.1:${port}/animations/cycling/index.html?${query}`});
  let ready=false;for(let i=0;i<300;i++){
    try{ready=await evaluate('Boolean(window.clayReady&&window.captureWardrobeStill&&window.cycleFrame)');}catch{}
    if(ready)break;await delay(200);
  }
  if(!ready)throw Error('Cycling review scene failed to load: '+await evaluate('document.body.innerText'));
  for(const view of ['side','threequarter','front']){
    const url=await evaluate(`window.captureWardrobeStill(${JSON.stringify(view)},'tt',0)`);
    if(!url?.startsWith('data:image/png'))throw Error(`Invalid ${view} still`);
    await fs.writeFile(files[`${view}.png`],Buffer.from(url.split(',')[1],'base64'));
  }
  encoder=spawn(ffmpeg,['-n','-v','error','-f','image2pipe','-vcodec','mjpeg','-framerate','24','-i','pipe:0',
    '-frames:v','144','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',files['preview.mp4']],
    {windowsHide:true,stdio:['pipe','ignore','pipe']});
  let encoderError='';encoder.stderr.on('data',b=>encoderError+=b.toString());const encoderDone=once(encoder,'exit');
  for(let frame=0;frame<144;frame++){
    const url=await evaluate(`window.cycleFrame('tt',${frame/24})`);
    if(!url?.startsWith('data:image/jpeg'))throw Error('Invalid cycling preview frame');
    if(!encoder.stdin.write(Buffer.from(url.split(',')[1],'base64')))await once(encoder.stdin,'drain');
  }
  encoder.stdin.end();const [code]=await encoderDone;if(code!==0)throw Error(encoderError);
  console.log(JSON.stringify({suit,files},null,2));
  socket.send(JSON.stringify({id:++seq,method:'Browser.close'}));await delay(500);
}finally{
  socket?.close();if(encoder&&encoder.exitCode===null)encoder.kill();
  if(browser.exitCode===null)browser.kill();server.close();await delay(1000);
  if(path.dirname(profile)===os.tmpdir()&&path.basename(profile).startsWith('trisuit-review-')){
    await fs.rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:300}).catch(()=>{});
  }
}
