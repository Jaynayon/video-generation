import fs from 'node:fs/promises';
const dir=new URL('./',import.meta.url);
let html=await fs.readFile(new URL('index.html',dir),'utf8');
html=html.replace('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js','/node_modules/three/build/three.module.js')
 .replace('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/','/node_modules/three/examples/jsm/')
 .replace('https://cdn.jsdelivr.net/npm/lil-gui@0.19.2/dist/lil-gui.esm.js','/animations/running/studies/mara-run-study/gui-stub.js');
html=html.replace('<script type="module">','<script>window.onerror=(m)=>document.body.append(" ERROR "+m);window.onunhandledrejection=e=>document.body.append(" REJECT "+e.reason);</script><script type="module">');
html=html.replace('}draw();','}'); 
await fs.writeFile(new URL('local-preview.html',dir),html);
await fs.writeFile(new URL('gui-stub.js',dir),'export class GUI { add(){return {onChange(){return this}}} }');
