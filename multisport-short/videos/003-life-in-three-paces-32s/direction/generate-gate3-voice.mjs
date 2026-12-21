import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {KokoroTTS} from 'kokoro-js';

const here=path.dirname(fileURLToPath(import.meta.url));
const script=JSON.parse(await fs.readFile(path.join(here,'narration-gate3.json'),'utf8'));
for(const segment of script.segments){
  const output=path.join(here,segment.file);
  try{await fs.access(output);throw new Error(`Refusing to overwrite voice clip: ${output}`);}
  catch(error){if(error.code!=='ENOENT')throw error;}
}
const tts=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'cpu'});
for(const [index,segment] of script.segments.entries()){
  const audio=await tts.generate(segment.text,{voice:script.voice,speed:1.1});
  await audio.save(path.join(here,segment.file));
  console.log(`Generated voice segment ${index+1}/${script.segments.length}: ${segment.text}`);
}
