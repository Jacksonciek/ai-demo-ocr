import { initStore, db, save, resetStore } from './store.js';
import { loadJSON, today, uid, esc } from './util.js';
import { toast, openPdf, closePdf } from './ui.js';
import { initChat, renderChatPage, afterRender, ask, resetChat } from './chat.js';
import * as pages from './pages.js';
import { initTour, openTour } from './tour.js';

const main = document.getElementById('mainContent');
let kbIndex = 0;

// ---------- routing (hash based, so no server rewrites are needed) ----------
function currentRoute() {
  const [page = 'dashboard', arg] = location.hash.replace(/^#\/?/, '').split('/');
  return { page: page || 'dashboard', arg: arg && decodeURIComponent(arg) };
}

function render() {
  const { page, arg } = currentRoute();
  const nav = page === 'doc' ? 'documents' : page;
  document.querySelectorAll('.sidebar-nav a').forEach((a) => a.classList.toggle('active', a.dataset.page === nav));
  switch (page) {
    case 'ocr': main.innerHTML = pages.renderOCR(); break;
    case 'knowledge': main.innerHTML = pages.renderKnowledge(kbIndex); break;
    case 'chatbot': main.innerHTML = renderChatPage(); afterRender(); break;
    case 'documents': main.innerHTML = pages.renderDocuments(); break;
    case 'doc': main.innerHTML = pages.renderDocumentDetail(arg); break;
    case 'tasks-pending': main.innerHTML = pages.renderTasksPending(); break;
    case 'tasks-followup': main.innerHTML = pages.renderTasksFollowup(); break;
    case 'settings': main.innerHTML = pages.renderSettings(); break;
    default: main.innerHTML = pages.renderDashboard();
  }
}

const go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };

// ---------- chatbot side effects (formerly backend calls) ----------
function chatAction(action, sc) {
  if (action === 'createReturnTask') {
    db.tasks.pending.push({ id: uid('t'), type: 'return', title: 'Return - Damaged Item (WA)', customer: 'WhatsApp User', date: today(), status: 'pending' });
    save();
    toast('✅ Return ticket created.', { label: 'Open Pending Tasks', onClick: () => go('#tasks-pending') });
  } else if (action === 'createPayment') {
    db.payments.push({ id: uid('p'), invoiceId: 'INV-2024-005', customer: 'WhatsApp User', amount: 1500000, fileName: 'transfer_receipt.jpg', status: 'paid', date: today() });
    db.ocrInvoices.push({ id: uid('oi'), no: db.ocrInvoices.length + 1, file: 'transfer_receipt.jpg', invoiceNo: 'INV-2024-005', date: today(), total: 1500000, status: 'accepted' });
    save();
    toast('💳 Payment recorded as PAID.', { label: 'Open Documents', onClick: () => go('#documents') });
  } else if (action === 'createFollowup') {
    db.tasks.followup.push({ id: uid('f'), title: sc.question, customer: 'WhatsApp User', date: today() });
    save();
    toast('🔔 Follow-up ticket created.', { label: 'Open Follow Up', onClick: () => go('#tasks-followup') });
  }
}

// ---------- OCR sample run ----------
let ocrRun = 0;
async function runOcr(id, btn) {
  const sample = pages.getOcrSamples().find((s) => s.id === id);
  if (!sample) return;
  const run = ++ocrRun;
  document.querySelectorAll('.sample-card').forEach((c) => c.classList.toggle('active', c === btn));
  for (const [stage, wait] of [['queued', 500], ['processing', 1200], ['success', 0]]) {
    const out = document.getElementById('ocrResult');
    if (!out || run !== ocrRun) return;
    out.innerHTML = pages.renderOcrProgress(sample, stage);
    if (wait && !document.hidden) await new Promise((r) => setTimeout(r, wait));
  }
}

// ---------- simple state mutations ----------
function mutate(list, id, fn, message) {
  const item = list.find((x) => x.id === id);
  if (!item) return;
  fn(item);
  save();
  toast(message);
  render();
}

const actions = {
  'toggle-sidebar': () => document.getElementById('sidebar').classList.toggle('open'),
  'reset-demo': () => {
    if (!confirm('Reset the demo? All changes in this browser will be restored to the original data.')) return;
    resetStore(); resetChat(); kbIndex = 0; render(); toast('↺ Demo reset to the original data.');
  },
  'chat-reset': () => resetChat(),
  'open-tour': () => openTour(),
  ask: (el) => ask(el.dataset.id),
  'open-source': (el) => openPdf({ file: el.dataset.file, title: el.dataset.title, page: Number(el.dataset.page) || 1 }),
  'close-pdf': () => closePdf(),
  'kb-select': (el) => { kbIndex = Number(el.dataset.index) || 0; render(); },
  'run-ocr': (el) => runOcr(el.dataset.id, el),
  'view-doc': (el) => go(`#doc/${encodeURIComponent(el.dataset.id)}`),
  'ocr-accept': (el) => mutate(db.ocrInvoices, el.dataset.id, (r) => { r.status = 'accepted'; }, '✅ OCR invoice accepted.'),
  'ocr-reject': (el) => mutate(db.ocrInvoices, el.dataset.id, (r) => { r.status = 'rejected'; }, '❌ OCR invoice rejected.'),
  'pay-accept': (el) => mutate(db.payments, el.dataset.id, (p) => { p.status = 'paid'; }, '✅ Payment accepted (paid).'),
  'pay-reject': (el) => mutate(db.payments, el.dataset.id, (p) => { p.status = 'rejected'; }, '❌ Payment rejected.'),
  'doc-accept': (el) => { mutate(db.documents, el.dataset.id, (d) => { d.status = 'ocr-success'; }, '✅ Document accepted.'); go('#documents'); },
  'doc-reject': (el) => { mutate(db.documents, el.dataset.id, (d) => { d.status = 'rejected'; }, '❌ Document rejected.'); go('#documents'); },
  'task-resolve': (el) => mutate(db.tasks.pending, el.dataset.id, (t) => { t.status = 'resolved'; }, '✅ Task resolved'),
  'followup-done': (el) => {
    const i = db.tasks.followup.findIndex((x) => x.id === el.dataset.id);
    if (i > -1) { db.tasks.followup.splice(i, 1); save(); toast('✅ Follow up closed'); render(); }
  },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) {
    e.preventDefault();
    actions[el.dataset.action](el);
    return;
  }
  // close the mobile drawer after picking a page
  if (e.target.closest('.sidebar-nav a') && window.innerWidth <= 768) {
    document.getElementById('sidebar').classList.remove('open');
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePdf();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-action]')) {
    e.preventDefault();
    e.target.click();
  }
});

window.addEventListener('hashchange', () => { closePdf(); render(); window.scrollTo(0, 0); });

// ---------- boot ----------
(async () => {
  try {
    const [scenarios, samples] = await Promise.all([
      loadJSON('data/demo-scenarios.json'),
      loadJSON('data/ocr-samples.json'),
      initStore(),
    ]);
    pages.setContent(scenarios, samples);
    initChat(scenarios, chatAction);
    render();
    initTour();
  } catch (err) {
    console.error(err);
    main.innerHTML = `<div class="card"><div class="card-title">Failed to load demo data</div>
      <div class="card-subtitle">${esc(err.message)}</div>
      <p>Run it through a web server (e.g. <code>npx serve .</code>) instead of opening the file directly.</p></div>`;
  }
})();
