// Saves a contact sheet of chosen frames from the film page.
// Run from multisport-short/:  node videos/005-swim-faster-buy-a-bike-15s/render-contact.mjs <file.png> <frame> [frame...]
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {openPage} from '../../render/page-capture.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),[name,...frames]=process.argv.slice(2);
if(!name||!frames.length)throw new Error('Usage: render-contact.mjs <file.png> <frame> [frame...]');
const p=await openPage('videos/005-swim-faster-buy-a-bike-15s/film.html',{ready:'document.title==="film ready"'});
try{const data=await p.evaluate(`window.film.contact(${JSON.stringify(frames.map(Number))})`);await fs.writeFile(path.join(here,name),Buffer.from(data.split(',')[1],'base64'),{flag:'wx'});console.log(path.join(here,name));}
finally{await p.close();}
