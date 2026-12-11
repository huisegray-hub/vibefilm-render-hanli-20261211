// 萧家少女（族人·女，约 14–16 岁）手画像素部件。帧 48 × 96，脚底点 [24,94]；比少年矮 2 格（头顶、肩都低 2 行）。
// 衣着：交领短襦（上衣）+ 高腰系带 + 百褶长裙到脚面，裙下露一点绣鞋尖。三种发型：双丫髻 / 高马尾 / 披发插簪。
// 手臂、动作手臂沿用 crowdM 的窄袖手画部件（整体下移 2 行），头、脸、裙子是这里单独画的。
// 变体：上衣 8 色 × 裙 5 色 × 镶边 4 色 × 发型 3 种，排成 8 组 v0..v7。模板色：上衣 L M G g、镶边/腰带 O R r q、裙 A C E F。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');
const M = require('./sprite_parts_crowdM.js');
const { ramp4, expand, lean, leanHead, DARKER, CHARS } = M.lib;

const W = 48, H = 96, FOOT = [24, 94];
const PAL = {
  K: '#1a1020',
  W: '#f4eee6', w: '#cbc2c8', v: '#8f8596',
  T: '#7a3a4a', D: '#52283a', d: '#331828',                    // 绣鞋（暗红缎面）
  H: '#ffe6cc', S: '#f3c19e', s: '#cf8c6a', m: '#9a5044',      // 皮肤（比少年白一点）
  a: '#6e6890', h: '#463f60', B: '#26203c', b: '#120e1c',
  e: '#ffffff', p: '#cfc6da', x: '#6a1a2c',
};
const RAMPS = ['Wwv', 'TDd', 'HSs', 'mm', 'ahBb', 'epp'];

const JACKETS = { 桃粉: '#bf7480', 湖蓝: '#5a84a6', 鹅黄: '#c4a456', 浅紫: '#8e78a8', 豆绿: '#6c966c', 月白: '#a4abb8', 杏红: '#c06a54', 青碧: '#4c8a84' };
const SKIRTS = { 藏青: '#3e4a72', 月白: '#b2aebc', 深红: '#8a2e3e', 褐: '#6e5040', 墨绿: '#395a48' };
const TRIMS = { 白边: '#ddd4c8', 黑边: '#2f2a38', 红边: '#a8383e', 金边: '#c4964a' };
const VDEF = [
  { jacket: '桃粉', skirt: '藏青', trim: '白边', hair: 'A', name: '桃粉·双丫髻' },
  { jacket: '湖蓝', skirt: '月白', trim: '黑边', hair: 'B', name: '湖蓝·马尾' },
  { jacket: '鹅黄', skirt: '深红', trim: '红边', hair: 'C', name: '鹅黄·披发' },
  { jacket: '浅紫', skirt: '藏青', trim: '金边', hair: 'B', name: '浅紫·马尾' },
  { jacket: '豆绿', skirt: '褐', trim: '白边', hair: 'A', name: '豆绿·双丫髻' },
  { jacket: '月白', skirt: '深红', trim: '金边', hair: 'C', name: '月白·披发' },
  { jacket: '杏红', skirt: '墨绿', trim: '金边', hair: 'A', name: '杏红·双丫髻' },
  { jacket: '青碧', skirt: '月白', trim: '红边', hair: 'B', name: '青碧·马尾' },
];
// 三个色槽各自分配字符：v0 用模板字符，后面的颜色用 CHARS 里的字符
{
  let ci = 0;
  const slots = [['jacket', JACKETS, 'LMGg'], ['skirt', SKIRTS, 'ACEF'], ['trim', TRIMS, 'ORrq']];
  const tables = {};
  for (const [slot, colors, tmpl] of slots) {
    tables[slot] = {};
    Object.keys(colors).forEach((name) => {
      const r = ramp4(colors[name]), map = {};
      const isTmpl = name === VDEF[0][slot];
      for (let i = 0; i < 4; i++) { const ch = isTmpl ? tmpl[i] : CHARS[ci++]; map[tmpl[i]] = ch; PAL[ch] = r[i]; }
      tables[slot][name] = map; RAMPS.push(Object.values(map).join(''));
    });
  }
  VDEF.forEach((v) => { v.map = Object.assign({}, tables.jacket[v.jacket], tables.skirt[v.skirt], tables.trim[v.trim]); });
}

const parts = {};
const D2 = (p) => shift(p, 0, 2);   // crowdM 的部件下移 2 行

// ════════════ 头 ════════════
// 正面 x15..32、y3..25；脸块 x17..30、y16..24。两侧鬓发垂到下巴，不露耳朵。
const F_LOW = `
  hBHSSbbSSSSbbSSsBb
  hBHSSSSSSSSSSSSsBb
  hBHSbBBSSSSBBbSsBb
  hBHSSebSSSSebSSsBb
  hBHSSSSSSSSSSSSsBb
  hB.SSSSSSsSSSSs.Bb
  hB.SSSSSmmSSSSs.Bb
  hb..SSSSSSSSSs..bb
  .b.....sSSss.....b`;
const F_TOP = {
  A: `
  ..hBBb......hBBb..
  .haBBBb....hBBBBb.
  .hBBBBb....hBBBBb.
  ..ORRr......ORRr..
  ...hhaaBBBBBBbb...
  ..haaaBBBBBBBBBb..
  .haahBBBBBBBBBBBb.
  .hahBBBBBBBBBBBBb.
  hhaBBBBBBBBBBBBBBb
  hBBBBBBhBBBBBBBBBb
  hBBBBBhBBhBBBBBBBb
  hBBBBhBSBBhBSBBBBb
  hBBhSSSSSSSSSShBBb
  hBBHSSSSSSSSSSSsBb`,
  B: `
  ..........hBBb....
  .........hBBBBb...
  ........ORRrBBb...
  .....hhaBBBBbBBb..
  ...hhaaBBBBBBbBb..
  ..haaaBBBBBBBBBbb.
  .haahBBBBBBBBBBBb.
  .hahBBBBBBBBBBBBb.
  hhaBBBBBBBBBBBBBBb
  hBBBBBBhBBBBBBBBBb
  hBBBBBhBBhBBBBBBBb
  hBBBBhBSBBhBSBBBBb
  hBBhSSSSSSSSSShBBb
  hBBHSSSSSSSSSSSsBb`,
  C: `
  ..................
  ..................
  .......hhBBb......
  .....hhaaBBBBb....
  ...hhaaaBBBBBBb...
  ..haaahBBBBBBBBb..
  .haahBBBBBBBBBBBb.
  .hahBBBBBBBBBBBBb.
  hhaBBBBBBhBBBBBBBb
  hBBBBBBBhBBBBBBBBb
  hBBBBBBhSBBBBBBBBb
  hBBBBBhSSSBBBBBBBb
  hBBBBhSSSSSBBBBBBb
  hBBBhSSSSSSSSBBBBb`,
};
// 发簪（披发款）：左上一朵小花
const PIN_F = ['10:16 OR', '11:15 ORRr', '12:16 rq'];
for (const k of 'ABC') parts['headF_' + k] = [...G(15, 3, F_TOP[k] + F_LOW), ...(k === 'C' ? PIN_F : [])];
// 脑后的头发（画在身体前面那层之前，被身体挡住一部分）
parts.backF_A = [];
parts.backF_B = ['9:33 Bb', '10:33 BBb', ...rep(11, 26, '33 hBb'), '27:33 Bb', '28:34 b'];
parts.backF_C = [...rep(24, 33, '14 hBB|31 BBb'), '34:14 hB|32 Bb', '35:15 b|32 b'];

// 3/4（朝画面左）：脸块 x17..26；后脑头发盖住耳朵
const Q_LOW = `
  ..HSbbSSbbSSBBBBb.
  ..HSSSSSSSSSBBBBb.
  ..HbBSSbBBSSsBBBb.
  ..HebSSebSSSsBBBb.
  ..SSSSSSSSSsBBBBb.
  .SSSsSSSSSssBBBb..
  ..SSmSSSSSs.BBBb..
  ...SSSSSss..BBb...
  ....sSSs....Bb....`;
const Q_TOP = {
  A: `
  ...hBBb.....hBBb..
  ..haBBBb...hBBBBb.
  ..hBBBBb...hBBBBb.
  ...ORRr.....ORRr..
  ....hhaaBBBBBBbb..
  ...haaaBBBBBBBBBb.
  ..haahBBBBBBBBBBBb
  .hahBBBBBBBBBBBBBb
  .haBBBBBBBBBBBBBBb
  .hBBBBBhBBBBBBBBBb
  .hBBBBhBBhBBBBBBBb
  .hBBBhBSBBhBBBBBBb
  ..hBhSSSSSShBBBBBb
  ..HSSSSSSSSSBBBBBb`,
  B: `
  ...........hBBb...
  ..........hBBBBb..
  .........ORRrBBBb.
  .....hhaBBBBbBBBBb
  ...hhaaBBBBBBbBBBb
  ..haaaBBBBBBBBBBBb
  ..haahBBBBBBBBBBBb
  .hahBBBBBBBBBBBBBb
  .haBBBBBBBBBBBBBBb
  .hBBBBBhBBBBBBBBBb
  .hBBBBhBBhBBBBBBBb
  .hBBBhBSBBhBBBBBBb
  ..hBhSSSSSShBBBBBb
  ..HSSSSSSSSSBBBBBb`,
  C: `
  ..................
  ..................
  ......hhBBBb......
  ....hhaaBBBBBb....
  ...haaaBBBBBBBb...
  ..haahBBBBBBBBBBb.
  .haahBBBBBBBBBBBBb
  .hahBBBBBBBBBBBBBb
  .haBBBBBhBBBBBBBBb
  .hBBBBBhBBBBBBBBBb
  .hBBBBhSBBBBBBBBBb
  .hBBBhSSSBBBBBBBBb
  ..hBhSSSSSBBBBBBBb
  ..HSSSSSSSSBBBBBBb`,
};
const PIN_Q = ['9:28 OR', '10:27 ORRr', '11:28 rq'];
for (const k of 'ABC') parts['headQ_' + k] = [...G(15, 3, Q_TOP[k] + Q_LOW), ...(k === 'C' ? PIN_Q : [])];
parts.backQ_A = [];
parts.backQ_B = ['8:33 BBb', '9:33 hBBb', ...rep(10, 20, '33 hBBb'), ...rep(21, 28, '33 hBb'), '29:33 hb', '30:34 b'];
parts.backQ_C = [...rep(22, 33, '27 hBBBBb'), '34:28 hBBb', '35:29 bb'];

// 侧面（朝画面左）：脸块 x17..22
const S_LOW = `
  ..HSbbSSSBBBBBBb..
  ..HSSSSSSBBBBBBb..
  ..SbBBSSSsBBBBBb..
  ..SebSSSssBBBBBb..
  .SSSSSSSsBBBBBb...
  SSSSSSSssBBBBBb...
  .sSmSSSssBBBBb....
  ..SSSSssBBBBb.....
  ...ssss.BBBb......`;
const S_TOP = {
  A: `
  ........hBBb.hBB..
  .......haBBBbhBBBb
  .......hBBBBbhBBBb
  ........ORRr.ORRr.
  ......hhaBBBBBBbb.
  .....haaaBBBBBBBBb
  ....haahBBBBBBBBBb
  ...hahBBBBBBBBBBBb
  ..haBBBBBBBBBBBBBb
  ..hBBBBBBBBBBBBBBb
  ..hBBBhBBBBBBBBBBb
  ..hBBhBSBBBBBBBBBb
  ..hBhSSSSBBBBBBBBb
  ..HSSSSSSSBBBBBBb.`,
  B: `
  ..................
  ...........hBBb...
  .........hhBBBBb..
  ......hhaaBBBBORRr
  .....haaaBBBBBBBBb
  ....haahBBBBBBBBBb
  ....haahBBBBBBBBBb
  ...hahBBBBBBBBBBBb
  ..haBBBBBBBBBBBBBb
  ..hBBBBBBBBBBBBBBb
  ..hBBBhBBBBBBBBBBb
  ..hBBhBSBBBBBBBBBb
  ..hBhSSSSBBBBBBBBb
  ..HSSSSSSSBBBBBBb.`,
  C: `
  ..................
  ..................
  ........hhBBb.....
  ......hhaaBBBBb...
  ....hhaaaBBBBBBb..
  ...haaahBBBBBBBBb.
  ..haahBBBBBBBBBBBb
  ..hahBBBBBBBBBBBBb
  ..haBBBBBBBBBBBBBb
  ..hBBBBBBBBBBBBBBb
  ..hBBBhBBBBBBBBBBb
  ..hBBhSSBBBBBBBBBb
  ..hBhSSSSBBBBBBBBb
  ..HSSSSSSSBBBBBBb.`,
};
const PIN_S = ['9:29 OR', '10:28 ORRr', '11:29 rq'];
for (const k of 'ABC') parts['headS_' + k] = [...G(15, 3, S_TOP[k] + S_LOW), ...(k === 'C' ? PIN_S : [])];
parts.backS_A = [];
parts.backS_B = ['6:33 Bb', '7:33 BBb', '8:34 BBb', ...rep(9, 18, '34 hBBb'), ...rep(19, 27, '33 hBBb'), '28:33 hBb', '29:33 Bb', '30:34 b'];
parts.backS_C = [...rep(22, 35, '25 hBBBBBb'), '36:26 hBBBb', '37:27 bbb'];

// ════════════ 身体 ════════════
// 百褶长裙：每行给左右边界（从腰到脚面线性外扩），褶线按比例分布，所以越往下越散开。左边受光，右边两格暗。
function skirt(y0, y1, top, bot, np) {
  const out = [];
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / (y1 - y0), x0 = Math.round(top[0] + (bot[0] - top[0]) * t), x1 = Math.round(top[1] + (bot[1] - top[1]) * t);
    const w = x1 - x0 + 1; let s = '';
    // 褶线位置：腰到脚面各自成一条直的斜线（按比例取整），线左边一格是受光的褶面
    const lines = Array.from({ length: np - 1 }, (_, k) => Math.round(((k + 1) / np) * (w - 1)));
    for (let i = 0; i < w; i++) {
      let c = 'C';
      if (i < 2) c = 'A';
      else if (i === w - 1) c = 'F';
      else if (i >= w - 3) c = 'E';
      else if (lines.includes(i)) c = 'E';
      else if (lines.includes(i + 1) && i / w < 0.6) c = 'A';
      s += c;
    }
    if (y >= y1 - 1) s = s.split('').map((c, i) => (y === y1 - 1 ? (i < 3 ? 'O' : i >= w - 2 ? 'r' : 'R') : (i >= w - 3 ? 'q' : 'r'))).join('');
    out.push(`${y}:${x0} ${s}`);
  }
  return out;
}
const torsoTop = (p) => D2(rows(p, 24, 36));
parts.torsoF = [...torsoTop(M.parts.torsoF), '39:16 OOORRRRRRRRRRRrr', '40:16 ORRRRRRRRRRRRRrq', '41:16 rrrrrrrrrrrrrrqq'];
parts.skirtF = skirt(42, 89, [16, 31], [12, 35], 7);
parts.shoesF = ['90:17 TDDd|26 TDDd', '91:16 TTDDDd|26 TDDDDd', '92:16 wwwwwv|26 wwwwwv'];
parts.legsF = [...parts.skirtF, ...parts.shoesF];
parts.knotF = ['39:20 OR', '40:19 ORRr', '41:19 Rrrq', ...rep(42, 55, '19 Rr|22 rq'), '56:19 Rr|22 q', '57:19 rq'];
parts.bodyF = [...parts.torsoF, ...parts.legsF];

parts.torsoQ = [...torsoTop(M.parts.torsoQ), '39:15 OOORRRRRRRRRRRrr', '40:15 ORRRRRRRRRRRRRrq', '41:15 rrrrrrrrrrrrrrqq'];
parts.skirtQ = skirt(42, 89, [15, 30], [10, 33], 7);
parts.shoesQ = ['90:15 TTDDd|24 TDDDd', '91:13 TTDDDDd|22 TTDDDDd', '92:13 wwwwwwv|22 wwwwwwv'];
parts.legsQ = [...parts.skirtQ, ...parts.shoesQ];
parts.knotQ = shift(parts.knotF, -2);
parts.bodyQ = [...parts.torsoQ, ...parts.legsQ];

parts.torsoS = [...torsoTop(M.parts.torsoS), '39:18 OOORRRRRRRrr', '40:18 ORRRRRRRRRrq', '41:18 rrrrrrrrrrqq'];
parts.skirtS = skirt(42, 89, [18, 29], [14, 32], 5);
parts.shoesS = ['90:15 TTDDDd|23 Ddd', '91:14 TTDDDDDDdd', '92:14 wwwwwwwwvv'];
parts.legsS = [...parts.skirtS, ...parts.shoesS];
parts.knotS = ['39:16 OR', '40:16 ORr', '41:16 Rrq', ...rep(42, 54, '16 Rr'), '55:16 rq'];
parts.bodyS = [...parts.torsoS, ...parts.legsS];

// 手臂和动作手臂：沿用 crowdM（窄袖），整体下移 2 行
for (const n of ['armRF', 'handRF', 'armLF', 'handLF', 'armRQ', 'handRQ', 'armLQ', 'handLQ', 'armS', 'handS',
  'armRF_belly', 'handRF_belly', 'armLF_belly', 'handLF_belly', 'armLF_fling', 'handLF_fling',
  'armRF_up', 'handRF_open', 'armLF_up', 'handLF_open', 'sweatF',
  'armRQ_point0', 'handRQ_point0', 'armRQ_point1', 'handRQ_point1', 'armLQ_belly', 'handLQ_belly',
  'armLQ_bow', 'handsQ_bow', 'armRQ_bow']) parts[n] = D2(M.parts[n]);
// 鞠躬：腰（y45）以上往前俯
const LEAN = { b0: [45, 3, 0.86], b1: [45, 7, 0.66] };
for (const [n, [pv, dx, sq]] of Object.entries(LEAN)) {
  for (const p of ['torsoQ', 'armLQ_bow', 'handsQ_bow', 'armRQ_bow', 'knotQ']) parts[p + '_' + n] = lean(parts[p], pv, dx, sq);
}
const headLean = (k) => leanHead(...LEAN[k]);

// ════════════ 表情（脸块 y16..24）════════════
const FF = {
  neutral: `
    ..............
    HSSbbSSSSbbSSs
    HSSSSSSSSSSSSs
    HSbBBSSSSBBbSs
    HSSebSSSSebSSs
    HSSSSSSSSSSSSs
    .SSSSSSsSSSSs.
    .SSSSSmmSSSSs.
    ..SSSSSSSSSs..`,
  smirk: `
    ..............
    HSSSSSSSSbbSSs
    HSSbbSSSSSSSSs
    HSSSSSSSSSSSSs
    HSbBBSSSSBBbSs
    HSSSSSSSSSSSSs
    .SSSSSSsSSmSs.
    .SSSSmmmmSSSs.
    ..SSSSSSSSSs..`,
  laugh: `
    ..............
    HSSbbSSSSbbSSs
    HSSSSSSSSSSSSs
    HSSbbSSSSbbSSs
    HSbSSbSSbSSbSs
    HSSSSSSSSSSSSs
    .SSSSmWWmSSSs.
    .SSSSSxxSSSSs.
    ..SSSSSSSSSs..`,
  shock: `
    ...bb....bb...
    HSSSSSSSSSSSSs
    HSSSSSSSSSSSSs
    HSbBBSSSSBBbSs
    HSSeeSSSSeeSSs
    HSSebSSSSebSSs
    .SSSSSSsSSSSs.
    .SSSSSxxSSSSs.
    ..SSSSxxSSSs..`,
};
const FQ = {
  neutral: `
    ..........
    HSbbSSbbSS
    HSSSSSSSSS
    HbBSSbBBSS
    HebSSebSSS
    SSSSSSSSSs
    SSsSSSSSss
    SSmSSSSSs.
    .SSSSSss..`,
  smirk: `
    ..........
    HSSSSSbbSS
    HSbbSSSSSS
    HSSSSSSSSS
    HbBSSbBBSS
    SSSSSSSSSs
    SSsSmSSSss
    SmmmSSSSs.
    .SSSSSss..`,
  laugh: `
    ..........
    HSbbSSbbSS
    HSSSSSSSSS
    HbbSSSbbSS
    bSSbSbSSbS
    SSSSSSSSSs
    SmWWmSSSss
    SSxxSSSSs.
    .SSSSSss..`,
  shock: `
    .bb..bb...
    HSSSSSSSSS
    HSSSSSSSSS
    HbBSSbBBSS
    HeeSSeeSSS
    SebSSebSSs
    SSsSSSSSss
    SxxSSSSSs.
    .xxSSSss..`,
};
const FS = {
  neutral: ['......', 'HSbbSS', 'HSSSSS', 'SbBBSS', 'SebSSS', 'SSSSSS', 'SSSSSs', 'SmSSSs', 'SSSSss'],
  smirk: ['......', 'HSSSSS', 'HSbbSS', 'SSSSSS', 'SbBBSS', 'SSSSSS', 'SSmSSs', 'SmmSSs', 'SSSSss'],
  laugh: ['......', 'HSbbSS', 'HSSSSS', 'SbbSSS', 'bSSbSS', 'SSSSSS', 'mWWSSs', 'xxSSSs', 'xSSSss'],
  shock: ['.bb...', 'HSSSSS', 'HSSSSS', 'SbBBSS', 'SeeSSS', 'SebSSS', 'SSSSSs', 'xxSSSs', 'xSSSss'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) FACES.F.set[k] = G(17, 16, v);
for (const [k, v] of Object.entries(FQ)) FACES.Q.set[k] = G(17, 16, v);
for (const [k, v] of Object.entries(FS)) FACES.S.set[k] = G(17, 16, v.join('\n'));
parts.faceF_shock = FACES.F.set.shock;   // 震惊帧把脸烤进图层：不管场景要哪个表情都能取到帧

// ════════════ 帧 ════════════
// 'BACK' 占位 = 脑后头发（最底层），'HEAD' = 头；展开时按发型换。
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const fr = (view, layers, exprs) => {
  const h = layers.find((l) => l.p === 'HEAD') || {};
  return { view, layers, faces: !!exprs, exprs: exprs || undefined, faceDx: h.dx || 0, faceDy: h.dy || 0 };
};
const ALL = ['neutral', 'smirk', 'laugh', 'shock'];
const HB = (dx = 0, dy = 0) => [L('BACK', dx, dy)];
const BASE = {
  idleF: fr('F', [...HB(), L('bodyF'), L('knotF', 0, 0, true), L('HEAD'), L('armRF', 0, 0, true), L('handRF'), L('armLF', 0, 0, true), L('handLF')], ALL),
  idleQ: fr('Q', [...HB(), L('armRQ'), L('handRQ'), L('bodyQ'), L('knotQ', 0, 0, true), L('HEAD'), L('armLQ', 0, 0, true), L('handLQ')], ALL),
  idleS: fr('S', [...HB(), L('bodyS'), L('knotS', 0, 0, true), L('HEAD'), L('armS', 0, 0, true), L('handS')], ALL),
  laughF0: fr('F', [...HB(0, 1), L('bodyF'), L('knotF', 0, 0, true), L('HEAD', 0, 1), L('armRF_belly', 0, 0, true), L('handRF_belly'), L('armLF_belly', 0, 0, true), L('handLF_belly')], ['laugh', 'smirk', 'neutral']),
  laughF1: fr('F', [...HB(0, -1), L('legsF'), L('torsoF'), L('torsoF', 0, -1), L('knotF', 0, -1, true), L('HEAD', 0, -1), L('armRF_belly', 0, -1, true), L('handRF_belly', 0, -1),
    L('armLF_fling', 0, -1, true), L('handLF_fling', 0, -1)], ['laugh', 'smirk', 'neutral']),
  pointQ0: fr('Q', [...HB(), L('armRQ_point0'), L('handRQ_point0'), L('bodyQ'), L('knotQ', 0, 0, true), L('HEAD'), L('armLQ_belly', 0, 0, true), L('handLQ_belly')], ['smirk', 'laugh', 'neutral']),
  pointQ1: fr('Q', [...HB(-1, 0), L('armRQ_point1'), L('handRQ_point1'), L('bodyQ'), L('knotQ', 0, 0, true), L('HEAD', -1, 0), L('armLQ_belly', 0, 0, true), L('handLQ_belly')], ['smirk', 'laugh', 'neutral']),
  bowQ0: fr('Q', [...HB(...headLean('b0')), L('armRQ_bow_b0'), L('legsQ'), L('torsoQ_b0'), L('knotQ_b0', 0, 0, true), L('HEAD', ...headLean('b0')), L('armLQ_bow_b0', 0, 0, true), L('handsQ_bow_b0')], ['smirk', 'neutral']),
  bowQ1: fr('Q', [...HB(...headLean('b1')), L('armRQ_bow_b1'), L('legsQ'), L('torsoQ_b1'), L('knotQ_b1', 0, 0, true), L('HEAD', ...headLean('b1')), L('armLQ_bow_b1', 0, 0, true), L('handsQ_bow_b1')], ['smirk', 'neutral']),
  shockF0: fr('F', [...HB(0, 1), L('bodyF'), L('knotF', 0, 0, true), L('HEAD', 0, 1), L('faceF_shock', 0, 1), L('armRF_up', 0, 1, true), L('handRF_open', 0, 1), L('armLF_up', 0, 1, true), L('handLF_open', 0, 1)], null),
  shockF1: fr('F', [...HB(0, -1), L('bodyF'), L('knotF', 0, 0, true), L('HEAD', 0, -1), L('faceF_shock', 0, -1), L('sweatF', 0, -1), L('armRF_up', 0, -2, true), L('handRF_open', 0, -2), L('armLF_up', 0, -2, true), L('handLF_open', 0, -2)], null),
};
const BASE_LABELS = { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧', laughF0: '哄笑·捂肚', laughF1: '哄笑·仰头', pointQ0: '指人笑1', pointQ1: '指人笑2', bowQ0: '鞠躬1', bowQ1: '鞠躬2', shockF0: '震惊1', shockF1: '震惊2' };
const BASE_ACTS = {
  idle: [[1, 'idle*']],
  laugh: [[0.5, 'laughF0'], [1, 'laughF1']],
  point: [[0.35, 'pointQ0'], [1, 'pointQ1']],
  bow: [[0.4, 'bowQ0'], [1, 'bowQ1']],
  shock: [[0.3, 'shockF0'], [1, 'shockF1']],
};
// 先把 BACK 换成 back<朝向>_<发型>（空部件的层直接去掉），再交给 crowdM 的 expand 换 HEAD 和颜色
const frames = {}, ACTS = {};
VDEF.forEach((v, i) => {
  const B1 = {};
  for (const [bn, b] of Object.entries(BASE)) {
    const layers = b.layers.map((l) => (l.p === 'BACK' ? Object.assign({}, l, { p: `back${b.view}_${v.hair}` }) : l)).filter((l) => !(parts[l.p] && parts[l.p].length === 0));
    B1[bn] = Object.assign({}, b, { layers });
  }
  const one = expand(parts, B1, VDEF.map((d, j) => (j === i ? d : null)).filter(Boolean), [v.map], BASE_LABELS, BASE_ACTS, { laugh: true });
  // expand 按 0 号编号；改成第 i 号
  for (const [k, f] of Object.entries(one.frames)) {
    f.layers = f.layers.map((l) => {
      if (i === 0) return l;
      const nk = `${l.p}~F${i}`;
      if (!parts[nk]) parts[nk] = recolor(parts[l.p], v.map);
      return Object.assign({}, l, { p: nk });
    });
    frames[k.replace(/_v0$/, '_v' + i)] = f;
  }
  for (const [a, s] of Object.entries(one.ACTS)) {
    const seq = s.seq.map(([t, n]) => [t, n.replace(/_v0$/, '_v' + i)]);
    if (/_v0$/.test(a)) ACTS[a.replace(/_v0$/, '_v' + i)] = Object.assign({}, s, { seq });
    else if (i === 0) ACTS[a] = Object.assign({}, s, { seq });
  }
});
const ANCHORS = { variants: VDEF.map((v) => v.name), head: [8, 0, 32, 32] };

module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE: 'K', parts, frames, ACTS, FACES, LABELS: BASE_LABELS, ANCHORS, VARIANTS: VDEF.map(({ map, ...r }) => r) };
