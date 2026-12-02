// Scripted chatbot: visitors pick a prepared question, the bot "types" a prepared answer.
// Scenarios live in data/demo-scenarios.json. No network calls to any LLM.
import { esc, parseRich, renderRich, richLength, sleep } from './util.js';

let config = null;       // { greeting, scenarios }
let transcript = [];     // finished messages: { role, html }
let used = new Set();
let busy = false;
let session = 0;         // bumps on reset so a running answer stops
let onAction = () => {};

const reduceMotion = () => document.hidden || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initChat(cfg, actionHandler) {
  config = cfg;
  onAction = actionHandler;
  resetChat();
}

export function resetChat() {
  session++;
  busy = false;
  used = new Set();
  transcript = [{ role: 'bot', html: renderRich(parseRich(config.greeting)) }];
  refresh();
}

// ---------- rendering ----------
const bubble = (role, html) =>
  `<div class="wa-message ${role === 'user' ? 'user' : 'bot'}"><div class="wa-bubble">${html}</div></div>`;

function sourcesHtml(sources) {
  if (!sources || !sources.length) return '';
  return `<div class="wa-sources">${sources.map((s) => `
    <button class="wa-source-btn" data-action="open-source" data-file="${esc(s.file)}" data-title="${esc(s.title)}" data-page="${Number(s.page) || 1}">
      📄 View source: ${esc(s.title)}, p. ${Number(s.page) || 1}
    </button>`).join('')}</div>`;
}

function chipsHtml() {
  const left = config.scenarios.filter((s) => !used.has(s.id));
  if (busy && !left.length) return '<div class="wa-templates-label">Shop Bot is replying…</div>';
  if (!left.length) {
    return `<div class="wa-templates-label">You have tried all the sample questions.</div>
      <div class="wa-chip-row"><button class="wa-template-btn" data-action="chat-reset">↺ Start a new conversation</button></div>`;
  }
  return `<div class="wa-templates-label">${busy ? 'Shop Bot is replying…' : 'Pick a question:'}</div>
    <div class="wa-chip-row">${left.map((s) => `
      <button class="wa-template-btn" data-action="ask" data-id="${esc(s.id)}" title="${esc(s.question)}" ${busy ? 'disabled' : ''}>${esc(s.label)}</button>`).join('')}
    </div>`;
}

export function renderChatPage() {
  return `
    <h1 class="page-title">AI Smart Chatbot</h1>
    <p class="demo-note"><b>Demo mode:</b> questions and answers are prepared from the knowledge base. The original version uses the OpenAI API to answer any question.</p>
    <div class="wa-simulator">
      <div class="wa-header">
        <strong>Shop Bot • Online</strong>
        <button class="wa-reset" data-action="chat-reset">↺ Reset chat</button>
      </div>
      <div id="waMessages" class="wa-messages-container" aria-live="polite">
        ${transcript.map((m) => bubble(m.role, m.html)).join('')}
      </div>
      <div class="wa-templates" id="waChips">${chipsHtml()}</div>
      <div class="wa-input-container">
        <input class="wa-input" placeholder="Demo mode: pick one of the questions above" disabled aria-label="Message input (disabled in demo mode)">
        <button class="wa-send" disabled aria-label="Send">➤</button>
      </div>
    </div>`;
}

const messagesEl = () => document.getElementById('waMessages');

function scrollBottom() {
  const c = messagesEl();
  if (c) c.scrollTop = c.scrollHeight;
}

function refresh() {
  const c = messagesEl();
  if (!c) return;
  c.innerHTML = transcript.map((m) => bubble(m.role, m.html)).join('');
  refreshChips();
  scrollBottom();
}

function refreshChips() {
  const chips = document.getElementById('waChips');
  if (chips) chips.innerHTML = chipsHtml();
}

export function afterRender() { scrollBottom(); }

function pushMessage(role, html) {
  transcript.push({ role, html });
  const c = messagesEl();
  if (c) { c.insertAdjacentHTML('beforeend', bubble(role, html)); scrollBottom(); }
}

// ---------- the scripted conversation ----------
async function typeBotMessage(text, extraHtml, token) {
  const segs = parseRich(text);
  const total = richLength(segs);
  let node = null;
  const c = messagesEl();
  if (c) {
    c.insertAdjacentHTML('beforeend', bubble('bot', '<span class="typing"><i></i><i></i><i></i></span>'));
    node = c.lastElementChild.querySelector('.wa-bubble');
    scrollBottom();
  }
  await sleep(reduceMotion() ? 150 : 650 + Math.min(600, total * 4));
  if (token !== session) return false;

  if (node && !reduceMotion()) {
    const tick = 16;
    const step = Math.max(1, Math.ceil(total / (Math.min(2200, total * 22) / tick)));
    node.classList.add('caret');
    for (let n = step; n < total; n += step) {
      if (token !== session) return false;
      if (document.hidden) break; // background tabs throttle timers: finish the text at once
      node.innerHTML = renderRich(segs, n);
      if (n % (step * 6) === 0) scrollBottom();
      await sleep(tick);
    }
    node.classList.remove('caret');
  }
  const html = renderRich(segs) + (extraHtml || '');
  if (node && node.isConnected) { node.innerHTML = html; scrollBottom(); }
  transcript.push({ role: 'bot', html });
  if (!node || !node.isConnected) refresh(); // visitor navigated away and back mid-answer
  return true;
}

export async function ask(id) {
  const sc = config.scenarios.find((s) => s.id === id);
  if (!sc || busy || used.has(id)) return;
  const token = session;
  busy = true;
  used.add(id);
  pushMessage('user', esc(sc.question));
  refreshChips();

  const steps = Array.isArray(sc.answer) ? sc.answer : [sc.answer];
  const lastBot = steps.map((s) => typeof s === 'string').lastIndexOf(true);

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (typeof step === 'string') {
      const ok = await typeBotMessage(step, i === lastBot ? sourcesHtml(sc.sources) : '', token);
      if (!ok) return;
    } else if (step && step.user) {
      await sleep(reduceMotion() ? 100 : 700);
      if (token !== session) return;
      pushMessage('user', esc(step.user));
    }
  }

  busy = false;
  refreshChips();
  if (sc.action) onAction(sc.action, sc);
}
