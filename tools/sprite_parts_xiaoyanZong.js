// 萧炎（斗宗以后，成年，用在 S8–S11）手画像素部件。帧 52 宽 × 108 高，脚底点 [26,106]（宽帧另给 w/foot/ox）。约 7.5 头身。
// 底子是斗王版 tools/sprite_parts_xiaoyanKing.js：先在斗王的旧坐标（48×100）里把每个部件手画 / 摆好，
// 最后整格加高加宽成成年身形（见「成年身形」一节）：
//   纵向：颈 +1、胸腹 +3、袍摆 +2、小腿 +1、靴筒 +1，共高 8 格；头不放大（头身比变小 = 成年），下颌加长 1 行成方下巴。
//   横向：正面 / 3/4 在胸两侧各插 1 列（肩宽 +2），侧面背后插 1 列（胸背更厚）；腿只平移不变粗。
// 造型：黑袍（更黑，冷紫灰高光）、红衽边 / 红腰带 / 红下摆，黑漆护肩两片甲叶包红边，红口护腕，长靴；
// 短刺发和斗王一样（绝不长发）；脸：眼睛收成一行（更窄更利），眼下、颧骨下、下唇下各一道暗影，脸更成熟。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');
const C = require('./sprite_parts_xiaoyan_common.js');

const W0 = 48;                                   // 旧坐标（斗王版）帧宽，只在摆部件时用
const W = 52, H = 108, FOOT = [26, 106];
const PAL = {
  K: '#050308',
  l: '#7a7494', L: '#4a4562', M: '#2e2a3e', G: '#1d1a29', g: '#100e18',     // 黑袍
  O: '#e0583e', R: '#a82c32', r: '#6c1b2a', q: '#3e1022',                   // 红边
  A: '#a29db8', E: '#67627f', F: '#433e58', X: '#2a263b',                   // 黑漆护肩 / 护腕
  P: '#4c4659', N: '#343041', n: '#211d2b',
  T: '#5e4a40', D: '#3c2d29', d: '#231919',
  w: '#cfc8c0', v: '#857b8c',
  H: '#ffdcbc', S: '#e9ad86', s: '#bd7958', m: '#813f32',
  a: '#6a6488', h: '#433d5c', B: '#25203a', b: '#120e1c',
  W: '#efe8de', e: '#ffffff', p: '#cfc6da', x: '#5a1626',
};
const RAMPS = ['lLMGg', 'ORrq', 'AEFX', 'PNn', 'TDd', 'wv', 'HSs', 'mm', 'ahBb', 'Wvv', 'epp'];
const OUTLINE = 'K';
const ROBE = 'lLMGg';
const DARKER = { l: 'L', L: 'M', M: 'G', G: 'g', g: 'g', A: 'E', E: 'F', F: 'X', X: 'X', P: 'N', N: 'n', n: 'n', T: 'D', D: 'd', d: 'd', w: 'v', H: 'S', S: 's', s: 'm', O: 'R', R: 'r', r: 'q' };
const far = (part) => recolor(part, DARKER);
const parts = {};

// ════════════ 头（短刺发，同斗王）════════════
parts.headF = G(15, 1, `
  .......B....B.....
  ..B....hB..hB...B.
  ..hB..hBBbhBBb.hB.
  ...hBhaBBBBBBbhBb.
  ...haaaBBBBBBBBBb.
  ..haahBBBBBBBBBBBb
  .haahBBBBBBBBBBBBb
  BhahBBBBBBBBBBBBBb
  .hBBBhBBBBBhBBBBBb
  .hBHBBSBBBBSBBBBb.
  .bBHHBSSBSSSBBBBb.
  .BBHSSSSSSSSSSBBb.
  .HBHSSSSSSSSSSsBs.
  .SHSSSSSSSSSSSSss.
  .SHSSSSSSSSSSSSsm.
  .sHSSSSSSSSSSSssm.
  ..HSSSSSSSSSSSss..
  ..HSSSSSSSSSSSss..
  ...SSSSSSSSSSSss..
  ....sSSSSSSSss....
  .....ssSSSSss.....
`);
parts.headQ = G(15, 1, `
  ......B....B......
  .B....hB..hB...B..
  .hB..hBBbhBBb.hBB.
  ..hBhaBBBBBBbhBBb.
  ..haaaBBBBBBBBBBb.
  .haahBBBBBBBBBBBBb
  haahBBBBBBBBBBBBBb
  hahBBBBBBBBBBBBBBb
  .hBBhBBBBBhBBBBBBb
  .hHBBSBBBBBBBBBBb.
  .bHHSSSBSSBBBBBBb.
  .BHSSSSSSSSSBBBBb.
  .HSSSSSSSSSSsBBb..
  .SSSSSSSSSSSsSsb..
  HSSSSSSSSSSSsmsb..
  .SSSSSSSSSSSssBb..
  .SSSSSSSSSSssBb...
  ..SSSSSSSSss......
  ..SSSSSSSSss......
  ...SSSSSss........
  ....ssss..........
`);
parts.headS = G(15, 1, `
  ........B....B....
  ....B...hB..hB..B.
  ....hB.hBBbhBBbhBb
  .....hBaBBBBBBBBBb
  ....haaBBBBBBBBBBB
  ...haahBBBBBBBBBBb
  ..haahBBBBBBBBBBBB
  ..hahBBBBBBBBBBBBb
  ..hBBhBBBBBBBBBBb.
  ..BHBSBBBBBBBBBBb.
  ..HSBSSBBBBBBBBBb.
  ..HSSSSSBBBBBBBb..
  ..HSSSSSSBBBBBBb..
  .HSSSSSSSBBBBBb...
  HSSSSSSSSssBBb....
  .SSSSSSSSsmsBb....
  ..SSSSSSSssBb.....
  ..SSSSSSSsb.......
  ..SSSSSSss........
  ...SSSSss.........
  ....sss...........
`);
parts.headB = G(15, 1, `
  .......B....B.....
  ..B....hB..hB...B.
  ..hB..hBBbhBBb.hB.
  ...hBhaBBBBBBbhBb.
  ...haaaBBBBBBBBBb.
  ..haahBBBBBBBBBBBb
  .haahBBBBBBBBBBBBb
  BhahBBBBBBBBBBBBBb
  .hBBBhBBBBBhBBBBBb
  .hBBhBBBBBBBhBBBBb
  .hBBBhBBBBBBBBBBb.
  .BhBBBhBBBBBBBBBb.
  .sBhBBBhBBBBBBBBs.
  .SBBhBBBhBBBBBBBs.
  .sBBBhBBBBBBBBBbm.
  ..BBBBBBBBBBBBbb..
  ..bBBhBBBBBhBbbb..
  ...bBbBBBBbBbb....
  .....sSSSSSs......
`);

// ════════════ 表情（7 种，名字同斗王 / 少年）════════════
// 成年脸：眼睛只留一行（睫毛 + 眼白 + 瞳），眼下一道 s 暗影；近侧颧骨下、鼻底、下唇下各一道暗影。
// F：x19..28、y12..19
const FF = {
  neutral: ['bbbbSSbbbb', 'SBebSSebBS', 'SSssSSssSS', 'SSSSSSSSSs', 'SSSSSsSSss', 'SSSSssSSSs', 'SSSmmmmSSS', 'SSSSssSSSS'],
  serious: ['SSSSSSSSSS', 'bbbbSSbbbb', 'SBbbSSbbBS', 'SSssSSssSs', 'SSSSSsSSss', 'SSSSssSSSs', 'SSmmmmmmSS', 'SSSSssSSSS'],
  calm: ['bbbbSSbbbb', 'SSSSSSSSSS', 'SSssssSSss', 'SSSSSSSSSs', 'SSSSSsSSss', 'SSSSssSSSs', 'SSSmmmmSSS', 'SSSSssSSSS'],
  smirk: ['bbbbSSSSSS', 'SBebSSbbbb', 'SSssSSebBS', 'SSSSSSssSs', 'SSSSSsSSss', 'SSSSssSSms', 'SSSSmmmmSS', 'SSSSssSSSS'],
  shock: ['bbbSSSSbbb', 'SebeSSebeS', 'SpbpSSpbpS', 'SSSSSSSSSs', 'SSSSSsSSss', 'SSSSssSSSs', 'SSSSxxSSSS', 'SSSSxxSSSS'],
  sad: ['SSSbSSbSSS', 'bbbSSSSbbb', 'SBebSSebBS', 'SSssSSssSs', 'SSSSSsSSss', 'SSSSssSSSs', 'SSSSmmSSSS', 'SSSmSSmSSS'],
  angry: ['bbSSSSSSbb', 'SbbbSSbbbS', 'SBbbSSbbBS', 'SSssSSssSs', 'SSSSSsSSss', 'SSSSssSSSs', 'SSSmWWmSSS', 'SSSSmmSSSS'],
  determined: ['bbbbSSbbbb', 'SSSbSSbSSS', 'SBebSSebBS', 'SSssSSssSs', 'SSSSSsSSss', 'SSSSssSSSs', 'SSmmmmmmSS', 'SSSSssSSSS'],
};
// Q：x18..25。远眼 2 格、近眼 3 格；近侧（右）颧骨下暗影
const FQ = {
  neutral: ['bbSSbbbb', 'ebSSBebS', 'ssSSSssS', 'SSSSSSSs', 'SsSSSSss', 'ssSSSSSs', 'SmmmSSSS', 'SSssSSSS'],
  serious: ['SSSSSSSS', 'bbSSbbbb', 'bbSSBbbS', 'ssSSSssS', 'SsSSSSss', 'ssSSSSSs', 'SmmmmSSS', 'SSssSSSS'],
  calm: ['bbSSbbbb', 'SSSSSSSS', 'ssSSSSss', 'SSSSSSSs', 'SsSSSSss', 'ssSSSSSs', 'SmmmSSSS', 'SSssSSSS'],
  smirk: ['bbSSSSSS', 'ebSSbbbb', 'ssSSBebS', 'SSSSSssS', 'SsSSSSss', 'ssSSSSms', 'SSmmmmSS', 'SSssSSSS'],
  shock: ['bbSSbbbS', 'ebSSebeS', 'pbSSpbpS', 'SSSSSSSs', 'SsSSSSss', 'ssSSSSSs', 'SSxxSSSS', 'SSxxSSSS'],
  sad: ['SbSSbSSS', 'bSSSSbbb', 'ebSSBebS', 'ssSSSssS', 'SsSSSSss', 'ssSSSSSs', 'SSmmSSSS', 'SmSSmSSS'],
  angry: ['bSSSSSbb', 'bbSSbbbS', 'bbSSBbbS', 'ssSSSssS', 'SsSSSSss', 'ssSSSSSs', 'SmWWmSSS', 'SSmmSSSS'],
  determined: ['bbSSbbbb', 'SbSSbSSS', 'ebSSBebS', 'ssSSSssS', 'SsSSSSss', 'ssSSSSSs', 'SmmmmSSS', 'SSssSSSS'],
};
// S：x17..22
const FS = {
  neutral: ['HbbbbS', 'HSSSSS', 'SebSSS', 'SssSSs', 'SSSSSs', 'sSSSSS', 'SmmSSS', 'SSsSSS'],
  serious: ['HSSSSS', 'HbbbbS', 'SbbSSS', 'SssSSs', 'SSSSSs', 'sSSSSS', 'SmmSSS', 'SSsSSS'],
  calm: ['HbbbbS', 'HSSSSS', 'SssssS', 'SssSSs', 'SSSSSs', 'sSSSSS', 'SmmSSS', 'SSsSSS'],
  smirk: ['HSbbbS', 'HbSSSS', 'SbbSSS', 'SssSSs', 'SSSSSs', 'sSSmSS', 'SmmSSS', 'SSsSSS'],
  shock: ['HbbbSS', 'HSSSSS', 'SebSSS', 'SpbSSS', 'SSSSSs', 'sSSSSS', 'xxSSSS', 'xxSSSS'],
  sad: ['HbSSSS', 'HSbbbS', 'SebSSS', 'SssSSs', 'SSSSSs', 'sSSSSS', 'SmmSSS', 'SSSmSS'],
  angry: ['HSbbbS', 'HbbSSS', 'SbbSSS', 'SssSSs', 'SSSSSs', 'sSSSSS', 'WmSSSS', 'mmSSSS'],
  determined: ['HbbbbS', 'HSbSSS', 'SebSSS', 'SssSSs', 'SSSSSs', 'sSSSSS', 'mmmSSS', 'SSsSSS'],
};
// 暗影收轻：眼下那行和鼻底只留背光侧一格，免得脸上一片脏点（5× 下看过：整行 s 像淤青）
const SOFT = {
  SSssSSssSS: 'SSSSSSSSSS', SSssSSssSs: 'SSSSSSSSSs', SSSSssSSSs: 'SSSSSSSSSs', SSSSSsSSss: 'SSSSSsSSSs', SSSSssSSSS: 'SSSSSsSSSS',
  ssSSSssS: 'SSSSSSSS', SsSSSSss: 'SsSSSSSs', ssSSSSSs: 'SSSSSSSs', ssSSSSms: 'SSSSSSms', SSssSSSS: 'SSSsSSSS',
  SssSSs: 'SSSSSs', sSSSSS: 'SSSSSS', sSSmSS: 'SSSmSS',
};
for (const T of [FF, FQ, FS]) for (const k of Object.keys(T)) T[k] = T[k].map((r, i) => (i >= 2 && SOFT[r]) || r);
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(19, 12, v.join('\n')); FACES.F.talk[k] = ['18:22 mxxm', '19:23 xx']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(18, 12, v.join('\n')); FACES.Q.talk[k] = ['18:19 mxm', '19:19 xx']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(17, 12, v.join('\n')); FACES.S.talk[k] = ['18:17 xx', '19:17 mS']; }

// ════════════ 身体 · 正面（旧坐标）════════════
const torsoF = C.block([[24, 24, 17, 30], [25, 26, 14, 33], [27, 41, 14, 33], [42, 44, 16, 31], [49, 56, 16, 31], [57, 63, 15, 32], [64, 69, 14, 33]], 'M');
const placketF = []; for (let y = 25; y <= 44; y++) placketF.push(`${y}:${Math.round(27 - (y - 25) * 8 / 19)} OR`);
const slitF = []; for (let y = 52; y <= 71; y++) { const h = 1 + Math.floor((y - 52) / 5), xl = 23 - h, xr = 24 + h; slitF.push(`${y}:${xl} R${'P' + 'N'.repeat(xr - xl - 2)}O`); }
parts.slitF = slitF;
parts.bodyF = C.merge(torsoF, [
  '22:21 SSSSss', '23:21 sssss', '24:20 RWWWWWw', '25:21 RWWWw', '26:22 RWw',
  ...placketF,
  '45:16 OOORRRRRRRRRRRrr', '46:16 ORRRRRRRRRRRRRrq', '47:16 RRRRRRRRRRRRRrrq', '48:16 rrrrrrrrrrrrrrqq',
  '70:14 OOORRRRRRRRRRRRRRRrr', '71:14 rrrrrrrrrrrrrrrrrrqq',
  ...rep(72, 80, '17 PPNNNn|25 PPNNNn'),
  '81:17 TTTTDd|25 TTTTDd', ...rep(82, 90, '17 TDDDDd|25 TDDDDd'), '91:16 TTDDDDd|25 TDDDDdd', ...rep(92, 95, '16 TDDDDDd|25 TDDDDDd'), '96:16 wwwwwwv|25 wwwwwwv',
]);
parts.knotF = ['45:19 OR', '46:18 OORr', '47:18 ORrq', '48:18 Rrq', '49:18 Rr|21 Rr', '50:18 Rr|21 Rr', '51:18 Rr|21 rq', '52:18 rq|21 rq', '53:18 rq', '54:19 q'];
// 窄袖，小臂黑漆护腕，上下两道红口
parts.armRF = ['25:13 LLL', '26:12 LLLM', ...rep(27, 38, '11 LLMMG'), ...rep(39, 46, '10 LLMMG'), '47:10 OORRr', ...rep(48, 50, '10 AEEFX'), '51:10 rrrrq'];
parts.handRF = ['52:10 HSSSs', '53:10 HSSSs', '54:10 SSSSs', '55:10 SmSms', '56:10 SmSms', '57:11 sss'];
parts.armLF = mirror(parts.armRF, W0, DARKER);
parts.handLF = mirror(parts.handRF, W0, { H: 'S' });
// 黑漆护肩：两片甲叶，上片圆顶受光，下沿包红边
parts.padRF = G(7, 21, `
  ....AAAEE..
  ..AAEEEEEFX
  .AEEEEEEFFX
  AEEEEEEFFXX
  AEEEEEFFFX.
  .OORRRRRrr.
  ..rrrrrrq..
  ..OORRRrr..
  ...rrrrq...
`);
parts.padLF = mirror(parts.padRF, W0, DARKER);
parts.bodyB = C.merge(C.block([[22, 23, 21, 26], [24, 24, 17, 30], [25, 26, 14, 33], [27, 41, 14, 33], [42, 44, 16, 31], [49, 56, 16, 31], [57, 63, 15, 32], [64, 69, 14, 33]], 'M'), [
  '22:21 GGGGGG', '23:20 RRRRRRrr',
  '45:16 OOORRRRRRRRRRRrr', '46:16 ORRRRRRRRRRRRRrq', '47:16 RRRRRRRRRRRRRrrq', '48:16 rrrrrrrrrrrrrrqq',
  ...rep(60, 69, '23 GG'), '70:14 OOORRRRRRRRRRRRRRRrr', '71:14 rrrrrrrrrrrrrrrrrrqq',
  ...rows(parts.bodyF, 72, 96),
]);

// ════════════ 3/4（朝画面左）════════════
parts.bodyQ = shift(parts.bodyF, -1);
parts.slitQ = shift(parts.slitF, -2);
parts.knotQ = shift(parts.knotF, -2);
parts.armRQ = ['25:13 LL', '26:13 LLM', ...rep(27, 38, '12 LLMG'), ...rep(39, 46, '11 LLMG'), '47:11 OORr', ...rep(48, 50, '11 EEFX'), '51:11 rrrq'];
parts.handRQ = ['52:11 HSSs', '53:11 HSSs', '54:11 SSSs', '55:11 SmSs', '56:11 Smss', '57:12 ss'];
parts.armLQ = ['25:32 MMG', '26:32 MMGG', ...rep(27, 38, '32 MMMGGg'), ...rep(39, 46, '33 MMMGGg'), '47:33 RRRrrq', ...rep(48, 50, '33 EEFFFX'), '51:33 rrrrqq'];
parts.handLQ = ['52:33 SSSSss', '53:33 SSSSss', '54:33 SSSSss', '55:33 SmSmss', '56:33 Smsmss', '57:34 ssss'];
parts.padRQ = shift(parts.padRF, 2);
parts.padLQ = shift(mirror(G(6, 21, `
  ....AAAEEE..
  ..AAEEEEEEFX
  .AEEEEEEEFFX
  AEEEEEEEFFXX
  AEEEEEEFFFX.
  .OORRRRRRrr.
  ..rrrrrrrq..
  ..OORRRRrr..
  ...rrrrrq...
`), W0, DARKER), -2);

// ════════════ 侧面（朝画面左）════════════
parts.upperS = C.merge(C.block([[24, 24, 19, 27], [25, 26, 18, 29], [27, 41, 17, 29], [42, 44, 18, 29]], 'M'),
  ['22:20 SSSss', '23:20 Sssss', '24:19 OWRRRrr', '25:18 OR', '26:17 OR', '45:18 OOORRRRRRRrr', '46:18 ORRRRRRRRRrq', '47:18 RRRRRRRRRRrq', '48:18 rrrrrrrrrrqq']);
parts.skirtS = C.merge(C.block([[49, 56, 18, 30], [57, 63, 17, 31], [64, 69, 16, 32]], 'M'),
  [...rep(49, 56, '18 O'), ...rep(57, 63, '17 O'), ...rep(64, 69, '16 O'), '70:16 OOORRRRRRRRRRrrq', '71:16 rrrrrrrrrrrrrrqq']);
parts.knotS = ['45:16 OR', '46:16 ORr', '47:16 Rrq', ...rep(48, 53, '16 Rr'), '54:16 rq'];
parts.padS = G(17, 21, `
  ....AAEE....
  ..AAEEEEFX..
  .AEEEEEEFFX.
  AEEEEEEEFFXX
  AEEEEEEFFFX.
  .ORRRRRRRrr.
  ..rrrrrrrq..
  ..OORRRrr...
  ...rrrrq....
`);
const BOOT = (x, y, sole = true) => G(x - 3, y, [
  '...TTTTDd', ...Array(9).fill('...TDDDDd'), '..TTDDDDd', '.TTDDDDDd', 'TTDDDDDDd', 'TDDDDDDDd', 'TDDDDDDdd', sole ? 'wwwwwwwwv' : '.dddddd..'].join('\n'));
const SHIN = 'PPNNNn';
const legS = (pts, boot = true) => {
  const out = C.limb(pts, SHIN), [ax, ay] = pts[pts.length - 1];
  return boot ? [...out, ...BOOT(ax, ay + 1)] : out;
};
parts.legS_stand = legS([[21, 66], [21, 80]]);
parts.legSfar_stand = far(parts.legS_stand);
const HAND_S = (x, y) => G(x, y, `
  .HSs.
  HSSSs
  SSSSs
  SmSms
  .Sms.
  ..s..`);
// 侧面胳膊：圆柱袖 + 护腕（红口）+ 手
function armTube(pts, o = {}) {
  const n = pts.length, [ex, ey] = pts[n - 1], [px, py] = pts[n - 2];
  const d = Math.hypot(ex - px, ey - py) || 1, ux = (ex - px) / d, uy = (ey - py) / d;
  const sleeve = C.tube(pts, o.r || [3, 2.8, 2.6], 'lLMG', { shift: o.shift || 0 });
  const cuff = C.tube([[ex - ux * 5, ey - uy * 5], [ex - ux * 4, ey - uy * 4]], 2.9, 'ORrq', { shift: o.shift || 0 });
  const guard = C.tube([[ex - ux * 3.4, ey - uy * 3.4], [ex, ey]], 2.8, 'AEFX', { shift: o.shift || 0 });
  return [...sleeve, ...cuff, ...guard];
}
parts.armS = armTube([[24, 26], [23.5, 38], [23, 50]]);
parts.handS = HAND_S(21, 52);

// ════════════ 明暗：袍子重排 + 褶 ════════════
function shadeAll(names) {
  for (const n of names) {
    const p = parts[n];
    if (!Array.isArray(p) || ![...C.toMap(p).values()].some((c) => ROBE.includes(c))) continue;
    const o = {};
    if (/^(body[FQB]|upperS)/.test(n)) Object.assign(o, { hi: [[24, 28, 0.38], [29, 31, 0.18]], row: (y) => (y === 49 || y === 50 ? 1 : 0) });
    else if (/^skirt/.test(n)) Object.assign(o, { lit: 0.36, dark: 0.26 });
    else if (/^arm[RL][FQ]$/.test(n)) Object.assign(o, { lit: 0.42, dark: 0.3, hi: [[25, 30, 0.6]] });
    if (/^arm(LF|LQ)$/.test(n)) o.shift = 1;
    parts[n] = C.relight(p, ROBE, o);
  }
}
shadeAll(['bodyF', 'bodyQ', 'bodyB', 'upperS', 'skirtS', 'armRF', 'armLF', 'armRQ', 'armLQ']);
const fold = (n, f) => { parts[n] = C.marks(parts[n], ROBE, f); };
const FOLD_F = C.creases([31, 30, 27, 41, null], [23, 44, 30, 44, 'U'], [27, 50, 31, 66, null], [17, 52, 15, 66, null], [26, 60, 32, 58, 'U'], [20, 31, 18, 38, null]);
fold('bodyF', FOLD_F); fold('bodyQ', shift(FOLD_F, -1));
fold('bodyB', C.creases([19, 29, 22, 41, null], [29, 29, 26, 41, null], [17, 44, 30, 44, 'U'], [27, 50, 31, 66, null], [17, 52, 15, 66, null]));
fold('upperS', C.creases([25, 30, 26, 40, null], [18, 44, 28, 44, 'U']));
fold('skirtS', C.creases([25, 50, 28, 69, null], [19, 58, 23, 57, 'U']));
fold('armRF', C.creases([11, 38, 14, 40, 'U'], [10, 43, 13, 44, 'U']));
fold('armLF', C.creases([36, 38, 33, 40, 'U'], [37, 43, 34, 44, 'U']));

// ════════════ 动作部件（旧坐标）════════════
const PALM_S = (x, y) => G(x, y, `
  ..S.S...
  .HSmSmS.
  HSmSmSmS
  HSmSmSmS
  HSSSSSSsSs
  HSSSSSSsSs
  HSSSSSSss.
  .SSSSSSs..
  ..SSSss...`);
const PALM_F = (x, y) => G(x, y, `
  .H.S.S
  .HmSmS
  HSSSSSs
  SSSSSSs
  .SSSSs.
  ..ss...`);
const FIST_S = (x, y) => G(x, y, `
  HSSs
  SmSs
  Smms
  .ss.`);
const FOOT_S = (x, y) => G(x, y, `
  ..TTDDDd.
  .TTDDDDDd
  TTDDDDDDd
  TDDDDDDdd
  wwwwwwwwv`);
const legT = (hip, knee, ankle, foot, o = {}) => {
  const sh = o.far ? 1 : 0;
  const k2 = [knee[0] + (ankle[0] - knee[0]) * 0.45, knee[1] + (ankle[1] - knee[1]) * 0.45];
  const p = [...C.tube([hip, knee], [3.4, 3.1], 'PPNn', { shift: sh }), ...C.tube([knee, k2], [3.1, 2.9], 'PPNn', { shift: sh }),
    ...C.tube([k2, ankle], [3, 2.8], 'TTDd', { shift: sh }), ...(foot ? FOOT_S(foot[0], foot[1]) : [])];
  return o.far ? far(p) : p;
};
const HIP = [24, 60];
const rotUp = (n, deg, hip = HIP) => C.clean(C.rotate(parts[n], HIP[0], HIP[1], deg, hip[0] - HIP[0], hip[1] - HIP[1]));
const at = (x, y, deg, hip = HIP) => {
  const a = deg * Math.PI / 180, rx = x - HIP[0], ry = y - HIP[1];
  return [HIP[0] + rx * Math.cos(a) - ry * Math.sin(a) + hip[0] - HIP[0], HIP[1] + rx * Math.sin(a) + ry * Math.cos(a) + hip[1] - HIP[1]];
};
const NECK = [23, 22], SHOULDER = [23.5, 27];
const headAt = (deg, hip, ex = [0, 0]) => { const p = at(NECK[0], NECK[1], deg, hip); return [Math.round(p[0] - NECK[0] + ex[0]), Math.round(p[1] - NECK[1] + ex[1])]; };

const cut = (p, c) => { const m = C.toMap(p); for (const k of C.toMap(c).keys()) m.delete(k); return C.fromMap(m); };
parts.skirtS_lunge = C.merge(C.block([[49, 54, 17, 31], [55, 60, 15, 33], [61, 65, 13, 35], [66, 69, 11, 37]], 'M'),
  [...rep(49, 54, '17 O'), ...rep(55, 60, '15 O'), ...rep(61, 65, '13 O'), ...rep(66, 69, '11 O'), '70:11 OOORRRRRRRRRRRRRRRRRRRRRRrrq', '71:11 rrrrrrrrrrrrrrrrrrrrrrrrrrqq']);
parts.skirtS_lunge = cut(parts.skirtS_lunge, ['60:24 x', '61:23 xxx', '62:23 xxx', '63:22 xxxxx', '64:22 xxxxx', '65:21 xxxxxxx', '66:21 xxxxxxx', '67:20 xxxxxxxxx', '68:20 xxxxxxxxx', '69:19 xxxxxxxxxxx', '70:19 xxxxxxxxxxx', '71:18 xxxxxxxxxxxxx']);
parts.skirtS_lunge = C.merge(parts.skirtS_lunge, ['59:24 R', '60:23 R|25 O', '61:22 R|26 O', '62:22 R|26 O', '63:21 R|27 O', '64:21 R|27 O', '65:20 R|28 O', '66:20 R|28 O', '67:19 R|29 O', '68:19 R|29 O', '69:18 R|30 O', '70:18 R|30 O', '71:17 R|31 O']);
shadeAll(['skirtS_lunge']);
fold('skirtS_lunge', C.creases([30, 52, 35, 69, null], [17, 60, 14, 69, null]));

// ── 出掌（侧面 3 帧）：蓄力 → 弓步前冲 → 定格 ──
parts.upperS_p0 = rotUp('upperS', 4); parts.knotS_p0 = rotUp('knotS', 4); parts.padS_p0 = C.follow(parts.padS, 24, 60, 4);
parts.armS_p0 = armTube([[26, 27], [30, 36], [28, 44]]);
parts.palmS_p0 = shift(PALM_S(0, 0), 22, 39);
parts.farArm_p0 = far(armTube([[22, 28], [16, 33], [11, 33]]));
parts.farPalm_p0 = far(PALM_S(3, 28));
parts.legS_p0n = legT([24, 62], [26, 76], [28, 90], [25, 92]);
parts.legS_p0f = legT([21, 62], [16, 76], [14, 90], [10, 92], { far: true });
parts.upperS_p1 = rotUp('upperS', -6); parts.knotS_p1 = rotUp('knotS', -6); parts.padS_p1 = C.follow(parts.padS, 24, 60, -6);
const sh1 = at(...SHOULDER, -6);
parts.armS_p1 = armTube([sh1, [sh1[0] - 7, sh1[1] + 2], [sh1[0] - 13, sh1[1] + 1]]);
parts.palmS_p1 = PALM_S(Math.round(sh1[0] - 13) - 9, Math.round(sh1[1]) - 4);
parts.farFist_p1 = far([...armTube([[24, 30], [28, 38], [26, 44]]), ...FIST_S(24, 44)]);
parts.legS_p1n = legT([21, 62], [12, 74], [10, 90], [6, 92]);
parts.legS_p1f = legT([27, 62], [33, 76], [38, 90], [35, 92], { far: true });
parts.upperS_p2 = rotUp('upperS', -7); parts.knotS_p2 = rotUp('knotS', -7); parts.padS_p2 = C.follow(parts.padS, 24, 60, -7);
const sh2 = at(...SHOULDER, -7);
parts.armS_p2 = armTube([sh2, [sh2[0] - 9, sh2[1] + 0.5], [sh2[0] - 17, sh2[1]]], { r: [3, 2.8, 2.6] });
parts.palmS_p2 = PALM_S(Math.round(sh2[0] - 17) - 9, Math.round(sh2[1]) - 4);
parts.legS_p2n = legT([20, 62], [11, 74], [9, 90], [5, 92]);
parts.legS_p2f = legT([27, 62], [34, 76], [39, 90], [36, 92], { far: true });

// ── 被弹飞后仰（侧面）──
parts.upperS_h0 = rotUp('upperS', 16); parts.knotS_h0 = rotUp('knotS', 16); parts.padS_h0 = C.follow(parts.padS, 24, 60, 16);
const shh = at(...SHOULDER, 16);
parts.armS_h0 = armTube([shh, [shh[0] - 8, shh[1] + 3], [shh[0] - 15, shh[1] + 2]]);
parts.palmS_h0 = PALM_S(Math.round(shh[0] - 15) - 9, Math.round(shh[1] + 2) - 4);
parts.farArm_h0 = far(armTube([[shh[0] - 1, shh[1] - 1], [shh[0] - 8, shh[1] - 5], [shh[0] - 13, shh[1] - 10]]));
parts.farPalm_h0 = far(PALM_S(Math.round(shh[0] - 13) - 9, Math.round(shh[1] - 10) - 4));
parts.legS_h0n = legT([22, 62], [17, 75], [14, 88], [10, 90]);
parts.legS_h0f = legT([25, 62], [27, 76], [28, 90], [25, 92], { far: true });

// ── 被弹飞（空中）──
const HIP1 = [30, 72], D1 = 40;
parts.upperS_h1 = rotUp('upperS', D1, HIP1); parts.knotS_h1 = rotUp('knotS', D1, HIP1);
parts.skirtS_h1 = C.clean(C.rotate(parts.skirtS, 24, 50, 62, 14, 13));
parts.padS_h1 = C.follow(parts.padS, 24, 60, D1, HIP1[0] - 24, HIP1[1] - 60);
const sh3 = at(...SHOULDER, D1, HIP1);
parts.armS_h1 = armTube([sh3, [sh3[0] - 8, sh3[1] - 4], [sh3[0] - 14, sh3[1] - 10]]);
parts.palmS_h1 = PALM_S(Math.round(sh3[0] - 14) - 9, Math.round(sh3[1] - 10) - 4);
parts.farArm_h1 = far(armTube([[sh3[0] - 1, sh3[1] - 2], [sh3[0] - 6, sh3[1] - 9], [sh3[0] - 9, sh3[1] - 16]]));
parts.farPalm_h1 = far(PALM_S(Math.round(sh3[0] - 9) - 9, Math.round(sh3[1] - 16) - 4));
parts.legS_h1n = legT([29, 73], [19, 79], [14, 89], [9, 89]);
parts.legS_h1f = legT([32, 72], [24, 82], [22, 92], [17, 91], { far: true });

// ── 震惊 F（2 帧）──
const mx = (pts) => pts.map(([x, y]) => [W0 - 1 - x, y]);
const SHK = [
  { L: [[13, 27], [9, 39], [15, 35]], hd: 1, pad: -1 },
  { L: [[13, 26], [7, 34], [10, 25]], hd: -1, pad: -1 },
];
SHK.forEach((k, i) => {
  const [wx, wy] = k.L[2];
  parts['armShL' + i] = armTube(k.L);
  parts['armShR' + i] = armTube(mx(k.L), { shift: 1 });
  parts['palmShL' + i] = PALM_F(Math.round(wx) - 3, Math.round(wy) - 6);
  parts['palmShR' + i] = far(mirror(PALM_F(Math.round(wx) - 3, Math.round(wy) - 6), W0));
});

// ── 握拳 F（2 帧）：两手在身侧攥紧 → 肩一沉、拳往上一提、头压低 ──
parts.fistRF = ['52:10 HSSSs', '53:10 HSmSs', '54:10 SmSms', '55:10 Smsms', '56:11 sss'];
parts.fistLF = mirror(parts.fistRF, W0, { H: 'S' });

// ── 开秘法 F（2 帧）：两小臂抬到胸前、手掌相对 → 双手在胸前一握（右拳包在左掌里）──
{
  const A0 = [[13, 27], [10, 39], [17, 37]], A1 = [[13, 27], [11, 40], [19, 38]];
  parts.armFl0L = armTube(A0); parts.armFl0R = armTube(mx(A0), { shift: 1 });
  parts.armFl1L = armTube(A1); parts.armFl1R = armTube(mx(A1), { shift: 1 });
  // 手掌立着、掌心朝里（从正面看到手背侧沿），指尖朝上
  parts.handFl0L = G(16, 31, `
    .HS.
    HSSs
    HSms
    HSms
    SSSs
    .Ss.`);
  parts.handFl0R = far(mirror(parts.handFl0L, W0));
  parts.handFl1 = G(18, 33, `
    ...HSSs....
    ..HSmSSs...
    .HSSSSmSs..
    HSmSSSSmSs.
    SSSSmSSSmss
    .SSSSSSSss.
    ..sssssss..`);
}

// ── 摆架势 Q（1 帧）──
{
  const dy = 3;
  parts.upperQ_st = shift(rows(parts.bodyQ, 22, 48), 0, dy);
  parts.skirtQ_st = cut(C.merge(C.block([[52, 58, 14, 32], [59, 65, 12, 34], [66, 71, 10, 36]], 'M'),
    ['72:10 OOORRRRRRRRRRRRRRRRRRRRRRrrq', '73:10 rrrrrrrrrrrrrrrrrrrrrrrrrrqq']),
  ['62:23 x', '63:22 xxx', '64:22 xxx', '65:21 xxxxx', '66:21 xxxxx', '67:20 xxxxxxx', '68:20 xxxxxxx', '69:19 xxxxxxxxx', '70:19 xxxxxxxxx', '71:18 xxxxxxxxxxx', '72:18 xxxxxxxxxxx', '73:17 xxxxxxxxxxxxx']);
  parts.skirtQ_st = C.merge(parts.skirtQ_st, ['61:23 R', '62:22 R|24 O', '63:21 R|25 O', '64:21 R|25 O', '65:20 R|26 O', '66:20 R|26 O', '67:19 R|27 O', '68:19 R|27 O', '69:18 R|28 O', '70:18 R|28 O', '71:17 R|29 O', '72:17 R|29 O', '73:16 R|30 O']);
  shadeAll(['skirtQ_st']);
  fold('skirtQ_st', C.creases([30, 55, 34, 71, null], [15, 60, 12, 71, null]));
  parts.knotQ_st = shift(parts.knotQ, 0, dy);
  parts.legQ_stL = legT([19, 64], [13, 78], [12, 90], [8, 92]);
  const footR = shift(mirror(FOOT_S(0, 0), 9), 33, 92);
  parts.legQ_stR = [...legT([28, 64], [34, 78], [35, 90], null), ...footR];
  parts.farArmQ_st = far(armTube([[15, 31], [9, 37], [4, 33]]));
  parts.farPalmQ_st = far(PALM_S(-4, 29));
  parts.armQ_st = armTube([[33, 31], [37, 40], [31, 46]], { shift: 1 });
  parts.fistQ_st = FIST_S(27, 45);
  parts.padRQ_st = shift(parts.padRQ, 0, dy); parts.padLQ_st = shift(parts.padLQ, 0, dy);
}

// ── 撑地爬起（侧面 2 帧）──
const GU = [{ deg: -35, hip: [28, 86] }, { deg: -18, hip: [27, 78] }];
GU.forEach((g, i) => {
  parts['upperS_g' + i] = rotUp('upperS', g.deg, g.hip); parts['knotS_g' + i] = rotUp('knotS', g.deg, g.hip);
  parts['padS_g' + i] = C.follow(parts.padS, 24, 60, g.deg, g.hip[0] - 24, g.hip[1] - 60);
  const belt = at(24, 48, g.deg, g.hip);
  parts['skirtS_g' + i] = C.clean(C.rotate(parts.skirtS, 24, 50, g.deg * 0.4, belt[0] - 24, belt[1] - 50 + 1));
});
{
  const s0 = at(...SHOULDER, -35, GU[0].hip), s1 = at(...SHOULDER, -18, GU[1].hip);
  parts.armS_g0 = armTube([s0, [s0[0] - 1, s0[1] + 14], [s0[0] - 2, 89]]);
  parts.handS_g0 = G(Math.round(s0[0] - 2) - 4, 91, `
    ..HSSs.
    HSSSSSs
    SmSmSms`);
  parts.farArm_g0 = far(armTube([[s0[0] + 1, s0[1] - 1], [s0[0] + 4, s0[1] + 9], [16, 74]]));
  parts.farHand_g0 = far(FIST_S(14, 74));
  parts.legS_g0n = [...legT([28, 87], [20, 93], [34, 94], null), ...C.tube([[35, 94], [37, 90]], 2.4, 'TTDd')];
  parts.legS_g0f = legT([27, 84], [16, 79], [15, 90], [11, 92], { far: true });
  parts.armS_g1 = armTube([s1, [s1[0] - 2, s1[1] + 9], [16, 72]]);
  parts.handS_g1 = G(12, 71, `
    .HSSs
    HSSSSs
    SmSmSs`);
  parts.farArm_g1 = far(armTube([[s1[0] + 1, s1[1] - 1], [s1[0] - 1, s1[1] + 11], [s1[0] - 3, s1[1] + 22]]));
  parts.farHand_g1 = far(HAND_S(Math.round(s1[0] - 3) - 2, Math.round(s1[1] + 23)));
  parts.legS_g1n = [...legT([27, 79], [24, 93], [36, 94], null), ...C.tube([[37, 94], [39, 90]], 2.4, 'TTDd')];
  parts.legS_g1f = legT([25, 77], [14, 75], [13, 90], [9, 92], { far: true });
}

// ════════════ 成年身形：旧坐标 → 新坐标 ════════════
// INS：在这些旧行之前各插一行（复制上一行）。颈 23，胸腹 30/35/40，袍摆 55/63，小腿 76，靴筒 86。
const INS = [23, 30, 35, 40, 55, 63, 76, 86];
const XF = [19, 29], XS = [26];              // 正面 / 3/4 在胸两侧各插 1 列；侧面在背后插 1 列
const step = (v, ins) => v + ins.reduce((a, i) => a + Math.max(0, Math.min(1, v - (i - 1))), 0);
const Yn = (y) => step(y, INS);
// mode：'F' 'S' 横纵都长；'legF' 纵向长 + 右腿平移 2（腿不变粗）；'slit' 纵向长 + 平移 1（开衩跟袍子中线）；'y' 只纵向长
function xform(part, mode) {
  const out = new Map();
  for (const [k, ch] of C.toMap(part)) {
    const [x, y] = k.split(',').map(Number);
    const ny = Yn(y), ys = INS.includes(y + 1) ? [ny, ny + 1] : [ny];
    const m = typeof mode === 'function' ? mode(y) : mode;
    let xs;
    if (m === 'F' || m === 'S') { const ins = m === 'F' ? XF : XS, nx = step(x, ins); xs = ins.includes(x + 1) ? [nx, nx + 1] : [nx]; }
    else if (m === 'legF') xs = [x + (x >= 24 ? 2 : 0)];
    else if (m === 'slit') xs = [x + 1];
    else xs = [x];
    for (const yy of ys) for (const xx of xs) out.set(`${xx},${yy}`, ch);
  }
  return C.fromMap(out);
}
// 头：在下巴第 20 行前插一行（复制第 19 行），下颌更长更方
const headGrow = (p) => {
  const out = new Map();
  for (const [k, ch] of C.toMap(p)) {
    const [x, y] = k.split(',').map(Number);
    out.set(`${x},${y >= 20 ? y + 1 : y}`, ch);
    if (y === 19) out.set(`${x},20`, ch);
  }
  return C.fromMap(out);
};

// ════════════ 帧（层的偏移按新坐标写）════════════
const fr = (view, layers, o = {}) => {
  const h = layers.find((L) => /^head/.test(L.p)) || {};
  return Object.assign({ view, layers, faces: view !== 'B', faceDx: h.dx || 0, faceDy: h.dy || 0 }, o);
};
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const LABELS = {};
const frames = {};
// 正面 / 3/4 的头跟着加宽后的胸口居中：dx +1
const HF = (p, dx = 0, dy = 0) => L(p, dx + 1, dy);
// 侧面：旧坐标里算出的头位置，按颈根点换到新坐标
const hd = (deg, hip, ex) => { const [dx, dy] = headAt(deg, hip, ex); return L('headS', Math.round(step(23 + dx, XS) - 23), Math.round(Yn(22 + dy) - 22)); };

frames.idleF = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), HF('headF'), L('armRF', 0, 0, true), L('handRF'), L('armLF', 0, 0, true), L('handLF'), L('padRF', 0, 0, true), L('padLF', 0, 0, true)], { talk: true });
frames.idleQ = fr('Q', [L('armRQ'), L('handRQ'), L('padRQ'), L('bodyQ'), L('slitQ'), L('knotQ', 0, 0, true), HF('headQ'), L('armLQ', 0, 0, true), L('handLQ'), L('padLQ', 0, 0, true)], { talk: true });
frames.idleS = fr('S', [L('legSfar_stand', 2), L('legS_stand'), L('skirtS'), L('upperS'), L('knotS', 0, 0, true), L('headS'), L('armS', 0, 0, true), L('handS'), L('padS', 0, 0, true)], { talk: true });
frames.idleB = fr('B', [L('bodyB'), HF('headB'), L('armRF', 0, 0, true), L('handRF'), L('armLF', 0, 0, true), L('handLF'), L('padRF', 0, 0, true), L('padLF', 0, 0, true)]);
Object.assign(LABELS, { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧', idleB: '站·背' });

// ── 盘腿打坐 F（3 帧）：移植少年版盘腿结构，按成年身形下移并让肩膀呼吸起伏 ──
const SIT = 37;
const YOUTH = require('./sprite_parts_xiaoyan.js');
parts.legsSit = YOUTH.parts.legsSit;
parts.upperSit = YOUTH.parts.upperF;
parts.armsSit = YOUTH.parts.armsSit;
parts.handsSit = YOUTH.parts.handsSit;
for (let k = 0; k < 3; k++) {
  const up = [0, -1, -1][k], hd = [0, -1, -2][k];
  frames['sitF' + k] = fr('F', [L('legsSit'), L('upperSit', 0, SIT + up), L('knotF', 0, SIT + up, true), HF('headF', 0, SIT + hd), L('armsSit', 0, up + 3, true), L('handsSit', 0, up + 3)],
    { exprs: ['calm', 'determined', 'neutral', 'smirk'] });
  LABELS['sitF' + k] = '打坐' + (k + 1);
}

frames.stanceQ = fr('Q', [L('farPalmQ_st'), L('farArmQ_st'), L('padRQ_st'), L('legQ_stL'), L('legQ_stR'), L('skirtQ_st'), L('upperQ_st'), L('knotQ_st', 0, 0, true), L('headQ', 1, 4),
  L('armQ_st', 0, 0, true), L('fistQ_st'), L('padLQ_st', 0, 0, true)], { exprs: ['serious', 'determined', 'angry'], w: 56, ox: 8, foot: [32, 98] });
LABELS.stanceQ = '摆架势';

frames.palmS0 = fr('S', [L('farPalm_p0'), L('farArm_p0'), L('legS_p0f'), L('legS_p0n'), L('skirtS'), L('upperS_p0'), L('knotS_p0', 0, 0, true), hd(4, HIP),
  L('armS_p0', 0, 0, true), L('palmS_p0'), L('padS_p0', 0, 0, true)], { exprs: ['serious', 'determined', 'angry'] });
const WIDE = { w: 64, ox: 14, foot: [38, 98] };
frames.palmS1 = fr('S', [L('farFist_p1'), L('legS_p1f'), L('legS_p1n'), L('skirtS_lunge'), L('upperS_p1'), L('knotS_p1', 0, 0, true), hd(-6, HIP),
  L('armS_p1', 0, 0, true), L('palmS_p1'), L('padS_p1', 0, 0, true)], Object.assign({ exprs: ['angry', 'determined'] }, WIDE));
frames.palmS2 = fr('S', [L('farFist_p1'), L('legS_p2f'), L('legS_p2n'), L('skirtS_lunge'), L('upperS_p2'), L('knotS_p2', 0, 0, true), hd(-7, HIP),
  L('armS_p2', 0, 0, true), L('palmS_p2'), L('padS_p2', 0, 0, true)], Object.assign({ exprs: ['angry', 'determined'] }, WIDE));
Object.assign(LABELS, { palmS0: '出掌·蓄力', palmS1: '出掌·前冲', palmS2: '出掌·定格' });

frames.hitS0 = fr('S', [L('farPalm_h0'), L('farArm_h0'), L('legS_h0f'), L('legS_h0n'), L('skirtS'), L('upperS_h0'), L('knotS_h0', 0, 0, true), hd(16, HIP, [2, 1]),
  L('armS_h0', 0, 0, true), L('palmS_h0'), L('padS_h0', 0, 0, true)], { exprs: ['shock', 'angry'] });
frames.hitS1 = fr('S', [L('farPalm_h1'), L('farArm_h1'), L('legS_h1f'), L('legS_h1n'), L('skirtS_h1'), L('upperS_h1'), L('knotS_h1', 0, 0, true), hd(D1, HIP1, [2, 0]),
  L('armS_h1', 0, 0, true), L('palmS_h1'), L('padS_h1', 0, 0, true)], { exprs: ['shock'], w: 72 });
Object.assign(LABELS, { hitS0: '被弹飞', hitS1: '飞出', fallS: '倒地' });

for (let i = 0; i < 2; i++) {
  const k = SHK[i];
  frames['shockF' + i] = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), HF('headF', 0, k.hd), L('armShL' + i, 0, 0, true), L('armShR' + i, 0, 0, true),
    L('padRF', 0, k.pad, true), L('padLF', 0, k.pad, true), L('palmShL' + i), L('palmShR' + i)], { exprs: ['shock', 'serious', 'angry'] });
  frames['shockQ' + i] = fr('Q', [L('armShL' + i, 0), L('palmShL' + i, 0), L('padRQ', 0, k.pad), L('bodyQ'), L('slitQ'), L('knotQ', 0, 0, true), HF('headQ', 0, k.hd),
    L('armShR' + i, -2, 0, true), L('padLQ', 0, k.pad, true), L('palmShR' + i, -2, 0)], { exprs: ['shock', 'serious', 'angry'] });
  LABELS['shockF' + i] = '震惊·正' + (i + 1); LABELS['shockQ' + i] = '震惊·斜' + (i + 1);
}

frames.fistF0 = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), HF('headF', 0, 1), L('armRF', 0, 0, true), L('fistRF'), L('armLF', 0, 0, true), L('fistLF'),
  L('padRF', 0, 0, true), L('padLF', 0, 0, true)], { exprs: ['angry', 'determined', 'serious', 'sad'] });
frames.fistF1 = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), HF('headF', 0, 2), L('armRF', -1, -2, true), L('fistRF', -1, -2), L('armLF', 1, -2, true), L('fistLF', 1, -2),
  L('padRF', 0, -1, true), L('padLF', 0, -1, true)], { exprs: ['angry', 'determined', 'serious', 'sad'] });
Object.assign(LABELS, { fistF0: '握拳1', fistF1: '握拳2' });

frames.flameF0 = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), HF('headF'), L('armFl0L', 0, 0, true), L('armFl0R', 0, 0, true), L('handFl0L'), L('handFl0R'),
  L('padRF', 0, 0, true), L('padLF', 0, 0, true)], { exprs: ['determined', 'serious', 'angry'] });
frames.flameF1 = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), HF('headF', 0, -1), L('armFl1L', 0, 0, true), L('armFl1R', 0, 0, true), L('handFl1'),
  L('padRF', 0, -1, true), L('padLF', 0, -1, true)], { exprs: ['determined', 'angry', 'serious'] });
Object.assign(LABELS, { flameF0: '开秘法·抬手', flameF1: '开秘法·一握' });

const GUW = { w: 64, ox: 16, foot: [40, 98] };
for (let i = 0; i < 2; i++) {
  const g = GU[i];
  frames['getupS' + i] = fr('S', [L('farArm_g' + i), L('farHand_g' + i), L('legS_g' + i + 'f'), L('legS_g' + i + 'n'), L('skirtS_g' + i), L('upperS_g' + i), L('knotS_g' + i, 0, 0, true),
    hd(g.deg, g.hip), L('armS_g' + i, 0, 0, true), L('handS_g' + i), L('padS_g' + i, 0, 0, true)], Object.assign({ exprs: ['angry', 'determined', 'serious'] }, GUW));
  LABELS['getupS' + i] = '爬起' + (i + 1);
}

// ── 把用到的部件整格换到新坐标（每个部件只换一次，按它所在帧的朝向）──
{
  const used = new Map();
  for (const f of Object.values(frames)) for (const l of f.layers) { if (!used.has(l.p)) used.set(l.p, new Set()); used.get(l.p).add(f.view); }
  for (const [n, vs] of used) {
    if (vs.has('S') && vs.size > 1) throw new Error(`part ${n} used in S and non-S views`);
    if (/^head/.test(n)) { parts[n] = headGrow(parts[n]); continue; }
    let mode;
    if (vs.has('S')) mode = /^(upperS|skirtS|knotS|padS)/.test(n) ? 'S' : 'y';
    else if (/^slit/.test(n)) mode = 'slit';
    else if (/^body[FQB]$/.test(n)) mode = (y) => (y >= 72 ? 'legF' : 'F');
    else if (/^leg/.test(n)) mode = 'legF';
    else mode = 'F';
    parts[n] = xform(parts[n], mode);
  }
  // 宽帧：整体右移 1 格居中，宽 +4，脚底点跟着走
  for (const f of Object.values(frames)) {
    f.ox = (f.ox || 0) + 1;
    if (f.w) f.w += 4;
    if (f.foot) f.foot = [f.foot[0] + 2, FOOT[1]];
  }
}

// ── 倒地（宽帧 110）：用新身形的侧面部件整格转 90°（无损），仰面、头在右；近腿屈膝立起，近手甩到头顶上方 ──
{
  const src = [parts.legSfar_stand, parts.skirtS, far(parts.armS), far(parts.handS), parts.upperS, parts.knotS, parts.padS, parts.headS, FACES.S.set.shock];
  const OY = 86, BOT = Yn(96);
  parts.fallBody = C.rotCW(src, BOT, 14, 2, OY, 110, H);
  // 旧倒地帧里手画的腿、手 → 新坐标：x 沿身长方向按纵向插行换算，y 整体下移
  const FP = ([x, y]) => [2 + BOT - Yn(96 - (x - 2)), y + (OY - 79)];
  parts.fallLeg = legT(...[[38, 89], [28, 77], [19, 89]].map(FP), FP([12, 92]));
  parts.fallArm = armTube([[70, 87], [74, 78], [78, 70]].map(FP));
  const [hx, hy] = FP([76, 63]);
  parts.fallHand = G(Math.round(hx), Math.round(hy), `
    .S.S..
    SmSmS.
    HSSSSs
    HSSSSs
    .SSss.`);
}
frames.fallS = { view: 'S', w: 110, foot: [12, FOOT[1]], layers: [L('fallBody'), L('fallLeg'), L('fallArm', 0, 0, true), L('fallHand')], faces: false };

const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  stance: { seq: [[1, 'stanceQ']] },
  palm: { seq: [[0.25, 'palmS0'], [0.45, 'palmS1'], [1, 'palmS2']] },
  hit: { seq: [[0.25, 'hitS0'], [0.5, 'hitS1'], [1, 'fallS']] },
  getup: { seq: [[0.5, 'getupS0'], [1, 'getupS1']] },
  shock: { seq: [[0.4, 'shock*0'], [1, 'shock*1']] },
  sit: { seq: [[0.33, 'sitF0'], [0.66, 'sitF1'], [1, 'sitF2']], loop: true },
  fist: { seq: [[0.5, 'fistF0'], [1, 'fistF1']] },
  flame: { seq: [[0.5, 'flameF0'], [1, 'flameF1']] },
};

module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE, parts, frames, ACTS, FACES, LABELS };
