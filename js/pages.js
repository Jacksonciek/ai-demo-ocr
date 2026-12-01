// Page renderers. Markup follows the original single-file app; data comes from the local store.
import { db } from './store.js';
import { esc, fmtIDR } from './util.js';

let kb = { documents: [] };
let ocrSamples = [];
export function setContent(scenarios, samples) { kb = scenarios; ocrSamples = samples; }
export const getKnowledgeDocs = () => kb.documents;
export const getOcrSamples = () => ocrSamples;

const docBadge = (s) => s === 'ocr-success' ? 'badge-success' : s === 'processing' ? 'badge-warning'
  : s === 'rejected' ? 'badge-error' : 'badge-info';
const sampleFor = (title) => ocrSamples.find((s) => s.matches.includes(title));

// ===== Dashboard =====
export function renderDashboard() {
  const totalDocs = db.documents.length;
  const processed = db.documents.filter((d) => d.status === 'ocr-success').length;
  const pendingTasks = db.tasks.pending.filter((t) => t.status !== 'resolved').length;
  const unverified = db.payments.filter((p) => p.status === 'unverified').length;
  return `
    <h1 class="page-title">Dashboard</h1>
    <p class="demo-note"><b>Demo mode:</b> all scenarios are prepared and run in your browser. The original version uses the OpenAI API and a backend.</p>
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Total Documents</div><div class="kpi-value">${totalDocs}</div></div>
      <div class="kpi-card"><div class="kpi-label">Processed</div><div class="kpi-value">${processed}</div></div>
      <div class="kpi-card"><div class="kpi-label">Pending Tasks</div><div class="kpi-value">${pendingTasks}</div></div>
      <div class="kpi-card"><div class="kpi-label">Unverified Payments</div><div class="kpi-value">${unverified}</div></div>
    </div>
    <div class="card">
      <div class="card-title">Quick Actions</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn btn-primary" href="#chatbot">📱 WhatsApp Simulator</a>
        <a class="btn btn-secondary" href="#knowledge">📚 Knowledge Base</a>
        <a class="btn btn-secondary" href="#documents">📄 Documents</a>
        <a class="btn btn-secondary" href="#ocr">🧾 OCR</a>
        <a class="btn btn-secondary" href="#tasks-pending">⏳ Pending Tasks</a>
      </div>
    </div>`;
}

// ===== OCR =====
function renderDocRow(doc) {
  return `
    <div class="doc-item" data-action="view-doc" data-id="${esc(doc.id)}" role="button" tabindex="0">
      <div class="doc-info">
        <div class="doc-icon">📄</div>
        <div style="min-width:0">
          <div style="font-weight:600;overflow-wrap:anywhere">${esc(doc.title)}</div>
          <div style="font-size:13px;color:var(--text-secondary)">${esc(doc.size)} • ${esc(doc.date)}</div>
        </div>
      </div>
      <span class="badge ${docBadge(doc.status)}">${esc(doc.status)}</span>
    </div>`;
}

export function renderOCR() {
  return `
    <h1 class="page-title">OCR</h1>
    <p class="demo-note"><b>Demo mode:</b> uploads are disabled. Pick a sample document to see its prepared extraction result.</p>
    <div class="card">
      <div class="upload-zone disabled" aria-disabled="true">
        <div style="font-size:40px;margin-bottom:8px">📤</div>
        <h3>Uploads are disabled in demo mode</h3>
        <div style="color:var(--text-secondary);font-size:14px">The original version accepts PDF/JPG/PNG and runs OCR on the backend.</div>
      </div>
    </div>
    <div class="card">
      <div class="card-title">Try OCR with a sample document</div>
      <div class="sample-grid">
        ${ocrSamples.map((s) => `
          <button class="sample-card" data-action="run-ocr" data-id="${esc(s.id)}">
            <div style="font-size:24px">🧾</div>
            <div style="font-weight:600;overflow-wrap:anywhere">${esc(s.label)}</div>
            <div style="font-size:13px;color:var(--text-secondary)">${esc(s.kind)}</div>
          </button>`).join('')}
      </div>
      <div id="ocrResult" style="margin-top:16px"></div>
    </div>
    <div class="card">
      <div class="card-title">Processing Queue</div>
      <div class="doc-list">${db.documents.map(renderDocRow).join('')}</div>
    </div>`;
}

export function renderOcrProgress(sample, stage) {
  const stages = ['queued', 'processing', 'success'];
  const idx = stages.indexOf(stage);
  const badges = stages.map((s, i) => `<span class="badge ${i < idx || stage === 'success' ? 'badge-success' : i === idx ? 'badge-warning' : 'badge-info'}">${s}</span>`).join('<span>→</span>');
  if (stage !== 'success') {
    return `<div class="ocr-steps">${badges}</div><div style="color:var(--text-secondary)">⏳ Processing ${esc(sample.label)}…</div>`;
  }
  return `
    <div class="ocr-steps">${badges}</div>
    <div class="field-grid">
      ${Object.entries(sample.fields).map(([k, v]) => `<div><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`).join('')}
      <div><div class="k">Confidence</div><div class="v">${sample.confidence}%</div></div>
    </div>
    <div class="ocr-output">${esc(sample.text)}</div>
    <div style="margin-top:12px">
      <button class="btn btn-secondary" data-action="open-source" data-file="${esc(sample.file)}" data-title="${esc(sample.label)}" data-page="1">📄 View original file</button>
    </div>`;
}

// ===== Knowledge Base =====
export function renderKnowledge(selected = 0) {
  const docs = kb.documents;
  const cur = docs[selected] || docs[0];
  return `
    <h1 class="page-title">Knowledge Base</h1>
    <p class="demo-note"><b>Demo mode:</b> the chatbot uses the built-in documents below. Uploading new documents is disabled; the original version indexes uploaded PDFs for RAG with the OpenAI API.</p>
    <div class="kb-layout">
      <div class="card" style="margin-bottom:0">
        <div class="card-title">Documents</div>
        <div class="card-subtitle">${docs.length} sample documents (fictional data).</div>
        <div class="doc-list">
          ${docs.map((d, i) => `
            <div class="doc-item kb-item ${d === cur ? 'active' : ''}" data-action="kb-select" data-index="${i}" role="button" tabindex="0">
              <div class="doc-info">
                <div class="doc-icon">📕</div>
                <div style="min-width:0">
                  <div style="font-weight:600">${esc(d.title)}</div>
                  <div style="font-size:13px;color:var(--text-secondary)">${esc(d.description)}</div>
                  <div style="font-size:12px;color:var(--text-secondary)">${esc(d.file.split('/').pop())} • ${d.pages} pages</div>
                </div>
              </div>
            </div>`).join('')}
        </div>
        <div class="upload-zone disabled" style="padding:20px;margin-top:16px" aria-disabled="true">
          <div style="font-size:24px">📚</div>
          <div style="font-size:14px">Knowledge upload is disabled in demo mode</div>
        </div>
      </div>
      <div class="card kb-viewer" style="margin-bottom:0">
        ${cur ? `
        <div class="kb-viewer-head">
          <div><b>${esc(cur.title)}</b><div style="font-size:13px;color:var(--text-secondary)">${esc(cur.file.split('/').pop())}</div></div>
          <a class="btn btn-secondary btn-sm" href="${esc(cur.file)}" target="_blank" rel="noopener">Open in new tab ↗</a>
        </div>
        <iframe class="pdf-frame" id="kbFrame" title="${esc(cur.title)}" src="${esc(cur.file)}#page=1"></iframe>` : ''}
      </div>
    </div>`;
}

// ===== Documents =====
const ocrBadge = (s) => `<span class="badge ${s === 'accepted' ? 'badge-success' : s === 'pending' ? 'badge-warning' : 'badge-error'}">${esc(s)}</span>`;
const payBadge = (s) => s === 'paid' ? '<span class="badge badge-success">paid</span>'
  : s === 'unverified' ? '<span class="badge badge-info">unverified</span>'
  : s === 'rejected' ? '<span class="badge badge-error">rejected</span>'
  : `<span class="badge badge-warning">${esc(s)}</span>`;

export function renderDocuments() {
  return `
    <h1 class="page-title">Documents</h1>
    <div class="card">
      <div class="card-title">All Documents</div>
      <div class="card-subtitle">Click a document for details, then <b>Accept</b> or <b>Reject</b> the OCR/validation result.</div>
      <div class="doc-list">${db.documents.map(renderDocRow).join('')}</div>
    </div>

    <div class="card">
      <div class="card-title">Invoice OCR Results</div>
      <div class="card-subtitle">Summary of OCR extraction results for invoices.</div>
      <div style="overflow:auto">
        <table>
          <thead><tr><th>No</th><th>File Name</th><th>Invoice No.</th><th>Date</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${db.ocrInvoices.map((row) => `
              <tr>
                <td>${row.no}</td><td>${esc(row.file)}</td><td>${esc(row.invoiceNo)}</td><td>${esc(row.date)}</td>
                <td>${fmtIDR(row.total)}</td><td>${ocrBadge(row.status)}</td>
                <td style="white-space:nowrap">
                  <button class="btn btn-success" data-action="ocr-accept" data-id="${esc(row.id)}">Accept</button>
                  <button class="btn btn-danger" data-action="ocr-reject" data-id="${esc(row.id)}">Reject</button>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-title">Payment Proofs</div>
      <div class="card-subtitle">Verify payment proofs sent via WhatsApp.</div>
      ${db.payments.map((p) => {
        const sample = sampleFor(p.fileName);
        return `
        <div class="task-card">
          <div class="task-header">
            <div>
              <div style="font-weight:600">💳 ${esc(p.invoiceId)}</div>
              <div style="font-size:13px;color:var(--text-secondary)">${esc(p.customer)} • ${esc(p.date)}</div>
            </div>
            ${payBadge(p.status)}
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px">
            <div><div style="color:var(--text-secondary);font-size:13px">Amount</div><div style="font-weight:600">${fmtIDR(p.amount)}</div></div>
            <div><div style="color:var(--text-secondary);font-size:13px">File</div><div>📄 ${sample
              ? `<a href="#" data-action="open-source" data-file="${esc(sample.file)}" data-title="${esc(p.fileName)}" data-page="1">${esc(p.fileName)}</a>`
              : esc(p.fileName)}</div></div>
          </div>
          <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-success" data-action="pay-accept" data-id="${esc(p.id)}">✅ Accept</button>
            <button class="btn btn-danger" data-action="pay-reject" data-id="${esc(p.id)}">❌ Reject</button>
          </div>
        </div>`;
      }).join('')}
    </div>`;
}

export function renderDocumentDetail(id) {
  const doc = db.documents.find((d) => d.id === id);
  if (!doc) return renderDocuments();
  const sample = sampleFor(doc.title);
  const preview = doc.status !== 'ocr-success'
    ? `<div style="text-align:center;padding:40px"><div style="font-size:48px;margin-bottom:8px">⏳</div><div>Waiting for / running OCR...</div></div>`
    : sample
      ? `<div class="ocr-output">${esc(sample.text)}\n\nConfidence: ${sample.confidence}%</div>`
      : `<div style="text-align:center;padding:40px;color:var(--text-secondary)">No sample OCR result is provided for this document in the demo.</div>`;
  return `
    <a class="btn btn-secondary" href="#documents" style="margin-bottom:14px">← Back</a>
    <h1 style="font-size:28px;margin-bottom:10px;overflow-wrap:anywhere">${esc(doc.title)}</h1>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px">
      <div class="card">
        <div class="card-title">Document Info</div>
        <div style="margin-top:10px">
          <div style="margin-bottom:10px"><span style="color:var(--text-secondary);font-size:13px">Status</span><br><span class="badge ${docBadge(doc.status)}">${esc(doc.status)}</span></div>
          <div style="margin-bottom:10px"><span style="color:var(--text-secondary);font-size:13px">Size</span><br><b>${esc(doc.size)}</b></div>
          <div style="margin-bottom:10px"><span style="color:var(--text-secondary);font-size:13px">Upload Date</span><br><b>${esc(doc.date)}</b></div>
          <div style="margin-bottom:10px"><span style="color:var(--text-secondary);font-size:13px">Type</span><br><b>${esc((doc.type || 'file').toUpperCase())}</b></div>
        </div>
        ${sample
          ? `<button class="btn btn-primary" style="width:100%;margin-top:12px" data-action="open-source" data-file="${esc(sample.file)}" data-title="${esc(doc.title)}" data-page="1">View file</button>`
          : `<button class="btn btn-primary" style="width:100%;margin-top:12px" disabled title="Sample file not available in the demo">Download</button>`}
        <div style="display:flex;gap:8px;margin-top:10px">
          <button class="btn btn-success" data-action="doc-accept" data-id="${esc(doc.id)}" style="flex:1">Accept</button>
          <button class="btn btn-danger" data-action="doc-reject" data-id="${esc(doc.id)}" style="flex:1">Reject</button>
        </div>
      </div>
      <div class="card">
        <div class="card-title">OCR Result Preview</div>
        <div class="card-subtitle">Sample extraction result (simulated).</div>
        ${preview}
      </div>
    </div>`;
}

// ===== Pending / Follow Up =====
export function renderTasksPending() {
  const list = db.tasks.pending;
  return `
    <h1 class="page-title">Pending Tasks</h1>
    ${list.length ? '' : '<div class="card">No tasks.</div>'}
    ${list.map((t) => `
      <div class="task-card">
        <div class="task-header">
          <div>
            <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">
              <span style="font-size:18px">${t.type === 'return' ? '🔄' : '⚠️'}</span><b>${esc(t.title)}</b>
            </div>
            <div style="font-size:13px;color:var(--text-secondary)">Customer: ${esc(t.customer)} • ${esc(t.date)}</div>
          </div>
          <span class="badge ${t.status === 'resolved' ? 'badge-success' : 'badge-warning'}">${esc(t.status)}</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn-primary" href="#chatbot">💬 View Chat</a>
          <button class="btn btn-success" data-action="task-resolve" data-id="${esc(t.id)}" ${t.status === 'resolved' ? 'disabled' : ''}>✅ Resolve</button>
        </div>
      </div>`).join('')}`;
}

export function renderTasksFollowup() {
  const list = db.tasks.followup;
  return `
    <h1 class="page-title">Follow Up</h1>
    ${list.length ? '' : '<div class="card">No follow-ups.</div>'}
    ${list.map((t) => `
      <div class="task-card">
        <div class="task-header">
          <div>
            <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px"><span>🔔</span><b>${esc(t.title)}</b></div>
            <div style="font-size:13px;color:var(--text-secondary)">Customer: ${esc(t.customer)} • ${esc(t.date)}</div>
          </div>
          <span class="badge badge-info">needs attention</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn btn-primary" href="#chatbot">💬 Open in WA</a>
          <button class="btn btn-success" data-action="followup-done" data-id="${esc(t.id)}">✅ Mark Done</button>
        </div>
      </div>`).join('')}`;
}

// ===== Settings =====
export function renderSettings() {
  return `
    <h1 class="page-title">Settings</h1>
    <div class="card">
      <div class="card-title">WhatsApp Integration</div>
      <div class="card-subtitle">Connect WhatsApp Business (simulated)</div>
      <label style="display:flex;align-items:center;justify-content:space-between;padding:14px;background:var(--bg-secondary);border-radius:12px">
        <div><b>WhatsApp Connected</b><div style="font-size:13px;color:var(--text-secondary)">Enable bot responses</div></div>
        <input type="checkbox" checked style="width:20px;height:20px">
      </label>
    </div>
    <div class="card">
      <div class="card-title">OCR Settings</div>
      <div style="margin-top:10px">
        <label style="display:block;margin-bottom:8px"><input type="checkbox" checked> Auto-process uploads</label>
        <label style="display:block;margin-bottom:8px">OCR Language
          <select style="width:100%;padding:10px;border:1px solid var(--border);border-radius:8px">
            <option>English</option><option>Indonesian</option><option>Multi-language</option>
          </select>
        </label>
      </div>
    </div>
    <div class="card">
      <div class="card-title">Demo</div>
      <div class="card-subtitle">Changes (accept/reject, new tasks, etc.) are saved in this browser (localStorage). Reset to restore the original data.</div>
      <button class="btn btn-danger" data-action="reset-demo">↺ Reset demo</button>
    </div>`;
}
