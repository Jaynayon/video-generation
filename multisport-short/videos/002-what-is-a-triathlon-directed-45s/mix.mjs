import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url)),ff=path.join(os.homedir(),'.local','bin','ffmpeg.exe');
const lines=JSON.parse(await fs.readFile(path.join(dir,'narration.json'),'utf8'));
function run(args){
 const p=spawnSync(ff,args,{encoding:'utf8',maxBuffer:10e6});
 if(p.status!==0)throw Error(p.stderr);return p.stderr;
}
const inputs=[],filters=[];
for(let i=0;i<lines.length;i++){
 const file=path.join(dir,'voice-'+i+'.wav');
 const info=run(['-hide_banner','-i',file,'-f','null','-']);
 const m=info.match(/Duration: (\d+):(\d+):([\d.]+)/);
 const duration=+m[1]*3600+ +m[2]*60+ +m[3],start=lines[i][1],end=lines[i][2];
 const tempo=Math.max(1,duration/(end-start-.28));
 if(tempo>2)throw Error('Phrase too long '+i);
 console.log(i,'seconds',duration,'tempo',tempo.toFixed(2));
 inputs.push('-i',file);
 filters.push('['+i+':a]atempo='+tempo.toFixed(5)+',highpass=f=65,adelay='+Math.round((start+.10)*1000)+':all=1[a'+i+']');
}
filters.push(lines.map((_,i)=>'[a'+i+']').join('')+'amix=inputs='+lines.length+':normalize=0,apad,atrim=duration=45,alimiter=limit=0.92[out]');
run(['-y','-v','error',...inputs,'-filter_complex',filters.join(';'),'-map','[out]','-ar','48000','-c:a','pcm_s16le',path.join(dir,'narration-mix.wav')]);
console.log('Narration mixed');
