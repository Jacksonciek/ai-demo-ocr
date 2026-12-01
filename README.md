# 🤖 AI OCR Suite – Static Demo

Versi demo **100% frontend dan statis** dari AI OCR Suite: chatbot RAG via WhatsApp, OCR dokumen, verifikasi pembayaran, dan manajemen tiket. Tidak butuh API key, tidak ada backend, dan bisa di-deploy ke Netlify sebagai situs statis.

> Seluruh tampilan website, isi chatbot, dan PDF contoh memakai **bahasa Inggris**.

> **Demo mode.** Pengunjung tidak mengetik bebas. Mereka memilih dari skenario yang sudah disiapkan, lalu melihat cara aplikasinya bekerja. Versi aslinya memakai OpenAI API dan backend.

## Isi demo

| Halaman | Yang bisa dicoba |
|---|---|
| **AI Smart Chatbot** | 6 contoh pertanyaan (chip). Bot menjawab dengan indikator mengetik dan teks yang muncul bertahap. Setiap jawaban punya tombol **Lihat sumber** yang membuka PDF di halaman yang dikutip. Skenario retur, bukti bayar, dan custom order juga membuat task, payment, atau follow-up baru. |
| **Knowledge Base** | Daftar 4 PDF bawaan dengan viewer. Upload dinonaktifkan. |
| **OCR** | 3 contoh dokumen (invoice, struk, bukti transfer) dengan hasil ekstraksi yang sudah disiapkan. Upload dinonaktifkan. |
| **Documents** | Daftar dokumen, tabel hasil OCR invoice, dan bukti pembayaran dengan Accept/Reject. |
| **Pending Tasks / Follow Up** | Resolve dan Mark Done untuk tiket, termasuk tiket yang dibuat dari chatbot. |
| **Settings** | Pengaturan (hanya tampilan) dan tombol **Reset demo**. |

Semua perubahan pengunjung (accept/reject, tiket baru, dll.) disimpan di `localStorage` browser masing-masing. Tombol **↺ Reset demo** di navbar mengembalikan data ke kondisi awal.

> Semua PDF di `knowledge/` dan `samples/` adalah **dokumen contoh dengan data fiktif**, dibuat oleh `scripts/make-pdfs.mjs`.

## Menjalankan di lokal

Tidak ada dependency dan tidak ada build step. Karena memakai ES modules dan memuat file JSON, aplikasi harus dibuka lewat web server (membuka `index.html` langsung dengan `file://` tidak akan jalan).

Pilih salah satu:

```powershell
python -m http.server 5173
```

```powershell
npx serve .
```

Lalu buka http://localhost:5173.

## Deploy ke Netlify

Konfigurasinya sudah ada di `netlify.toml` (tanpa build command, publish directory = root repo).

**Lewat Git (disarankan)**
1. Push branch `static-demo` ke GitHub.
2. Di Netlify: **Add new site → Import an existing project**, lalu pilih repo ini.
3. Pilih branch `static-demo`. Build command biarkan kosong dan publish directory `.` (otomatis terbaca dari `netlify.toml`).
4. Klik **Deploy**.

**Lewat drag & drop**: buka https://app.netlify.com/drop, lalu seret folder repo ini (tanpa folder `.git`).

**Lewat CLI**:

```powershell
npx netlify-cli deploy --prod --dir .
```

Routing memakai hash (`#chatbot`, `#documents`, …), jadi tidak perlu redirect SPA. `netlify.toml` juga memasang Content-Security-Policy dengan `connect-src 'self'`, sehingga halaman memang tidak bisa memanggil server lain.

## Bedanya dengan versi asli

| | Versi asli | Static demo |
|---|---|---|
| Chatbot | Pertanyaan bebas, dijawab OpenAI API dengan RAG atas dokumen yang di-upload | Pertanyaan pilihan, jawaban disiapkan di `data/demo-scenarios.json` |
| Knowledge base | Upload PDF, diindeks di backend/vector DB | 4 PDF bawaan di `knowledge/` |
| OCR | Upload file, OCR di backend | 3 contoh dengan output yang sudah disiapkan (`data/ocr-samples.json`) |
| Data | Database di backend | `data/seed.json` + `localStorage` |
| WhatsApp | WhatsApp Business API | Simulator di browser |
| API key / backend | Diperlukan | Tidak ada |

## Menambah atau mengubah use case chatbot

Semua skenario ada di **`data/demo-scenarios.json`**. Tambahkan objek baru ke array `scenarios`:

```json
{
  "id": "item-b-price",
  "label": "🏷️ Item B Price",
  "question": "How much is Item B?",
  "answer": "According to **Catalog A (p. 3)**, Item B costs **Rp 250,000**.",
  "sources": [
    { "file": "knowledge/Product_Catalog_A.pdf", "title": "Catalog A", "page": 3 }
  ]
}
```

| Field | Keterangan |
|---|---|
| `id` | Unik, huruf kecil dan tanda hubung. |
| `label` | Teks tombol/chip. |
| `question` | Ditampilkan sebagai bubble user. |
| `answer` | String, atau array untuk percakapan beberapa langkah. Item string = pesan bot, `{ "user": "..." }` = pesan user (misalnya `"[📷 foto.jpg]"`). Gunakan `**teks**` untuk tebal. |
| `sources` | Daftar sumber `{ file, title, page }`. Tombol "Lihat sumber" muncul di pesan bot terakhir. |
| `action` (opsional) | Efek samping setelah jawaban: `createReturnTask`, `createPayment`, atau `createFollowup`. |

Untuk menambah dokumen knowledge base:
1. Taruh PDF di `knowledge/`.
2. Daftarkan di array `documents` dalam `demo-scenarios.json` (`file`, `title`, `pages`, `description`).

PDF contoh bisa dibuat ulang dengan:

```powershell
node scripts/make-pdfs.mjs
```

Contoh OCR diatur di `data/ocr-samples.json`, dan data awal dokumen/task/payment di `data/seed.json`.

## Struktur

```
index.html              kerangka halaman (navbar, sidebar, modal PDF)
css/styles.css          gaya asli + tambahan demo mode
js/main.js              routing, aksi, boot
js/chat.js              mesin chatbot terskrip
js/pages.js             render tiap halaman
js/store.js             data awal + localStorage + reset
js/ui.js                toast dan viewer PDF
js/util.js              helper
data/                   seed, skenario chatbot, contoh OCR
knowledge/              PDF knowledge base (contoh, fiktif)
samples/                PDF contoh untuk OCR (fiktif)
scripts/make-pdfs.mjs   generator PDF contoh (tanpa dependency)
netlify.toml            konfigurasi Netlify
```

## Catatan

- Viewer PDF memakai viewer bawaan browser lewat `<iframe>` dan `#page=N`. Di beberapa browser mobile (terutama Android Chrome), PDF di iframe tidak tampil; pakai tombol **Buka di tab baru**.
- Data hilang hanya kalau `localStorage` dibersihkan atau tombol Reset demo ditekan.
