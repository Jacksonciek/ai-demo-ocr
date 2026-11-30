// Generates the sample (fictional) PDFs used by the static demo.
// Dependency-free: writes minimal PDF 1.4 files with the built-in Helvetica fonts.
// Usage: node scripts/make-pdfs.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LABEL = 'DOKUMEN CONTOH UNTUK DEMO - DATA FIKTIF';

// ---- tiny PDF writer ----
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

function wrap(text, size, width = 495) {
  const max = Math.floor(width / (size * 0.5));
  const out = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      if ((line + ' ' + word).trim().length > max) { out.push(line); line = word; }
      else line = (line + ' ' + word).trim();
    }
    out.push(line);
  }
  return out;
}

// A page is an array of blocks: { t: text, s: size, b: bold, gap: extra space before }
function pageStream(blocks, pageNo, total, title) {
  const ops = [];
  const text = (x, y, size, bold, str) =>
    ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${x} ${y} Td (${esc(str)}) Tj ET`);
  // header label
  ops.push('0.85 0.2 0.2 rg');
  text(50, 805, 8, true, LABEL);
  ops.push('0 0 0 rg');
  ops.push('0.8 0.8 0.8 RG 50 795 m 545 795 l S');
  let y = 765;
  for (const b of blocks) {
    const size = b.s || 11;
    y -= b.gap || 0;
    for (const line of wrap(b.t, size)) {
      text(b.indent ? 70 : 50, y, size, b.b, line);
      y -= size * 1.45;
    }
  }
  ops.push('0.8 0.8 0.8 RG 50 55 m 545 55 l S');
  ops.push('0.45 0.45 0.45 rg');
  text(50, 40, 8, false, `${title} - Halaman ${pageNo} dari ${total}`);
  return ops.join('\n');
}

function makePdf(file, title, pages) {
  const objs = [];
  const add = (body) => { objs.push(body); return objs.length; };
  const catalog = add(null);
  const pagesId = add(null);
  const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids = pages.map((blocks, i) => {
    const s = pageStream(blocks, i + 1, pages.length, title);
    const content = add(`<< /Length ${Buffer.byteLength(s)} >>\nstream\n${s}\nendstream`);
    return add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${content} 0 R >>`);
  });
  objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`;
  objs.push(`<< /Title (${esc(title)}) /Producer (make-pdfs.mjs) >>`);
  const info = objs.length;

  let out = '%PDF-1.4\n';
  const offsets = [];
  objs.forEach((body, i) => { offsets.push(Buffer.byteLength(out)); out += `${i + 1} 0 obj\n${body}\nendobj\n`; });
  const xref = Buffer.byteLength(out);
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  const path = join(root, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, out, 'latin1');
  console.log('wrote', file);
}

const H = (t) => ({ t, s: 20, b: true });
const H2 = (t) => ({ t, s: 14, b: true, gap: 14 });
const P = (t) => ({ t, gap: 4 });
const LI = (t) => ({ t: '- ' + t, indent: true, gap: 2 });

// ---- Knowledge base ----
makePdf('knowledge/Katalog_Produk_A.pdf', 'Catalog A', [
  [{ t: 'Catalog A', s: 32, b: true, gap: 200 }, { t: 'Bot Toko - Katalog Produk', s: 16, gap: 10 },
   P('Katalog ini berisi informasi cara pemesanan dan daftar harga produk Bot Toko.')],
  [H('Cara Pemesanan'),
   P('Pemesanan dilakukan langsung melalui chat WhatsApp Bot Toko.'),
   LI('Sebutkan nama barang dan jumlah yang ingin dipesan.'),
   LI('Bot akan mengirimkan total harga dan invoice pesanan.'),
   LI('Lakukan pembayaran sesuai invoice, lalu kirim bukti transfer di chat yang sama.'),
   P('Panduan lengkap pembayaran ada di dokumen Panduan Pembayaran.')],
  [H('Daftar Harga'),
   P('Harga berlaku per unit.'),
   { t: 'Barang A ............................................ Rp 150.000', gap: 14, b: true },
   { t: 'Barang B ............................................ Rp 250.000', gap: 4 },
   { t: 'Barang C ............................................ Rp 500.000', gap: 4 }],
]);

makePdf('knowledge/Kebijakan_Retur.pdf', 'Kebijakan Retur', [
  [H('Kebijakan Retur Barang'),
   H2('Barang yang dapat diretur'),
   LI('Barang rusak atau bermasalah saat diterima.'),
   LI('Ukuran barang tidak sesuai pesanan (ukuran salah).'),
   H2('Batas waktu'),
   P('Pengajuan retur dilakukan maksimal 7 hari setelah barang diterima.')],
  [H('Prosedur Retur'),
   LI('Hubungi Bot Toko melalui WhatsApp dan pilih menu Retur Barang.'),
   LI('Kirim foto barang yang rusak atau bermasalah.'),
   LI('Tiket retur dibuat otomatis dan masuk ke daftar Pending Tasks admin.'),
   LI('Admin memproses tiket. Status tiket berubah dari pending menjadi resolved.'),
   P('Pelanggan akan diberi kabar setelah tiket retur selesai diproses.')],
]);

makePdf('knowledge/Panduan_Pembayaran.pdf', 'Panduan Pembayaran', [
  [H('Panduan Pembayaran'),
   H2('Metode pembayaran'),
   P('Pembayaran dilakukan melalui transfer bank sesuai nominal pada invoice.'),
   H2('Konfirmasi pembayaran'),
   P('Setelah transfer, kirim bukti transfer dalam format PDF atau gambar ke chat WhatsApp Bot Toko.')],
  [H('Verifikasi Pembayaran'),
   LI('Bukti transfer diproses otomatis dengan AI OCR.'),
   LI('Nominal pada bukti transfer dicocokkan dengan nominal invoice.'),
   LI('Jika cocok, status invoice diperbarui menjadi PAID.'),
   LI('Jika tidak cocok, status pembayaran menjadi rejected dan admin melakukan pengecekan manual.'),
   P('Jika pembayaran ditolak, kirim ulang bukti transfer yang benar.')],
]);

makePdf('knowledge/FAQ_Layanan_Pelanggan.pdf', 'FAQ Layanan Pelanggan', [
  [H('FAQ Layanan Pelanggan'),
   H2('Jam layanan'),
   P('Bot Toko melayani pertanyaan 24 jam melalui WhatsApp.'),
   H2('Menu cepat'),
   LI('Tanya Harga'), LI('Retur Barang'), LI('Bukti Pembayaran'), LI('Butuh Bantuan Manusia')],
  [H('Pertanyaan di Luar Kemampuan Bot'),
   P('Permintaan khusus seperti custom order, desain sendiri, atau negosiasi harga untuk pembelian dalam jumlah besar tidak dapat dijawab otomatis oleh bot.'),
   LI('Bot akan membuat tiket follow-up untuk tim support.'),
   LI('Tim support akan menghubungi pelanggan dalam 1x24 jam.')],
]);

// ---- OCR samples ----
makePdf('samples/Invoice_2024_001.pdf', 'Invoice INV-2024-001', [
  [H('INVOICE'),
   { t: 'Invoice Number: INV-2024-001', gap: 10 }, P('Date: November 10, 2024'), P('Customer: John Doe'),
   H2('Items'),
   LI('Product A (Qty: 2) - Rp 500.000'), LI('Product B (Qty: 1) - Rp 500.000'),
   { t: 'Amount: Rp 1.500.000', b: true, gap: 14 }],
]);
makePdf('samples/Receipt_Store_A.pdf', 'Receipt Store A', [
  [H('STRUK PEMBELIAN - STORE A'),
   { t: 'No. Invoice: INV-2024-003', gap: 10 }, P('Tanggal: 8 November 2024'), P('Pelanggan: Bob Wilson'),
   H2('Item'),
   LI('Barang A (Qty: 4) - Rp 600.000'), LI('Barang B (Qty: 1) - Rp 250.000'),
   { t: 'Total: Rp 850.000', b: true, gap: 14 }],
]);
makePdf('samples/Bukti_Bayar_001.pdf', 'Bukti Transfer', [
  [H('BUKTI TRANSFER'),
   { t: 'Status: Berhasil', gap: 10 }, P('Pengirim: John Doe'), P('Keterangan: Pembayaran INV-2024-001'),
   { t: 'Nominal: Rp 1.500.000', b: true, gap: 14 }, P('Tanggal: 9 November 2024')],
]);
