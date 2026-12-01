// Generates the sample (fictional) PDFs used by the static demo.
// Dependency-free: writes minimal PDF 1.4 files with the built-in Helvetica fonts.
// Usage: node scripts/make-pdfs.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LABEL = 'SAMPLE DOCUMENT FOR DEMO - FICTIONAL DATA';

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
  text(50, 40, 8, false, `${title} - Page ${pageNo} of ${total}`);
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
makePdf('knowledge/Product_Catalog_A.pdf', 'Catalog A', [
  [{ t: 'Catalog A', s: 32, b: true, gap: 200 }, { t: 'Shop Bot - Product Catalog', s: 16, gap: 10 },
   P('This catalog explains how to order and lists the prices of Shop Bot products.')],
  [H('How to Order'),
   P('Orders are placed directly through the Shop Bot WhatsApp chat.'),
   LI('Tell the bot the item name and the quantity you want.'),
   LI('The bot sends the total price and an invoice for the order.'),
   LI('Pay according to the invoice, then send the transfer receipt in the same chat.'),
   P('Full payment instructions are in the Payment Guide document.')],
  [H('Price List'),
   P('Prices are per unit.'),
   { t: 'Item A ............................................ Rp 150,000', gap: 14, b: true },
   { t: 'Item B ............................................ Rp 250,000', gap: 4 },
   { t: 'Item C ............................................ Rp 500,000', gap: 4 }],
]);

makePdf('knowledge/Return_Policy.pdf', 'Return Policy', [
  [H('Return Policy'),
   H2('Items that can be returned'),
   LI('Items that are damaged or defective on arrival.'),
   LI('Items in the wrong size.'),
   H2('Time limit'),
   P('Returns must be requested within 7 days after the item is received.')],
  [H('Return Procedure'),
   LI('Contact Shop Bot on WhatsApp and choose the Return Item menu.'),
   LI('Send a photo of the damaged or defective item.'),
   LI('A return ticket is created automatically and added to the admin Pending Tasks list.'),
   LI('The admin processes the ticket. Its status changes from pending to resolved.'),
   P('The customer is notified once the return ticket has been processed.')],
]);

makePdf('knowledge/Payment_Guide.pdf', 'Payment Guide', [
  [H('Payment Guide'),
   H2('Payment method'),
   P('Payment is made by bank transfer for the amount shown on the invoice.'),
   H2('Payment confirmation'),
   P('After transferring, send the transfer receipt as a PDF or image to the Shop Bot WhatsApp chat.')],
  [H('Payment Verification'),
   LI('Transfer receipts are processed automatically with AI OCR.'),
   LI('The amount on the receipt is matched against the invoice amount.'),
   LI('If it matches, the invoice status is updated to PAID.'),
   LI('If it does not match, the payment status becomes rejected and an admin checks it manually.'),
   P('If a payment is rejected, send the correct transfer receipt again.')],
]);

makePdf('knowledge/Customer_Service_FAQ.pdf', 'Customer Service FAQ', [
  [H('Customer Service FAQ'),
   H2('Service hours'),
   P('Shop Bot answers questions 24 hours a day on WhatsApp.'),
   H2('Quick menu'),
   LI('Ask Price'), LI('Return Item'), LI('Payment Proof'), LI('Talk to a Human')],
  [H('Questions the Bot Cannot Answer'),
   P('Special requests such as custom orders, custom designs, or price negotiation for bulk purchases cannot be answered automatically by the bot.'),
   LI('The bot creates a follow-up ticket for the support team.'),
   LI('The support team contacts the customer within 24 hours.')],
]);

// ---- OCR samples ----
makePdf('samples/Invoice_2024_001.pdf', 'Invoice INV-2024-001', [
  [H('INVOICE'),
   { t: 'Invoice Number: INV-2024-001', gap: 10 }, P('Date: November 10, 2024'), P('Customer: John Doe'),
   H2('Items'),
   LI('Product A (Qty: 2) - Rp 500,000'), LI('Product B (Qty: 1) - Rp 500,000'),
   { t: 'Amount: Rp 1,500,000', b: true, gap: 14 }],
]);
makePdf('samples/Receipt_Store_A.pdf', 'Receipt Store A', [
  [H('PURCHASE RECEIPT - STORE A'),
   { t: 'Invoice No.: INV-2024-003', gap: 10 }, P('Date: November 8, 2024'), P('Customer: Bob Wilson'),
   H2('Items'),
   LI('Item A (Qty: 4) - Rp 600,000'), LI('Item B (Qty: 1) - Rp 250,000'),
   { t: 'Total: Rp 850,000', b: true, gap: 14 }],
]);
makePdf('samples/Payment_Proof_001.pdf', 'Transfer Receipt', [
  [H('TRANSFER RECEIPT'),
   { t: 'Status: Successful', gap: 10 }, P('Sender: John Doe'), P('Reference: Payment for INV-2024-001'),
   { t: 'Amount: Rp 1,500,000', b: true, gap: 14 }, P('Date: November 9, 2024')],
]);
