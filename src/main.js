import '@fontsource/big-shoulders-display/900';
import '@fontsource/archivo/600';
import '@fontsource/archivo/800';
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

const MESSAGES = {
  denied: 'No problem. You did not connect Hevy, so nothing was read.',
  state: 'That sign-in link expired. Try connecting again.',
  token: 'Hevy did not hand over access. Try again in a minute.',
};

function slug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function setDoneness(value) {
  state.doneness = value;
  for (const input of document.querySelectorAll('input[name="doneness"], input[name="doneness2"]')) {
    input.checked = input.value === value;
  }
}

function render() {
  const { cards, enough } = buildRoast(state.stats, { doneness: state.doneness, unit: state.unit, seed: state.seed });
  const list = $('cards');
  list.replaceChildren();
  $('roast-sub').textContent = enough
    ? `${state.stats.workouts} workouts from the last 12 months${state.demo ? ' (demo lifter, made-up data)' : ''}. Save or share any label below.`
    : 'Not enough meat on the bone yet: we need at least 3 workouts from the last 12 months. Go lift something and come back.';

  cards.forEach((card, index) => {
    const li = document.createElement('li');
    li.className = 'card';
    li.style.setProperty('--i', index);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', describe(card, state.doneness));
    drawCard(canvas, card, { doneness: state.doneness, index, total: cards.length, site, demo: state.demo });

    const tools = document.createElement('div');
    tools.className = 'card-tools';
    const save = button(`${downloadIcon}<span>Save image</span>`, () => saveCard(canvas, card));
    tools.append(save);
    if (navigator.canShare) {
      tools.append(button(`${shareIcon}<span>Share</span>`, () => shareCard(canvas, card)));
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
  const data = { files: [file], title: 'Roast Lifter', text: `I got roasted by my own workout log. ${location.origin}` };
  if (navigator.canShare(data)) {
    try { await navigator.share(data); } catch { /* user closed the share sheet */ }
  } else {
    saveCard(canvas, card);
  }
}

function showRoast() {
  $('intro').hidden = true;
  $('roast').hidden = false;
  $('bar-actions').hidden = false;
  $('back').textContent = state.demo ? 'Start over' : 'Sign out';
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
  status.textContent = 'Connected. Weighing your workouts...';
  try {
    const me = await isConnected();
    if (!me) { status.textContent = 'Your Hevy session ended. Connect again to get roasted.'; return; }
    state.unit = me.weight_unit === 'lbs' ? 'lbs' : 'kg';
    const { workouts, templates } = await loadEverything((n) => { status.textContent = `Weighing your workouts... ${n} so far`; });
    state.demo = false;
    state.stats = computeStats(workouts, templates);
    await loadFonts();
    status.textContent = '';
    showRoast();
  } catch (e) {
    status.textContent = `Something went wrong while reading Hevy (${e.message}). Try again in a minute.`;
  }
}

async function drawSample() {
  await loadFonts();
  const now = Date.now();
  const stats = computeStats(demoWorkouts(now), demoTemplates, now);
  const { cards } = buildRoast(stats, { doneness: state.doneness, seed: 3 });
  const card = cards.find((c) => c.id === 'legGap') || cards[1] || cards[0];
  drawCard($('sample'), card, { doneness: state.doneness, index: cards.indexOf(card), total: cards.length, site, demo: true });
}

for (const input of document.querySelectorAll('input[name="doneness"], input[name="doneness2"]')) {
  input.addEventListener('change', () => {
    setDoneness(input.value);
    if (state.stats && !$('roast').hidden) render();
    else drawSample();
  });
}
$('connect').addEventListener('click', () => sessionStorage.setItem('doneness', state.doneness));
$('demo').addEventListener('click', startDemo);
$('shuffle').addEventListener('click', () => { state.seed++; render(); });
$('back').addEventListener('click', () => {
  if (state.demo) { $('roast').hidden = true; $('intro').hidden = false; $('bar-actions').hidden = true; drawSample(); }
  else location.href = '/api/logout';
});

const params = new URLSearchParams(location.search);
setDoneness(sessionStorage.getItem('doneness') || 'welldone');
if (params.get('error')) $('status').textContent = MESSAGES[params.get('error')] || 'Something went wrong. Try again.';
if (params.has('connected') || params.has('error')) history.replaceState(null, '', '/');
drawSample();
if (params.has('connected')) startReal();
else if (params.has('demo')) startDemo();
