'use client';
import { useSyncExternalStore } from 'react';

// Study progress lives in the browser only (localStorage). Keys look like "b:sydney-opera-house".
const KEY = 'architect-hub:v1';
const EMPTY = { studied: {}, saved: {}, notes: {} };
let cache = null;
const listeners = new Set();

function read() {
  if (cache) return cache;
  try {
    cache = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    cache = EMPTY;
  }
  return cache;
}
function write(next) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}
function subscribe(l) {
  listeners.add(l);
  const onStorage = (e) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener('storage', onStorage);
  };
}

export function useStudy() {
  const state = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = (group, key) => {
    const cur = read();
    const next = { ...cur[group] };
    if (next[key]) delete next[key];
    else next[key] = Date.now();
    write({ ...cur, [group]: next });
  };
  const setNote = (key, text) => {
    const cur = read();
    const notes = { ...cur.notes };
    if (text.trim()) notes[key] = text;
    else delete notes[key];
    write({ ...cur, notes });
  };
  return { state, toggle, setNote };
}
