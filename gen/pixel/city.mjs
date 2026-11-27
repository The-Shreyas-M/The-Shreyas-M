// One city strip (DESIGN §4c) -> assets/city.svg: sky band + SHREYAS sign + the street chase of mech.mjs moved down 80 px
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Layer, rgb, mix, rng, bayer, glow, FONT, text, textWidth } from './px.mjs';
import { streetBackground } from './street-bg.mjs';
import { LOOP, path, hold, cycle, actor } from './track.mjs';
import { carFrames, ANCHORS as CAR_ANCHORS } from './sprites/car.mjs';
import { mechFrames } from './sprites/mech.mjs';
import { charFrames, shootFrames, boltLayer } from './sprites/hero-char.mjs';
import { gruntFrames, bossFrames, explosionFrames } from './sprites/villains.mjs';

const CAR_Y = 91, CAR_X = 140, SIDEWALK_Y = 97, ROAD_AV_Y = 123, GRUNT_Y = 121, BOSS_Y = 97, BOSS_X = 300;

function scale2(L) {
  const out = new Layer(L.w * 2, L.h * 2);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const p = L.get(x, y);
    if (p && p[3] > 0) {
      const a = p[3] / 255;
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) out.px(x * 2 + dx, y * 2 + dy, [p[0], p[1], p[2]], a);
    }
  }
  return out;
}

// Small layers (no outline)
const muzzleFrames = [];
{
  const f0 = new Layer(6, 5);
  for (let x = 2; x <= 3; x++) f0.px(x, 0, '#ffd84a');
  for (let x = 1; x <= 4; x++) f0.px(x, 1, '#ffd84a');
  for (let x = 0; x <= 5; x++) f0.px(x, 2, '#ffd84a');
  for (let x = 1; x <= 4; x++) f0.px(x, 3, '#ffd84a');
  for (let x = 2; x <= 3; x++) f0.px(x, 4, '#ffd84a');
  f0.px(2, 2, '#ffe6f4'); f0.px(3, 2, '#ffe6f4');
  const f1 = new Layer(6, 5);
  for (let x = 2; x <= 3; x++) f1.px(x, 1, '#ff8a3d');
  for (let x = 1; x <= 4; x++) f1.px(x, 2, '#ff8a3d');
  for (let x = 2; x <= 3; x++) f1.px(x, 3, '#ff8a3d');
  muzzleFrames.push(f0, f1);
}

const tracerLayer = new Layer(6, 1);
for (let x = 0; x < 5; x++) tracerLayer.px(x, 0, '#ffd84a');
tracerLayer.px(5, 0, '#ffe6f4');

const beamFrames = [];
{
  const f0 = new Layer(126, 3);
  for (let x = 0; x < 126; x++) { f0.px(x, 0, '#3ff0e6'); f0.px(x, 2, '#3ff0e6'); f0.px(x, 1, '#8ff6ff'); }
  const f1 = new Layer(126, 3);
  for (let x = 0; x < 126; x++) { f1.px(x, 1, '#3ff0e6'); if (x % 3 !== 0) { f1.px(x, 0, '#3ff0e6', 0.5); f1.px(x, 2, '#3ff0e6', 0.5); } }
  beamFrames.push(f0, f1);
}

const glowLayer = new Layer(70, 14);
glowLayer.rect(0, 6, 4, 4, '#ff3355', 0.35);
for (let x = 0; x <= 13; x++) {
  const rows = Math.floor(x / 5);
  const alpha = 0.22 * (1 - x / 28);
  for (let y = 7 - rows; y <= 7 + rows; y++) glowLayer.px(56 + x, y, '#ffd84a', alpha);
}

// carKeys
const carKeys = [];
carKeys.push(...path(0, 1.2, -64, CAR_Y, CAR_X, CAR_Y, { ease: 'out' }));
const bob1 = [];
for (let i = 0; ; i++) {
  const t = 2.6 + i * 0.2;
  if (t > 8.8 + 1e-9) break;
  bob1.push({ t: +t.toFixed(3), y: CAR_Y - (i % 2) });
}
carKeys.push(...bob1);
carKeys.push({ t: 9.4, x: 142, y: CAR_Y }, { t: 9.45, x: 139 }, { t: 9.5, x: 141 }, { t: 9.55, x: CAR_X });
const bob2 = [];
for (let i = 0; ; i++) {
  const t = 15.4 + i * 0.2;
  if (t >= 16.4 - 1e-9) break;
  bob2.push({ t: +t.toFixed(3), y: CAR_Y - (i % 2) });
}
carKeys.push(...bob2);
carKeys.push(...path(16.4, 17.2, CAR_X, CAR_Y, 420, CAR_Y, { ease: 'in' }));
carKeys.push({ t: 17.25, x: -64, y: CAR_Y });

const glowKeysBase = carKeys.map((k) => {
  const nk = { t: k.t };
  if (Object.prototype.hasOwnProperty.call(k, 'x')) nk.x = k.x + 2;
  if (Object.prototype.hasOwnProperty.call(k, 'y')) nk.y = k.y + 45;
  if (Object.prototype.hasOwnProperty.call(k, 'o')) nk.o = k.o;
  return nk;
});

// sequences
const carSeq = [
  ...cycle([16, 17], 0.1, 1.2),
  ...hold(2, 0.1), ...hold(3, 0.1), ...hold(4, 0.1),
  ...hold(4, 0.5),
  ...hold(3, 0.15), ...hold(2, 0.15),
  ...cycle([0, 1], 0.1, 0.5),
  ...hold(5, 0.2), ...hold(6, 0.2),
  ...hold(7, 0.2),
  ...cycle([8, 9], 0.1, 5.2),
  ...hold(7, 0.2), ...hold(6, 0.2),
  ...hold(6, 0.6), ...hold(5, 0.2), ...hold(0, 0.2), // pods retract before the door opens (door frames are lamps-down)
  ...hold(2, 0.1), ...hold(3, 0.1), ...hold(4, 0.1),
  ...hold(4, 0.1),
  ...hold(10, 0.1), ...hold(11, 0.1), ...hold(12, 0.1), ...hold(13, 0.1), ...hold(14, 0.1), ...hold(15, 0.1),
  ...hold(15, 3.4),
  ...hold(15, 0.1), ...hold(14, 0.1), ...hold(13, 0.1), ...hold(12, 0.1), ...hold(11, 0.1), ...hold(10, 0.1),
  ...hold(4, 0.2), ...hold(3, 0.1), ...hold(2, 0.1),
  ...cycle([0, 1], 0.1, 2.6),
];

const robotSeq = [
  ...hold(7, 11.0),
  ...cycle([7, 8, 9, 10], 0.3, 3.4),
  ...hold(7, 3.6),
];

const glowSeq = [...hold(0, 18)];

const avFrames = [...charFrames(), ...shootFrames()];
const avSeq = [
  ...cycle([0, 1, 2, 3], 0.3, 11.5),
  ...hold(4, 0.1), ...hold(5, 0.1),
  ...cycle([0, 1, 2, 3], 0.3, 0.7),
  ...hold(4, 0.1), ...hold(5, 0.1),
  ...cycle([0, 1, 2, 3], 0.3, 5.4),
];

const boltSeq = [...hold(0, 18)];

const g1Seq = [
  ...hold(0, 5.2),
  ...cycle([2, 3, 4, 5], 0.1, 1.6),
  ...hold(6, 0.3),
  ...hold(0, 10.9),
];
const g2Seq = [
  ...hold(0, 5.2),
  ...cycle([2, 3, 4, 5], 0.1, 3.2),
  ...hold(6, 0.2),
  ...hold(0, 9.4),
];
const g3Seq = [...hold(0, 3.0), ...cycle([2, 3, 4, 5], 0.1, 1.6), ...hold(6, 0.3), ...hold(0, 13.1)];
const e4Seq = [...hold(0, 4.6), ...hold(0, 0.1), ...hold(1, 0.1), ...hold(2, 0.1), ...hold(3, 0.1), ...hold(4, 0.1), ...hold(4, 12.9)];
const SN_X = 354, SN_Y = -18;
const snSeq = [...hold(0, 10.5), ...cycle([0, 1], 0.3, 1.3), ...hold(6, 0.2), ...hold(0, 6.0)];
const sniperBolt = new Layer(4, 2);
for (let x = 0; x < 4; x++) { sniperBolt.px(x, 0, '#ff3355'); sniperBolt.px(x, 1, '#ff3355', 0.6); }
sniperBolt.px(0, 0, '#ffe6f4');
const sbSeq = [...hold(0, 18)];
const abSeq = [...hold(0, 18)];
const e5Seq = [...hold(0, 11.8), ...hold(0, 0.1), ...hold(1, 0.1), ...hold(2, 0.1), ...hold(3, 0.1), ...hold(4, 0.1), ...hold(4, 5.7)];

const SHOTS = [3.6, 4.1, 4.6, 5.8, 6.3, 6.8, 7.4, 7.9, 8.4];
const g1x = (t) => 404 - (404 - 250) * (t - 5.2) / 1.6;
const g2x = (t) => 430 - (430 - 270) * (t - 5.2) / 3.2;
const g3x = (t) => 404 - (404 - 250) * (t - 3.0) / 1.6;

const mzSeq = [];
{
  let cursor = 0;
  for (const s of SHOTS) {
    if (s - cursor > 1e-9) mzSeq.push(...hold(1, +(s - cursor).toFixed(3)));
    mzSeq.push(...hold(0, 0.05));
    mzSeq.push(...hold(1, 0.05));
    cursor = s + 0.1;
  }
  if (18 - cursor > 1e-9) mzSeq.push(...hold(1, +(18 - cursor).toFixed(3)));
}

const trSeq = [...hold(0, 18)];

const e1Seq = [
  ...hold(0, 6.8),
  ...hold(0, 0.1), ...hold(1, 0.1), ...hold(2, 0.1), ...hold(3, 0.1), ...hold(4, 0.1),
  ...hold(4, 10.7),
];
const e2Seq = [
  ...hold(0, 8.4),
  ...hold(0, 0.1), ...hold(1, 0.1), ...hold(2, 0.1), ...hold(3, 0.1), ...hold(4, 0.1),
  ...hold(4, 9.1),
];
const e3Seq = [
  ...hold(0, 13.4),
  ...hold(0, 0.16), ...hold(1, 0.16), ...hold(2, 0.16), ...hold(3, 0.16), ...hold(4, 0.16),
  ...hold(4, 3.8),
];

const bossSeq = [
  ...hold(2, 9.0),
  ...cycle([0, 1], 0.25, 1.0),
  ...cycle([2, 3], 0.3, 1.6),
  ...hold(4, 0.2),
  ...cycle([2, 3], 0.3, 0.9),
  ...hold(4, 0.2),
  ...cycle([2, 3], 0.3, 0.3),
  ...hold(4, 0.2),
  ...hold(4, 4.6),
];

const beamSeq = [
  ...hold(0, 11.6),
  ...cycle([0, 1], 0.1, 0.2),
  ...hold(0, 1.4),
  ...cycle([0, 1], 0.1, 0.2),
  ...hold(0, 4.6),
];

// keys
const robotKeys = [{ t: 0, x: CAR_X, y: CAR_Y, o: 0 }, { t: 11.0, o: 1 }, { t: 14.4, o: 0 }];

const glowKeys = [...glowKeysBase, { t: 0, o: 0 }, { t: 2.4, o: 1 }, { t: 10.0, o: 0 }, { t: 15.4, o: 1 }, { t: 17.2, o: 0 }];

const avKeys = [
  { t: 0, x: 210, y: -40, o: 1 },
  ...path(0.5, 1.0, 210, -40, 210, SIDEWALK_Y, { fps: 12, ease: 'in' }),
  ...path(1.6, 2.0, 210, SIDEWALK_Y, 170, 95, { fps: 10, arc: 10 }),
  { t: 2.0, o: 0 },
  { t: 10.0, x: 168, y: 100, o: 1 },
  ...path(10.0, 10.4, 168, 100, 220, ROAD_AV_Y, { fps: 10, arc: 14 }),
  ...path(15.0, 15.3, 220, ROAD_AV_Y, 170, 100, { fps: 10, arc: 10 }),
  { t: 15.3, o: 0 },
  { t: 17.9, x: 210, y: -40, o: 0 },
];

const boltKeys = [
  { t: 0, x: 237, y: 137, o: 0 },
  { t: 12.45, o: 1 },
  ...path(12.45, 12.7, 237, 137, 312, 137),
  { t: 12.7, o: 0 },
];

const g1Keys = [
  { t: 0, x: 404, y: GRUNT_Y, o: 0 },
  { t: 5.2, o: 1 },
  ...path(5.2, 6.8, 404, GRUNT_Y, 250, GRUNT_Y),
  { t: 7.1, o: 0 },
];

const g2Keys = [
  { t: 0, x: 430, y: GRUNT_Y, o: 0 },
  { t: 5.2, o: 1 },
  ...path(5.2, 8.4, 430, GRUNT_Y, 270, GRUNT_Y),
  { t: 8.6, o: 0 },
];
const g3Keys = [{ t: 0, x: 404, y: GRUNT_Y, o: 0 }, { t: 3.0, o: 1 }, ...path(3.0, 4.6, 404, GRUNT_Y, 250, GRUNT_Y), { t: 4.9, o: 0 }];
const e4Keys = [{ t: 0, x: 246, y: 120, o: 0 }, { t: 4.6, o: 1 }, { t: 5.1, o: 0 }];
const snKeys = [{ t: 0, x: SN_X, y: -60, o: 0 }, { t: 10.2, o: 1 }, ...path(10.2, 10.5, SN_X, -60, SN_X, SN_Y, { ease: 'in' }), { t: 12.0, o: 0 }];
const sbKeys = [{ t: 0, x: 352, y: -4, o: 0 }, { t: 11.0, o: 1 }, ...path(11.0, 11.25, 352, -4, 196, 112), { t: 11.25, o: 0 }];
const abKeys = [{ t: 0, x: 232, y: 128, o: 0 }, { t: 11.5, o: 1 }, ...path(11.5, 11.8, 232, 128, 362, -4), { t: 11.8, o: 0 }];
const e5Keys = [{ t: 0, x: 350, y: -18, o: 0 }, { t: 11.8, o: 1 }, { t: 12.3, o: 0 }];

const mzKeys = [{ t: 0, x: 169, y: 131, o: 0 }];
for (const s of SHOTS) {
  mzKeys.push({ t: s, o: 1 });
  mzKeys.push({ t: s + 0.1, o: 0 });
}

const trKeys = [{ t: 0, x: 177, y: 133, o: 0 }];
for (const s of SHOTS) {
  const targetX = (s < 5 ? g3x(s + 0.15) : s < 7 ? g1x(s + 0.15) : g2x(s + 0.15)) + 8;
  trKeys.push({ t: s, x: 177, y: 133, o: 1 });
  trKeys.push(...path(s, s + 0.15, 177, 133, targetX, 136));
  trKeys.push({ t: s + 0.15, o: 0 });
}

const e1Keys = [{ t: 0, x: 246, y: 120, o: 0 }, { t: 6.8, o: 1 }, { t: 7.3, o: 0 }];
const e2Keys = [{ t: 0, x: 266, y: 120, o: 0 }, { t: 8.4, o: 1 }, { t: 8.9, o: 0 }];
const e3Keys = [{ t: 0, x: 292, y: 92, o: 0 }, { t: 13.4, o: 1 }, { t: 14.2, o: 0 }];

const bossKeys = [
  { t: 0, x: 404, y: BOSS_Y, o: 0 },
  { t: 9.0, o: 1 },
  ...path(9.0, 10.0, 404, BOSS_Y, BOSS_X, BOSS_Y, { fps: 10 }),
  { t: 13.6, o: 0 },
];

const beamKeys = [
  { t: 0, x: 178, y: 119, o: 0 },
  { t: 11.6, o: 1 },
  { t: 11.8, o: 0 },
  { t: 13.2, o: 1 },
  { t: 13.4, o: 0 },
];

// actors
const bg = streetBackground({ sky: false, rain: false });

const aGlow = actor('glow', [glowLayer], glowSeq, glowKeys, { frame: 0, x: CAR_X + 2, y: CAR_Y + 45, o: 1 });
const aBoss = actor('boss', bossFrames(), bossSeq, bossKeys, { frame: 2, x: 404, y: BOSS_Y, o: 0 });
const aG1 = actor('g1', gruntFrames(0), g1Seq, g1Keys, { frame: 2, x: 330, y: GRUNT_Y, o: 1 });
const aG2 = actor('g2', gruntFrames(1), g2Seq, g2Keys, { frame: 2, x: 430, y: GRUNT_Y, o: 0 });
const aE1 = actor('e1', explosionFrames(), e1Seq, e1Keys, { frame: 0, x: 246, y: 120, o: 0 });
const aE2 = actor('e2', explosionFrames(), e2Seq, e2Keys, { frame: 0, x: 266, y: 120, o: 0 });
const aCar = actor('car', carFrames(), carSeq, [{ t: 0, o: 1 }, ...carKeys, { t: 11.0, o: 0 }, { t: 14.4, o: 1 }], { frame: 8, x: CAR_X, y: CAR_Y, o: 1 });
const aRobot = actor('robot', mechFrames(), robotSeq, robotKeys, { frame: 7, x: CAR_X, y: CAR_Y, o: 0 });
const aBeam = actor('beam', beamFrames, beamSeq, beamKeys, { frame: 0, x: 178, y: 119, o: 0 });
const aTr = actor('tr', [tracerLayer], trSeq, trKeys, { frame: 0, x: 177, y: 133, o: 0 });
const aMz = actor('mz', muzzleFrames, mzSeq, mzKeys, { frame: 0, x: 169, y: 131, o: 0 });
const aAv = actor('av', avFrames, avSeq, avKeys, { frame: 0, x: 210, y: SIDEWALK_Y, o: 0 });
const aBolt = actor('bolt', [boltLayer()], boltSeq, boltKeys, { frame: 0, x: 237, y: 137, o: 0 });
const aE3 = actor('e3', explosionFrames().map(scale2), e3Seq, e3Keys, { frame: 0, x: 292, y: 92, o: 0 });
const aG3 = actor('g3', gruntFrames(0), g3Seq, g3Keys, { frame: 2, x: 404, y: GRUNT_Y, o: 0 });
const aE4 = actor('e4', explosionFrames(), e4Seq, e4Keys, { frame: 0, x: 246, y: 120, o: 0 });
const aSn = actor('sn', gruntFrames(1), snSeq, snKeys, { frame: 0, x: SN_X, y: SN_Y, o: 0 });
const aSb = actor('sb', [sniperBolt], sbSeq, sbKeys, { frame: 0, x: 352, y: -4, o: 0 });
const aAb = actor('ab', [boltLayer()], abSeq, abKeys, { frame: 0, x: 232, y: 128, o: 0 });
const aE5 = actor('e5', explosionFrames(), e5Seq, e5Keys, { frame: 0, x: 350, y: -18, o: 0 });

// ---------- sky band (DESIGN §4c) ----------
const W = 400, H = 248, DY = 80;
const C = { sky: ['#07041a','#120836','#230b4f','#3d0f5e','#661466','#9c1d6c','#c8306f'], pink: '#ff2e88', cyan: '#3ff0e6', yellow: '#ffd84a', red: '#ff3355', core: '#ffe6f4', white: '#f4ecff', rain: '#a9b6ff' };
const R = rng(11); const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const sky = new Layer(W, H);
for (let y = 0; y < H; y++) {
  const t = Math.max(0, Math.min(1, (y - DY) / (168 * 0.82))) * (C.sky.length - 1);
  const i = Math.floor(t), f = t - i;
  for (let x = 0; x < W; x++) {
    const c = f > bayer(x, y) && i + 1 < C.sky.length ? C.sky[i + 1] : C.sky[i];
    sky.px(x, y, c);
  }
}
for (let n = 0; n < 90; n++) {
  const y = Math.floor(Math.pow(R(), 2) * 150);
  sky.px(ri(0, W - 1), y, R() < 0.8 ? '#8f86d8' : C.white, R() < 0.7 ? 0.6 : 1);
}
for (let n = 0; n < 7; n++) {
  const y = ri(30, 175), x0 = ri(-40, W), len = ri(40, 140);
  for (let x = x0; x < x0 + len; x++) {
    const edge = Math.min(x - x0, x0 + len - x) / 20;
    if (bayer(x, y) < Math.min(0.55, edge)) sky.px(x, y, '#ff7ab8', 0.25);
    if (bayer(x, y + 1) < Math.min(0.3, edge)) sky.px(x, y + 1, '#ff7ab8', 0.15);
  }
}

const NAME = 'SHREYAS', S = 4, GAP = 4;
const signW = NAME.length * (5 * S + GAP) - GAP, signH = 7 * S;
const pad = 10, SW = signW + pad * 2, SH = signH + pad * 2;
const core = new Uint8Array(SW * SH);
const on = (g, i, j) => j >= 0 && j < 7 && i >= 0 && i < 5 && g[j][i] === '#';
const mark = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) core[(y + j) * SW + x + i] = 1; };
[...NAME].forEach((ch, n) => {
  const g = FONT[ch], ox = pad + n * (5 * S + GAP), oy = pad;
  for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) {
    if (!on(g, i, j)) continue;
    const cx = ox + i * S + 1, cy = oy + j * S + 1;
    mark(cx, cy, 2, 2);
    if (on(g, i + 1, j)) mark(cx, cy, S + 2, 2);
    if (on(g, i, j + 1)) mark(cx, cy, 2, S + 2);
    for (const dx of [-1, 1]) if (on(g, i + dx, j + 1) && !on(g, i + dx, j) && !on(g, i, j + 1))
      for (let k = 0; k <= S; k++) mark(cx + k * dx, cy + k, 2, 2);
  }
});
const tube = new Layer(SW, SH), halo = new Layer(SW, SH);
const edge = new Uint8Array(SW * SH);
for (let y = 1; y < SH - 1; y++) for (let x = 1; x < SW - 1; x++) {
  if (core[y * SW + x]) continue;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (core[(y + j) * SW + x + i]) edge[y * SW + x] = 1;
}
for (let p = 0; p < SW * SH; p++) {
  const x = p % SW, y = (p / SW) | 0;
  if (edge[p]) tube.px(x, y, C.pink);
  if (core[p]) tube.px(x, y, C.core);
}
glow(halo, [...core].map((v, p) => v || edge[p]), SW, SH, 0, 0, C.pink, 4, 0.75);
const signX = Math.round((W - SW) / 2), signY = 6;

const hud = new Layer(W, H);
const tag = 'HARDWARE HACKER / CODER / DESIGNER';
const tx = Math.round((W - textWidth(tag)) / 2), ty = signY + SH + 1;
hud.rect(tx - 4, ty - 3, textWidth(tag) + 8, 13, '#07041a', 0.75);
text(hud, tag, tx, ty, C.cyan);
const fx0 = Math.min(signX + 2, tx - 7), fy0 = signY + 2, fx1 = Math.max(signX + SW - 3, tx + textWidth(tag) + 6), fy1 = ty + 13;
for (const [x, y, dx, dy] of [[fx0, fy0, 1, 1], [fx1, fy0, -1, 1], [fx0, fy1, 1, -1], [fx1, fy1, -1, -1]]) {
  hud.rect(dx > 0 ? x : x - 7, y, 8, 1, C.cyan, 0.8);
  hud.rect(x, dy > 0 ? y : y - 7, 1, 8, C.cyan, 0.8);
}

function car(dir) {
  const L = new Layer(26, 6);
  const f = (x) => (dir > 0 ? x : 25 - x);
  for (let i = 0; i < 9; i++) L.px(f(17 + i), 3, C.yellow, 0.5 - i * 0.05);
  for (let i = 0; i < 12; i++) L.px(f(4 + i), 3, '#3b2a6b');
  for (let i = 0; i < 12; i++) L.px(f(4 + i), 4, '#24183f');
  for (let i = 0; i < 7; i++) L.px(f(6 + i), 2, '#5a4a96');
  L.px(f(11), 2, C.cyan); L.px(f(12), 2, C.cyan);
  L.px(f(16), 3, C.yellow);
  L.px(f(3), 3, C.red); L.px(f(2), 3, C.red, 0.5); L.px(f(1), 3, C.red, 0.25);
  L.px(f(7), 5, C.cyan, 0.6); L.px(f(13), 5, C.cyan, 0.6);
  return L;
}
const carR = car(1), carL = car(-1);

const rainL = new Layer(W, H, { wrapX: true, wrapY: true });
for (let n = 0; n < 260; n++) {
  const x = ri(0, W - 1), y = ri(0, H - 1), len = ri(3, 6), a = 0.25 + R() * 0.35;
  for (let k = 0; k < len; k++) rainL.px(x - (k >> 1), y + k, C.rain, a);
}

const imgL = (L, x = 0, y = 0, cls = '') => `<image${cls ? ` class="${cls}"` : ''} x="${x}" y="${y}" width="${L.w}" height="${L.h}" href="${L.uri()}"/>`;

const css = [
  'image{image-rendering:pixelated;image-rendering:crisp-edges}',
  bg.css,
  '.carA{animation:carA 9s steps(440) infinite}@keyframes carA{from{transform:translate(-30px,34px)}to{transform:translate(410px,28px)}}',
  '.carB{animation:carB 6s steps(264) infinite}@keyframes carB{from{transform:translate(410px,60px)}to{transform:translate(-30px,64px)}}',
  '.rainc{animation:rainc .45s steps(9) infinite}@keyframes rainc{from{transform:translate(0,0)}to{transform:translate(-124px,248px)}}',
  '.halo{animation:flick 6s infinite}.tube{animation:flick2 6s infinite}@keyframes flick{0%,100%{opacity:.95}12%{opacity:.95}12.5%{opacity:.15}13.5%{opacity:.9}14%{opacity:.2}15%{opacity:.95}61%{opacity:.85}61.6%{opacity:.25}62.4%{opacity:.95}}@keyframes flick2{0%,100%{opacity:1}12.5%{opacity:1}13%{opacity:.45}13.5%{opacity:1}14%{opacity:.5}15%{opacity:1}}',
  aGlow.css,
  aBoss.css,
  aG1.css,
  aG2.css,
  aE1.css,
  aE2.css,
  aCar.css,
  aRobot.css,
  aBeam.css,
  aTr.css,
  aMz.css,
  aAv.css,
  aBolt.css,
  aE3.css,
  aG3.css, aE4.css, aSn.css, aSb.css, aAb.css, aE5.css,
  '',
].join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="1000" height="620" role="img" shape-rendering="crispEdges" aria-label="Pixel-art cyberpunk city strip at night in the rain under a neon sign reading SHREYAS, hardware hacker, coder, designer. A hacker jumps into a wedge supercar and drives past project towers with neon corporate signs, turrets blast three cyberpsychos, a boss blocks the road, a sniper drops onto a rooftop sign, the car transforms into a robot and both fight side by side, then fold up and drive off">` +
  `<style>${css}</style>` +
  `<defs>${bg.defs}</defs>` +
  imgL(sky) +
  `<g class="carA">${imgL(carR)}</g><g class="carB">${imgL(carL)}</g>` +
  `<g transform="translate(0 ${DY})">` +
  bg.back +
  aGlow.svg + aSn.svg + aE5.svg + aG3.svg + aE4.svg + aBoss.svg + aG1.svg + aG2.svg + aE1.svg + aE2.svg + aCar.svg + aRobot.svg + aBeam.svg + aTr.svg + aMz.svg + aAv.svg + aBolt.svg + aSb.svg + aAb.svg + aE3.svg +
  bg.front +
  `</g>` +
  imgL(halo, signX, signY, 'halo') + imgL(tube, signX, signY, 'tube') + imgL(hud) +
  `<g class="rainc">${[0, W].map((x) => [-H, 0].map((y) => imgL(rainL, x, y)).join('')).join('')}</g>` +
  `</svg>`;

const out = fileURLToPath(new URL('../../assets/city.svg', import.meta.url));
writeFileSync(out, svg);
console.log('WROTE assets/city.svg', Math.round(svg.length / 1024) + ' KB');
