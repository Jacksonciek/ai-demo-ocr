export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

export const fmtIDR = (n) => 'Rp ' + (n || 0).toLocaleString('en-US');

export const today = () => new Date().toISOString().split('T')[0];

export const uid = (prefix) => prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path} (${res.status})`);
  return res.json();
}

// Minimal formatter for scenario text: **bold** and newlines. Everything else is escaped.
// Returns segments so the chat can reveal the text gradually without breaking tags.
export function parseRich(text) {
  const segs = [];
  String(text).split(/(\*\*[^*]+\*\*)/g).forEach((part) => {
    if (!part) return;
    if (part.startsWith('**') && part.endsWith('**')) segs.push({ text: part.slice(2, -2), bold: true });
    else segs.push({ text: part, bold: false });
  });
  return segs;
}

export function renderRich(segs, limit = Infinity) {
  let left = limit;
  let html = '';
  for (const s of segs) {
    if (left <= 0) break;
    const chars = [...s.text];
    const piece = esc(chars.slice(0, left).join('')).replace(/\n/g, '<br>');
    left -= chars.length;
    html += s.bold ? `<b>${piece}</b>` : piece;
  }
  return html;
}

export const richLength = (segs) => segs.reduce((n, s) => n + [...s.text].length, 0);
