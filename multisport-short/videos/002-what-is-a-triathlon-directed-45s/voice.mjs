import {KokoroTTS} from 'kokoro-js';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const dir=path.dirname(fileURLToPath(import.meta.url));
const lines=JSON.parse(await fs.readFile(path.join(dir,'narration.json'),'utf8'));
const tts=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'cpu'});
for(let i=0;i<lines.length;i++){
 const audio=await tts.generate(lines[i][0],{voice:'af_heart',speed:.94});
 audio.save(path.join(dir,'voice-'+i+'.wav'));
 console.log('Generated phrase',i+1,'of',lines.length);
}
