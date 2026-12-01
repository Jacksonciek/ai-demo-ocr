// First-visit guide: a small step-by-step popup. Shown once, reopen with the "?" button.
const KEY = 'ai-ocr-demo:tour-seen';

const steps = [
  { page: 'dashboard', title: '👋 Welcome to AI OCR Suite', text: 'An admin dashboard for an online store that combines an AI chatbot on WhatsApp, document OCR, and customer service automation. This is a demo: every scenario is prepared, so you only need to click.' },
  { page: 'knowledge', title: '📚 Knowledge Base', text: 'These are the store documents the chatbot reads: a catalog, return policy, payment guide, and FAQ. Click a document to read it.' },
  { page: 'chatbot', title: '📱 AI Smart Chatbot', text: 'Pick one of the questions below the chat. The bot answers from the knowledge base; click "View source" to open the PDF at the exact page it cites.' },
  { page: 'chatbot', title: '⚡ From chat to admin work', text: 'Try "Return Item", "Payment Proof", or "Custom Order". The bot creates a return ticket, verifies the payment with OCR, or escalates to the support team automatically.' },
  { page: 'tasks-pending', title: '🗂️ Admin panel', text: 'Tickets from the chatbot show up in Pending Tasks, Follow Up, and Documents. On the OCR page you can also try extracting an invoice, a store receipt, and a transfer receipt.' },
  { page: 'chatbot', title: '✅ Ready to try!', text: 'The "Reset demo" button at the top restores all data. Reopen this guide any time with the "?" button.' },
];

let i = 0;
let el = null;

function render() {
  const s = steps[i];
  if (location.hash !== '#' + s.page) location.hash = '#' + s.page;
  el.querySelector('.tour-step').textContent = `Step ${i + 1} of ${steps.length}`;
  el.querySelector('.tour-title').textContent = s.title;
  el.querySelector('.tour-text').textContent = s.text;
  el.querySelector('[data-tour="back"]').hidden = i === 0;
  el.querySelector('[data-tour="next"]').textContent = i === steps.length - 1 ? 'Start' : 'Next →';
  el.querySelector('.tour-dots').innerHTML = steps.map((_, n) => `<i class="${n === i ? 'on' : ''}"></i>`).join('');
}

function close() {
  el.hidden = true;
  try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
}

export function openTour() {
  i = 0;
  el.hidden = false;
  render();
  el.querySelector('[data-tour="next"]').focus();
}

export function initTour() {
  el = document.getElementById('tour');
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tour]');
    if (!b) return;
    if (b.dataset.tour === 'skip') close();
    if (b.dataset.tour === 'back' && i > 0) { i--; render(); }
    if (b.dataset.tour === 'next') { if (i < steps.length - 1) { i++; render(); } else close(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !el.hidden) close(); });
  let seen = false;
  try { seen = localStorage.getItem(KEY) === '1'; } catch { /* ignore */ }
  if (!seen) openTour();
}
