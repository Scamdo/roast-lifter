// Draws one roast as a butcher's scale label on butcher paper, 1080 x 1920 (Instagram Story size).
// The same drawing is shown on screen and saved as the PNG, so what you see is what you share.
import bigShoulders from '@fontsource/big-shoulders-display/files/big-shoulders-display-latin-900-normal.woff2?url';
import archivo600 from '@fontsource/archivo/files/archivo-latin-600-normal.woff2?url';
import archivo800 from '@fontsource/archivo/files/archivo-latin-800-normal.woff2?url';
import bigShouldersExt from '@fontsource/big-shoulders-display/files/big-shoulders-display-latin-ext-900-normal.woff2?url';
import archivo600Ext from '@fontsource/archivo/files/archivo-latin-ext-600-normal.woff2?url';
import archivo800Ext from '@fontsource/archivo/files/archivo-latin-ext-800-normal.woff2?url';
import { CARD, DONENESS } from './i18n.js';

export const W = 1080;
export const H = 1920;

export const C = {
  paper: '#F0C9BD',
  paperDark: '#E2AFA2',
  red: '#B8102B',
  label: '#FFFDF8',
  ink: '#1F1516',
  inkSoft: '#6B4F4C',
  sticker: '#FFD43B',
};

const DISPLAY = '"Big Shoulders Display"';
const TEXT = 'Archivo';

// Basic letters and Polish letters come in separate font files.
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

let fontsReady;
export function loadFonts() {
  fontsReady ||= Promise.all([
    new FontFace('Big Shoulders Display', `url(${bigShoulders})`, { weight: '900', unicodeRange: LATIN }),
    new FontFace('Big Shoulders Display', `url(${bigShouldersExt})`, { weight: '900', unicodeRange: LATIN_EXT }),
    new FontFace('Archivo', `url(${archivo600})`, { weight: '600', unicodeRange: LATIN }),
    new FontFace('Archivo', `url(${archivo600Ext})`, { weight: '600', unicodeRange: LATIN_EXT }),
    new FontFace('Archivo', `url(${archivo800})`, { weight: '800', unicodeRange: LATIN }),
    new FontFace('Archivo', `url(${archivo800Ext})`, { weight: '800', unicodeRange: LATIN_EXT }),
  ].map(async (f) => document.fonts.add(await f.load())));
  return fontsReady;
}

function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function hash(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

function wrap(ctx, text, maxWidth) {
  const words = String(text).split(/ +/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

// Largest font size (stepping down) at which the text fits the box.
function fit(ctx, text, font, maxW, maxH, from, to, leading = 1.15) {
  for (let size = from; size >= to; size -= 2) {
    ctx.font = font(size);
    const lines = wrap(ctx, text, maxW);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (lines.length * size * leading <= maxH && widest <= maxW) return { size, lines };
  }
  ctx.font = font(to);
  return { size: to, lines: wrap(ctx, text, maxW) };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function paper(ctx, seed) {
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, W, H);
  // Fibres in the butcher paper.
  const r = rng(seed);
  ctx.lineCap = 'round';
  for (let i = 0; i < 900; i++) {
    const x = r() * W;
    const y = r() * H;
    const a = r() * Math.PI;
    const len = 8 + r() * 34;
    ctx.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(150,70,60,0.10)';
    ctx.lineWidth = 1 + r() * 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
}

function barcode(ctx, x, y, w, h, seed) {
  const r = rng(seed);
  ctx.fillStyle = C.ink;
  let cx = x;
  while (cx < x + w - 6) {
    const bw = [2, 3, 5, 7][Math.floor(r() * 4)];
    if (r() < 0.62) ctx.fillRect(cx, y, bw, h);
    cx += bw + 2;
  }
  ctx.font = `600 22px ${TEXT}`;
  ctx.textAlign = 'center';
  const digits = String(seed).padStart(10, '0').slice(0, 10);
  ctx.fillText(`2 ${digits.slice(0, 5)} ${digits.slice(5)} 7`, x + w / 2, y + h + 30);
  ctx.textAlign = 'left';
}

function sticker(ctx, cx, cy, doneness, lang) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.21);
  ctx.shadowColor = 'rgba(60,10,10,0.28)';
  ctx.shadowOffsetY = 10;
  ctx.shadowBlur = 24;
  ctx.fillStyle = C.sticker;
  ctx.beginPath();
  // Scalloped price sticker.
  const n = 28;
  for (let i = 0; i <= n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2;
    const rad = i % 2 ? 150 : 140;
    ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = C.red;
  ctx.textAlign = 'center';
  const words = DONENESS[lang][doneness].toUpperCase().split(' ');
  const two = words.length > 1;
  ctx.font = `800 22px ${TEXT}`;
  ctx.letterSpacing = '4px';
  ctx.fillText(CARD[lang].roasted.toUpperCase(), 2, two ? -72 : -46);
  ctx.letterSpacing = '0px';
  let size = two ? 66 : 86;
  ctx.font = `900 ${size}px ${DISPLAY}`;
  while (size > 40 && Math.max(...words.map((wd) => ctx.measureText(wd).width)) > 200) {
    size -= 2;
    ctx.font = `900 ${size}px ${DISPLAY}`;
  }
  words.forEach((wd, i) => ctx.fillText(wd, 0, (two ? -8 : 38) + i * size * 0.9));
  ctx.restore();
  ctx.textAlign = 'left';
}

function field(ctx, x, y, w, caption, value) {
  ctx.fillStyle = C.inkSoft;
  ctx.font = `800 20px ${TEXT}`;
  ctx.letterSpacing = '3px';
  ctx.fillText(caption.toUpperCase(), x, y);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = C.ink;
  const f = fit(ctx, value, (s) => `800 ${s}px ${TEXT}`, w, 44, 34, 20);
  ctx.font = `800 ${f.size}px ${TEXT}`;
  ctx.fillText(f.lines[0], x, y + 44);
}

export function drawCard(canvas, card, { doneness, index, total, site = 'roast-lifter', demo = false, lang = 'en' }) {
  const t = CARD[lang];
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const seed = hash(card.product + card.line);
  paper(ctx, seed);

  // Wordmark.
  ctx.fillStyle = C.red;
  ctx.font = `900 64px ${DISPLAY}`;
  ctx.letterSpacing = '2px';
  ctx.fillText('ROAST LIFTER', 90, 150);
  ctx.letterSpacing = '0px';
  ctx.font = `800 22px ${TEXT}`;
  ctx.fillStyle = C.inkSoft;
  ctx.letterSpacing = '3px';
  ctx.fillText(t.tagline.toUpperCase(), 92, 192);
  ctx.letterSpacing = '0px';

  // The label.
  const lx = 90, ly = 250, lw = 900, lh = 1430, pad = 56;
  ctx.save();
  ctx.shadowColor = 'rgba(90,20,20,0.22)';
  ctx.shadowOffsetY = 14;
  ctx.shadowBlur = 40;
  ctx.fillStyle = C.label;
  roundRect(ctx, lx, ly, lw, lh, 20);
  ctx.fill();
  ctx.restore();

  // Red header band with the cut name.
  ctx.save();
  roundRect(ctx, lx, ly, lw, lh, 20);
  ctx.clip();
  ctx.fillStyle = C.red;
  ctx.fillRect(lx, ly, lw, 230);
  ctx.restore();
  ctx.fillStyle = C.label;
  const lead = lang === 'pl' ? 1.12 : 0.95; // room for Polish accents between lines
  const title = fit(ctx, card.product.toUpperCase(), (s) => `900 ${s}px ${DISPLAY}`, lw - pad * 2 - 230, 170, 96, 52, lead);
  ctx.font = `900 ${title.size}px ${DISPLAY}`;
  const tTop = ly + 115 - (title.lines.length * title.size * lead) / 2 + title.size * 0.78;
  title.lines.forEach((l, i) => ctx.fillText(l, lx + pad, tTop + i * title.size * lead));

  // Scale fields.
  const fy = ly + 300;
  const packed = new Date().toLocaleDateString(t.dateLocale, { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
  const colW = (lw - pad * 2) / 3;
  field(ctx, lx + pad, fy, colW - 20, t.packed, packed);
  field(ctx, lx + pad + colW, fy, colW - 20, t.doneness, DONENESS[lang][doneness]);
  field(ctx, lx + pad + colW * 2, fy, colW - 20, t.cut, `${String(index + 1).padStart(2, '0')} ${t.of} ${String(total).padStart(2, '0')}`);

  const rule = (y, dash = []) => {
    ctx.strokeStyle = C.ink;
    ctx.lineWidth = 3;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(lx + pad, y);
    ctx.lineTo(lx + lw - pad, y);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  rule(fy + 80);

  // The weight readout.
  const ny = fy + 140;
  ctx.fillStyle = C.inkSoft;
  ctx.font = `800 20px ${TEXT}`;
  ctx.letterSpacing = '3px';
  ctx.fillText((card.verdict ? t.certified : t.net).toUpperCase(), lx + pad, ny);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = C.ink;
  let afterNumber;
  if (card.verdict) {
    const p = fit(ctx, card.value.toUpperCase(), (s) => `900 ${s}px ${DISPLAY}`, lw - pad * 2, 340, 170, 80, 0.92);
    ctx.font = `900 ${p.size}px ${DISPLAY}`;
    p.lines.forEach((l, i) => ctx.fillText(l, lx + pad, ny + 20 + p.size * 0.82 + i * p.size * 0.92));
    afterNumber = ny + 20 + p.lines.length * p.size * 0.92 + 10;
  } else {
    ctx.font = `900 80px ${DISPLAY}`;
    const unitW = card.unit ? ctx.measureText(card.unit.toUpperCase()).width + 24 : 0;
    const n = fit(ctx, card.value, (s) => `900 ${s}px ${DISPLAY}`, lw - pad * 2 - unitW, 300, 300, 110, 1);
    ctx.font = `900 ${n.size}px ${DISPLAY}`;
    const base = ny + 20 + n.size * 0.8;
    ctx.fillText(n.lines[0], lx + pad, base);
    const numW = ctx.measureText(n.lines[0]).width;
    ctx.fillStyle = C.red;
    ctx.font = `900 80px ${DISPLAY}`;
    ctx.fillText(card.unit.toUpperCase(), lx + pad + numW + 20, base);
    afterNumber = base + 44;
  }
  ctx.fillStyle = C.inkSoft;
  const cap = fit(ctx, card.label, (s) => `600 ${s}px ${TEXT}`, lw - pad * 2, 90, 38, 26, 1.2);
  ctx.font = `600 ${cap.size}px ${TEXT}`;
  cap.lines.forEach((l, i) => ctx.fillText(l, lx + pad, afterNumber + cap.size + i * cap.size * 1.2));
  const ruleY = afterNumber + cap.lines.length * cap.size * 1.2 + 40;
  rule(ruleY, [14, 10]);

  // The roast itself.
  const bottomBand = ly + lh - 230;
  const room = bottomBand - ruleY - 80;
  const roast = fit(ctx, card.line, (s) => `800 ${s}px ${TEXT}`, lw - pad * 2, room, 58, 34, 1.22);
  const blockH = roast.lines.length * roast.size * 1.22;
  const top = ruleY + 40 + Math.max(0, (room - blockH) / 2);
  ctx.fillStyle = C.ink;
  ctx.font = `800 ${roast.size}px ${TEXT}`;
  roast.lines.forEach((l, i) => ctx.fillText(l, lx + pad, top + roast.size + i * roast.size * 1.22));

  // Best before + barcode.
  rule(bottomBand);
  field(ctx, lx + pad, bottomBand + 56, lw - pad * 2 - 340, t.bestBefore, card.bestBefore);
  barcode(ctx, lx + lw - pad - 300, bottomBand + 36, 300, 110, seed % 9999999999);

  sticker(ctx, lx + lw - 110, ly + 40, doneness, lang);

  // Footer on the paper.
  ctx.fillStyle = C.ink;
  ctx.font = `800 30px ${TEXT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${t.footer} ${site}`, W / 2, 1790);
  ctx.fillStyle = C.inkSoft;
  ctx.font = `600 22px ${TEXT}`;
  ctx.fillText(demo ? t.demo : t.real, W / 2, 1836);
  ctx.textAlign = 'left';
}

export function describe(card, doneness, lang = 'en') {
  const t = CARD[lang];
  const num = card.verdict ? card.value : `${card.value} ${card.unit}`;
  return `${card.product}. ${num}, ${card.label}. ${card.line} ${t.doneness}: ${DONENESS[lang][doneness]}. ${t.bestBefore}: ${card.bestBefore}.`;
}
