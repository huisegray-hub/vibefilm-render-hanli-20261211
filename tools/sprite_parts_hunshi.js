// 魂殿黑袍人 手画像素部件。帧 56 宽 × 120 高，脚底点 [28,118]——比萧炎高一大截（压迫感）。
// 造型：尖顶大兜帽，帽洞里全黑看不见脸，只有两点幽绿眼光；黑色宽袖长袍，袖口、前襟一道暗银边；袍摆下沿碎成布条，散成黑雾。
// 黑雾和眼光是后期层（post）：不描边、半透明（8 位色），盖在描边之后。光从左上来。
// 色带：袍 L M G g（冷紫黑）  暗银边 O R r  帽洞 V  眼光 E e  手（死白）H S s m  雾 X Y Z（半透明）  眼光晕 q
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');

const W = 56, H = 120, FOOT = [28, 118];
const PAL = {
  K: '#0c0812',
  L: '#4c4560', M: '#2f2a3e', G: '#1f1b2c', g: '#130f1c',
  O: '#7a7290', R: '#4e4862', r: '#332e44',
  V: '#030206', E: '#a6ffbe', e: '#3fd776', q: '#3fd77655',
  H: '#d6d0de', S: '#a69eb6', s: '#746c88', m: '#4a4460',
  X: '#16101fdd', Y: '#1a1426a0', Z: '#1e182c5a',
};
const RAMPS = ['LMGg', 'ORr', 'HSsm', 'V', 'Ee'];
const DARKER = { L: 'M', M: 'G', G: 'g', O: 'R', R: 'r', H: 'S', S: 's', s: 'm' };
const parts = {};
// 确定的伪随机（禁 Math.random）
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// ── 袍料一行：左两格亮、右两格暗；folds 是褶线相对位置（0..1）；seam 是前襟线（绝对 x） ──
function band(y, xl, xr, folds = [], seam = null, trimLeft = false) {
  let s = '';
  const w = xr - xl + 1;
  for (let x = xl; x <= xr; x++) {
    const u = (x - xl + 0.5) / w;
    let c = 'M';
    if (x < xl + 2) c = 'L';
    else if (x === xr) c = 'g';
    else if (x >= xr - 2) c = 'G';
    else if (folds.some((f) => Math.abs(u - f) <= 0.5 / w)) c = 'G';
    else if (folds.some((f) => Math.abs(u - f + 1 / w) <= 0.5 / w) && u < 0.55) c = 'L';
    if (seam != null && x === seam) c = 'g';
    if (seam != null && trimLeft && x === seam - 1) c = 'O';
    s += c;
  }
  return `${y}:${xl} ${s}`;
}
// 袍摆碎布条：每列下沿高低不一（锯齿 3-2-1 台阶），x 依列做确定的偏移
const TATTER = [0, 1, 3, 4, 3, 1, 0, 2, 4, 5, 4, 2];
const hemY = (x, y1, ph = 0) => y1 - TATTER[((x + ph) % TATTER.length + TATTER.length) % TATTER.length];
function skirt(y0, y1, top, bot, folds, seamAt, sway = 0) {
  const out = [];
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / (y1 - y0), xl = Math.round(top[0] + (bot[0] - top[0]) * t), xr = Math.round(top[1] + (bot[1] - top[1]) * t);
    const dx = sway ? Math.round(Math.max(0, y - (y1 - 22)) / 7) * sway : 0;
    const seam = seamAt == null ? null : Math.round(seamAt(t));
    const line = band(y, xl, xr, folds, seam, true);
    const s = line.split(' ')[1].split('').map((c, i) => (y > hemY(xl + i, y1, sway * 3) ? '.' : y >= hemY(xl + i, y1, sway * 3) - 1 && c !== '.' ? 'r' : c)).join('');
    out.push(`${y}:${xl + dx} ${s}`);
  }
  return unspeck(out);
}
// 去掉碎布条锯齿边上孤立的单个像素（上下左右都空）
function unspeck(lines) {
  const px = new Set();
  for (const l of lines) { const [y, r] = l.split(':'); const [x0, s] = r.split(' '); [...s].forEach((c, i) => { if (c !== '.') px.add(`${+x0 + i},${y}`); }); }
  const has = (x, y) => px.has(`${x},${y}`);
  return lines.map((l) => {
    const [y, r] = l.split(':'); const [x0, s] = r.split(' ');
    return `${y}:${x0} ` + [...s].map((c, i) => { const x = +x0 + i, yy = +y; return c !== '.' && !has(x - 1, yy) && !has(x + 1, yy) && !has(x, yy - 1) && !has(x, yy + 1) ? '.' : c; }).join('');
  });
}

// ════════════ 兜帽 ════════════
// 正面：x17..39；帽洞 V 全黑，眼光在后期层
parts.hoodF = G(17, 4, `
  ..........LMg..........
  .........LMMGg.........
  ........LLMMGGg........
  .......LLMMMMGGg.......
  ......LLMMMMMMGGg......
  .....LLMMMMMMMMGGg.....
  ....LLMMMMMMMMMMGGg....
  ...LLMMMMMMMMMMMMGGg...
  ...LMMMMMGGGGGMMMMGg...
  ..LLMMMMGgVVVgGMMMGGg..
  ..LMMMMGgVVVVVgGMMMGg..
  ..LMMMGgVVVVVVVgGMMGg..
  .LLMMMGVVVVVVVVVGMMGGg.
  .LMMMGgVVVVVVVVVgGMMGg.
  .LMMMGVVVVVVVVVVVGMMGg.
  .LMMMGVVVVVVVVVVVGMMGg.
  .LMMMGVVVVVVVVVVVGMMGg.
  .LMMMGVVVVVVVVVVVGMMGg.
  .LMMMGgVVVVVVVVVgGMMGg.
  .LMMMMGVVVVVVVVVGMMMGg.
  LLMMMMGgVVVVVVVgGMMMGGg
  LMMMMMMGgVVVVVgGMMMMMGg
  LMMMMMMMGgVVVgGMMMMMMGg
  LMMMMMMMMGGgGGMMMMMMMGg
  LMMMMMMMMMMGMMMMMMMMMGg
`);
parts.eyesF = ['19:24 qq|30 qq', '20:23 qEEq|29 qEEq', '21:24 ee|30 ee', '22:24 q|31 q'];
// 3/4（朝画面左）：帽洞偏左，近眼大一点
parts.hoodQ = G(17, 4, `
  .........LMg...........
  ........LMMGg..........
  .......LLMMGGg.........
  ......LLMMMMGGg........
  .....LLMMMMMMGGg.......
  ....LLMMMMMMMMGGg......
  ...LLMMMMMMMMMMGGg.....
  ..LLMMMMMMMMMMMMGGg....
  ..LMMMGGGGGMMMMMMGGg...
  .LLMMGgVVVgGMMMMMMGGg..
  .LMMGgVVVVVgGMMMMMMGg..
  .LMGgVVVVVVVgGMMMMMGg..
  .LMGVVVVVVVVVGMMMMMGGg.
  LLMGVVVVVVVVVgGMMMMMGg.
  LMMGVVVVVVVVVVGMMMMMGg.
  LMMGVVVVVVVVVVGMMMMMGg.
  LMMGVVVVVVVVVVGMMMMMGg.
  LMMGVVVVVVVVVVGMMMMMGg.
  LMMGgVVVVVVVVgGMMMMMGg.
  LMMMGVVVVVVVVGMMMMMMGg.
  LLMMGgVVVVVVgGMMMMMMGGg
  LMMMMGgVVVVgGMMMMMMMMGg
  LMMMMMGgVVgGMMMMMMMMMGg
  LMMMMMMGGgGMMMMMMMMMMGg
  LMMMMMMMMGMMMMMMMMMMMGg
`);
parts.eyesQ = ['19:22 qq|28 qq', '20:22 Eq|27 qEEq', '21:22 e|28 ee', '22:28 q'];
// 侧面（朝画面左）：帽檐往前探，帽洞只露一条
parts.hoodS = G(17, 4, `
  ............LMg........
  ...........LMMGg.......
  ..........LLMMGGg......
  .........LLMMMMGGg.....
  ........LLMMMMMMGGg....
  .......LLMMMMMMMMGGg...
  ......LLMMMMMMMMMMGGg..
  .....LLMMMMMMMMMMMMGGg.
  ....LLMMMMMMMMMMMMMMGg.
  ...LLMMMMMMMMMMMMMMMGg.
  ..LLMMGGMMMMMMMMMMMMGGg
  .LLMGgVVGMMMMMMMMMMMMGg
  .LMGgVVVVGMMMMMMMMMMMGg
  LLMGVVVVVGMMMMMMMMMMMGg
  LMGVVVVVVGMMMMMMMMMMMGg
  LMGVVVVVVGMMMMMMMMMMMGg
  LMGVVVVVVGMMMMMMMMMMMGg
  LMGVVVVVVGMMMMMMMMMMMGg
  LMGgVVVVVGMMMMMMMMMMMGg
  LMMGVVVVGMMMMMMMMMMMMGg
  LLMGgVVVGMMMMMMMMMMMMGg
  .LMMGgVGMMMMMMMMMMMMMGg
  .LMMMGGMMMMMMMMMMMMMMGg
  .LMMMMMMMMMMMMMMMMMMMGg
  ..LMMMMMMMMMMMMMMMMMMGg
`);
parts.eyesS = ['19:19 qq', '20:18 qEq', '21:19 e', '22:19 q'];
// 背面：整块兜帽，中间一道背缝
parts.hoodB = G(17, 4, `
  ..........LMg..........
  .........LMMGg.........
  ........LLMMGGg........
  .......LLMMMMGGg.......
  ......LLMMMMMMGGg......
  .....LLMMMMMMMMGGg.....
  ....LLMMMMMMMMMMGGg....
  ...LLMMMMMMMMMMMMGGg...
  ...LMMMMMMMMMMMMMMGg...
  ..LLMMMMMMMGMMMMMMGGg..
  ..LMMMMMMMMGMMMMMMMGg..
  ..LMMMMMMMMGMMMMMMMGg..
  .LLMMMMMMMMGMMMMMMMGGg.
  .LMMMMMMMMMGMMMMMMMMGg.
  .LMMMMMMMMMGMMMMMMMMGg.
  .LMMMMMMMMMGMMMMMMMMGg.
  .LMMMMMMMMMGMMMMMMMMGg.
  .LMMMMMMMMMGMMMMMMMMGg.
  .LMMMMMMMMMGMMMMMMMMGg.
  .LMMMMMMMMMGMMMMMMMMGg.
  LLMMMMMMMMMGMMMMMMMMGGg
  LMMMMMMMMMMGMMMMMMMMMGg
  LMMMMMMMMMMGMMMMMMMMMGg
  LMMMMMMMMMMGMMMMMMMMMGg
  LMMMMMMMMMMGMMMMMMMMMGg
`);

// ════════════ 袍身 ════════════
function core(x0, x1, seam, folds, back = false) {
  // 肩（y29..35 一路变宽）+ 两袖之间露出的前身（y36..84）+ 腰间暗银带扣
  const out = [band(29, x0 + 4, x1 - 4), band(30, x0 + 2, x1 - 2), band(31, x0 + 1, x1 - 1), ...[32, 33, 34, 35].map((y) => band(y, x0, x1))];
  for (let y = 36; y <= 84; y++) out.push(back ? band(y, x0 + 4, x1 - 4, [...folds, 0.5]) : band(y, x0 + 4, x1 - 4, folds, seam, true));
  const sx = x0 + 4, sw = x1 - x0 - 7;
  out.push(`58:${sx} ${'R'.repeat(sw - 2)}rr`, `59:${sx} ${'r'.repeat(sw - 2)}gg`, ...(back ? [] : [`58:${seam - 1} OO`, `59:${seam - 1} Or`]));
  return out;
}
function sleeve(y0, y1, top, bot, folds) {
  const out = [];
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / (y1 - y0), xl = Math.round(top[0] + (bot[0] - top[0]) * t), xr = Math.round(top[1] + (bot[1] - top[1]) * t);
    if (y >= y1 - 1) out.push(`${y}:${xl} O${'R'.repeat(xr - xl - 1)}r`);
    else out.push(band(y, xl, xr, folds));
  }
  // 袖口：里面黑洞洞的，看不见手
  const [xl, xr] = bot;
  out.push(`${y1 + 1}:${xl} g${'V'.repeat(xr - xl - 1)}g`, `${y1 + 2}:${xl + 1} g${'V'.repeat(xr - xl - 3)}g`, `${y1 + 3}:${xl + 2} ${'g'.repeat(xr - xl - 3)}`);
  return out;
}
// 黑雾（后期层）：越靠中间、越靠地面越浓；ph 让雾翻动
function mist(y0, y1, xl, xr, ph = 0, k = 1) {
  const out = [], cx = (xl + xr) / 2, hw = (xr - xl) / 2;
  for (let y = y0; y <= y1; y++) {
    let s = '';
    for (let x = xl; x <= xr; x++) {
      const c = Math.abs(x - cx) / hw, t = (y - y0) / Math.max(1, y1 - y0);
      const pr = (0.25 + 0.85 * t - c * 0.75) * k, h = 0.6 * hash(Math.floor((x + ph * 7) / 2), Math.floor((y + ph * 3) / 2)) + 0.4 * hash(x + ph * 7, y + ph * 3);
      s += h < pr * 0.45 ? 'X' : h < pr * 0.8 ? 'Y' : h < pr * 1.1 ? 'Z' : '.';
    }
    out.push(`${y}:${xl} ${s}`);
  }
  return out;
}
const clipX = (part) => part.map((l) => {
  const m = /^(\d+):(.*)$/.exec(l);
  return m[1] + ':' + m[2].split('|').map((seg) => {
    const mm = /^\s*(-?\d+)\s(.*)$/.exec(seg); let x = +mm[1], s = mm[2];
    if (x < 0) { s = s.slice(-x); x = 0; }
    if (x + s.length > W) s = s.slice(0, Math.max(0, W - x));
    return `${x} ${s || '.'}`;
  }).join('|');
});

// 披肩：兜帽下沿垂到肩上的一圈短斗篷，下沿圆，盖住肩线，免得帽子像一个方块搁在身体上
const MANTLE_HW = [12, 13, 14, 15, 16, 16, 17, 17, 17, 16, 14, 10];
const mantle = (cx, k = 1, seam = true) => MANTLE_HW.map((hw, i) => {
  const h = Math.round(hw * k), xl = cx - h, xr = cx + h - 1;
  return band(27 + i, xl, xr, [0.22, 0.78], seam ? cx : null);
});

// 正面
parts.mantleF = mantle(28);
parts.mantleQ = mantle(26);
parts.mantleS = mantle(29, 0.8, false);
parts.mantleB = mantle(28, 1, false);
parts.coreF = core(13, 43, 28, [0.3, 0.72]);
parts.skirtF = skirt(85, 114, [14, 42], [9, 47], [0.2, 0.36, 0.62, 0.8], () => 28);
parts.skirtF_s1 = skirt(85, 114, [14, 42], [9, 47], [0.2, 0.36, 0.62, 0.8], () => 28, 1);
parts.skirtF_s2 = skirt(85, 114, [14, 42], [9, 47], [0.2, 0.36, 0.62, 0.8], () => 28, -1);
parts.sleeveLF = sleeve(31, 81, [12, 18], [9, 19], [0.55]);
parts.sleeveRF = mirror(parts.sleeveLF, W, DARKER);
parts.mistF = clipX(mist(100, 119, 4, 52));
parts.mistF1 = clipX(mist(99, 119, 5, 53, 1));
parts.mistF2 = clipX(mist(99, 119, 3, 51, 2));
// 3/4（朝画面左）
parts.coreQ = core(12, 42, 24, [0.25, 0.7]);
parts.skirtQ = skirt(85, 114, [13, 41], [8, 46], [0.18, 0.4, 0.64, 0.82], (t) => 24 - 2 * t);
parts.sleeveLQ = sleeve(31, 81, [12, 17], [10, 17], [0.6]);
parts.sleeveRQ = recolor(sleeve(31, 81, [37, 44], [37, 47], [0.5]), DARKER);
parts.mistQ = clipX(mist(100, 119, 3, 51, 3));
// 侧面（朝画面左）：前身在左，袖子垂在身侧中间
parts.coreS = [band(29, 21, 35), band(30, 20, 36), band(31, 19, 37), ...rep(32, 35, '').map((l, i) => band(32 + i, 19, 37)),
  ...Array.from({ length: 49 }, (_, i) => band(36 + i, 19, 37, [0.35, 0.75])), '58:19 RRRRRRRRRRRRRRRrrr', '59:19 rrrrrrrrrrrrrrrggg'];
parts.skirtS = skirt(85, 114, [18, 38], [12, 44], [0.3, 0.55, 0.78], null);
parts.sleeveS = sleeve(31, 83, [23, 31], [22, 33], [0.45]);
parts.mistS = clipX(mist(100, 119, 6, 54, 4));
// 背面
parts.coreB = core(13, 43, 28, [0.3, 0.72], true);
parts.skirtB = skirt(85, 114, [14, 42], [9, 47], [0.22, 0.5, 0.78], null);
parts.mistB = parts.mistF;

// ════════════ 动作部件 ════════════
// 从黑雾里走出（侧面 4 帧）：雾面以下的身体被抹掉（'_'），雾面参差；雾团跟着人往前涌
const cutBelow = (cut) => {
  const out = [];
  for (let y = cut - 3; y < H; y++) {
    const segs = [];
    for (let x = 0; x < W; x++) if (y >= cut + TATTER[(x * 5) % TATTER.length] - 2) segs.push(x);
    if (segs.length) out.push(`${y}:0 ${Array.from({ length: W }, (_, x) => (segs.includes(x) ? '_' : '.')).join('')}`);
  }
  return out;
};
const EMERGE = [[44, 10, 1.5], [66, 7, 1.35], [88, 4, 1.2], [200, 1, 1]];
EMERGE.forEach(([cut, dx, k], i) => {
  parts['cut' + i] = cutBelow(cut);
  parts['mistE' + i] = clipX(mist(Math.min(cut - 8, 100), 119, 2 + dx, 55, 10 + i, k));
});
// 抬一根手指弹人（3/4，远臂朝画面左抬起）
parts.armQ_f0 = G(4, 31, `
  ..........LLM...
  .........LLMMG..
  ........LLMMMG..
  ........LMMMMG..
  .......LLMMMMG..
  .......LMMMMGg..
  ......LLMMMMGg..
  ......LMMMMMGg..
  .....LLMMMMGg...
  .....LMMMMMGg...
  ....LLMMMMGGg...
  ...OORMMMMGGg...
  ...ORRMMMMMGg...
  ...rrLMMMMMGGg..
  ....LMMMMMMMGGg.
  ....LMMMMMMMMGg.
  ....MMMMMMMMMGg.
  .....MMMMMMMGGg.
  .....GMMMMMGGg..
  ......GGMMGGg...
  .......gggg.....
`);
parts.handQ_f0 = G(3, 40, `
  .HS.
  HSSs
  SmSs
  .ss.
`);
parts.armQ_f1 = G(1, 29, `
  ..............LLM...
  ............LLLMMG..
  ..........LLLMMMMG..
  ........LLLMMMMMGg..
  ......LLLMMMMMMGGg..
  ....OORMMMMMMMGGg...
  ....ORRMMMMMMGGg....
  ....rrLMMMMMGGgg....
  .....LMMMMMMMGGg....
  .....LMMMMMMMMGg....
  ......MMMMMMMMGg....
  ......MMMMMMMGGg....
  .......GMMMMGGg.....
  ........GGGGgg......
  .........ggg........
`);
// 竖起食指（指节分明的死白手）
parts.handQ_f1 = G(1, 27, `
  .H..
  .H..
  .HS.
  HSSs
  SmSs
  Smss
  .ss.
`);
// 弹：食指往前一弹，指尖一道绿光（后期层）
parts.handQ_f2 = G(0, 30, `
  HHS...
  .HSSs.
  .SmSs.
  .Smss.
  ..ss..
`);
parts.flickFx = ['27:0 q', '28:1 qE', '29:0 qEq', '30:0 E', '31:0 q', '33:1 q', '34:0 q'];

// ════════════ 帧（没有脸：帽洞全黑，眼光是后期层）════════════
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const P = (p, dx = 0, dy = 0) => ({ p, dx, dy });
const F = (view, layers, post) => ({ view, layers, post, faces: false });
const frames = {
  idleF: F('F', [L('coreF'), L('skirtF'), L('sleeveLF', 0, 0, true), L('sleeveRF', 0, 0, true), L('mantleF', 0, 0, true), L('hoodF', 0, 0, true)], [P('mistF'), P('eyesF')]),
  idleQ: F('Q', [L('sleeveLQ'), L('coreQ'), L('skirtQ'), L('mantleQ', 0, 0, true), L('hoodQ', 0, 0, true), L('sleeveRQ', 0, 0, true)], [P('mistQ'), P('eyesQ')]),
  idleS: F('S', [L('coreS'), L('skirtS'), L('mantleS', 0, 0, true), L('hoodS', 0, 0, true), L('sleeveS', 0, 0, true)], [P('mistS'), P('eyesS')]),
  idleB: F('B', [L('coreB'), L('skirtB'), L('sleeveLF', 0, 0, true), L('sleeveRF', 0, 0, true), L('mantleB', 0, 0, true), L('hoodB', 0, 0, true)], [P('mistB')]),
};
EMERGE.forEach(([cut, dx], i) => {
  frames['emergeS' + i] = F('S', [L('coreS', dx), L('skirtS', dx), L('mantleS', dx, 0, true), L('hoodS', dx, 0, true), L('sleeveS', dx, 0, true), L('cut' + i)], [P('mistE' + i), P('eyesS', dx)]);
});
const qBody = [L('coreQ'), L('skirtQ'), L('mantleQ', 0, 0, true), L('hoodQ', 0, 0, true), L('sleeveRQ', 0, 0, true)];
frames.flickQ0 = F('Q', [...qBody, L('armQ_f0', 0, 0, true), L('handQ_f0')], [P('mistQ'), P('eyesQ')]);
frames.flickQ1 = F('Q', [...qBody, L('armQ_f1', 0, 0, true), L('handQ_f1')], [P('mistQ'), P('eyesQ')]);
frames.flickQ2 = F('Q', [...qBody, L('armQ_f1', 0, 0, true), L('handQ_f2')], [P('mistQ'), P('eyesQ'), P('flickFx')]);
frames.swayF0 = F('F', [L('coreF'), L('skirtF_s1'), L('sleeveLF', 0, 0, true), L('sleeveRF', 0, 0, true), L('mantleF', 0, 0, true), L('hoodF', 0, 0, true)], [P('mistF1'), P('eyesF')]);
frames.swayF1 = F('F', [L('coreF'), L('skirtF_s2'), L('sleeveLF', 0, 0, true), L('sleeveRF', 0, 0, true), L('mantleF', 0, 0, true), L('hoodF', 0, 0, true)], [P('mistF2'), P('eyesF')]);
const LABELS = { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧', idleB: '站·背', emergeS0: '出雾1', emergeS1: '出雾2', emergeS2: '出雾3', emergeS3: '出雾4',
  flickQ0: '抬手', flickQ1: '竖指', flickQ2: '弹指', swayF0: '袍摆飘1', swayF1: '袍摆飘2' };
const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  emerge: { seq: [[0.25, 'emergeS0'], [0.5, 'emergeS1'], [0.75, 'emergeS2'], [1, 'emergeS3']] },
  flick: { seq: [[0.35, 'flickQ0'], [0.75, 'flickQ1'], [1, 'flickQ2']] },
  sway: { seq: [[0.5, 'swayF0'], [1, 'swayF1']], loop: true },
};
const ANCHORS = { head: [12, 0, 32, 34] };
module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE: 'K', parts, frames, ACTS, FACES: {}, LABELS, ANCHORS };
