import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url)),ff=path.join(os.homedir(),'.local','bin','ffmpeg.exe');
const p=spawnSync(ff,['-y','-v','error','-i',path.join(dir,'picture-540.mp4'),'-i',path.join(dir,'narration-mix.wav'),
 '-vf','scale=1080:1920:flags=lanczos:in_range=pc:out_range=tv,format=yuv420p,setsar=1','-af','loudnorm=I=-16:TP=-1.5:LRA=11',
 '-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-r','24',
 '-c:a','aac','-b:a','192k','-ar','48000','-t','45','-movflags','+faststart',
 path.join(dir,'what-is-a-triathlon-45s.mp4')],{stdio:'inherit'});
if(p.status!==0)throw Error('Final encode failed');
