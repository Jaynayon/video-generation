// Shared narration for the multisport project (Node only).
// The voice and the pace come from the voice_over block of PROJECT-DIRECTION.md,
// so every video reads them from one place. See README.md in this folder.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const DIRECTION_FILE = path.join(HERE, '..', 'PROJECT-DIRECTION.md');
export const SAMPLE_RATE = 24000;
export const DEFAULT_LINE_GAP_S = 0.1;
// Measured pace may differ from the target by this fraction before it is flagged.
export const PACE_TOLERANCE = 0.1;
const MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX';
const SPEED_LIMITS = [0.7, 1.3];

const round = (value, places = 3) => +value.toFixed(places);
const clampSpeed = speed => Math.min(SPEED_LIMITS[1], Math.max(SPEED_LIMITS[0], speed));

// Reads the voice_over block from the front matter of PROJECT-DIRECTION.md.
export function parseVoiceSettings(markdown) {
  const frontMatter = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!frontMatter) throw new Error('PROJECT-DIRECTION.md has no front matter block');
  const lines = frontMatter[1].split(/\r?\n/);
  const start = lines.findIndex(line => /^voice_over:\s*$/.test(line));
  if (start < 0) throw new Error('PROJECT-DIRECTION.md has no voice_over block');
  const values = {};
  for (const line of lines.slice(start + 1)) {
    if (!/^\s/.test(line)) break;
    const pair = line.match(/^\s+([\w-]+):\s*(.*)$/);
    if (pair) values[pair[1]] = pair[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  const targetWpm = Number(values.target_words_per_minute);
  if (!values.engine || !values.voice_id || !(targetWpm > 0)) {
    throw new Error('voice_over needs engine, voice_id and target_words_per_minute');
  }
  return {engine: values.engine, voiceId: values.voice_id, language: values.language || null, targetWpm};
}

export async function loadVoiceSettings(file = DIRECTION_FILE) {
  return parseVoiceSettings(await fs.readFile(file, 'utf8'));
}

export const countWords = text => (text.match(/[A-Za-z0-9]+(?:['’][A-Za-z]+)?/g) || []).length;

// A script is {lines:[...]} where a line is a string or {id, text, pause_before, speed}.
// `chunks` (an array of phrases) is accepted in place of `text`.
export function normalizeScript(script) {
  if (!Array.isArray(script?.lines) || !script.lines.length) throw new Error('The script needs a non-empty "lines" array');
  const seen = new Set();
  return script.lines.map((entry, index) => {
    const line = typeof entry === 'string' ? {text: entry} : entry;
    const id = String(line.id ?? `L${String(index + 1).padStart(2, '0')}`);
    // `phrases` (strings or {text, pause_after}) are spoken one by one with a silent gap after each,
    // for lines whose delivery needs staged beats; the line's text is the phrases joined.
    const phrases = Array.isArray(line.phrases)
      ? line.phrases.map(p => {
          const item = typeof p === 'string' ? {text: p} : p;
          const phraseText = String(item.text ?? '').trim();
          if (!phraseText) throw new Error(`Line ${id} has an empty phrase`);
          return {text: phraseText, words: countWords(phraseText), pauseAfter: item.pause_after ?? 0, speed: item.speed};
        })
      : null;
    const text = (line.text ?? (phrases ? phrases.map(p => p.text).join(' ') : (line.chunks || []).join(' '))).trim();
    if (!/^[\w-]+$/.test(id)) throw new Error(`Line id "${id}" may only use letters, digits, _ and -`);
    if (seen.has(id)) throw new Error(`Duplicate line id "${id}"`);
    if (!text) throw new Error(`Line ${id} has no text`);
    seen.add(id);
    const defaultGap = script.line_gap ?? DEFAULT_LINE_GAP_S;
    const gapBefore = index === 0 ? (line.pause_before ?? 0) : (line.pause_before ?? defaultGap);
    return {id, text, words: countWords(text), gapBefore, speed: line.speed ?? 1, phrases};
  });
}

// A video's brief may override the project voice or pace by setting
// `voice` or `words_per_minute` in its script file.
export function resolveSettings(script, settings) {
  return {
    ...settings,
    voiceId: script.voice || settings.voiceId,
    targetWpm: script.words_per_minute || settings.targetWpm,
    overridesProject: Boolean(
      (script.voice && script.voice !== settings.voiceId) ||
      (script.words_per_minute && script.words_per_minute !== settings.targetWpm)
    ),
  };
}

// Script stage: word count and estimated duration at the target pace. No audio is made.
export function estimateScript(script, projectSettings) {
  const settings = resolveSettings(script, projectSettings);
  const lines = normalizeScript(script);
  const words = lines.reduce((sum, line) => sum + line.words, 0);
  const pauseSeconds = lines.reduce((sum, line) => sum + line.gapBefore, 0);
  const speechSeconds = words / settings.targetWpm * 60;
  const result = {
    voice: settings.voiceId,
    target_words_per_minute: settings.targetWpm,
    overrides_project_settings: settings.overridesProject,
    words,
    estimated_speech_s: round(speechSeconds, 1),
    pauses_s: round(pauseSeconds, 2),
    estimated_duration_s: round(speechSeconds + pauseSeconds, 1),
    lines: lines.map(line => ({id: line.id, words: line.words, estimated_s: round(line.words / settings.targetWpm * 60, 1), text: line.text})),
  };
  if (script.target_seconds) {
    result.target_seconds = script.target_seconds;
    result.word_budget = Math.floor((script.target_seconds - pauseSeconds) * settings.targetWpm / 60);
    result.fits_target = result.estimated_duration_s <= script.target_seconds;
  }
  return result;
}

export function encodeWav(samples, sampleRate = SAMPLE_RATE) {
  const pcm = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const x = Math.max(-1, Math.min(1, samples[i]));
    pcm.writeInt16LE(Math.round(x < 0 ? x * 32768 : x * 32767), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + pcm.length, 4); header.write('WAVE', 8);
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24); header.writeUInt32LE(sampleRate * 2, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36); header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

// Kokoro leaves silence at the start and end of every clip, which adds up to dead air between
// lines. Trim it, keeping a short pad so words are not clipped; gaps are then set only by the script.
export function trimSilence(samples, {threshold = 0.01, padSeconds = 0.03} = {}) {
  let first = 0, last = samples.length - 1;
  while (first < last && Math.abs(samples[first]) < threshold) first++;
  while (last > first && Math.abs(samples[last]) < threshold) last--;
  const pad = Math.round(padSeconds * SAMPLE_RATE);
  return samples.slice(Math.max(0, first - pad), Math.min(samples.length, last + 1 + pad));
}

// Loads the speech model. speak() returns mono Float32 samples at SAMPLE_RATE.
export async function createNarrator(settings) {
  if (settings.engine.toLowerCase() !== 'kokoro') throw new Error(`Unsupported voice engine "${settings.engine}"`);
  const {KokoroTTS} = await import('kokoro-js');
  const tts = await KokoroTTS.from_pretrained(MODEL_ID, {dtype: 'q8', device: 'cpu'});
  return {
    async speak(text, speed = 1, {trim = true} = {}) {
      const audio = await tts.generate(text, {voice: settings.voiceId, speed});
      if (audio.sampling_rate !== SAMPLE_RATE) throw new Error(`Unexpected sample rate ${audio.sampling_rate}`);
      return trim ? trimSilence(audio.audio) : audio.audio;
    },
  };
}

async function speakAll(lines, narrator, baseSpeed) {
  const spoken = [];
  for (const line of lines) {
    const speed = round(clampSpeed(baseSpeed * line.speed));
    if (!line.phrases) {
      const samples = await narrator.speak(line.text, speed);
      spoken.push({line, speed, samples, voiced: samples.length, phraseTimes: null});
      continue;
    }
    const parts = [], phraseTimes = [];
    let at = 0, voiced = 0;
    for (const phrase of line.phrases) {
      const samples = await narrator.speak(phrase.text, phrase.speed ? round(clampSpeed(baseSpeed * phrase.speed)) : speed);
      phraseTimes.push({text: phrase.text, start_s: round(at / SAMPLE_RATE), end_s: round((at + samples.length) / SAMPLE_RATE)});
      parts.push(samples); at += samples.length; voiced += samples.length;
      if (phrase.pauseAfter) { const pause = new Float32Array(Math.round(phrase.pauseAfter * SAMPLE_RATE)); parts.push(pause); at += pause.length; }
    }
    const samples = new Float32Array(at);
    let offset = 0;
    for (const part of parts) { samples.set(part, offset); offset += part.length; }
    spoken.push({line, speed, samples, voiced, phraseTimes});
  }
  return spoken;
}

const measureWpm = spoken => {
  const words = spoken.reduce((sum, item) => sum + item.line.words, 0);
  const seconds = spoken.reduce((sum, item) => sum + item.voiced, 0) / SAMPLE_RATE;
  return words / seconds * 60;
};

async function refuseToOverwrite(file) {
  try { await fs.access(file); } catch (error) { if (error.code === 'ENOENT') return; throw error; }
  throw new Error(`Refusing to overwrite ${file}. Use a new version name.`);
}

// Generates the narration for a script file, next to that file:
//   voice-lines-<version>/<id>.wav, narration-<version>-24k.wav, narration-measurements-<version>.json
// Speaks every line once, measures the pace, and if it misses the target by more than
// PACE_TOLERANCE speaks them once more at a corrected speed.
export async function generateNarration({scriptFile, version = 'v1', settings, narrator, log = console.log}) {
  if (!/^[\w.-]+$/.test(version)) throw new Error(`Version "${version}" may only use letters, digits, ., _ and -`);
  const script = JSON.parse(await fs.readFile(scriptFile, 'utf8'));
  const resolved = resolveSettings(script, settings ?? await loadVoiceSettings());
  const lines = normalizeScript(script);
  const dir = path.dirname(scriptFile);
  const lineDir = path.join(dir, `voice-lines-${version}`);
  const fullFile = path.join(dir, `narration-${version}-24k.wav`);
  const measurementFile = path.join(dir, `narration-measurements-${version}.json`);
  for (const file of [lineDir, fullFile, measurementFile]) await refuseToOverwrite(file);

  narrator ??= await createNarrator(resolved);
  let baseSpeed = clampSpeed(script.base_speed ?? 1);
  log(`Speaking ${lines.length} lines as ${resolved.voiceId} at speed ${baseSpeed}`);
  let spoken = await speakAll(lines, narrator, baseSpeed);
  let measuredWpm = measureWpm(spoken);
  const passes = [{base_speed: baseSpeed, words_per_minute: round(measuredWpm, 1)}];
  const offTarget = wpm => Math.abs(wpm / resolved.targetWpm - 1) > PACE_TOLERANCE;
  if (script.correct_pace !== false && offTarget(measuredWpm)) {
    const corrected = round(clampSpeed(baseSpeed * resolved.targetWpm / measuredWpm));
    if (corrected !== baseSpeed) {
      log(`Measured ${measuredWpm.toFixed(1)} wpm against a target of ${resolved.targetWpm}; speaking again at speed ${corrected}`);
      baseSpeed = corrected;
      spoken = await speakAll(lines, narrator, baseSpeed);
      measuredWpm = measureWpm(spoken);
      passes.push({base_speed: baseSpeed, words_per_minute: round(measuredWpm, 1)});
    }
  }

  await fs.mkdir(lineDir, {recursive: true});
  const parts = [];
  const measured = [];
  let cursor = 0;
  for (const {line, speed, samples, voiced, phraseTimes} of spoken) {
    const gap = new Float32Array(Math.round(line.gapBefore * SAMPLE_RATE));
    parts.push(gap, samples);
    cursor += gap.length;
    const wav = `voice-lines-${version}/${line.id}.wav`;
    await fs.writeFile(path.join(dir, wav), encodeWav(samples));
    const seconds = voiced / SAMPLE_RATE;
    measured.push({
      id: line.id, text: line.text, words: line.words,
      start_s: round(cursor / SAMPLE_RATE), end_s: round((cursor + samples.length) / SAMPLE_RATE),
      duration_s: round(samples.length / SAMPLE_RATE), voiced_s: round(seconds),
      phrases: phraseTimes ? phraseTimes.map(p => ({...p, start_s: round(p.start_s + cursor / SAMPLE_RATE), end_s: round(p.end_s + cursor / SAMPLE_RATE)})) : undefined,
      gap_before_s: round(line.gapBefore), speed,
      words_per_minute: round(line.words / seconds * 60, 1), wav,
    });
    cursor += samples.length;
  }
  const full = new Float32Array(cursor);
  let at = 0;
  for (const part of parts) { full.set(part, at); at += part.length; }
  await fs.writeFile(fullFile, encodeWav(full));

  const report = {
    engine: resolved.engine, voice: resolved.voiceId,
    overrides_project_settings: resolved.overridesProject,
    target_words_per_minute: resolved.targetWpm,
    measured_words_per_minute: round(measuredWpm, 1),
    within_target: !offTarget(measuredWpm),
    passes, sample_rate: SAMPLE_RATE,
    full_duration_s: round(cursor / SAMPLE_RATE),
    audio: path.basename(fullFile),
    lines: measured,
    note: 'Measured from the generated samples. Words per minute counts speech only; gaps between lines are excluded. Single short lines vary more than the whole script.',
  };
  await fs.writeFile(measurementFile, JSON.stringify(report, null, 2));
  return report;
}
