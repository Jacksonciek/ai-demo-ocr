// Demo data store: starts from data/seed.json and keeps visitor changes in localStorage.
import { loadJSON } from './util.js';

const KEY = 'ai-ocr-demo:v2';
let seed = null;
export let db = null;

const clone = (o) => JSON.parse(JSON.stringify(o));

function readSaved() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function initStore() {
  seed = await loadJSON('data/seed.json');
  const saved = readSaved();
  db = saved && saved.documents && saved.tasks ? saved : clone(seed);
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* storage blocked: keep in memory */ }
}

export function resetStore() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  db = clone(seed);
}
