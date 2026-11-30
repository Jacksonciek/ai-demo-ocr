import { esc } from './util.js';

// ---- Toast with optional action button ----
export function toast(message, action) {
  const stack = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span>${esc(message)}</span>`;
  if (action) {
    const b = document.createElement('button');
    b.textContent = action.label;
    b.addEventListener('click', () => { action.onClick(); el.remove(); });
    el.appendChild(b);
  }
  stack.appendChild(el);
  setTimeout(() => el.remove(), action ? 6000 : 3000);
}

// ---- PDF viewer (native browser viewer in an iframe, jumps to #page=N) ----
export const pdfUrl = (file, page) => `${file}#page=${page || 1}`;

let frameToken = 0;
export function setFrame(frame, file, page) {
  // Reset first so a change of only the #page fragment still re-navigates the viewer.
  const token = ++frameToken;
  frame.src = 'about:blank';
  setTimeout(() => { if (token === frameToken) frame.src = pdfUrl(file, page); }, 30);
}

let lastFocus = null;

export function openPdf({ file, title, page }) {
  const modal = document.getElementById('pdfModal');
  document.getElementById('pdfModalTitle').textContent = `📄 ${title}`;
  document.getElementById('pdfModalSub').textContent = `${file.split('/').pop()} • halaman ${page || 1}`;
  document.getElementById('pdfModalOpen').href = pdfUrl(file, page);
  setFrame(document.getElementById('pdfModalFrame'), file, page);
  lastFocus = document.activeElement;
  modal.hidden = false;
  modal.querySelector('[data-action="close-pdf"].btn').focus();
}

export function closePdf() {
  const modal = document.getElementById('pdfModal');
  if (modal.hidden) return;
  modal.hidden = true;
  frameToken++;
  document.getElementById('pdfModalFrame').src = 'about:blank';
  if (lastFocus) lastFocus.focus();
}
