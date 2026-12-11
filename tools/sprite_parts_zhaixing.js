// 摘星老鬼（五星斗尊）手画像素部件。帧 48 × 104，脚底点 [24,102]（举手帧加高到 112，脚底 [24,110]）——成年，和测验员同高。
// 原著第 1251 章：断了一臂，「空荡荡的袖子」。这里断的是右臂：
//   F 正面：画面左那只袖子空着（扁、贴身、袖口收拢垂着，没有手）；
//   Q/S 原画朝画面左：右臂是远侧——Q 在身前左边露出一条扁空袖，S 空袖被风往身后（画面右）甩出去。
//   精灵朝右时播放器整张镜像，空袖就到了左边：场景里最好让他朝左站（yaw < 0）。
// 造型：高瘦挺直，灰白长发披到背、两绺垂到胸前；浓眉、鹰钩鼻、灰白八字胡和短山羊须；灰紫长袍绣金色星点，深紫镶边、黑腰带、星形金扣。
// 光从左上来。材质色带：袍 l L M G g（灰紫）  镶边 O R r q（深紫）  皮肤 H S s m  发 W w v u  金星 Y y  银星 c
//   腰带 B b  鞋 P Z z  鞋底 k j  眼 b e  口 x  牙 N
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');
const C = require('./sprite_parts_xiaoyan_common.js');

const W = 48, H = 104, FOOT = [24, 102];
const PAL = {
  K: '#140e1e',
  l: '#bdb2cc', L: '#948aaa', M: '#6c6284', G: '#4b4363', g: '#2f2943',
  O: '#8a64aa', R: '#5c3f7c', r: '#3e2958', q: '#24183a',
  H: '#f6dcc4', S: '#d9ab8c', s: '#a8755f', m: '#6f4538',
  W: '#f2eef6', w: '#c8c2d2', v: '#958ea4', u: '#625a74',
  Y: '#f6dc8a', y: '#b8984e', c: '#eef2ff',
  B: '#2c2438', b: '#18121f',
  P: '#3c344c', Z: '#262032', z: '#16121e', k: '#c2b8cc', j: '#7e7490',
  e: '#ffffff', x: '#4a1626', N: '#efe6d0',
};
const RAMPS = ['lLMGg', 'ORrq', 'HSsm', 'Wwvu', 'Yy', 'Bb', 'PZz', 'kj', 'cc', 'eN'];
const ROBE = 'lLMGg';
const DARKER = { l: 'L', L: 'M', M: 'G', G: 'g', g: 'g', O: 'R', R: 'r', r: 'q', H: 'S', S: 's', s: 'm', W: 'w', w: 'v', v: 'u', Y: 'y', P: 'Z', Z: 'z' };
const far = (part) => recolor(part, DARKER);
const parts = {};
const chk = (name, w, txt) => { txt.split('\n').map((s) => s.trim()).filter(Boolean).forEach((r, i) => { if (r.length !== w) throw new Error(`${name} row ${i} len ${r.length}`); }); return txt; };

// ════════════ 头（y3..26）════════════
// 正面：灰白长发中分、往两边披下；脸块 x18..29、y11..20；胡须在脸块下面接出来
const F12 = '.'.repeat(12);
parts.headF = G(15, 3, chk('headF', 18, `
  .....wWWWWwv......
  ...wWWWWWWwwvv....
  ..wWWWWWWwwwvvu...
  .wWWWWWwwwwvvvvu..
  .wWWWwwHSSwwvvvu..
  wWWWwwHSSSSSwvvvuu
  wWWwHSSSSSSSSsvvuu
  wWwHSSSSSSSSSSsvuu
  wWw${F12}vuu
  wWH${F12}svu
  wWS${F12}svu
  wwS${F12}svu
  wws${F12}svu
  wWw${F12}wvu
  wWw${F12}wvu
  wWw${F12}wvu
  wWw${F12}wvu
  wWw${F12}wvu
  wWw..wSSSSSSw..vu.
  wWw...wWWWWv...vu.
  wWw....wWWv....vu.
  wWw.....wv.....vu.
  .Ww............vu.
  .Ww............uu.
`));
// 3/4（朝画面左）：鼻尖顶出左轮廓，头发堆在右后；脸块 x17..26
const Q10 = '.'.repeat(10);
parts.headQ = G(15, 3, chk('headQ', 18, `
  ......wWWWWwv.....
  ....wWWWWWWwwvv...
  ...wWWWWWWwwwvvu..
  ..wWWWWWwwwwvvvvu.
  ..wWWwwHSSwwwvvvu.
  .wWwHSSSSSSwwvvvuu
  .wHSSSSSSSSSwvvvuu
  .HSSSSSSSSSSwvvvuu
  ..${Q10}Swvvuu
  ..${Q10}Ssvvuu
  ..${Q10}Smwvuu
  ..${Q10}ssWvuu
  .S${Q10}swwvuu
  .s${Q10}wWvvuu
  ..${Q10}wWvvuu
  ..${Q10}wWvvuu
  ..${Q10}wWvvuu
  ..${Q10}wWvvuu
  ..wSSSSSSw...Wvuu.
  ..wWWWWWv....wvuu.
  ...wWWWv.....wvu..
  ....wWv......wvu..
  ..............vu..
  ..............uu..
`));
// 侧面（朝画面左）：额头、鹰钩鼻、胡子在前；长发从头顶往后脑披下去；脸块 x15..20
const S6 = '.'.repeat(6);
parts.headS = G(15, 3, chk('headS', 18, `
  ........wWWWwv....
  ......wWWWWWwwvv..
  .....wWWWWWwwwvvu.
  ....wWWWWwwwwvvvvu
  ...wWWwwwwwwvvvvvu
  ..wHSSSwwwwwwvvvuu
  ..HSSSSSwwwwwvvvuu
  ..HSSSSSSwwwwvvvuu
  ${S6}SSSSwwwwvvuu
  ${S6}SSSSswwwvvuu
  ${S6}SSHSmwwwvvuu
  ${S6}SSSsmwwwvvuu
  ${S6}SSSsswwwvvuu
  ${S6}sSSsswWwvvuu
  ${S6}ssSswWWwvvuu
  ${S6}smmwWWwwvvuu
  ${S6}mwWWwwvvvuu.
  ${S6}wWWwwvvvuu..
  .wWWv..wwvvuu.....
  ..wWv...wvvuu.....
  ..wv.....vvuu.....
  ..........vuu.....
`));

// ════════════ 表情 ════════════
// F：x18..29、y11..20。浓灰眉；八字胡盖着嘴（f6），开口时胡子下露出嘴 / 牙
const FF = {
  neutral: ['SwwwvSSvwwwS', 'SSebSSSSbeSs', 'SsmmSSSSmmss', 'HSSSSssSSSSs', 'HSSSSSsSSSSs', 'SSSSSsmSSSss', 'sSSvwvvwvSSs', 'sSvwvmmvwvss', '.SwvSSSSvws.', '..wWWWWWWv..'],
  smirk: ['SwwwvSSSvwwS', 'SSmbSSSSbeSs', 'SsmmSSSSmmss', 'HSSSSssSSSSs', 'HSSSSSsSSmSs', 'SSSSSsmSSSss', 'sSSwWvvWmSSs', 'sSwWvmmmWwss', '.SwvSSSSvws.', '..wWWWWWWv..'],
  angry: ['wvSSSSSSSSvw', 'SwwwvSSvwwwS', 'SsbbmSSmbbss', 'HSSSSssSSSSs', 'HSmSSSsSSmSs', 'SSSSSsmSSSss', 'sSSwWvvWwSSs', 'sSwNNNNNNwss', '.SwvxxxxvwS.', '..wWWWWWWv..'],
  shock: ['wwwvSSSSvwww', 'SSSSSSSSSSSs', 'SeebSSSSbeeS', 'HSSSSssSSSSs', 'HSSSSSsSSSSs', 'SSSSSsmSSSss', 'sSSwWvvWwSSs', 'sSwWxxxxWwss', '.SwvxxxxvwS.', '..wWWWWWWv..'],
  // 狞笑：眉压下、眼眯成缝、颧骨鼓起，咧嘴露一排牙
  laugh: ['wvSSSSSSSSvw', 'SwwwvSSvwwwS', 'SsbbSSSSbbss', 'HSmSSssSSmSs', 'HSSmSSsSmSSs', 'SSSSSsmSSSss', 'sWwwwwwwwwWs', 'smNNNNNNNNms', '.SmxxxxxxmS.', '..wWWWWWWv..'],
};
// Q：x17..26。远眼 c0-1，近眼 c5-6
const FQ = {
  neutral: ['wwvSSvwwwS', 'ebSSSSebSs', 'mmSSSSmmss', 'SSsSSSSSSs', 'SSsSSSSSss', 'SsmSSSSSss', 'SvwvvwSSss', 'wvvmmvwSs.', 'wwWWWwSs..', 'wWWWvSs...'],
  smirk: ['wwvSSSvwwS', 'mbSSSSebSs', 'mmSSSSmmss', 'SSsSSSSSSs', 'SSsSSSSmss', 'SsmSSSSSss', 'SwWvvmSSss', 'wWvmmmWSs.', 'wwWWWwSs..', 'wWWWvSs...'],
  angry: ['wvSSSvwwvS', 'bbwSSbbwSs', 'mmSSSSmmss', 'SSsSSSSSSs', 'SSsSSSSSss', 'SsmSSSSSss', 'WwwwwWSSss', 'NNNNxwSSs.', 'xxxxwSs...', 'wWWWvSs...'],
  shock: ['wwvSSvwwwS', 'SSSSSSSSSs', 'ebSSSeebSs', 'SSsSSSSSSs', 'SSsSSSSSss', 'SsmSSSSSss', 'WwwwwWSSss', 'xxxxwSSSs.', 'xxxwwSs...', 'wWWWvSs...'],
  laugh: ['wvSSSvwwvS', 'bbwSSbbwSs', 'SSmSSSSmss', 'SSsSSSSSSs', 'SSsmSSSSss', 'SsmSSSSSss', 'WwwwwWSSss', 'NNNNNmSSs.', 'xxxxmSs...', 'wWWWvSs...'],
};
// S：x15..20
const FS = {
  neutral: ['..wwvS', '..SebS', '..SmmS', '.SSSSS', 'HSSSSS', '.SsSSS', 'wWvSSS', 'WvmSSs', 'wwWSSs', '.wWSs.'],
  smirk: ['..wwvS', '..SmbS', '..SmmS', '.SSSSS', 'HSSSSS', '.SsSmS', 'WwwSSS', 'wmmmSs', 'wwWSSs', '.wWSs.'],
  angry: ['..SvwS', '..wwbS', '..SmmS', '.SSSSS', 'HSSSSS', '.SsSSS', 'WwwSSS', 'NNmSSs', 'xxWSSs', '.wWSs.'],
  shock: ['..wwvS', '..SeeS', '..SebS', '.SSSSS', 'HSSSSS', '.SsSSS', 'WwwSSS', 'xxmSSs', 'xxWSSs', '.wWSs.'],
  laugh: ['..SvwS', '..wbbS', '..SSmS', '.SSSSS', 'HSSSSS', '.SsSmS', 'WwwSSS', 'NNNmSs', 'xxmSSs', '.wWSs.'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(18, 11, v.join('\n')); if (k === 'neutral' || k === 'smirk') FACES.F.talk[k] = ['18:21 mxxxxm', '19:22 xxxx']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(17, 11, v.join('\n')); if (k === 'neutral' || k === 'smirk') FACES.Q.talk[k] = ['18:17 mxxm', '19:17 xxm']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(15, 11, v.join('\n')); if (k === 'neutral' || k === 'smirk') FACES.S.talk[k] = ['18:15 xx', '19:15 xm']; }
// angry/laugh 自带张嘴露牙，不另给说话帧（talk 时用闭嘴的那张，M.track 开合不会穿帮）
// 发丝：鬓角以下的长发按斜纹压暗一档，一缕一缕往下走（头顶留着整片受光）
const strands = (p) => { const m = C.toMap(p), D = { W: 'w', w: 'v' }; for (const [k, ch] of m) { const [x, y] = k.split(',').map(Number); if (y >= 11 && D[ch] && (x * 2 + y) % 5 === 0) m.set(k, D[ch]); } return C.fromMap(m); };
parts.headF = strands(parts.headF); parts.headQ = strands(parts.headQ); parts.headS = strands(parts.headS);
parts.headF = [...parts.headF, ...FACES.F.set.neutral];
parts.headQ = [...parts.headQ, ...FACES.Q.set.neutral];
parts.headS = [...parts.headS, ...FACES.S.set.neutral];
const EX = ['neutral', 'smirk', 'angry', 'shock', 'laugh'];

// ════════════ 工具 ════════════
const shade = (p, o) => C.relight(p, ROBE, o);
const skirtSpec = (y0, y1, a0, a1, b0, b1) => { const s = []; for (let y = y0; y <= y1; y++) { const t = (y - y0) / (y1 - y0); s.push([y, y, Math.round(a0 + (b0 - a0) * t), Math.round(a1 + (b1 - a1) * t)]); } return s; };
// 星纹：金色四角星（中心亮、四臂暗）和单点银星；绣在袍子上
const STAR = (x, y) => [`${y - 1}:${x} y`, `${y}:${x - 1} yYy`, `${y + 1}:${x} y`];
const DOT = (x, y) => [`${y}:${x} c`];
const stars = (list) => list.flatMap(([x, y, t]) => (t ? DOT(x, y) : STAR(x, y)));
// 袍摆镶边：下摆一条深紫宽边，边里一排小金点
const hemBand = (y0, y1, a0, b0, a1, b1, ph = 0) => {
  const out = [];
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / Math.max(1, y1 - y0), x0 = Math.round(a0 + (a1 - a0) * t), x1 = Math.round(b0 + (b1 - b0) * t);
    let s = '';
    for (let x = x0; x <= x1; x++) {
      let ch = y === y0 ? 'O' : y === y1 ? 'q' : 'R';
      if (x >= x1 - 2 && y > y0) ch = y === y1 ? 'q' : 'r';
      if (y === y0 + 1 && (x + ph) % 5 === 0 && x < x1 - 2) ch = 'Y';
      s += ch;
    }
    out.push(`${y}:${x0} ${s}`);
  }
  return out;
};
function drape(a, b, d0, d1, sh = 0) {
  const out = new Map(), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = Math.round(a[0] + (b[0] - a[0]) * t), y = Math.round(a[1] + (b[1] - a[1]) * t), d = Math.round(d0 + (d1 - d0) * t);
    for (let k = 0; k <= d; k++) {
      const key = `${x},${y + k}`; const ch = k === d ? 'g' : k >= d - 1 ? 'G' : (x + y + k) % 7 === 0 ? 'G' : 'M';
      if (!out.has(key) || ROBE.indexOf(out.get(key)) < ROBE.indexOf(ch)) out.set(key, ch);
    }
  }
  return recolor(C.fromMap(out), sh ? DARKER : {});
}
const sleeve = (pts, r, o = {}) => [...C.tube(pts, r, 'LMGg', { shift: o.far ? 1 : 0 }), ...(o.drape ? drape(pts[pts.length - 2], pts[pts.length - 1], o.drape[0], o.drape[1], o.far) : [])];
const BELT = (x0, x1) => [`49:${x0} ${'B'.repeat(x1 - x0 - 1)}bb`, `50:${x0} ${'B'.repeat(x1 - x0 - 1)}bb`, `51:${x0} ${'b'.repeat(x1 - x0 + 1)}`];
const BUCKLE = (x) => [`48:${x + 1} Y`, `49:${x} YYy`, `50:${x - 1} yYYYy`, `51:${x} yYy`, `52:${x + 1} y`];

// ════════════ 身体 · 正面 ════════════
const torsoF = C.block([[27, 27, 17, 30], [28, 29, 14, 33], [30, 48, 14, 33]], 'M');
const lapF = []; for (let y = 27; y <= 48; y++) lapF.push(`${y}:${Math.round(27 - (y - 27) * 8 / 21)} OR`);
parts.bodyF = C.merge(
  C.marks(shade(torsoF, { hi: [[27, 31, 0.4], [32, 34, 0.16]] }), ROBE, C.creases([18, 34, 21, 46, 'L'], [30, 33, 29, 46, null])),
  C.marks(shade(C.block(skirtSpec(52, 91, 15, 32, 12, 35), 'M'), { lit: 0.34, dark: 0.26, row: (y) => (y <= 53 ? 1 : 0) }), ROBE,
    C.creases([19, 55, 17, 90, 'L'], [24, 54, 24, 91, 'L'], [29, 55, 31, 90, 'L'], [33, 60, 34, 90, null])),
  hemBand(92, 96, 12, 35, 11, 36, 1),
  ['27:21 WWWWww', '28:22 wwwv'], lapF, rep(52, 91, '24 R').map((l, i) => (i % 2 ? `${52 + i}:24 R` : `${52 + i}:24 O`)),
  BELT(15, 32),
  stars([[19, 35], [29, 40, 1], [17, 62], [30, 58], [22, 72, 1], [27, 76], [15, 82, 1], [33, 82], [20, 86], [25, 64, 1]]),
);
parts.buckleF = BUCKLE(23);
parts.feetF = ['97:16 PPPZz|26 PPZZz', '98:15 PPPZZz|26 PPZZZz', '99:15 PPZZZz|26 PZZZZz', '100:15 kkkkkj|26 kkkkkj'];
// 空袖（画面左，右臂）：从肩上扁扁地垂下来，比好的那只窄一半、贴着身子；肘下往里拧一道，袖口收拢成尖，里面没有手
parts.emptyF = C.merge(
  C.marks(shade(C.block([[28, 28, 13, 16], [29, 33, 12, 16], [34, 42, 12, 15], [43, 50, 13, 15], [51, 56, 13, 16], [57, 58, 14, 16]], 'M'), { lit: 0.4, dark: 0.3, hi: [[28, 31, 0.6]] }), ROBE,
    C.creases([13, 36, 15, 44, 'U'], [14, 46, 14, 56, 'L'], [13, 50, 16, 52, null])),
  ['59:14 ORr', '60:15 Rr', '61:15 r'],
);
// 好手（画面右，左臂）：宽袖，袖口深紫镶边，手从袖口伸出来
parts.armLF = far(C.marks(shade(C.block([[28, 28, 31, 34], [29, 29, 31, 35], [30, 38, 31, 37], [39, 44, 31, 38], [45, 50, 31, 39], [51, 56, 31, 40]], 'M'), { lit: 0.4, dark: 0.3, hi: [[28, 31, 0.5]] }), ROBE,
  C.creases([33, 40, 36, 43, 'U'], [35, 46, 36, 55, 'L'])));
parts.cuffLF = ['57:31 OORRRRRRrr', '58:31 rrrrrrrrqq'];
parts.handLF = G(33, 59, `
  SSSSs
  SSSSs
  SmSms
  .sss.`);
// 头发：后面一片披到背（画在身后），两绺从鬓角垂到胸前
parts.hairBackF = C.block([[20, 22, 15, 32], [23, 30, 14, 33]], 'v');
parts.hairBackF = C.merge(parts.hairBackF, rep(20, 30, '15 w|32 u'));
parts.lockLF = G(15, 26, `
  wWWv
  wWWv
  wWwv
  .wWv
  .wWv
  .wwv
  .wWv
  ..wv
  ..wv
  ..wu
  ..vu
  ..u.`);
parts.lockRF = G(29, 26, `
  vwwu
  vwwu
  vwvu
  vwu.
  vwu.
  vvu.
  vwu.
  vu..
  vu..
  vu..
  u...`);

// ════════════ 3/4（朝画面左）════════════
parts.bodyQ = shift(parts.bodyF, -1);
parts.buckleQ = BUCKLE(21);
parts.feetQ = ['97:14 PPPZz|24 PZZz', '98:13 PPPZZz|23 PPZZz', '99:12 PPPZZZz|23 PZZZZz', '100:12 kkkkkkj|23 kkkkkj'];
// 远侧空袖：一条扁布条，往外（画面左）飘一点，下端收拢
parts.emptyQ = far(C.merge(
  C.marks(shade(C.block([[28, 28, 12, 14], [29, 36, 11, 14], [37, 44, 10, 13], [45, 52, 9, 12], [53, 57, 8, 11]], 'M'), { lit: 0.5, dark: 0.3 }), ROBE, C.creases([11, 38, 12, 54, 'L'])),
  ['58:8 ORr', '59:8 Rr', '60:8 r'],
));
parts.armLQ = C.marks(shade(C.block([[28, 28, 30, 34], [29, 34, 31, 37], [35, 48, 31, 38], [49, 56, 31, 39]], 'M'), { lit: 0.36, dark: 0.3, hi: [[28, 31, 0.5]] }), ROBE,
  C.creases([32, 41, 36, 44, 'U'], [35, 47, 35, 55, 'L']));
parts.cuffLQ = ['57:31 OORRRRRrr', '58:31 rrrrrrrqq'];
parts.handLQ = G(32, 59, `
  HSSSs
  SSSSs
  SmSms
  .sss.`);
parts.hairBackQ = C.merge(C.block([[20, 24, 26, 33], [25, 36, 28, 34], [37, 42, 29, 33]], 'v'), rep(20, 42, '28 w'), ['43:30 vu', '44:30 u']);
parts.lockQ = G(14, 26, `
  wWWv
  wWwv
  .wWv
  .wWv
  .wwv
  ..wv
  ..wv
  ..vu
  ..u.`);

// ════════════ 侧面（朝画面左）════════════
parts.upperS = C.merge(
  C.marks(shade(C.block([[27, 27, 19, 27], [28, 29, 18, 30], [30, 48, 17, 30]], 'M'), { hi: [[27, 31, 0.5], [32, 34, 0.2]] }), ROBE, C.creases([21, 33, 22, 46, 'L'], [26, 31, 28, 46, null])),
  ['27:19 ORW', '28:18 OR', '29:17 OR'], BELT(17, 30), stars([[20, 36], [27, 42, 1]]),
);
parts.skirtS = C.merge(
  C.marks(shade(C.block(skirtSpec(52, 91, 17, 30, 15, 33), 'M'), { lit: 0.36, dark: 0.26 }), ROBE, C.creases([21, 55, 19, 90, 'L'], [26, 56, 28, 90, 'L'])),
  hemBand(92, 96, 15, 33, 14, 34, 2), stars([[19, 62], [27, 70], [22, 80, 1], [30, 84]]),
);
parts.buckleS = ['49:16 YY', '50:15 yYY', '51:16 yy'];
parts.feetS = ['97:14 PPPZz|23 Zz', '98:13 PPPZZzz', '99:12 PPZZZZZz', '100:12 kkkkkkkj'];
parts.farFootS = far(['98:23 PZZz', '99:23 ZZZz', '100:23 kkkj']);
// 近侧（左臂）垂着的宽袖 + 手
parts.armS = [...sleeve([[24, 29], [23, 42], [22, 54]], [3, 3.6, 4.6]), '55:18 OORRRrr', '56:18 rrrrrqq'];
parts.handS = G(19, 57, `
  .HSSs
  HSSSs
  SmSms
  .Sms.`);
// 远侧空袖：从肩后甩出去，往身后（画面右）飘，扁布条，袖口收尖
parts.emptyS = far([...C.tube([[27, 30], [31, 40], [35, 50], [37, 57]], [2.6, 2.4, 2.2, 1.6], 'LMGg'), '58:36 Rr', '59:37 r']);
// 长发披在背上，盖过后背的轮廓
// 一缕缕：亮缕 w、中间 v、背光边 u；下端收成两个尖
parts.hairBackS = [[24, 26, 33], [25, 26, 33], [26, 26, 33], [27, 27, 33], [28, 27, 33], [29, 27, 32], [30, 27, 32], [31, 28, 32], [32, 28, 32], [33, 28, 32], [34, 28, 32], [35, 28, 31], [36, 28, 31], [37, 28, 31], [38, 29, 31], [39, 29, 31], [40, 29, 30]]
  .map(([y, a, b]) => { let s = ''; for (let x = a; x <= b; x++) s += x === b ? 'u' : (x - a + (y >> 2)) % 3 === 0 ? 'w' : 'v'; return `${y}:${a} ${s}`; });

// ════════════ 举手（F，3 帧，帧高 112）════════════
// 宽袖往下滑，堆在上臂和肩头；露出一截瘦小臂。0 抬到一半 → 1 伸直举过头顶、五指张开（招星） → 2 攥爪、头往后仰
const DY = 8;
const PALM_UP = (x, y) => G(x, y, `
  .H.S.S
  .HmSmS
  HSSSSSs
  SSSSSSs
  .SSSSs.
  ..ss...`);
const CLAW = (x, y) => G(x, y, `
  .HSSs.
  HSmSms
  SmSmSs
  SSSSSs
  .SSss.`);
const raiseArm = (sh, el, wr, d) => [
  ...C.tube([sh, el], [4, 3.6], 'LMGg', { shift: 1 }),
  ...(d ? drape(sh, el, d[0], d[1], 1) : []),
  ...C.tube([[el[0] + (wr[0] - el[0]) * 0.08, el[1] + (wr[1] - el[1]) * 0.08], [el[0] + (wr[0] - el[0]) * 0.2, el[1] + (wr[1] - el[1]) * 0.2]], 3.2, 'ORrq'),
  ...C.tube([el, wr], [1.8, 1.6], 'HSsm'),
];
// 以下坐标已经是加高帧里的坐标（整帧下移 DY）
parts.armUp0 = raiseArm([34, 30 + DY], [41, 24 + DY], [40, 14 + DY], [3, 5]);
parts.handUp0 = PALM_UP(37, 8 + DY);
parts.armUp1 = raiseArm([34, 30 + DY], [38, 17 + DY], [37, 5 + DY]);
parts.handUp1 = PALM_UP(34, -1 + DY);
parts.handUp2 = CLAW(34, 0 + DY);
// 举手时肩头耸起，袖子堆在肩上
parts.padUp = G(30, 25, `
  ..MMG..
  .MMMGG.
  LMMMGGg`);

// ════════════ 狞笑（F/Q，各 2 帧）════════════
// 独手抬到胸前张成爪；第 2 帧肩一耸、头往后仰 1 格
parts.armLaughF = sleeve([[34, 30], [38, 42], [32, 38]], [3.6, 3.8, 4], { far: 1, drape: [3, 6] });
parts.clawLaughF = CLAW(26, 34);
parts.armLaughQ = sleeve([[33, 30], [37, 42], [30, 38]], [3.6, 3.8, 4], { drape: [3, 6] });
parts.clawLaughQ = CLAW(24, 34);

// ════════════ 帧 ════════════
const fr = (view, layers, o = {}) => {
  const h = layers.find((l) => /^head/.test(l.p)) || {};
  return Object.assign({ view, layers, faces: true, faceDx: h.dx || 0, faceDy: h.dy || 0, exprs: EX }, o);
};
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const frames = {}, LABELS = {};
const bodyF = (dy = 0, hd = 0) => [L('hairBackF', 0, dy), L('feetF', 0, dy), L('bodyF', 0, dy), L('buckleF', 0, dy), L('emptyF', 0, dy, true), L('headF', 0, dy + hd, true), L('lockLF', 0, dy + hd), L('lockRF', 0, dy + hd)];
const bodyQ = (dy = 0, hd = 0) => [L('emptyQ', 0, dy), L('hairBackQ', 0, dy), L('feetQ', 0, dy), L('bodyQ', 0, dy), L('buckleQ', 0, dy), L('headQ', 0, dy + hd, true), L('lockQ', 0, dy + hd)];
frames.idleF = fr('F', [...bodyF(), L('armLF', 0, 0, true), L('cuffLF'), L('handLF')], { talk: true });
frames.idleQ = fr('Q', [...bodyQ(), L('armLQ', 0, 0, true), L('cuffLQ'), L('handLQ')], { talk: true });
frames.idleS = fr('S', [L('emptyS'), L('farFootS'), L('feetS'), L('skirtS'), L('upperS'), L('buckleS'), L('headS', 0, 0, true), L('hairBackS'), L('armS', 0, 0, true), L('handS')], { talk: true });
Object.assign(LABELS, { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧' });

const TALL = { h: 112, foot: [24, 110] };
frames.raiseF0 = fr('F', [...bodyF(DY), L('armUp0', 0, 0, true), L('handUp0')], Object.assign({ exprs: ['angry', 'smirk', 'laugh', 'neutral'] }, TALL));
frames.raiseF1 = fr('F', [...bodyF(DY), L('padUp', 0, DY), L('armUp1', 0, 0, true), L('handUp1')], Object.assign({ exprs: ['angry', 'smirk', 'laugh', 'neutral'] }, TALL));
frames.raiseF2 = fr('F', [...bodyF(DY, -1), L('padUp', 0, DY), L('armUp1', 0, 0, true), L('handUp2')], Object.assign({ exprs: ['laugh', 'angry'] }, TALL));
Object.assign(LABELS, { raiseF0: '举手·抬', raiseF1: '举手·招星', raiseF2: '举手·攥' });

frames.laughF0 = fr('F', [...bodyF(), L('armLaughF', 0, 0, true), L('clawLaughF')], { exprs: ['laugh', 'smirk'] });
frames.laughF1 = fr('F', [...bodyF(-1, -1), L('armLaughF', 0, -1, true), L('clawLaughF', 0, -2)], { exprs: ['laugh', 'smirk'] });
frames.laughQ0 = fr('Q', [...bodyQ(), L('armLaughQ', 0, 0, true), L('clawLaughQ')], { exprs: ['laugh', 'smirk'] });
frames.laughQ1 = fr('Q', [...bodyQ(-1, -1), L('armLaughQ', 0, -1, true), L('clawLaughQ', 0, -2)], { exprs: ['laugh', 'smirk'] });
Object.assign(LABELS, { laughF0: '狞笑·正1', laughF1: '狞笑·正2', laughQ0: '狞笑·斜1', laughQ1: '狞笑·斜2' });

const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  raise: { seq: [[0.3, 'raiseF0'], [0.7, 'raiseF1'], [1, 'raiseF2']] },
  laugh: { seq: [[0.5, 'laugh*0'], [1, 'laugh*1']], loop: true },
};
const ANCHORS = { head: [8, 0, 32, 30] };
module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE: 'K', parts, frames, ACTS, FACES, LABELS, ANCHORS };
