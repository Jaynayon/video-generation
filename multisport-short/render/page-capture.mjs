// Opens a project page in headless Chrome for Testing and evaluates expressions in it. Shared by review and render
// scripts so each does not carry its own copy of the browser set-up. Chrome needs the flags below on this Windows
// set-up (see animations/cycling/render-cycle-videos.mjs).
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {ensureBrowser} from '@remotion/renderer';

export const projectRoot=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');

// FFmpeg: FFMPEG_PATH if set, else ~/.local/bin/ffmpeg.exe, else the copy that ships with the project's dependencies, else PATH.
export async function findFfmpeg(){
  const local=path.join(os.homedir(),'.local','bin','ffmpeg.exe'),bundled=path.join(projectRoot,'node_modules','@remotion','compositor-win32-x64-msvc','ffmpeg.exe');
  const ffmpeg=process.env.FFMPEG_PATH||(await fs.access(local).then(()=>local,()=>fs.access(bundled).then(()=>bundled,()=>'ffmpeg')));
  const check=spawnSync(ffmpeg,['-version'],{encoding:'utf8',windowsHide:true});
  if(check.error||check.status!==0)throw new Error('FFmpeg not found. Install it, or set FFMPEG_PATH to ffmpeg.exe.');
  return ffmpeg;
}

// urlPath is relative to the project folder. ready is an expression that turns true when the page can be used.
export async function openPage(urlPath,{ready='document.readyState==="complete"',software=false,timeoutSeconds=120}={}){
  const browserStatus=await ensureBrowser({chromeMode:'chrome-for-testing'});
  if(!browserStatus.path)throw new Error('Chrome for Testing is unavailable');
  const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.glb':'model/gltf-binary','.wasm':'application/wasm','.png':'image/png'};
  const server=http.createServer(async(req,res)=>{
    try{const url=new URL(req.url,'http://127.0.0.1'),file=path.resolve(projectRoot,'.'+decodeURIComponent(url.pathname));if(!file.startsWith(projectRoot+path.sep)){res.writeHead(403).end();return;}const data=await fs.readFile(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(data);}
    catch{if(!res.headersSent)res.writeHead(404);res.end();}
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const profile=await fs.mkdtemp(path.join(os.tmpdir(),'multisport-page-'));
  const chrome=spawn(browserStatus.path,['--headless=new','--disable-breakpad','--disable-crash-reporter','--no-sandbox','--disable-background-networking','--no-first-run','--disable-extensions','--use-gl=angle',...(software?['--use-angle=swiftshader']:['--enable-gpu']),'--enable-unsafe-swiftshader','--enable-webgl','--ignore-gpu-blocklist','--remote-debugging-port=0',`--user-data-dir=${profile}`,'about:blank'],{windowsHide:true,stdio:['ignore','ignore','pipe']});
  let browserLog='',socket;chrome.stderr.on('data',bytes=>{browserLog=(browserLog+bytes.toString()).slice(-10000);});
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const close=async()=>{try{socket?.close();}catch{}chrome.kill();server.close();await delay(300);await fs.rm(profile,{recursive:true,force:true}).catch(()=>{});};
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
    await send('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/${urlPath.replace(/^\//,'')}`});
    let ok=false;for(let i=0;i<timeoutSeconds*10;i++){try{ok=await evaluate(`Boolean(${ready})`);}catch{}if(ok)break;await delay(100);}
    if(!ok)throw new Error(`Page not ready: ${urlPath}: ${await evaluate('document.body.innerText').catch(()=>'')}; ${browserLog}`);
    const graphics=await evaluate(`(()=>{const gl=document.createElement('canvas').getContext('webgl2');if(!gl)return 'none';const info=gl.getExtension('WEBGL_debug_renderer_info');return info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);})()`).catch(()=>'unknown');
    return {evaluate,close,graphics};
  }catch(error){await close();throw error;}
}

// Encodes JPEG data URLs, given one at a time by nextFrame(i), into an H.264 file.
export async function encodeFrames(file,frameCount,nextFrame,{fps=24,crf=19}={}){
  const ffmpeg=await findFfmpeg();
  const encoder=spawn(ffmpeg,['-y','-v','error','-f','image2pipe','-vcodec','mjpeg','-framerate',String(fps),'-i','pipe:0','-frames:v',String(frameCount),'-an','-c:v','libx264','-preset','medium','-crf',String(crf),'-pix_fmt','yuv420p','-r',String(fps),'-movflags','+faststart',file],{windowsHide:true,stdio:['pipe','ignore','pipe']});
  let log='';encoder.stderr.on('data',bytes=>{log+=bytes.toString();});const done=once(encoder,'exit');
  for(let i=0;i<frameCount;i++){
    const data=await nextFrame(i);if(!data?.startsWith('data:image/jpeg'))throw new Error(`Invalid frame ${i}`);
    const image=Buffer.from(data.slice(data.indexOf(',')+1),'base64');if(!encoder.stdin.write(image))await once(encoder.stdin,'drain');
  }
  encoder.stdin.end();const [code]=await done;if(code!==0)throw new Error(`FFmpeg encode failed: ${log}`);
}
