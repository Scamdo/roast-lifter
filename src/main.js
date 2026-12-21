import '@fontsource/big-shoulders-display/900';
import '@fontsource/archivo/600';
import '@fontsource/archivo/800';
import { UI, DONENESS } from './i18n.js';
import { computeStats } from './stats.js';
import { buildRoast } from './roasts.js';
import { demoWorkouts, demoTemplates } from './demo.js';
import { drawCard, describe, loadFonts } from './card.js';
import { isConnected, loadEverything } from './hevy.js';
import downloadIcon from 'lucide-static/icons/download.svg?raw';
import shareIcon from 'lucide-static/icons/share-2.svg?raw';

const $ = (id) => document.getElementById(id);
const state = { stats: null, unit: 'kg', seed: 1, doneness: 'welldone', demo: false };
const site = location.host || 'roast-lifter';

// Saved choice first, then the browser's language. English is the fallback.
function savedLang() { try { return localStorage.getItem('lang'); } catch { return null; } }
let lang = savedLang() || (navigator.language?.toLowerCase().startsWith('pl') ? 'pl' : 'en');
let t = UI[lang];

function applyLang() {
  t = UI[lang];
  document.documentElement.lang = lang;
  document.title = t.title;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t[el.dataset.t];
  for (const el of document.querySelectorAll('[data-doneness]')) el.textContent = DONENESS[lang][el.dataset.doneness];
  for (const b of $('langs').children) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  $('langs').setAttribute('aria-label', t.language);
  $('back').textContent = state.demo ? t.startOver : t.signOut;
}

function slug(text) {
  return text.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function setDoneness(value) {
  state.doneness = value;
  for (const input of document.querySelectorAll('input[name="doneness"], input[name="doneness2"]')) {
    input.checked = input.value === value;
  }
}

function render() {
  const { cards, enough } = buildRoast(state.stats, { doneness: state.doneness, unit: state.unit, seed: state.seed, lang });
  const list = $('cards');
  list.replaceChildren();
  $('roast-sub').textContent = enough ? t.sub(state.stats.workouts, state.demo) : t.tooFew;

  cards.forEach((card, index) => {
    const li = document.createElement('li');
    li.className = 'card';
    li.style.setProperty('--i', index);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', describe(card, state.doneness, lang));
    drawCard(canvas, card, { doneness: state.doneness, index, total: cards.length, site, demo: state.demo, lang });

    const tools = document.createElement('div');
    tools.className = 'card-tools';
    const save = button(`${downloadIcon}<span>${t.save}</span>`, () => saveCard(canvas, card));
    tools.append(save);
    if (navigator.canShare) {
      tools.append(button(`${shareIcon}<span>${t.share}</span>`, () => shareCard(canvas, card)));
    }
    li.append(canvas, tools);
    list.append(li);
  });
}

function button(html, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn btn-ghost btn-small';
  b.innerHTML = html;
  b.addEventListener('click', onClick);
  return b;
}

const toBlob = (canvas) => new Promise((ok) => canvas.toBlob(ok, 'image/png'));

async function saveCard(canvas, card) {
  const blob = await toBlob(canvas);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `roast-lifter-${slug(card.product)}.png`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function shareCard(canvas, card) {
  const file = new File([await toBlob(canvas)], `roast-lifter-${slug(card.product)}.png`, { type: 'image/png' });
  const data = { files: [file], title: 'Roast Lifter', text: `${t.shareText} ${location.origin}` };
  if (navigator.canShare(data)) {
    try { await navigator.share(data); } catch { /* user closed the share sheet */ }
  } else {
    saveCard(canvas, card);
  }
}

function showRoast() {
  $('intro').hidden = true;
  $('roast').hidden = false;
  $('back').hidden = false;
  $('back').textContent = state.demo ? t.startOver : t.signOut;
  setDoneness(state.doneness);
  render();
  window.scrollTo({ top: 0 });
}

async function startDemo() {
  state.demo = true;
  state.unit = 'kg';
  const now = Date.now();
  state.stats = computeStats(demoWorkouts(now), demoTemplates, now);
  await loadFonts();
  showRoast();
}

async function startReal() {
  const status = $('status');
  status.textContent = t.connected;
  try {
    const me = await isConnected();
    if (!me) { status.textContent = t.ended; return; }
    state.unit = me.weight_unit === 'lbs' ? 'lbs' : 'kg';
    const { workouts, templates } = await loadEverything((n) => { status.textContent = t.weighing(n); });
    state.demo = false;
    state.stats = computeStats(workouts, templates);
    await loadFonts();
    status.textContent = '';
    showRoast();
  } catch (e) {
    status.textContent = t.failed(e.message);
  }
}

async function drawSample() {
  await loadFonts();
  const now = Date.now();
  const stats = computeStats(demoWorkouts(now), demoTemplates, now);
  const { cards } = buildRoast(stats, { doneness: state.doneness, seed: 3, lang });
  const card = cards.find((c) => c.id === 'legGap') || cards[1] || cards[0];
  drawCard($('sample'), card, { doneness: state.doneness, index: cards.indexOf(card), total: cards.length, site, demo: true, lang });
}

for (const input of document.querySelectorAll('input[name="doneness"], input[name="doneness2"]')) {
  input.addEventListener('change', () => {
    setDoneness(input.value);
    if (state.stats && !$('roast').hidden) render();
    else drawSample();
  });
}
$('langs').addEventListener('click', (e) => {
  const next = e.target.closest('button')?.dataset.lang;
  if (!next || next === lang) return;
  lang = next;
  try { localStorage.setItem('lang', lang); } catch { /* private mode: keep it for this visit */ }
  applyLang();
  if ($('roast').hidden) drawSample(); else render();
});
$('connect').addEventListener('click', () => sessionStorage.setItem('doneness', state.doneness));
$('demo').addEventListener('click', startDemo);
$('shuffle').addEventListener('click', () => { state.seed++; render(); });
$('back').addEventListener('click', () => {
  if (state.demo) { $('roast').hidden = true; $('intro').hidden = false; $('back').hidden = true; drawSample(); }
  else location.href = '/api/logout';
});

const params = new URLSearchParams(location.search);
applyLang();
setDoneness(sessionStorage.getItem('doneness') || 'welldone');
if (params.get('error')) $('status').textContent = { denied: t.denied, state: t.state, token: t.token }[params.get('error')] || t.unknown;
if (params.has('connected') || params.has('error')) history.replaceState(null, '', '/');
drawSample();
if (params.has('connected')) startReal();
else if (params.has('demo')) startDemo();
