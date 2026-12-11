// 萧炎（儿童版，约 6–10 岁：原著四岁练气、十岁九段）手画像素部件。帧 40 宽 × 72 高，脚底点 [20,70]。
// 同款深灰袍、暗红边和腰带，缩小；头大、脸圆，短刺发。约 3.3 头身。
// 部件语法、光向、材质色带都照少年版 tools/sprite_parts_xiaoyan.js。外描边、投影线由 sprite_build.js 加。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');
const C = require('./sprite_parts_xiaoyan_common.js');

const W = 40, H = 72, FOOT = [20, 70];
const PAL = {
  K: '#1a1020',
  l: '#c8bcb4', L: '#9a90a2', M: '#686079', G: '#433b5e', g: '#251e3c',
  O: '#c9553f', R: '#8e2a33', r: '#61192e', q: '#3c1027',
  P: '#4f4860', N: '#363044', n: '#221c2e',
  T: '#7a5a48', D: '#523a32', d: '#33231f',
  w: '#d6cfc6', v: '#8f8596',
  H: '#ffe2c6', S: '#f0b993', s: '#c88463', m: '#8a4638',
  a: '#6a6488', h: '#433d5c', B: '#25203a', b: '#120e1c',
  W: '#f1ebe2', e: '#ffffff', p: '#cfc6da', x: '#5a1626',
};
const RAMPS = ['lLMGg', 'ORrq', 'PNn', 'TDd', 'wv', 'HSs', 'mm', 'ahBb', 'Wvv', 'epp'];
const OUTLINE = 'K';
const ROBE = 'lLMGg';
const DARKER = { l: 'L', L: 'M', M: 'G', G: 'g', g: 'g', P: 'N', N: 'n', n: 'n', T: 'D', D: 'd', d: 'd', w: 'v', H: 'S', S: 's', s: 'm', O: 'R', R: 'r', r: 'q' };
const far = (part) => recolor(part, DARKER);
const parts = {};

// ════════════ 头（三个朝向）════════════
// 正面：三簇尖发朝上、左鬓一簇朝外；额前碎发两绺；脸圆、腮帮宽，下巴短。
parts.headF = G(11, 1, `
  ........B.........
  ..B.....hB....B...
  ..hB...hBBb..hB...
  ...hB.haBBBb.hBb..
  ...haaaBBBBBhBBb..
  ..haahBBBBBBBBBBb.
  .haahBBBBBBBBBBBBb
  BhahBBBBBBBBBBBBBb
  .hBBBBBBBBBBBBBBBb
  .hBBBhBBBBBBhBBBBb
  .hBHBBBSBBBBSBBBBb
  .BHHBSSSBBSSSSBBBb
  .BHSSSSSSSSSSSSSBb
  .HSSSSSSSSSSSSSSsb
  sHSSSSSSSSSSSSSSss
  SHSSSSSSSSSSSSSSsm
  sHSSSSSSSSSSSSSSsm
  .HSSSSSSSSSSSSSSs.
  .HSSSSSSSSSSSSSss.
  ..SSSSSSSSSSSSSss.
  ..SSSSSSSSSSSSss..
  ...SSSSSSSSSSss...
  .....sSSSSSss.....
`);
// 3/4：脸往左转，鼻尖顶出左轮廓，耳朵在右，后脑头发多
parts.headQ = G(11, 1, `
  .......B..........
  .B.....hB....B....
  .hB...hBBb..hBB...
  ..hB.haBBBb.hBBb..
  ..haaaBBBBBhBBBb..
  .haahBBBBBBBBBBBb.
  haahBBBBBBBBBBBBBb
  hahBBBBBBBBBBBBBBb
  .hBBBBBBBBBBBBBBBb
  .hBBhBBBBBBhBBBBBb
  .hHBBBSBBBBBBBBBBb
  .HHSBSSSSBBBBBBBBb
  .HSSSSSSSSSSBBBBBb
  .HSSSSSSSSSSsBBBb.
  HSSSSSSSSSSSsSsBb.
  SSSSSSSSSSSSssmBb.
  .SSSSSSSSSSSsSsb..
  .SSSSSSSSSSSss....
  .SSSSSSSSSSss.....
  ..SSSSSSSSSs......
  ..SSSSSSSSss......
  ...SSSSSSss.......
  .....ssss.........
`);
// 侧面（朝画面左）：前额、鼻尖、下巴三处出轮廓，后脑大
parts.headS = G(11, 1, `
  ........B.........
  ...B....hB...B....
  ...hB..hBBb..hB...
  ....hBhaBBBb.hBBb.
  ....haaaBBBBBhBBBb
  ...haahBBBBBBBBBBB
  ..haahBBBBBBBBBBBb
  .hahBBBBBBBBBBBBBb
  .hBBBBBBBBBBBBBBBb
  .hBBhBBBBBBBBBBBBb
  .hHBBSBBBBBBBBBBBb
  .HSSBSSSBBBBBBBBBb
  .HSSSSSSBBBBBBBBb.
  .HSSSSSSSBBBBBBBb.
  HSSSSSSSSsBBBBBb..
  SSSSSSSSSssmBBb...
  .SSSSSSSSsSsBb....
  .SSSSSSSSSsb......
  .SSSSSSSSs........
  .SSSSSSSs.........
  ..SSSSSSs.........
  ..SSSSss..........
  ...ssss...........
`);

// ════════════ 表情 ════════════
// F：x13..26、y14..21。眼 3 格宽 2 格高（比少年大，显小），高光在左上；眉短。
const FF = {
  neutral: `
    SbbbSSSSSSbbbS
    SSSSSSSSSSSSSS
    SSebbSSSSebbSS
    SSbbbSSSSbbbSS
    SSSSSSsSSSSSSS
    SSSSSSSSSSSSSS
    SSSSSSmmSSSSSS
    SSSSSSSSSSSSSS`,
  smile: `
    SSbbSSSSSSbbSS
    SSSSSSSSSSSSSS
    SSebbSSSSebbSS
    SSbbbSSSSbbbSS
    SSSSSSsSSSSSSS
    SSSSmSSSSmSSSS
    SSSSSmxxmSSSSS
    SSSSSSmmSSSSSS`,
  // 得意：右眉挑高、左眉压低，眼皮半垂，嘴角往右上翘
  smug: `
    SSSSSSSSSSbbbS
    SbbbSSSSSSSSSS
    SSbbbSSSSbbbSS
    SSebbSSSSebbSS
    SSSSSSsSSSSSSS
    SSSSSSSSSSmSSS
    SSSSSSmmmmSSSS
    SSSSSSSSSSSSSS`,
  determined: `
    SbbSSSSSSSSbbS
    SSSbbSSSSbbSSS
    SSebbSSSSebbSS
    SSbbbSSSSbbbSS
    SSSSSSsSSSSSSS
    SSSSSSSSSSSSSS
    SSSSSmmmmSSSSS
    SSSSSSSSSSSSSS`,
  // 打坐：闭眼
  calm: `
    SbbbSSSSSSbbbS
    SSSSSSSSSSSSSS
    SSSSSSSSSSSSSS
    SSbbbSSSSbbbSS
    SSSSSSsSSSSSSS
    SSSSSSSSSSSSSS
    SSSSSSmmSSSSSS
    SSSSSSSSSSSSSS`,
  // 打坐得意：闭眼弯成 ^ ^，眉挑起，嘴咧开
  calmSmug: `
    SSbbSSSSSSbbSS
    SSSSSSSSSSSSSS
    SSSbSSSSSSbSSS
    SSbSbSSSSbSbSS
    SSSSSSsSSSSSSS
    SSSSmSSSSmSSSS
    SSSSSmmmmSSSSS
    SSSSSSSSSSSSSS`,
};
// Q：x12..21。远眼 2 格、近眼 3 格
const FQ = {
  neutral: `
    bbSSSbbbSS
    SSSSSSSSSS
    ebSSSebbSS
    bbSSSbbbSS
    SSsSSSSSSS
    SSSSSSSSSS
    SmmSSSSSSS
    SSSSSSSSSS`,
  smile: `
    bSSSSSbbSS
    SSSSSSSSSS
    ebSSSebbSS
    bbSSSbbbSS
    SSsSSSSSSS
    SmSSmSSSSS
    SSmxmSSSSS
    SSSSSSSSSS`,
  smug: `
    SSSSSbbbSS
    bbSSSSSSSS
    bbSSSbbbSS
    ebSSSebbSS
    SSsSSSSSSS
    SSSmSSSSSS
    SmmSSSSSSS
    SSSSSSSSSS`,
  determined: `
    bSSSSSbbSS
    SbSSSbSSSS
    ebSSSebbSS
    bbSSSbbbSS
    SSsSSSSSSS
    SSSSSSSSSS
    SmmmSSSSSS
    SSSSSSSSSS`,
};
// S：x12..17（侧脸一只眼，嘴在前沿）
const FS = {
  neutral: ['SbbbSS', 'SSSSSS', 'SebSSS', 'SbbSSS', 'SSSSSS', 'SSSSSS', 'mSSSSS', 'SSSSSS'],
  smile: ['SbbSSS', 'SSSSSS', 'SebSSS', 'SbbSSS', 'SSSSSS', 'SmSSSS', 'xmSSSS', 'SSSSSS'],
  smug: ['SSbbSS', 'SbSSSS', 'SbbSSS', 'SebSSS', 'SSSSSS', 'SSmSSS', 'mmSSSS', 'SSSSSS'],
  determined: ['SbSSSS', 'SSbbSS', 'SebSSS', 'SbbSSS', 'SSSSSS', 'SSSSSS', 'mmSSSS', 'SSSSSS'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(13, 14, v); FACES.F.talk[k] = ['19:18 mxxm', '20:19 xx']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(12, 14, v); FACES.Q.talk[k] = ['19:12 mxm', '20:13 x']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(12, 14, v.join('\n')); FACES.S.talk[k] = ['20:12 xx', '21:12 mS']; }
parts.headF = [...parts.headF, ...FACES.F.set.neutral];
parts.headQ = [...parts.headQ, ...FACES.Q.set.neutral];
parts.headS = [...parts.headS, ...FACES.S.set.neutral];

// ════════════ 身体 ════════════
// 正面：交领右衽（y 字），暗红领边 2 格，白内领；腰带；袍到膝下，前襟下摆开衩露出裤子；布靴白底。
const torsoF = C.block([[25, 25, 16, 23], [26, 38, 14, 25], [42, 45, 14, 25], [46, 48, 13, 26], [49, 52, 12, 27]], 'M');
const placket = [];
for (let y = 25; y <= 38; y++) placket.push(`${y}:${Math.round(21 - (y - 25) * 5 / 13)} OR`);
const trimF = [
  '24:18 ssss', '25:17 RWWw', '26:19 Ww',
  ...placket,
  '39:14 ORRRRRRRRRRr', '40:14 RRRRRRRRRRrq', '41:14 rrrrrrrrrrqq',
  '51:12 OOORRRRRRRRRRrrq', '52:12 rrrrrrrrrrrrrrqq',
  ...rep(53, 60, '15 PNNn|21 PNNn'), '61:15 nnnn|21 nnnn',
  '62:15 TDDd|21 TDDd', '63:15 TDDd|21 TDDd', '64:14 TTDDd|21 TTDDd', '65:14 TDDDd|21 TDDDd', '66:14 TDDDd|21 TDDDd', '67:14 TDDDd|21 TDDDd', '68:14 wwwwv|21 wwwwv',
];
parts.bodyF = C.merge(torsoF, trimF);
parts.slitF = ['46:19 RO', '47:18 RnO', '48:18 RnnO', '49:18 RnnO', '50:18 RPnO', '51:18 RPNO', '52:18 rPNr'];
parts.knotF = ['39:15 OR', '40:15 ORR', '41:15 RRr', '42:15 Rr|18 Rr', '43:15 Rr|18 rq', '44:15 rq|18 rq', '45:16 q'];
// 胳膊：自然下垂，袖子比少年短粗，袖口暗红；手掌侧面露两根指缝
parts.armRF = ['26:13 LL', '27:12 LLLM', ...rep(28, 33, '11 LLMMG'), ...rep(34, 40, '11 LLMMG'), ...rep(41, 43, '10 LLMMMG'), '44:10 OORRRr', '45:10 rrrrrq'];
parts.handRF = ['46:11 HSSs', '47:11 SSSs', '48:11 SmSm', '49:12 ss'];
parts.armLF = mirror(parts.armRF, W, DARKER);
parts.handLF = mirror(parts.handRF, W, { H: 'S' });
parts.legsF = rows(parts.bodyF, 53, 68);

// 3/4：袍子整体往左 1 格；远臂（画面左）窄，近臂（画面右）宽一格
parts.bodyQ = shift(parts.bodyF, -1);
parts.slitQ = shift(parts.slitF, -2);
parts.knotQ = shift(parts.knotF, -2);
parts.armRQ = ['26:13 LL', '27:13 LLM', ...rep(28, 40, '12 LLMG'), ...rep(41, 43, '11 LLMMG'), '44:11 OORRr', '45:11 rrrrq'];
parts.handRQ = ['46:12 HSs', '47:12 SSs', '48:12 Sms', '49:13 s'];
parts.armLQ = ['26:24 MG', '27:24 MMGG', ...rep(28, 40, '24 MMMGGg'), ...rep(41, 43, '24 MMMGGgg'), '44:24 RRRRrrq', '45:24 rrrrqqq'];
parts.handLQ = ['46:25 SSSs', '47:25 SSss', '48:25 Smsm', '49:26 ss'];

// 侧面（朝画面左）：前沿一条暗红衽边，腰结垂在前面
parts.upperS = C.merge(C.block([[25, 25, 17, 22], [26, 38, 15, 24]], 'M'), ['24:18 ssss', '25:17 OWRRRr', '26:16 R', '39:15 ORRRRRRRRr', '40:15 RRRRRRRRrq', '41:15 rrrrrrrrqq']);
parts.skirtS = C.merge(C.block([[42, 45, 15, 24], [46, 49, 14, 25], [50, 52, 13, 26]], 'M'),
  [...rep(42, 45, '15 O'), ...rep(46, 49, '14 O'), '50:13 O', '51:13 OORRRRRRRRRrrq', '52:13 rrrrrrrrrrrrqq']);
parts.knotS = ['39:14 OR', '40:14 ORr', '41:14 Rrq', ...rep(42, 45, '14 Rr'), '46:14 rq'];

// ════════════ 侧面腿（4 相位）════════════
// 0 前脚踩出去  1 在身下  2 后脚蹬地（脚跟抬）  3 往前收（脚离地）。远腿 = far()，晚半周期。
const BOOT_S = (x, y) => G(x, y, `
  ..TDDd
  ..TDDd
  .TTDDd
  TTDDDd
  TDDDDd
  wwwwwv`);
const BOOT_S_UP = (x, y) => G(x, y, `
  ..TDd.
  ..TDDd
  .TTDDd
  TTDDdv
  TDDdv.
  wwv...`);
const SHIN = 'PNNn';
const LEGK = [
  [...C.limb([[18, 50], [16, 56], [14, 62]], SHIN), ...BOOT_S(12, 63)],
  [...C.limb([[18, 50], [18, 56], [18, 62]], SHIN), ...BOOT_S(16, 63)],
  [...C.limb([[18, 50], [21, 56], [23, 62]], SHIN), ...BOOT_S_UP(21, 63)],
  [...C.limb([[18, 50], [16, 55], [19, 60]], SHIN), ...BOOT_S(17, 61)],
];
for (let k = 0; k < 4; k++) { parts['legS' + k] = LEGK[k]; parts['legSfar' + k] = far(LEGK[k]); }

// ════════════ 胳膊（圆柱袖：tube 按法线分明暗）════════════
// 袖子 + 暗红袖口 + 手。pts 从肩到腕。
const HAND_S = (x, y) => G(x, y, `
  HSs
  SSs
  Sms
  .s.`);
function armS(pts, o = {}) {
  const n = pts.length, [ex, ey] = pts[n - 1], [px, py] = pts[n - 2];
  const d = Math.hypot(ex - px, ey - py) || 1, ux = (ex - px) / d, uy = (ey - py) / d;
  const sleeve = C.tube(pts, o.r || [2.2, 2.2, 2.4], 'lLMG');
  const cuff = C.tube([[ex - ux * 1.2, ey - uy * 1.2], [ex, ey]], 2.3, 'ORrq');
  const hand = HAND_S(Math.round(ex + ux * 2.2) - 1, Math.round(ey + uy * 2.2) - 1);
  return { arm: [...sleeve, ...cuff], hand };
}
const ARM_S = {
  mid: armS([[20, 27], [20, 36], [19.5, 43.5]]),
  back: armS([[20, 27], [22, 36], [24.5, 42.5]]),
  fwd: armS([[20, 27], [17.5, 36], [14.5, 42]]),
};
for (const [k, v] of Object.entries(ARM_S)) { parts['armS_' + k] = v.arm; parts['handS_' + k] = v.hand; parts['farArmS_' + k] = far(v.arm); parts['farHandS_' + k] = far(v.hand); }

// ════════════ 打坐：盘腿，双手搭在膝上 ════════════
const SIT = 14;
parts.legsSit = G(6, 55, `
  ...........MMMMMM...........
  ........MMMMMMMMMMMM........
  ......MMMMMMMMMMMMMMMM......
  ....MMMMMMMMMMMMMMMMMMMM....
  ..MMMMMMMMMMMMMMMMMMMMMMMM..
  .MMMMMMMMMMMMMMMMMMMMMMMMMM.
  MMMMMMMMMMMMMMMMMMMMMMMMMMMM
  MMMMMMORRRRRRRRRRRRRRrMMMMMM
  .MMMMMrPNNNNNNNNNNNNNnqMMMM.
  ..OORRPNTTDDdNNTTDDdNnRRrq..
  ...rrrnNTwDDDdNTwDDDdnrrq...
  .....nnnwwwwvvnwwwwvvnn.....
`);
// 胳膊从肩斜下到膝，手心朝上搭在膝头
function armSit(dir, up) {
  const sx = dir < 0 ? 13 : 26, kx = dir < 0 ? 8.5 : 30.5;
  const pts = [[sx, 41 + up], [sx + dir * 2.5, 49 + up], [kx, 58]];
  const sleeve = C.tube(pts, [2.2, 2.4, 2.6], 'lLMG', { shift: dir > 0 ? 1 : 0 });
  const cuff = C.tube([[kx + (dir < 0 ? 0.5 : -0.5), 57.5], [kx, 59]], 2.2, 'ORrq', { shift: dir > 0 ? 1 : 0 });
  return { arm: [...sleeve, ...cuff] };
}
parts.handsSitL = ['60:6 HSSs', '61:6 SmSm', '62:7 ss'];
parts.handsSitR = ['60:30 SSss', '61:30 mSms', '62:31 ss'];
for (let k = 0; k < 3; k++) { const up = [0, -1, -1][k]; parts['armSitL' + k] = armSit(-1, up).arm; parts['armSitR' + k] = armSit(1, up).arm; }

// ════════════ 叉腰（正面）：手肘往外撑，拳顶在腰带上 ════════════
function armHip(dir, ex) {
  const m = (x) => (dir < 0 ? x : W - 1 - x);
  const pts = [[m(13), 27], [m(ex), 33.5], [m(13.5), 38.5]];
  const sleeve = C.tube(pts, [2.3, 2.4, 2.4], 'lLMG', { shift: dir > 0 ? 1 : 0 });
  const cuff = C.tube([[m(12.6), 37.6], [m(13.6), 38.6]], 2.3, 'ORrq', { shift: dir > 0 ? 1 : 0 });
  return [...sleeve, ...cuff];
}
parts.armHipL0 = armHip(-1, 8); parts.armHipR0 = armHip(1, 8);
parts.armHipL1 = armHip(-1, 7); parts.armHipR1 = armHip(1, 7);
parts.fistHipL = ['38:14 HSs', '39:14 SSs', '40:14 Sms', '41:15 s'];
parts.fistHipR = ['38:23 SSs', '39:23 Sss', '40:23 msm', '41:23 s'];

// ════════════ 明暗：袍子重排 + 褶（同少年版规则）════════════
const KEEP = new Set();
for (const [n, p] of Object.entries(parts)) {
  if (!Array.isArray(p) || ![...C.toMap(p).values()].some((c) => ROBE.includes(c))) continue;
  if (/^(armS_|farArmS_|armSit|armHip)/.test(n)) continue;   // tube 已经按法线分好
  const o = {};
  if (/^(body[FQ]|upperS)/.test(n)) Object.assign(o, { hi: [[25, 28, 0.38], [29, 30, 0.18]], row: (y) => (y === 42 ? 1 : 0) });
  else if (/^arm/.test(n)) Object.assign(o, { lit: 0.42, dark: 0.3, hi: [[26, 30, 0.6]] });
  else if (n === 'legsSit') Object.assign(o, { hi: [[55, 57, 0.5]] });
  if (/^(armLF|armLQ)/.test(n)) o.shift = 1;
  parts[n] = C.relight(p, ROBE, o);
}
const fold = (n, f) => { parts[n] = C.marks(parts[n], ROBE, f); };
const FOLD_F = C.creases([25, 29, 22, 36, null], [19, 37, 25, 37, 'U'], [23, 43, 25, 51, null], [15, 44, 14, 50, null]);
fold('bodyF', FOLD_F); fold('bodyQ', shift(FOLD_F, -1));
fold('upperS', C.creases([21, 29, 22, 36, null], [16, 37, 23, 37, 'U']));
fold('skirtS', C.creases([21, 43, 23, 51, null]));
fold('armRF', C.creases([11, 35, 14, 37, 'U'], [10, 41, 13, 42, 'U']));
fold('armLF', C.creases([28, 35, 25, 37, 'U'], [29, 41, 26, 42, 'U']));
fold('legsSit', C.creases([9, 61, 16, 63, 'U'], [30, 61, 23, 63, 'U']));

// ════════════ 帧 ════════════
const fr = (view, layers, o = {}) => {
  const h = layers.find((L) => /^head/.test(L.p)) || {};
  return Object.assign({ view, layers, faces: true, faceDx: h.dx || 0, faceDy: h.dy || 0 }, o);
};
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const LABELS = {};
const frames = {};
const STAND = ['neutral', 'smile', 'smug', 'determined'];

// ── idle F / Q / S ──
frames.idleF = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), L('headF'), L('armRF', 0, 0, true), L('handRF'), L('armLF', 0, 0, true), L('handLF')], { exprs: STAND, talk: true });
frames.idleQ = fr('Q', [L('armRQ'), L('handRQ'), L('bodyQ'), L('slitQ'), L('knotQ', 0, 0, true), L('headQ'), L('armLQ', 0, 0, true), L('handLQ')], { exprs: STAND });
frames.idleS = fr('S', [L('legSfar1', 1), L('legS1'), L('skirtS'), L('upperS'), L('knotS', 0, 0, true), L('headS'), L('armS_mid', 0, 0, true), L('handS_mid')], { exprs: STAND });
Object.assign(LABELS, { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧' });

// ── 打坐 F（3 帧，呼吸）：上身下移坐到盘腿上；吸气时肩抬 1 格、头抬 1–2 格。斗气光交给高清光效 ──
parts.upperF = rows(parts.bodyF, 24, 41);
for (let k = 0; k < 3; k++) {
  const up = [0, -1, -1][k], hd = [0, -1, -2][k];
  frames['sitF' + k] = fr('F', [L('legsSit'), L('upperF', 0, SIT + up), L('knotF', 0, SIT + up, true), L('headF', 0, SIT + hd),
    L('armSitL' + k, 0, 0, true), L('handsSitL'), L('armSitR' + k, 0, 0, true), L('handsSitR')], { exprs: ['calm', 'calmSmug', 'smug'] });
  LABELS['sitF' + k] = '打坐' + (k + 1);
}

// ── 站起叉腰得意 F（2 帧）：叉腰 → 挺胸抬下巴（头抬 1 格，手肘再往外 1 格）──
frames.hipsF0 = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), L('headF'), L('armHipL0', 0, 0, true), L('fistHipL'), L('armHipR0', 0, 0, true), L('fistHipR')], { exprs: ['smile', 'smug', 'determined'] });
frames.hipsF1 = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), L('headF', 0, -1), L('armHipL1', 0, 0, true), L('fistHipL'), L('armHipR1', 0, 0, true), L('fistHipR')], { exprs: ['smug', 'smile'], talk: true });
Object.assign(LABELS, { hipsF0: '叉腰1', hipsF1: '叉腰得意' });

// ── 走 S（4 帧）：前踩 → 过身下 → 后蹬 → 收腿；手臂反向摆，过腿时身体高 1 格 ──
const WALK_BOB = [0, -1, 0, -1], WALK_ARM = ['back', 'mid', 'fwd', 'mid'], FAR_ARM = ['fwd', 'mid', 'back', 'mid'];
for (let k = 0; k < 4; k++) {
  const b = WALK_BOB[k];
  frames['walkS' + k] = fr('S', [L('farArmS_' + FAR_ARM[k], 1, b), L('farHandS_' + FAR_ARM[k], 1, b), L('legSfar' + ((k + 2) % 4), 1), L('legS' + k),
    L('skirtS', 0, b), L('upperS', 0, b), L('knotS', 0, b, true), L('headS', 0, b), L('armS_' + WALK_ARM[k], 0, b, true), L('handS_' + WALK_ARM[k], 0, b)],
  { exprs: ['neutral', 'smile', 'determined'] });
  LABELS['walkS' + k] = '走' + (k + 1);
}

const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  sit: { seq: [[1 / 3, 'sitF0'], [2 / 3, 'sitF1'], [1, 'sitF2']], loop: true },
  hips: { seq: [[0.4, 'hipsF0'], [1, 'hipsF1']] },
  walk: { seq: [0, 1, 2, 3].map((k) => [(k + 1) / 4, 'walkS' + k]), loop: true },
};

module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE, parts, frames, ACTS, FACES, LABELS };
