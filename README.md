# 🤖 AI OCR Suite - Demo Application

Demo aplikasi sistem AI OCR terintegrasi dengan WhatsApp untuk automasi customer service, document processing, dan payment verification.

## 🎯 Fitur Utama

- ✅ **Upload & OCR** - Upload dokumen dengan status tracking real-time
- 💬 **RAG Chatbot** - Chatbot dengan akses ke knowledge base dokumen
- 📱 **WhatsApp Integration** - Simulasi bot WhatsApp untuk customer interaction
- 📄 **Document Management** - Kelola dan browse dokumen dengan OCR results
- ⏳ **Task Management** - Handle customer complaints, returns, dan follow-ups
- 💳 **Payment Verification** - OCR otomatis untuk verifikasi bukti pembayaran
- 📊 **Dashboard Analytics** - Overview KPI dan quick actions

## 🚀 Cara Menjalankan

### Langkah 1: Download File
Download file `index.html` dari artifact di atas.

### Langkah 2: Buka di Browser
Double-click file `index.html` atau drag & drop ke browser Anda.

**Selesai!** ✨ Tidak perlu install dependencies, build tools, atau server.

## 📱 Responsive Design

- **Mobile** (≤768px): Hamburger menu, sidebar drawer, stacked layouts
- **Tablet** (769-1024px): Collapsible sidebar, two-column layouts
- **Desktop** (≥1025px): Full sidebar, multi-column grids

## 📖 Panduan Demo - 4 Case UI

### **Case #1: User Ingin Bertanya**
*Scenario: Customer ingin tanya harga produk*

**Langkah-langkah:**
1. Buka halaman **Chatbot** dari sidebar
2. Perhatikan ada 2 panel: **Regular Chatbot** (kiri) dan **WhatsApp Simulator** (kanan)
3. Di panel **Regular Chatbot**, ketik:
   ```
   Harga barang A berapa ya?
   ```
4. Tekan Enter atau klik tombol **Send**
5. ✅ **Hasil**: Bot akan menjawab dengan citation dari dokumen:
   ```
   "Berdasarkan dokumen Catalog A (hal. 3), 
   harga barang A adalah Rp 150.000"
   ```

**Penjelasan:** Ini menunjukkan RAG (Retrieval Augmented Generation) - bot mencari informasi dari knowledge base dan memberikan jawaban dengan referensi dokumen.

---

### **Case #2: User Ingin Retur Barang**
*Scenario: Customer komplain barang rusak dan mau retur*

**Langkah-langkah:**
1. Buka halaman **Chatbot** dari sidebar
2. Di panel **WhatsApp Simulator** (sebelah kanan), klik tombol:
   ```
   🔄 Retur Barang (Case #2)
   ```
3. 💬 **Flow Chat WhatsApp akan berjalan otomatis:**
   - Bot: "Halo! Anda ingin melakukan retur barang?"
   - Customer: "Ya, benar"
   - Bot: "Baik, silakan kirim foto barang yang rusak/bermasalah"
   
4. Klik tombol **📎** (attach) di bawah WhatsApp chat
5. Upload foto/image apapun (simulasi foto barang rusak)
6. ✅ **Hasil**: 
   - Bot konfirmasi foto diterima
   - Tiket retur dibuat otomatis
   - Alert muncul: "Silakan buka menu Pending Tasks"

7. **Lanjut ke Admin Panel:**
   - Buka menu **Pending Tasks** dari sidebar
   - Lihat tiket baru: "Retur Barang - Item Rusak (WhatsApp)"
   - Klik tombol **🤖 Process with AI**
   - Status berubah: `pending` → `processing` → `resolved`
   - Customer otomatis di-notify (simulasi)

**Penjelasan:** Flow lengkap dari customer complaint di WhatsApp sampai admin handling dengan AI assistance.

---

### **Case #3: User Kirim Bukti Pembayaran**
*Scenario: Bot nagih invoice, customer upload bukti transfer*

**Langkah-langkah:**
1. Buka halaman **Chatbot** dari sidebar
2. Di panel **WhatsApp Simulator**, klik tombol:
   ```
   💰 Kirim Bukti Bayar (Case #3)
   ```
3. 💬 **Flow Chat WhatsApp akan berjalan:**
   - Bot: "Halo! Invoice #INV-2024-005 sebesar Rp 1.500.000 belum terbayar"
   - Bot: "Mohon segera melakukan pembayaran dan kirim bukti transfer"
   - Customer: "Baik, saya sudah transfer"
   - Bot: "Terima kasih! Silakan kirim bukti pembayaran"

4. Klik tombol **📎** (attach)
5. Upload file (PDF/image) sebagai bukti transfer
6. ✅ **Hasil**:
   - Bot: "Bukti pembayaran diterima! Sedang diproses AI OCR..."
   - Bot: "✅ Pembayaran terverifikasi! Status: PAID"
   - Alert: "Silakan buka menu Payments"

7. **Lanjut ke Admin Panel:**
   - Buka menu **Payments** dari sidebar
   - Lihat payment baru dengan status **paid** ✅
   - Invoice otomatis ter-update di database (simulasi)

**Penjelasan:** Full automation - dari customer upload bukti bayar, OCR extract data, verify amount, update invoice status, semua otomatis!

---

### **Case #4: Pertanyaan yang Tidak Bisa Dijawab Bot**
*Scenario: Customer tanya hal kompleks yang bot belum ditraining*

**Langkah-langkah:**
1. Buka halaman **Chatbot** dari sidebar
2. Di panel **Regular Chatbot**, ketik pertanyaan kompleks/panjang:
   ```
   Saya mau custom order dengan spesifikasi khusus, 
   desain sendiri, dan nego harga untuk bulk order 1000 pcs. 
   Bisa diatur?
   ```
3. Tekan Enter atau klik **Send**
4. ✅ **Hasil**: 
   - Bot: "🤔 Maaf, pertanyaan ini cukup kompleks..."
   - Bot: "✅ Tiket #FU-xxxxx telah dibuat!"
   - Bot: "👉 Tim support akan menghubungi dalam 1x24 jam"
   - Alert muncul: "Silakan buka menu Follow Up"

5. **Lanjut ke Admin Panel:**
   - Buka menu **Follow Up** dari sidebar
   - Lihat tiket baru dengan pertanyaan customer
   - Badge: **needs attention** 🔔
   - Admin bisa klik **💬 Open in Chatbot** untuk reply manual
   - Atau klik **✅ Mark Done** setelah selesai handle

**Penjelasan:** Graceful degradation - bot tahu limitnya, escalate ke human, dan create proper ticket untuk tracking.

---

## 🎨 Additional Features

### Dashboard
- **KPI Cards**: Total docs, processed, pending tasks, unverified payments
- **Quick Actions**: Jump langsung ke setiap flow
- **Recent Uploads**: Preview dokumen terbaru

### Upload Page
- Drag & drop file upload
- Status tracking: `queued` → `processing` → `success`
- Batch upload support

### Documents
- List semua dokumen dengan filter
- Click untuk detail view
- OCR results preview
- Download & delete actions

### Payments Management
- List semua bukti pembayaran
- Status: `unverified` | `processing` | `paid` | `rejected`
- Manual actions: Run OCR, Mark as Paid, Reject
- Invoice matching & auto-update

### Settings
- WhatsApp integration toggle
- OCR preferences (language, auto-process)
- Notification settings

## 🔧 Technical Stack

- **Frontend**: Pure HTML5, CSS3, Vanilla JavaScript
- **Design**: Apple-inspired, responsive, mobile-first
- **No Dependencies**: Tidak perlu npm, webpack, atau build tools
- **Offline Ready**: Bisa jalan tanpa internet setelah load pertama

## 🎯 Use Cases

1. **E-commerce**: Handle returns, complaints, payment verification
2. **Customer Service**: Automated FAQ, ticket management
3. **Document Processing**: Invoice OCR, receipt parsing
4. **WhatsApp Business**: Bot integration untuk customer interaction

## 📊 Data Flow

```
Customer (WhatsApp) 
    ↓
AI Chatbot (filter & route)
    ↓
├─→ RAG Answer (Case #1)
├─→ Create Task → Pending Tasks → Admin Process (Case #2)
├─→ OCR Payment → Auto Verify → Update Invoice (Case #3)
└─→ Create Ticket → Follow Up → Manual Handle (Case #4)
```

## ⚠️ Important Notes

- **Demo Only**: Semua data di-mock, tidak ada real backend
- **Simulasi**: File upload, OCR, dan AI processing di-simulate dengan setTimeout
- **Persistence**: Data hilang saat refresh (stored in memory only)

## 🚧 Production Roadmap

Untuk implementasi real:
- [ ] Backend API (Node.js/Python)
- [ ] Real OCR Engine (Tesseract/Google Vision)
- [ ] Vector Database untuk RAG (Pinecone/Weaviate)
- [ ] WhatsApp Business API integration
- [ ] PostgreSQL/MongoDB untuk persistence
- [ ] Redis untuk queue management
- [ ] Authentication & Authorization
- [ ] Cloudinary untuk file storage
- [ ] WebSocket untuk real-time updates

## 📞 Support

Untuk pertanyaan atau feedback:
- Email: support@example.com
- WhatsApp: +62 xxx-xxxx-xxxx

---

**Made with ❤️ for AI OCR Suite Demo**