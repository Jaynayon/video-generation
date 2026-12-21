import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const dir=path.dirname(fileURLToPath(import.meta.url)),ff=path.join(os.homedir(),'.local','bin','ffmpeg.exe');
const p=spawnSync(ff,['-y','-v','error','-i',path.join(dir,'picture-540.mp4'),'-i',path.join(dir,'narration-mix.wav'),'-i',path.join(dir,'sound-design.wav'),
 '-vf','scale=1080:1920:flags=lanczos:in_range=pc:out_range=tv,format=yuv420p,setsar=1','-filter_complex','[1:a]pan=stereo|c0=c0|c1=c0,volume=1.0[voice];[2:a]aformat=channel_layouts=stereo,volume=0.55[score];[voice][score]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.94,loudnorm=I=-16:TP=-1.5:LRA=11[audio]',
 '-map','0:v:0','-map','[audio]',
 '-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p','-r','24',
 '-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-t','45','-movflags','+faststart',
 path.join(dir,'what-is-a-triathlon-directed-45s.mp4')],{stdio:'inherit'});
if(p.status!==0)throw Error('Final encode failed');
