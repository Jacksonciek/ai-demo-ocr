# AI OCR Suite — Flow Demo

## Ringkasan

AI OCR Suite adalah dashboard admin untuk toko online yang menggabungkan tiga kemampuan AI dalam satu alur kerja:

1. **Chatbot RAG via WhatsApp:** menjawab pertanyaan pelanggan berdasarkan dokumen toko (katalog, kebijakan retur, panduan pembayaran, FAQ) dan selalu menyertakan sumber dokumen beserta halamannya.
2. **OCR dokumen:** mengekstrak data penting (nomor invoice, tanggal, pelanggan, total) dari invoice, struk, dan bukti transfer.
3. **Otomasi customer service:** percakapan di chatbot langsung menjadi pekerjaan admin, misalnya tiket retur, verifikasi pembayaran, atau tiket follow-up untuk pertanyaan yang perlu ditangani manusia.

Versi aslinya memakai OpenAI API dan backend. Versi yang dipublikasikan adalah **demo interaktif**: pengunjung memilih skenario yang sudah disiapkan, tanpa perlu login, API key, atau upload file.

## Alur besar

```
Pelanggan (WhatsApp)
      ↓
AI Chatbot (membaca knowledge base)
      ↓
├─ Pertanyaan umum      → jawaban + sumber dokumen (RAG)
├─ Retur barang         → tiket masuk ke Pending Tasks
├─ Bukti pembayaran     → AI OCR verifikasi → invoice jadi PAID
└─ Permintaan khusus    → tiket masuk ke Follow Up (ditangani manusia)
```

## Panduan saat pertama masuk

Saat pertama kali dibuka, muncul panduan singkat (beberapa langkah, tombol **Next**) yang menjelaskan isi website. Panduan bisa dilewati dengan **Skip** dan dibuka lagi kapan saja lewat tombol **?** di navbar.

## Skenario demo (urutan yang disarankan, ±5 menit)

### 1. Dashboard: gambaran umum
- Tunjukkan KPI: total dokumen, dokumen yang sudah diproses, pending tasks, dan pembayaran yang belum diverifikasi.
- Angka-angka ini akan berubah setelah skenario chatbot dijalankan.

### 2. Knowledge Base: sumber pengetahuan bot
- Buka menu **Knowledge Base**.
- Ada 4 dokumen toko: Catalog A, Kebijakan Retur, Panduan Pembayaran, dan FAQ Layanan Pelanggan.
- Klik salah satu dokumen untuk membaca isinya di viewer.
- Pesannya: bot hanya menjawab dari dokumen ini, tidak mengarang.

### 3. AI Smart Chatbot: inti demo
Buka menu **AI Smart Chatbot**. Pengunjung memilih pertanyaan dari tombol yang tersedia. Bot menampilkan indikator mengetik, lalu jawabannya muncul bertahap seperti chatbot sungguhan.

| Pertanyaan | Yang ditunjukkan |
|---|---|
| 🛒 **Tanya Harga**: "Harga Barang A berapa ya?" | Jawaban RAG: Rp 150.000, dengan sumber *Catalog A hal. 3*. Klik **Lihat sumber** untuk membuka PDF tepat di halaman itu. |
| 📦 **Cara Pesan** | Bot merangkum cara pemesanan dari katalog. |
| 🔄 **Retur Barang** | Bot menjelaskan syarat retur (rusak atau ukuran salah, maksimal 7 hari) dan meminta foto. Setelah foto dikirim, **tiket retur otomatis dibuat**. |
| 💰 **Bukti Bayar** | Pelanggan mengirim bukti transfer, AI OCR memverifikasi nominal, lalu invoice INV-2024-005 menjadi **PAID**. |
| ❓ **Pembayaran Ditolak** | Bot menjelaskan apa yang terjadi kalau nominal tidak cocok. |
| 🙋 **Custom Order** | Pertanyaan di luar kemampuan bot. Bot mengakui batasnya dan **membuat tiket follow-up** untuk tim support (1x24 jam). |

Setelah tiket dibuat, muncul notifikasi dengan tombol pintas ke halaman admin terkait. Tombol **Reset percakapan** memulai chat dari awal.

### 4. Pending Tasks: tindak lanjut retur
- Tiket "Retur - Barang Rusak (WA)" dari langkah 3 muncul di sini.
- Klik **Resolve**, dan status berubah dari *pending* menjadi *resolved*.

### 5. Documents: hasil OCR dan verifikasi pembayaran
- Tabel hasil OCR invoice menampilkan baris INV-2024-005 yang baru dari chatbot.
- Bagian Payment Proofs menampilkan pembayaran baru berstatus *paid*.
- Admin bisa **Accept** atau **Reject** hasil OCR dan bukti bayar secara manual.
- Klik sebuah dokumen untuk melihat detail dan preview hasil ekstraksi.

### 6. OCR: ekstraksi dokumen
- Pilih salah satu contoh: invoice, struk toko, atau bukti transfer.
- Status bergerak *queued → processing → success*, lalu tampil field yang diekstrak (nomor invoice, tanggal, pelanggan, total), tingkat keyakinan (confidence), dan teks lengkap.
- Klik **Lihat file asli** untuk membandingkan hasil OCR dengan dokumennya.

### 7. Follow Up: eskalasi ke manusia
- Tiket custom order dari chatbot muncul dengan label *needs attention*.
- Klik **Mark Done** setelah ditangani.

### 8. Reset demo
- Tombol **Reset demo** di navbar mengembalikan semua data ke kondisi awal. Ini berguna sebelum demo berikutnya.

## Poin jual (untuk deskripsi portfolio)

- **Jawaban yang bisa dipertanggungjawabkan:** setiap jawaban chatbot menyertakan sumber dokumen dan halaman, dan sumbernya bisa langsung dibuka.
- **Bot tahu batasnya:** pertanyaan yang tidak bisa dijawab dialihkan ke manusia, bukan dijawab asal-asalan.
- **Dari chat langsung jadi pekerjaan:** retur, pembayaran, dan eskalasi otomatis masuk ke panel admin.
- **OCR untuk dokumen keuangan:** invoice, struk, dan bukti transfer diekstrak lalu dicocokkan dengan invoice.
- **Satu dashboard:** chatbot, dokumen, OCR, dan tiket dikelola di satu tempat, dengan tampilan responsif untuk desktop dan mobile.

## Catatan demo

- Semua dokumen dan data di demo bersifat fiktif.
- Pertanyaan chatbot dan hasil OCR sudah disiapkan sebelumnya. Versi asli menerima pertanyaan bebas dan file upload, lalu memprosesnya dengan OpenAI API dan backend.
- Perubahan yang dibuat pengunjung hanya tersimpan di browser masing-masing.
