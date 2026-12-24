// Saves full-size stills of chosen frames from the film page.
// Run from multisport-short/:  node videos/005-swim-faster-buy-a-bike-15s/render-stills.mjs <prefix> <frame> [frame...]
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {openPage} from '../../render/page-capture.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),[prefix,...frames]=process.argv.slice(2);
if(!prefix||!frames.length)throw new Error('Usage: render-stills.mjs <prefix> <frame> [frame...]');
const p=await openPage('videos/005-swim-faster-buy-a-bike-15s/film.html',{ready:'document.title==="film ready"'});
try{for(const f of frames){const file=path.join(here,`${prefix}-f${String(f).padStart(3,'0')}.png`),data=await p.evaluate(`window.film.still(${Number(f)})`);await fs.writeFile(file,Buffer.from(data.split(',')[1],'base64'),{flag:'wx'});console.log(file);}}
finally{await p.close();}
