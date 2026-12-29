// Shared by the gallery scripts: which Commons files are not photographs of the building.
//  - data/photo-skip.json: per building, a regex of file names to leave out (found by review).
//  - general rules: artworks from a museum's collection, and photos of events and visitors.
import { readFileSync } from 'node:fs';

const SKIPS = JSON.parse(readFileSync(new URL('../data/photo-skip.json', import.meta.url), 'utf8'));
const COLLECTIONS = new Set(['Museum', 'Gallery', 'Library', 'Cultural centre']);
const ARTWORK = /Google Art Project|oil on (canvas|panel)|\bpainting by\b|self-portrait|autoportrait|portrait of|\(study\)|\bstudy of\b|manuscript|\b1[0-8]\d\d\s*[-–]\s*(c\.\s*)?1[0-9]\d\d\b/i;
const EVENT = /\bminister|\bmeeting\b|\bconference\b|\bdelegates?\b|\bconvocation\b|\bsummit\b|press (conference|briefing)|\bspeech\b|book launch|lançamento|\bcomemora/i;

export function unwanted(title, b) {
  const skip = SKIPS[b.id];
  if (skip && new RegExp(skip, 'i').test(title)) return true;
  if (EVENT.test(title)) return true;
  return COLLECTIONS.has(b.type) && ARTWORK.test(title);
}
