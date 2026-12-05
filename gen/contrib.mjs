import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Layer, bayer, rng, text, textWidth } from './pixel/px.mjs';
import { sheet, spriteSvg, spriteTimeline } from './pixel/sprite.mjs';
import { mechFrames, mechMoveFrames, FW, FH, ANCHORS } from './pixel/sprites/mech.mjs';
import { path, hold, cycle, actor } from './pixel/track.mjs';
import { loadContrib, wantsFixture } from './lib/github.mjs';

const c = await loadContrib({ fixture: wantsFixture() });

const W = 400, H = 168;
const SKY = ['#07041a', '#120836', '#230b4f', '#3d0f5e', '#661466', '#9c1d6c', '#c8306f'];
const LOOP = 18;
const RY = 100; // robot top y (fixed); x wanders
const rx = rng(8);
let X;
for (;;) {
  X = [168];
  for (let k = 1; k < 8; k++) {
    let x;
    do { const d = 16 + Math.floor(rx() * 41); x = X[k - 1] + (rx() < 0.5 ? -d : d); } while (x < 20 || x > 316);
    X.push(x);
  }
  if (Math.abs(X[7] - X[0]) <= 32 && Math.max(...X) - Math.min(...X) >= 140) break;
}
const CORE = '#ffe6f4', CYAN = '#3ff0e6', GOLD = '#ffd84a';

// 1. Backdrop
const backdrop = new Layer(W, H);
for (let y = 0; y < H; y++) {
  const t = Math.min(SKY.length - 1, (y / (H * 0.85)) * (SKY.length - 1)), i = Math.floor(t), f = t - i;
  for (let x = 0; x < W; x++) backdrop.px(x, y, f > bayer(x, y) && i + 1 < SKY.length ? SKY[i + 1] : SKY[i]);
}
const r = rng(11);
for (let i = 0; i < 12; i++) {
  const w = 18 + Math.floor(r() * 23);
  const h = 40 + Math.floor(r() * 51);
  const x = Math.floor(i * W / 12);
  backdrop.rect(x, H - h, w, h, '#2b1756');
  backdrop.rect(x + w - 1, H - h, 1, h, '#4a2a86');
}

// 2. Block
const block = new Layer(W, H);
// facade
block.rect(8, 34, 384, 66, '#150b31');
block.rect(391, 34, 1, 66, '#36206e');
// roof ledge
block.rect(6, 32, 388, 2, '#36206e');
block.rect(6, 32, 388, 1, '#ff3fa4');

// windows grid
const byCell = new Map();
for (const d of c.days) byCell.set(`${d.week},${d.weekday}`, d);
const WIN_COLORS = ['#1b1430', '#4a2a86', '#9c1d6c', '#ff2e88', '#ffd84a'];
for (let w = 0; w < 53; w++) {
  for (let wd = 0; wd < 7; wd++) {
    const x = 15 + w * 7, y = 44 + wd * 7;
    const d = byCell.get(`${w},${wd}`);
    if (!d) { block.rect(x, y, 5, 5, '#0c0620'); continue; }
    block.rect(x, y, 5, 5, WIN_COLORS[d.level]);
    if (d.level === 3 || d.level === 4) block.px(x, y, '#ffe6f4');
  }
}

// roof sign
const titleStr = 'CONTRIBUTION CITY';
const totalStr = `${c.total} THIS YEAR`;
const tw1 = textWidth(titleStr, 1);
block.rect(15 - 2, 22 - 2, tw1 + 4, 7 + 4, '#0c0620', 0.8);
text(block, titleStr, 15, 22, '#ff2e88', 1);
const tw2 = textWidth(totalStr, 1);
const startX = 385 - tw2;
block.rect(startX - 2, 22 - 2, tw2 + 4, 7 + 4, '#0c0620', 0.8);
text(block, totalStr, startX, 22, '#3ff0e6', 1);

// street
block.rect(0, 100, 400, 4, '#2e2350');
block.rect(0, 100, 400, 1, '#4a3a7a');
block.rect(0, 104, 400, 64, '#0c0620');
for (let x = 0; x < 400; x += 20) block.rect(x, 150, 8, 1, '#ffd84a');

// 3. Robot: walks between stand spots X[k], fires at shot k, dances 15.8-17.8 s (DESIGN §4e)
const WALK = [11, 7, 12, 7], IDLE = [7, 8, 9, 10], DANCE = [13, 14, 15, 16];
const seq = [...cycle(WALK, 0.125, 0.6)];
const keys = [...path(0, 0.6, X[7], RY, X[0], RY, { fps: 16 })];
for (let k = 0; k < 8; k++) {
  const ts = 1 + 2 * k;
  seq.push(...cycle(IDLE, 0.25, 1.0));
  if (k < 7) {
    seq.push(...cycle(WALK, 0.125, 1.0));
    keys.push(...path(ts + 0.6, ts + 1.6, X[k], RY, X[k + 1], RY, { fps: 16 }));
  }
}
seq.push(...hold(7, 0.2), ...cycle(DANCE, 0.25, 2.0), ...hold(7, 0.2));
const SWAY = [0, -2, 0, 2];
for (let i = 0; i < 8; i++) keys.push({ t: +(15.8 + 0.25 * i).toFixed(3), x: X[7] + SWAY[i % 4], y: RY });
keys.push({ t: 17.8, x: X[7], y: RY });
const robot = actor('mech', [...mechFrames(), ...mechMoveFrames()], seq, keys, { frame: 7, x: X[0], y: RY, o: 1 });

// Targets
const targets = c.days.filter((d) => d.count > 0)
  .sort((a, b) => b.count - a.count || a.date.localeCompare(b.date)).slice(0, 8)
  .sort((a, b) => a.date.localeCompare(b.date))
  .map((d, k) => ({ d, k, wx: 15 + d.week * 7, wy: 44 + d.weekday * 7, tx: 15 + d.week * 7 + 2, ty: 44 + d.weekday * 7 + 2, ts: 1 + 2 * k, ox: X[k] + ANCHORS.coil[0], oy: RY + ANCHORS.coil[1] }));

const pct = (t) => +((t / LOOP) * 100).toFixed(3);
let css2 = '';
function onOff(cls, t0, t1) {
  css2 += `.${cls}{opacity:0;animation:${cls}-k ${LOOP}s steps(1,end) infinite}` +
    `@keyframes ${cls}-k{0%{opacity:0}${pct(t0)}%{opacity:1}${pct(t1)}%{opacity:0}100%{opacity:0}}\n`;
}

function line(x0, y0, x1, y1) {
  const pts = []; let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
  for (;;) { pts.push([x0, y0]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  return pts;
}

const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const gdImgs = [];
const shotImgs = [];
for (const t of targets) {
  const { k, wx, wy, tx, ty, ts, ox: OX, oy: OY } = t;

  // a. charge
  const ch = new Layer(W, H);
  ch.rect(OX - 1, OY - 1, 3, 3, CORE);
  ch.px(OX - 2, OY, CYAN); ch.px(OX + 2, OY, CYAN); ch.px(OX, OY - 2, CYAN); ch.px(OX, OY + 2, CYAN);
  ch.px(OX - 3, OY, CYAN, 0.5); ch.px(OX + 3, OY, CYAN, 0.5); ch.px(OX, OY - 3, CYAN, 0.5); ch.px(OX, OY + 3, CYAN, 0.5);
  onOff(`ch${k}`, ts - 0.3, ts);

  // b. beam
  const bm = new Layer(W, H);
  const pts = line(OX, OY, tx, ty);
  for (const [x, y] of pts) { bm.px(x + 1, y, CYAN, 0.6); bm.px(x - 1, y, CYAN, 0.6); bm.px(x, y + 1, CYAN, 0.6); bm.px(x, y - 1, CYAN, 0.6); }
  for (const [x, y] of pts) bm.px(x, y, CORE, 1);
  bm.rect(OX - 1, OY - 1, 3, 3, CORE);
  onOff(`bm${k}`, ts, ts + 0.4);

  // c. hit
  const ht = new Layer(W, H);
  ht.rect(wx - 1, wy - 1, 7, 7, CORE);
  onOff(`ht${k}`, ts, ts + 0.2);

  // d. burst A
  const ba = new Layer(W, H);
  for (const [dx, dy] of dirs) ba.px(tx + dx * 4, ty + dy * 4, CYAN);
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ba.px(tx + dx * 4, ty + dy * 4, CORE);
  onOff(`ba${k}`, ts + 0.2, ts + 0.4);

  // e. burst B
  const bb = new Layer(W, H);
  for (const [dx, dy] of dirs) bb.px(tx + dx * 6, ty + dy * 6, CYAN, 0.7);
  onOff(`bb${k}`, ts + 0.4, ts + 0.6);

  // f. charged
  const gd = new Layer(W, H);
  gd.rect(wx, wy, 5, 5, GOLD);
  gd.px(wx, wy, CORE);
  onOff(`gd${k}`, ts + 0.6, 17.6);

  const img = (L, cls) => `<image x="0" y="0" width="400" height="168" class="${cls}" href="${L.uri()}"/>`;
  gdImgs.push(img(gd, `gd${k}`));
  shotImgs.push(img(ch, `ch${k}`), img(bm, `bm${k}`), img(ht, `ht${k}`), img(ba, `ba${k}`), img(bb, `bb${k}`));
}

// 5. Blink
const r5 = rng(5);
const highDays = c.days.filter((d) => d.level >= 3);
const shuffled = [...highDays];
for (let i = shuffled.length - 1; i > 0; i--) {
  const j = Math.floor(r5() * (i + 1));
  [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
}
const blinkDays = shuffled.slice(0, 8);

const blinkRects = blinkDays.map((d, i) => {
  const x = 15 + d.week * 7, y = 44 + d.weekday * 7;
  return `<rect class="blink" x="${x}" y="${y}" width="5" height="5" fill="#1b1430" style="animation-delay:${i * 0.45}s"/>`;
}).join('');

// CSS
const css = [
  'image{image-rendering:pixelated;image-rendering:crisp-edges}',
  robot.css,
  css2,
  '.blink{opacity:0;animation:blink 3.7s steps(1,end) infinite}',
  '@keyframes blink{0%{opacity:0}50%{opacity:1}56%{opacity:0}100%{opacity:0}}',
  '',
].join('\n');

let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 168" width="1000" height="420" shape-rendering="crispEdges" role="img" aria-label="Contribution city: ${c.total} contributions in the last year as lit windows; a red mech wanders the street, fires its chest laser at the busiest days and dances">`;
svg += `<style>${css}</style>`;
svg += `<image x="0" y="0" width="400" height="168" href="${backdrop.uri()}"/>`;
svg += `<image x="0" y="0" width="400" height="168" href="${block.uri()}"/>`;
svg += blinkRects;
svg += gdImgs.join('');
svg += robot.svg;
svg += shotImgs.join('');
svg += `</svg>`;

mkdirSync(fileURLToPath(new URL('../dist/', import.meta.url)), { recursive: true });
writeFileSync(fileURLToPath(new URL('../dist/contrib-game.svg', import.meta.url)), svg);
for (const t of targets) console.log(`SHOT ${t.k} t=${t.ts.toFixed(1)} origin=${t.ox},${t.oy} target=${t.tx},${t.ty} date=${t.d.date} count=${t.d.count}`);
console.log('WROTE dist/contrib-game.svg', Math.round(svg.length / 1024) + ' KB', 'days=' + c.days.length, 'shots=' + targets.length, 'spots=' + X.join(','), 'loop=' + LOOP);
