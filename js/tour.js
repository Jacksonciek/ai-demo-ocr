// First-visit guide: a small step-by-step popup. Shown once, reopen with the "?" button.
const KEY = 'ai-ocr-demo:tour-seen';

const steps = [
  { page: 'dashboard', title: '👋 Selamat datang di AI OCR Suite', text: 'Dashboard admin toko online yang menggabungkan chatbot AI di WhatsApp, OCR dokumen, dan otomasi customer service. Ini versi demo: semua skenario sudah disiapkan, jadi kamu cukup klik.' },
  { page: 'knowledge', title: '📚 Knowledge Base', text: 'Ini dokumen toko yang dibaca chatbot: katalog, kebijakan retur, panduan pembayaran, dan FAQ. Klik dokumen untuk membacanya.' },
  { page: 'chatbot', title: '📱 AI Smart Chatbot', text: 'Pilih salah satu pertanyaan di bawah chat. Bot menjawab dari knowledge base, lalu klik "Lihat sumber" untuk membuka PDF tepat di halaman yang dikutip.' },
  { page: 'chatbot', title: '⚡ Dari chat jadi pekerjaan admin', text: 'Coba "Retur Barang", "Bukti Bayar", atau "Custom Order". Bot otomatis membuat tiket retur, memverifikasi pembayaran dengan OCR, atau meneruskan ke tim support.' },
  { page: 'tasks-pending', title: '🗂️ Panel admin', text: 'Tiket dari chatbot muncul di Pending Tasks, Follow Up, dan Documents. Di menu OCR kamu juga bisa mencoba ekstraksi invoice, struk, dan bukti transfer.' },
  { page: 'chatbot', title: '✅ Siap mencoba!', text: 'Tombol "Reset demo" di atas mengembalikan semua data ke awal. Buka panduan ini lagi kapan saja lewat tombol "?".' },
];

let i = 0;
let el = null;

function render() {
  const s = steps[i];
  if (location.hash !== '#' + s.page) location.hash = '#' + s.page;
  el.querySelector('.tour-step').textContent = `Langkah ${i + 1} dari ${steps.length}`;
  el.querySelector('.tour-title').textContent = s.title;
  el.querySelector('.tour-text').textContent = s.text;
  el.querySelector('[data-tour="back"]').hidden = i === 0;
  el.querySelector('[data-tour="next"]').textContent = i === steps.length - 1 ? 'Mulai' : 'Next →';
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
