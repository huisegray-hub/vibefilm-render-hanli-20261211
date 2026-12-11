// 魂殿殿主（五星斗圣）手画像素部件。帧 64 宽 × 134 高，脚底点 [32,132]（比 hunshi 的 56×120 再高大一号，肩更宽）。
// 造型：hunshi 的黑袍兜帽底子，加金边——兜帽洞口一圈金边、尖齿披肩金下沿、金腰带、前襟两道金边、金袖口、下摆金边；胸前魂殿金纹（环中一只竖瞳）。
// 帽洞里全黑没有脸，只有一双红眼（表情 = 眼光开合：neutral 睁、angry 眯成斜缝、shock 瞪圆、closed 闭成暗线）。
// 袍摆下沿碎成布条散进黑雾（雾是后期层，半透明，不描边）。手是死灰色、指节分明的长手。光从左上来。
// 色带：袍 l L M G g（冷紫黑）  金 Y O o Q  帽洞 V  眼 E e q  手 H S s m  袖衬 r X  雾 x y z（半透明）
'use strict';
const { G, rep, mirror, shift, recolor } = require('./sprite_lib.js');
const C = require('./sprite_parts_xiaoyan_common.js');

const W = 64, H = 134, FOOT = [32, 132];
const PAL = {
  K: '#09060e',
  l: '#5e5676', L: '#40395a', M: '#2a253c', G: '#1b1729', g: '#100d19',
  Y: '#ffeaa0', O: '#dcaa3e', o: '#9a6a26', Q: '#553514',
  V: '#030205', E: '#ffd6c8', e: '#ff2e2e', q: '#5c0a16',
  H: '#d3cbd9', S: '#a59cb3', s: '#736a86', m: '#4a4360',
  r: '#5a1022', X: '#2c0812',
  x: '#140e1ce0', y: '#19122498', z: '#1d16294e',
  c: '#ff3a3a66', d: '#ff6a5a33',
};
const RAMPS = ['lLMGg', 'YOoQ', 'HSsm', 'rX', 'V', 'Eeq'];
const ROBE = 'lLMGg';
const DARKER = { l: 'L', L: 'M', M: 'G', G: 'g', Y: 'O', O: 'o', o: 'Q', H: 'S', S: 's', s: 'm', r: 'X' };
const far = (p) => recolor(p, DARKER);
const parts = {};
const lerp = (a, b, t) => a + (b - a) * t;
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const fill = (y0, y1, fn, ch = 'M') => { const o = []; for (let y = y0; y <= y1; y++) { const r = fn(y); if (r && r[1] >= r[0]) o.push(`${y}:${r[0]} ${ch.repeat(r[1] - r[0] + 1)}`); } return o; };
const edgeMap = (part, fn) => {   // fn(x, y, ch, has) → 新字符或 undefined
  const m = C.toMap(part), o = new Map(m), has = (x, y) => m.has(`${x},${y}`);
  for (const [k, ch] of m) { const [x, y] = k.split(',').map(Number); const v = fn(x, y, ch, has); if (v) o.set(k, v); }
  return C.fromMap(o);
};

// ════════════ 兜帽 ════════════
// pk 帽尖 x，oc 帽洞中心 x，ow 帽洞宽度比例。帽洞一圈金边（受光侧亮），洞里全黑。
const OPEN = { 11: 1.5, 12: 3, 13: 4.5, 14: 5.5, 15: 6.5, 16: 6.5, 17: 6.5, 18: 6.5, 19: 6.5, 20: 6.5, 21: 6.5, 22: 6.5, 23: 6.5, 24: 6.5, 25: 6, 26: 5.5, 27: 4.5, 28: 3.5, 29: 2.5, 30: 1.5 };
function hood(pk, oc, ow, front = 0) {
  const m = new Map(), y0 = 8;
  for (let t = 0; t <= 33; t++) {
    const y = y0 + t, hw = Math.min(14, 1 + t * 1.15) + (t > 27 ? (t - 27) * 0.5 : 0);
    const cx = lerp(pk, (oc + pk) / 2 + front * 0.3, Math.min(1, t / 16));
    const xl = cx - hw - (t > 10 ? front * Math.min(1, (t - 10) / 8) : 0);
    for (let x = Math.floor(xl); x <= Math.ceil(cx + hw); x++) if (x + 0.5 >= xl && x + 0.5 <= cx + hw) m.set(`${x},${y}`, 'M');
  }
  let p = C.relight(C.fromMap(m), ROBE, { lit: 0.3, dark: 0.28, hi: [[8, 16, 0.5]] });
  p = C.marks(p, ROBE, C.creases([pk - 2, 12, pk - 9, 38, 'L'], [pk + 4, 14, pk + 9, 38, null], [pk, 9, pk - 1, 14, 'L']));
  const mm = C.toMap(p);
  for (const [t, hw0] of Object.entries(OPEN)) {
    const y = y0 + +t, hw = hw0 * ow;
    for (let x = Math.floor(oc - hw); x <= Math.ceil(oc + hw); x++) if (Math.abs(x + 0.5 - oc) <= hw) mm.set(`${x},${y}`, 'V');
  }
  // 金边：挨着帽洞的一圈
  const out = new Map(mm);
  for (const [k, ch] of mm) {
    if (ch === 'V') continue;
    const [x, y] = k.split(',').map(Number);
    const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => mm.get(`${x + a},${y + b}`) === 'V');
    if (nb) out.set(k, x < oc - 1 ? (y < y0 + 20 ? 'Y' : 'O') : x < oc + 2 ? 'O' : 'o');
  }
  return C.fromMap(out);
}
parts.hoodF = hood(31.5, 31.5, 1);
parts.hoodQ = hood(32.5, 28.5, 0.85, 1);
parts.hoodS = hood(34, 24.5, 0.5, 4);

// ════════════ 眼光（表情）════════════
const FF = {
  neutral: ['.qqq....qqq.', 'qeEeq..qeEeq', '.qeq....qeq.'],
  angry: ['.q........q.', 'qeEq....qEeq', '.qeEq..qEeq.'],
  shock: ['.qeq....qeq.', 'qeEeq..qeEeq', 'qeEeq..qeEeq', '.qeq....qeq.'],
  closed: ['............', '.qqq....qqq.', '............'],
};
const FQ = {
  neutral: ['.qq....qqq.', 'qeEq..qeEeq', '.qe....qeq.'],
  angry: ['.q.......q.', 'qeE....qEeq', '.qeE..qEeq.'],
  shock: ['.qe....qeq.', 'qeEq..qeEeq', 'qeEq..qeEeq', '.qe....qeq.'],
  closed: ['...........', '.qq....qqq.', '...........'],
};
const FS = {
  neutral: ['.qq.', 'qeEq', '.qe.'],
  angry: ['....', 'qeEq', '.qeE'],
  shock: ['.qe.', 'qeEq', 'qeEq', '.qe.'],
  closed: ['....', '.qq.', '....'],
};
const FACES = { F: { set: {} }, Q: { set: {} }, S: { set: {} } };
for (const [k, v] of Object.entries(FF)) FACES.F.set[k] = G(26, 26, v.join('\n'));
for (const [k, v] of Object.entries(FQ)) FACES.Q.set[k] = G(23, 26, v.join('\n'));
for (const [k, v] of Object.entries(FS)) FACES.S.set[k] = G(21, 26, v.join('\n'));

// ════════════ 披肩：尖齿下沿，金边 ════════════
function cape(cx, hw, yTop, yBot, teeth = 7) {
  const m = new Map();
  for (let y = yTop; y <= yBot; y++) for (let x = Math.floor(cx - hw); x < cx + hw; x++) {
    const u = (x + 0.5 - cx) / hw, au = Math.abs(u);
    if (au > 1) continue;
    const yStart = yTop + (au > 0.45 ? Math.round((au - 0.45) * 12) : 0);
    const saw = Math.abs(((u + 1) * teeth / 2) % 1 - 0.5) * 2;          // 0 齿尖 → 1 齿缝
    const bot = Math.round(yBot - au * 4 - saw * 4);
    if (y < yStart || y > bot) continue;
    m.set(`${x},${y}`, 'M');
  }
  let p = C.relight(C.fromMap(m), ROBE, { lit: 0.32, dark: 0.28, hi: [[yTop, yTop + 4, 0.45]] });
  p = edgeMap(p, (x, y, ch, has) => (!has(x, y + 1) ? (x < cx ? 'O' : 'o') : !has(x, y + 2) ? (x < cx ? 'Y' : 'O') : undefined));
  return p;
}
parts.capeF = cape(32, 21, 37, 53);
parts.capeQ = shift(cape(31, 21, 37, 53), -1);
parts.capeS = cape(31, 15, 37, 52, 5);

// ════════════ 袍身 · 正面 ════════════
const HEM = 122;
const TAT = [0, 2, 4, 5, 3, 1, 0, 2, 5, 6, 4, 2, 1, 3];
function robe(top, bot, xs, opts = {}) {   // xs(y) → [xl, xr]；下沿碎布条
  const ph = opts.ph || 0, sway = opts.sway || 0;
  const m = new Map();
  for (let y = top; y <= bot; y++) {
    let [xl, xr] = xs(y);
    const dx = sway ? Math.round(Math.max(0, y - (bot - 30)) / 8) * sway : 0;
    for (let x = xl; x <= xr; x++) {
      const cut = bot - TAT[((x + ph) % TAT.length + TAT.length) % TAT.length];
      if (y > cut) continue;
      m.set(`${x + dx},${y}`, 'M');
    }
  }
  return C.clean(C.fromMap(m));
}
const skirtXF = (y) => { const t = (y - 70) / (HEM - 70); return [Math.round(lerp(20, 9, Math.pow(t, 0.85))), Math.round(lerp(43, 54, Math.pow(t, 0.85)))]; };
const torsoF = C.block([[38, 38, 23, 40], [39, 39, 19, 44], [40, 41, 16, 47], [42, 50, 15, 48], [51, 60, 18, 45], [61, 69, 20, 43]], 'M');
function bodyFront(sk, dxs = 0) {
  let p = C.merge(torsoF, sk);
  p = C.relight(p, ROBE, { lit: 0.3, dark: 0.3, row: (y) => (y >= 74 && y <= 76 ? 1 : 0) });
  p = C.marks(p, ROBE, C.creases([22, 78, 15, 118, 'L'], [26, 78, 22, 118, 'L'], [38, 78, 42, 118, 'L'], [41, 80, 49, 118, null], [19, 56, 21, 68, null], [44, 56, 42, 68, null]));
  // 碎布条上沿一道暗：布条边
  p = edgeMap(p, (x, y, ch, has) => (y > 100 && !has(x, y + 1) && ROBE.includes(ch) ? 'g' : undefined));
  // 下摆金边直接染在袍料上，袍摆飘的时候金边跟着走
  return edgeMap(p, (x, y, ch, has) => (y === 108 ? (has(x - 1, y) ? (has(x + 1, y) ? 'O' : 'o') : 'Y') : y === 109 ? (has(x + 1, y) ? 'o' : 'Q') : undefined));
}
parts.bodyF = bodyFront(robe(70, HEM, skirtXF));
parts.bodyF1 = bodyFront(robe(70, HEM, skirtXF, { sway: 1, ph: 3 }));
parts.bodyF2 = bodyFront(robe(70, HEM, skirtXF, { sway: -1, ph: 7 }));
parts.bodyF3 = bodyFront(robe(70, HEM, skirtXF, { ph: 10 }));
// 前襟：两道金边从披肩下一直到下摆，中间露出更黑的里袍
const placket = (cx, y0, y1, spread) => { const o = []; for (let y = y0; y <= y1; y++) { const w = Math.round(lerp(1, spread, (y - y0) / (y1 - y0))); o.push(`${y}:${Math.round(cx) - w - 1} Y${'g'.repeat(w * 2)}o`); } return o; };
parts.placketF = placket(32, 70, 112, 3);
// 金腰带 + 魂殿扣
parts.beltF = ['66:20 YYOOOOOOOOOOOOOOOOOOOOOo', '67:20 OOOOOOOOOOOOOOOOOOOOOOoQ', '68:20 ooooooooooooooooooooooQQ', '69:20 QQQQQQQQQQQQQQQQQQQQQQQQ',
  '65:29 YOOOOo', '66:28 YOqeqOo', '67:28 OoeEeoQ', '68:28 ooqeqQQ', '69:29 oQQQQQ'];
// 下摆金边（碎布条之上）
parts.hemF = (() => { const o = []; for (const [y, ch, ch2] of [[108, 'Y', 'O'], [109, 'o', 'Q']]) { const [xl, xr] = skirtXF(y); o.push(`${y}:${xl} ${ch}${ch2.repeat(xr - xl - 1)}${ch2 === 'O' ? 'o' : 'Q'}`); } return o; })();
// 胸前魂殿金纹：金环里一只竖瞳，上下各一枚尖
parts.sigilF = G(26, 53, `
  .....YO.....
  ...YOooOo...
  ..OoGGGGoo..
  .OoGGqqGGoQ.
  YoGGqeEqGGoQ
  OoGGqEeqGGoQ
  .ooGGqqGGoQ.
  ..ooGGGGoQ..
  ...ooQQoQ...
  .....oQ.....
  .....Q......
`);// 大袖（正面）：肩顶垂下往下放宽，金袖口，袖里暗红衬
function sleeve(top, xl0, xr0, xl1, xr1, cuff) {
  const out = [];
  for (let y = top; y <= cuff + 3; y++) {
    const t = (y - top) / (cuff + 3 - top), xl = Math.round(lerp(xl0, xl1, Math.pow(t, 0.8))), xr = Math.round(lerp(xr0, xr1, t));
    const r = y === top ? [xl + 2, xr - 1] : y === top + 1 ? [xl + 1, xr] : [xl, xr];
    out.push(`${y}:${r[0]} ${'M'.repeat(r[1] - r[0] + 1)}`);
  }
  return out;
}
const cuffRows = (y, xl, xr) => [`${y}:${xl} Y${'O'.repeat(xr - xl - 1)}o`, `${y + 1}:${xl} ${'o'.repeat(xr - xl)}Q`, `${y + 2}:${xl + 1} ${'r'.repeat(xr - xl - 2)}X`, `${y + 3}:${xl + 2} ${'X'.repeat(xr - xl - 4)}`];
parts.sleeveLF = C.merge(C.marks(C.relight(sleeve(40, 14, 21, 8, 23, 86), ROBE, { lit: 0.38, dark: 0.3, hi: [[40, 44, 0.6]] }), ROBE,
  C.creases([16, 52, 11, 84, 'L'], [19, 56, 18, 84, 'L'], [22, 64, 22, 85, null])), cuffRows(86, 8, 23));
parts.sleeveRF = mirror(parts.sleeveLF, W, DARKER);
// 死灰长手（正面下垂）：指节分明，四指分开，指尖尖
parts.handLF = G(12, 90, `
  .HSSs..
  HSSSSss
  HSSSSSs
  SmSmSsm
  SmSmSs.
  SmSmSs.
  SmSmSs.
  .s.s.s.
`);
parts.handRF = mirror(parts.handLF, W, { H: 'S', S: 's', s: 'm' });

// ════════════ 黑雾（后期层）════════════
function mist(y0, y1, xl, xr, ph = 0, k = 1) {
  const out = [], cx = (xl + xr) / 2, hw = (xr - xl) / 2;
  for (let y = y0; y <= y1; y++) {
    let s = '';
    for (let x = xl; x <= xr; x++) {
      const c = Math.abs(x - cx) / hw, t = (y - y0) / Math.max(1, y1 - y0);
      const pr = (0.25 + 0.85 * t - c * 0.75) * k, h = 0.6 * hash(Math.floor((x + ph * 7) / 2), Math.floor((y + ph * 3) / 2)) + 0.4 * hash(x + ph * 7, y + ph * 3);
      s += h < pr * 0.45 ? 'x' : h < pr * 0.8 ? 'y' : h < pr * 1.1 ? 'z' : '.';
    }
    out.push(`${y}:${xl} ${s}`);
  }
  return out.map((l) => { const m = /^(\d+):(-?\d+) (.*)$/.exec(l); let x = +m[2], s = m[3]; if (x < 0) { s = s.slice(-x); x = 0; } if (x + s.length > W) s = s.slice(0, W - x); return `${m[1]}:${x} ${s || '.'}`; });
}
parts.mistF = mist(112, 133, 3, 60, 0);
parts.mistQ = mist(112, 133, 2, 59, 3);
parts.mistS = mist(112, 133, 6, 62, 4);
// 悬浮：雾被吸起来、离地，变薄
parts.mistUp1 = mist(106, 126, 8, 55, 1, 0.8);
parts.mistUp2 = mist(105, 125, 7, 56, 2, 0.8);
parts.mistUp3 = mist(106, 126, 9, 54, 5, 0.8);

// ════════════ 3/4（朝画面左）════════════
const skirtXQ = (y) => { const t = (y - 70) / (HEM - 70); return [Math.round(lerp(19, 7, Math.pow(t, 0.85))), Math.round(lerp(42, 53, Math.pow(t, 0.85)))]; };
parts.bodyQ = (() => {
  let p = C.merge(shift(torsoF, -1), robe(70, HEM, skirtXQ, { ph: 5 }));
  p = C.relight(p, ROBE, { lit: 0.28, dark: 0.32, row: (y) => (y >= 74 && y <= 76 ? 1 : 0) });
  p = C.marks(p, ROBE, C.creases([20, 78, 13, 118, 'L'], [25, 78, 21, 118, 'L'], [36, 78, 40, 118, 'L'], [40, 80, 48, 118, null]));
  return edgeMap(p, (x, y, ch, has) => (y > 100 && !has(x, y + 1) && ROBE.includes(ch) ? 'g' : undefined));
})();
parts.placketQ = placket(28, 70, 112, 3);
parts.beltQ = shift(parts.beltF, -2).map((l) => l);
parts.beltQ = C.merge(['66:18 YYOOOOOOOOOOOOOOOOOOOOOo', '67:18 OOOOOOOOOOOOOOOOOOOOOOoQ', '68:18 ooooooooooooooooooooooQQ', '69:18 QQQQQQQQQQQQQQQQQQQQQQQQ'],
  ['65:25 YOOOOo', '66:24 YOqeqOo', '67:24 OoeEeoQ', '68:24 ooqeqQQ', '69:25 oQQQQQ']);
parts.hemQ = (() => { const o = []; for (const [y, a, b, c] of [[108, 'Y', 'O', 'o'], [109, 'o', 'Q', 'Q']]) { const [xl, xr] = skirtXQ(y); o.push(`${y}:${xl} ${a}${b.repeat(xr - xl - 1)}${c}`); } return o; })();
parts.sigilQ = shift(parts.sigilF, -4);
parts.sleeveLQ = C.merge(C.marks(C.relight(sleeve(41, 13, 19, 9, 20, 86), ROBE, { lit: 0.45, dark: 0.2, hi: [[41, 44, 0.6]] }), ROBE, C.creases([12, 54, 10, 84, 'L'])), cuffRows(86, 9, 20));
parts.sleeveRQ = C.merge(C.marks(C.relight(sleeve(40, 38, 46, 37, 52, 86), ROBE, { lit: 0.3, dark: 0.3, shift: 1, hi: [[40, 43, 0.5]] }), ROBE,
  C.creases([42, 52, 41, 84, 'L'], [46, 58, 48, 84, 'L'])), far(cuffRows(86, 37, 52)));
parts.handLQ = G(10, 90, `
  .HSs.
  HSSSs
  SmSms
  SmSms
  SmSms
  .s.s.
`);
parts.handRQ = far(G(41, 90, `
  .HSSs.
  HSSSSs
  SSSSSs
  SmSmSs
  SmSmSs
  SmSmSs
  .s.s..
`));

// ════════════ 侧面（朝画面左）════════════
const skirtXS = (y) => { const t = (y - 70) / (HEM - 70); return [Math.round(lerp(22, 12, Math.pow(t, 0.9))), Math.round(lerp(41, 54, Math.pow(t, 0.8)))]; };
function bodySide(o = {}) {
  let p = C.merge(C.block([[38, 38, 26, 37], [39, 40, 23, 40], [41, 50, 21, 42], [51, 60, 21, 41], [61, 69, 22, 40]], 'M'), robe(70, HEM, skirtXS, o));
  p = C.relight(p, ROBE, { lit: 0.3, dark: 0.3, row: (y) => (y >= 74 && y <= 76 ? 1 : 0) });
  p = C.marks(p, ROBE, C.creases([24, 78, 16, 118, 'L'], [31, 78, 30, 118, 'L'], [37, 78, 44, 118, null], [22, 46, 22, 60, null]));
  return edgeMap(p, (x, y, ch, has) => (y > 100 && !has(x, y + 1) && ROBE.includes(ch) ? 'g' : undefined));
}
parts.bodyS = bodySide({ ph: 2 });
parts.bodyS_lean = bodySide({ ph: 6, sway: 1 });   // 出掌：袍摆被带向后
parts.placketS = (() => { const o = []; for (let y = 70; y <= 112; y++) { const [xl] = skirtXS(Math.max(70, y)); o.push(`${y}:${xl} O`); } return o; })();
parts.beltS = ['66:22 YYOOOOOOOOOOOOOOOOo', '67:22 OOOOOOOOOOOOOOOOOoQ', '68:22 ooooooooooooooooooQ', '69:22 QQQQQQQQQQQQQQQQQQQ', '65:20 YOOo', '66:19 YOqeO', '67:19 OeEeo', '68:19 oqeqQ', '69:20 oQQQ'];
parts.hemS = (() => { const o = []; for (const [y, a, b, c] of [[108, 'Y', 'O', 'o'], [109, 'o', 'Q', 'Q']]) { const [xl, xr] = skirtXS(y); o.push(`${y}:${xl} ${a}${b.repeat(xr - xl - 1)}${c}`); } return o; })();
parts.sleeveS = C.merge(C.marks(C.relight(sleeve(40, 27, 36, 23, 40, 86), ROBE, { lit: 0.38, dark: 0.3, hi: [[40, 44, 0.6]] }), ROBE, C.creases([29, 52, 26, 84, 'L'], [34, 56, 35, 84, 'L'])), cuffRows(86, 23, 40));
parts.handS = G(28, 90, `
  .HSs..
  HSSSs.
  HSSSss
  SmSms.
  SmSms.
  SmSms.
  .s.s..
`);

// ════════════ 出掌（侧面 2 帧）════════════
// 圆柱袖 + 小臂下垂下来的一片大袖，袖口金边沿前沿
function armSleeve(pts, r, drape) {
  const arm = C.tube(pts, r, ROBE, { t0: 0.4, t1: -0.1, t2: -0.55 });
  const [d0, d1, xa0, xa1, xb0, xb1] = drape;
  const dr = fill(d0, d1, (y) => { const t = (y - d0) / (d1 - d0); return [Math.round(lerp(xa0, xa1, t * t)), Math.round(lerp(xb0, xb1, t) - (t > 0.7 ? (t - 0.7) * 22 : 0))]; });
  let p = C.merge(C.relight(dr, ROBE, { lit: 0.34, dark: 0.3 }), arm);
  p = C.marks(p, ROBE, C.creases([xa0 + 5, d0 + 4, xa1 + 4, d1 - 2, 'L'], [xb0 - 3, d0 + 2, xb1 - 4, d1 - 4, null]));
  const front = Math.min(...pts.map((q) => q[0]));
  return edgeMap(p, (x, y, ch, has) => (y >= d0 - 2 && !has(x - 1, y) && x < front + 8 ? (y < d0 + 5 ? 'Y' : 'O') : y >= d0 + 2 && !has(x, y + 1) && x < front + 10 ? 'o' : undefined));
}
// 0 蓄力：手收到胸前，掌心朝前，掌里一团暗红魂火
parts.palmArm0 = armSleeve([[33, 44], [38, 53], [27, 56]], [4, 3.8, 3.6], [56, 68, 27, 29, 35, 33]);
parts.palmHand0 = G(18, 49, `
  ..S.S..
  .HSmSmS
  HSmSmSm
  HSmSmSm
  HSSSSSS
  HSSSSSs
  .SSSSs.
  ..sss..
`);
parts.palmFx0 = ['50:16 c', '51:15 cd', '52:14 dcc', '53:14 dcc', '54:15 cd', '55:16 c'];
// 1 出掌：整条胳膊平推向前（画面左），五指张开立掌
parts.palmArm1 = armSleeve([[32, 44], [22, 46], [11, 47]], [4, 3.6, 3.4], [46, 66, 9, 14, 24, 23]);
parts.palmHand1 = G(1, 38, `
  .S.S.S..
  .SmSmSm.
  HSmSmSmS
  HSmSmSmS.S
  HSSSSSSSSs
  HSSSSSSSs.
  HSSSSSSs..
  .SSSSSSs..
  ..sSSss...
`);
parts.palmFx1 = ['39:0 c', '40:0 dc', '41:0 dcc', '42:0 cc', '43:0 dc', '44:0 c', '46:0 d'];
// 远臂：垂在身后，只露袖子外沿
parts.palmFar = far(C.relight(sleeve(41, 34, 40, 36, 45, 80), ROBE, { lit: 0.3, dark: 0.3 }));

// ════════════ 帧 ════════════
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const P = (p, dx = 0, dy = 0) => ({ p, dx, dy });
const fr = (view, layers, post, o = {}) => Object.assign({ view, layers, post, faces: true }, o);
const front = (body, dy = 0) => [L(body, 0, dy), L('placketF', 0, dy), L('sigilF', 0, dy), L('beltF', 0, dy, true), L('hoodF', 0, dy, true),
  L('sleeveLF', 0, dy, true), L('sleeveRF', 0, dy, true), L('capeF', 0, dy, true), L('handLF', 0, dy), L('handRF', 0, dy)];
const frames = {};
frames.idleF = fr('F', front('bodyF'), [P('mistF')]);
frames.idleQ = fr('Q', [L('sleeveLQ'), L('handLQ'), L('bodyQ'), L('placketQ'), L('hemQ'), L('sigilQ'), L('beltQ', 0, 0, true), L('hoodQ', 0, 0, true), L('sleeveRQ', 0, 0, true),
  L('capeQ', 0, 0, true), L('handRQ')], [P('mistQ')]);
frames.idleS = fr('S', [L('bodyS'), L('placketS'), L('hemS'), L('beltS', 0, 0, true), L('hoodS', 0, 0, true), L('sleeveS', 0, 0, true), L('capeS', 0, 0, true), L('handS')], [P('mistS')]);
const WIDE = { w: 80, ox: 16, foot: [48, 132] };
frames.palmS0 = fr('S', [L('palmFar'), L('bodyS'), L('placketS'), L('hemS'), L('beltS', 0, 0, true), L('hoodS', 0, 0, true), L('capeS', 0, 0, true), L('palmArm0', 0, 0, true), L('palmHand0')],
  [P('mistS', 16), P('palmFx0', 16)], Object.assign({ exprs: ['angry', 'neutral'] }, WIDE));
frames.palmS1 = fr('S', [L('palmFar'), L('bodyS_lean'), L('placketS'), L('hemS'), L('beltS', 0, 0, true), L('hoodS', 0, 0, true), L('capeS', 0, 0, true), L('palmArm1', 0, 0, true), L('palmHand1')],
  [P('mistS', 18), P('palmFx1', 16)], Object.assign({ exprs: ['angry', 'neutral', 'shock'] }, WIDE));
// 悬浮（正面 3 帧循环）：离地 5–7 格上下浮，袍摆碎布条左右飘，雾被吸离地面
const FLOAT = [['bodyF1', -6, 'mistUp1'], ['bodyF2', -8, 'mistUp2'], ['bodyF3', -7, 'mistUp3']];
FLOAT.forEach(([b, dy, m], i) => { frames['floatF' + i] = fr('F', front(b, dy), [P(m, 0, dy + 6)], { faceDy: dy }); });
const LABELS = { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧', palmS0: '出掌·蓄', palmS1: '出掌·推', floatF0: '悬浮1', floatF1: '悬浮2', floatF2: '悬浮3' };
const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  palm: { seq: [[0.4, 'palmS0'], [1, 'palmS1']] },
  float: { seq: [[0.34, 'floatF0'], [0.67, 'floatF1'], [1, 'floatF2']], loop: true },
};
const ANCHORS = { head: [14, 4, 36, 40] };
module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE: 'K', parts, frames, ACTS, FACES, LABELS, ANCHORS };
