// The starter: the smallest whole film (one place, one actor, four shots, two of them joined, 8.5 s, no audio) in two looks, a day and a
// night, from the same film.ts. To start a new film from it: copy this folder to films/<name>, keep one FilmDef with
// your own id, register it in films/index.ts, then follow the "YOURS" marks in film.ts, looks.ts and world.ts.
import { FilmDef, Word } from '../../types';
import { DURATION, Film } from './film';
import words from './words.json';

const words_ = words as Word[];

export const dawnBell: FilmDef = {
  id: 'DawnBellTest',
  duration: DURATION,
  words: words_,
  // The captions are an intentionally silent visual test; no voice take was supplied.
  captions: {
    words: 1, minHold: 0.25, y: 0.78, lead: 0.08, font: 'Inter', weight: 900,
    size: 70, color: '#fff0ce', stroke: 5, strokeColor: '#273c4c', shadow: '0px 4px 8px rgba(20,25,35,0.6)',
  },
  create: (canvas, o) => Film.create(canvas, o, 'day'),
};
