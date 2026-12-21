import {KokoroTTS} from 'kokoro-js';
import fs from 'node:fs/promises';
const tts=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'cpu'});
const lines=[
["What is a triathlon? It's a race that brings three sports together into one continuous challenge.",0,5.8],
["You start in the water, swimming your way to the first transition.",5.8,11.4],
["Then you change into your cycling gear and ride the course.",11.4,16.8],
["After the second transition, you lace up your running shoes and head for the finish.",16.8,23.8],
["Each stage asks something different of you. Swimming rewards rhythm, cycling demands steady effort, and running tests your endurance.",23.8,33.2],
["Distances vary, from beginner-friendly sprints to long-course races.",33.2,38.2],
["And that is the heart of triathlon. Three disciplines, one finish line, and a chance to discover how far you can go.",38.2,45]
];
await fs.writeFile(new URL('./narration.json',import.meta.url),JSON.stringify(lines,null,2));
for(let i=0;i<lines.length;i++){
 const a=await tts.generate(lines[i][0],{voice:'af_heart',speed:1});
 a.save(new URL('./voice-'+i+'.wav',import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
 console.log('Generated phrase',i);
}
