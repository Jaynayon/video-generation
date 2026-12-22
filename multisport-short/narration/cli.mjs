// Usage, from multisport-short/:
//   node narration/cli.mjs estimate <script.json>
//   node narration/cli.mjs generate <script.json> [version]
import fs from 'node:fs/promises';
import path from 'node:path';
import {estimateScript, generateNarration, loadVoiceSettings} from './narration.mjs';

const [command, file, version] = process.argv.slice(2);
if (!['estimate', 'generate'].includes(command) || !file) {
  console.error('Usage: node narration/cli.mjs estimate|generate <script.json> [version]');
  process.exit(1);
}
const scriptFile = path.resolve(file);

if (command === 'estimate') {
  const script = JSON.parse(await fs.readFile(scriptFile, 'utf8'));
  console.log(JSON.stringify(estimateScript(script, await loadVoiceSettings()), null, 2));
} else {
  const report = await generateNarration({scriptFile, version: version || 'v1'});
  console.log(JSON.stringify({
    audio: report.audio,
    full_duration_s: report.full_duration_s,
    target_words_per_minute: report.target_words_per_minute,
    measured_words_per_minute: report.measured_words_per_minute,
    within_target: report.within_target,
    passes: report.passes,
  }, null, 2));
  if (!report.within_target) console.error('Pace is outside the target range. Report it; do not widen the tolerance to pass.');
}
