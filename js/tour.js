// First-visit guided tour: moves between pages, spotlights the element it explains,
// and runs one live chatbot example. Shown once; reopen with the "?" button.
import { ask } from './chat.js';

const KEY = 'ai-ocr-demo:tour-v2-seen'; // bump when the tour changes so returning visitors see it again

const steps = [
  { page: 'dashboard', target: null, title: '👋 Welcome to AI OCR Suite',
    text: 'An admin dashboard for an online store: an AI chatbot on WhatsApp, document OCR, and customer service automation. This short tour walks you through every page. Everything is prepared, so you only need to click.' },
  { page: 'dashboard', target: '.kpi-grid', title: '📊 Live KPIs',
    text: 'These numbers react to what you do in the demo. Pending tasks and payments change after you use the chatbot.' },
  { page: 'knowledge', target: '.kb-layout .doc-list', title: '📚 Knowledge Base',
    text: 'The chatbot only answers from these four store documents: a catalog, return policy, payment guide, and FAQ.' },
  { page: 'knowledge', target: '.kb-viewer', title: '📄 Read the source',
    text: 'Click any document on the left to read it here, exactly as the bot sees it.' },
  { page: 'chatbot', target: '#waChips', title: '📱 Ask the chatbot',
    text: 'Instead of typing, pick one of these prepared questions. Let me ask the first one for you…' },
  { page: 'chatbot', target: '#waMessages .wa-message:last-child', run: 'ask-price', title: '🤖 A grounded answer',
    text: 'The bot answered from Catalog A and cited the page. Click "View source" on any answer to open the PDF at that exact page.' },
  { page: 'chatbot', target: '#waChips', title: '⚡ From chat to admin work',
    text: '"Return Item", "Payment Proof", and "Custom Order" do more than reply: they create a return ticket, verify a payment with OCR, or escalate to a human.' },
  { page: 'tasks-pending', target: '.task-card', title: '⏳ Pending Tasks',
    text: 'Return tickets from the chatbot land here. Admins click Resolve once the return is handled.' },
  { page: 'documents', target: 'table', title: '🧾 OCR results & payments',
    text: 'Invoices extracted by OCR and payment proofs from WhatsApp appear here, ready to Accept or Reject.' },
  { page: 'ocr', target: '.sample-grid', title: '🔍 Try OCR yourself',
    text: 'Pick a sample invoice, store receipt, or transfer receipt to watch it go from queued to extracted fields.' },
  { page: 'tasks-followup', target: '.task-card', title: '🔔 Follow Up',
    text: 'Questions the bot can\'t answer, like custom orders, are escalated here for a human instead of guessed.' },
  { page: 'chatbot', target: '.navbar-help', title: '✅ You\'re all set!',
    text: 'Reopen this tour any time with "?". "Reset demo" next to it restores all data. Enjoy exploring!' },
];

let i = 0;
let root, spot, card, run = 0;

const visible = (el) => el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';

function place() {
  const s = steps[i];
  const el = s.target && document.querySelector(s.target);
  const mobile = window.innerWidth <= 600;
  card.classList.toggle('tour-sheet', mobile);
  if (!visible(el)) {
    spot.hidden = true;
    root.classList.add('tour-dim');
    card.style.cssText = mobile ? '' : 'left:50%;top:50%;transform:translate(-50%,-50%)';
    return;
  }
  root.classList.remove('tour-dim');
  const pad = 8;
  const r = el.getBoundingClientRect();
  spot.hidden = false;
  Object.assign(spot.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
  if (mobile) { card.style.cssText = ''; return; }
  const cw = card.offsetWidth, ch = card.offsetHeight, gap = 14;
  let top = r.bottom + pad + gap;
  if (top + ch > window.innerHeight - 12) top = r.top - pad - gap - ch;
  if (top < 12) top = Math.max(12, window.innerHeight - ch - 12);
  const left = Math.min(Math.max(12, r.left), window.innerWidth - cw - 12);
  card.style.cssText = `left:${left}px;top:${top}px`;
}

async function show() {
  const token = ++run;
  const s = steps[i];
  if (location.hash !== '#' + s.page) location.hash = '#' + s.page;
  card.querySelector('.tour-step').textContent = `Step ${i + 1} of ${steps.length}`;
  card.querySelector('.tour-title').textContent = s.title;
  card.querySelector('.tour-text').textContent = s.text;
  card.querySelector('[data-tour="back"]').hidden = i === 0;
  const next = card.querySelector('[data-tour="next"]');
  next.textContent = i === steps.length - 1 ? 'Start exploring' : 'Next →';
  card.querySelector('.tour-dots').innerHTML = steps.map((_, n) => `<i class="${n === i ? 'on' : ''}"></i>`).join('');
  card.classList.remove('tour-in'); void card.offsetWidth; card.classList.add('tour-in');

  await new Promise((r) => setTimeout(r, 60)); // let the page render
  if (s.run && document.querySelector(`[data-action="ask"][data-id="${s.run}"]`)) {
    next.disabled = true;
    spot.hidden = true;
    await ask(s.run);
    next.disabled = false;
  }
  if (token !== run) return;
  const el = s.target && document.querySelector(s.target);
  if (visible(el)) el.scrollIntoView({ block: 'center', behavior: 'instant' });
  place();
}

function close() {
  run++;
  root.hidden = true;
  try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
}

export function openTour() {
  i = 0;
  document.getElementById('sidebar').classList.remove('open');
  root.hidden = false;
  show();
  card.querySelector('[data-tour="next"]').focus();
}

export function initTour() {
  root = document.getElementById('tour');
  spot = root.querySelector('.tour-spot');
  card = root.querySelector('.tour-card');
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tour]');
    if (!b || b.disabled) return;
    if (b.dataset.tour === 'skip') close();
    if (b.dataset.tour === 'back' && i > 0) { i--; show(); }
    if (b.dataset.tour === 'next') { if (i < steps.length - 1) { i++; show(); } else close(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !root.hidden) close(); });
  window.addEventListener('resize', () => { if (!root.hidden) place(); });
  let seen = false;
  try { seen = localStorage.getItem(KEY) === '1'; } catch { /* ignore */ }
  if (!seen) openTour();
}
