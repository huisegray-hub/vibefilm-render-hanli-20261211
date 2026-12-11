// 萧家测验员（原著第 1 章：中年男子，语气漠然）手画像素部件。帧 48 × 104，脚底点 [24,102]——成年人，比萧炎高 8 格。
// 造型：束发小金冠、两鬓花白；长脸、八字须 + 山羊胡、眼皮耷拉（漠然）；深青色宽袖长袍、黑镶边、黑腰带挂一块青玉；手里一卷名册（黄纸、木轴）。
// 光从左上来。材质色带：袍 L M G g（青 → 冷蓝灰）  黑镶边 O R r q  白内领 W w v  名册纸 Y y  木轴 T D  靴 N n d
//   皮肤 H S s m  黑发 a h B b  鬓白 p  金冠 U u  青玉 J j  口腔 x
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');

const W = 48, H = 104, FOOT = [24, 102];
const PAL = {
  K: '#1a1020',
  L: '#62908a', M: '#3e686a', G: '#2b4853', g: '#1c2c3c',
  O: '#565266', R: '#33303f', r: '#232030', q: '#15121e',
  W: '#efe8de', w: '#c2b9c0', v: '#857b8e',
  Y: '#ecdfba', y: '#b9a682', T: '#9a6a42', D: '#63412c',
  N: '#3c3648', n: '#24202e', d: '#14101a',
  H: '#f6d2b0', S: '#e0a680', s: '#b4704e', m: '#7a3c30',
  a: '#6a6488', h: '#433d5c', B: '#25203a', b: '#120e1c', p: '#9a94a4',
  U: '#d8b056', u: '#8e6a2e', J: '#9ad0a8', j: '#4f8e6c', e: '#ffffff', x: '#4e1424',
};
const RAMPS = ['LMGg', 'ORrq', 'Wwv', 'Yy', 'TD', 'Nnd', 'HSs', 'mm', 'ahBb', 'pp', 'Uu', 'Jj'];
const DARKER = { L: 'M', M: 'G', G: 'g', g: 'g', O: 'R', R: 'r', r: 'q', H: 'S', S: 's', s: 'm', Y: 'y', T: 'D' };
const parts = {};

// ════════════ 头（y3..27）════════════
// 正面 x15..32；脸块 x17..30、y15..24（y15 只给抬眉用）
parts.headF = G(15, 3, `
  ......hBBBBb......
  .....hUUUuub......
  .....hBBBBBb......
  ......hBBBb.......
  ....hhaBBBBBbb....
  ...haaaBBBBBBBb...
  ..haahBBBBBBBBBb..
  .hahBBBBBBBBBBBBb.
  .haBBBBBBBBBBBBBb.
  hhBBBBBBBBBBBBBBBb
  hBBBHSSSSSSSSSBBBb
  hBpHSSSSSSSSSSSspb
  .BpHSSSSSSSSSSSspB
  .SHbbbbSSSSbbbbsS.
  HsHSSSSSSSSSSSSssm
  SsHSbbbSSSSbbbSssm
  SsHSSBbSSSSBbSSssm
  .SHSssSSSSSSssSss.
  ..SSSSSSSsSSSSss..
  ..SSSSSSssSSSSss..
  ..SSSBbbmmbbBSss..
  ..sSSSSSSSSSSSss..
  ...sSSSSBbSSSss...
  .....sSSBbSsss....
  .......Bbb........
`);
// 3/4（朝画面左）：耳朵 x27..28，鼻尖顶出 x15
parts.headQ = G(15, 3, `
  .......hBBBBb.....
  ......hUUUuub.....
  ......hBBBBBb.....
  .......hBBBb......
  .....hhaBBBBBbb...
  ...hhaaBBBBBBBBb..
  ..haahBBBBBBBBBBb.
  .hahBBBBBBBBBBBBBb
  .haBBBBBBBBBBBBBBb
  .hBBBBBBBBBBBBBBBb
  .hBHSSSSSSSSBBBBBb
  ..HSSSSSSSSSSpBBBb
  ..HSSSSSSSSSSpBBb.
  ..HbbbSbbbbSHsBBb.
  ..HSSSSSSSSSSmsBb.
  ..HbbSSbbbSSSmBBb.
  ..SBbSSSBbSSsmBb..
  ..SssSSSssSssBBb..
  .SSSsSSSSSssBb....
  SSSssSSSSSssb.....
  .SBbmmbbBSss......
  ..SSSSSSSss.......
  ..sSSBbSSs........
  ...sSBbSs.........
  ....Bbb...........
`);
// 侧面（朝画面左）
parts.headS = G(15, 3, `
  .........hBBBBb...
  ........hUUUuub...
  ........hBBBBBb...
  .........hBBBb....
  .......hhaBBBBBbb.
  .....hhaaaBBBBBBBb
  ....haahBBBBBBBBBb
  ...hahBBBBBBBBBBBb
  ..haBBBBBBBBBBBBBb
  ..hBBBBBBBBBBBBBBb
  ..hHSSSSSBBBBBBBBb
  ..HSSSSSSSpBBBBBb.
  ..HSSSSSSSpBBBBBb.
  ..HbbbSSSHsBBBBb..
  ..HSSSSSSSmBBBBb..
  ..SbbSSSSsmBBBb...
  ..SBbSSSSsmBBb....
  .SSssSSSssBBb.....
  SSSSSSSSssBb......
  SSSSSSSssb........
  .BbmSSSss.........
  ..SSSSSs..........
  ..BbSSs...........
  ..BbSs............
  ..Bb..............
`);
// 背面
parts.headB = [...rows(parts.headF, 3, 12), ...G(15, 13, `
  hBBBBBhBBBBBBBBBBb
  hBpBBBBhBBBBBBBBpb`), ...G(15, 15, `
  .BpBBBBBBBBBBBBBpB
  .sBBhBBBBBBBBBBBBs
  HsBBBhBBBBBBBBBBsm
  SsBBBBhBBBBBBBBBsm
  SsBBBBBBBBBBBBBbsm
  .SBBBBBBBBBBBBBbs.
  ..BBBBBBBBBBBBbb..
  ..bBBBBBBBBBBbbb..
  ...bBBBBBBBBbbb...
  ....sSSSSSSss.....
  ......sSSSs.......
`)];

// ════════════ 身体 ════════════
// 袍身逐行：左两格亮，右三格暗，交领镶边（O R）从领口往画面左斜下，袍下摆前襟镶边竖直到底，褶线跟着下摆外扩。
function torso(y0, y1, x0, x1, lap) {
  const out = [];
  for (let y = y0; y <= y1; y++) {
    let s = '';
    const lx = lap(y);
    for (let x = x0; x <= x1; x++) {
      let c = 'M';
      if (x < x0 + 2) c = 'L';
      else if (x === x1) c = 'g';
      else if (x >= x1 - 2) c = 'G';
      else if (x === x1 - 6 && y > y0 + 5) c = 'G';
      if (x === lx) c = 'O'; else if (x === lx + 1) c = 'R';
      s += c;
    }
    out.push(`${y}:${x0} ${s}`);
  }
  return out;
}
function skirt(y0, y1, top, bot, edge, folds) {
  const out = [];
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / (y1 - y0), x0 = Math.round(top[0] + (bot[0] - top[0]) * t), x1 = Math.round(top[1] + (bot[1] - top[1]) * t);
    const w = x1 - x0 + 1, ex = x0 + Math.round(edge * w);
    let s = '';
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0 + 0.5) / w;
      let c = 'M';
      if (x < x0 + 2) c = 'L';
      else if (x === x1) c = 'g';
      else if (x >= x1 - 2) c = 'G';
      else if (folds.some((f) => Math.abs(u - f) < 0.5 / w)) c = 'G';
      else if (folds.some((f) => Math.abs(u - f - 1 / w) < 0.5 / w) && u < 0.6) c = 'L';
      if (x === ex) c = 'O'; else if (x === ex + 1) c = 'R';
      if (y >= y1 - 1) c = y === y1 - 1 ? (x < x0 + 3 ? 'O' : x >= x1 - 2 ? 'r' : 'R') : (x >= x1 - 3 ? 'q' : 'r');
      s += c;
    }
    out.push(`${y}:${x0} ${s}`);
  }
  return out;
}
const BELT = (x, w) => [`49:${x} OOO${'R'.repeat(w - 5)}rr`, `50:${x} O${'R'.repeat(w - 3)}rq`, `51:${x} ${'r'.repeat(w - 2)}qq`];
const JADE = (x) => [`52:${x} Rr`, `53:${x} JJ`, `54:${x - 1} JJJj`, `55:${x - 1} Jjjj`, `56:${x} jj`, `57:${x} r`, `58:${x} r`, `59:${x} q`];
const BOOTS_F = ['97:17 NNnnd|26 NNnnd', '98:16 NNnnnd|26 NNnnnd', '99:15 NNnnnnd|26 NNnnnnd', '100:15 wwwwwwv|26 wwwwwwv'];
parts.torsoF = ['28:21 ssssss', '29:20 ORWWWwRr', '30:16 LLLLMORWWwRRMMGG', ...torso(31, 48, 14, 33, (y) => 22 - Math.floor((y - 31) / 3)), ...BELT(15, 18)];
parts.skirtF = skirt(52, 96, [15, 32], [11, 36], 0.22, [0.42, 0.62, 0.78]);
parts.bodyF = [...parts.torsoF, ...parts.skirtF, ...BOOTS_F];
parts.jadeF = JADE(20);

parts.torsoQ = ['28:20 ssssss', '29:19 ORWWwRr', '30:15 LLLLMORWwRRMMMGG', ...torso(31, 48, 13, 32, (y) => 21 - Math.floor((y - 31) / 3)), ...BELT(14, 18)];
parts.skirtQ = skirt(52, 96, [14, 31], [10, 34], 0.2, [0.4, 0.6, 0.76]);
parts.bodyQ = [...parts.torsoQ, ...parts.skirtQ, '97:16 NNnnd|24 NNnnnd', '98:14 NNNnnd|23 NNnnnnd', '99:13 NNnnnnnd|22 NNnnnnnd', '100:13 wwwwwwwv|22 wwwwwwwv'];
parts.jadeQ = JADE(18);

parts.torsoS = ['28:20 sssss', '29:19 OWRRRr', '30:18 LORLMMMMGGg', ...torso(31, 48, 16, 30, (y) => (y < 36 ? 18 - Math.floor((y - 31) / 3) : -9)), ...BELT(17, 14)];
parts.skirtS = skirt(52, 96, [17, 30], [14, 33], 0.06, [0.45, 0.7]);
parts.bodyS = [...parts.torsoS, ...parts.skirtS, '97:16 NNnnd|23 nnd', '98:15 NNnnnnnnd', '99:14 NNnnnnnnnd', '100:14 wwwwwwwwwv'];
parts.jadeS = JADE(17).map((l) => l);

parts.torsoB = ['28:20 sSSSSs', '29:20 RRRRRRrr', '30:16 LLLLMMMMMMMMMGGG', ...torso(31, 48, 14, 33, () => -9), ...BELT(15, 18)];
parts.bodyB = [...parts.torsoB, ...skirt(52, 96, [15, 32], [11, 36], -1, [0.38, 0.6, 0.8]), ...BOOTS_F];

// ════════════ 手臂（宽袖）════════════
// 正面右臂（画面左，受光）：袖子从肩往下越来越宽，袖口黑边；手从袖口里伸出，握着竖着的名册
parts.armRF = [
  '31:12 LLLL', '32:11 LLLLM', ...rep(33, 38, '10 LLLMMG'), ...rep(39, 44, '10 LLLMMMG'), ...rep(45, 50, '9 LLLMMMMG'),
  ...rep(51, 55, '8 LLLMMMMMG'), '56:8 LLMMMMMMGg', '57:8 OOORRRRRrq', '58:8 rrrrrrrrqq',
];
const HAND_R = ['59:11 HSSs', '60:11 SSSs', '61:11 SmSs', '62:12 ss'];
// 竖着的名册（卷起来）：黄纸卷、中间一道系绳、上下木轴头
const scrollV = (x, y) => [`${y}:${x + 1} TD`, ...rep(y + 1, y + 14, `${x} YYYy`), `${y + 6}:${x} RRRr`, `${y + 15}:${x + 1} TD`, `${y + 16}:${x + 1} D`];
parts.scrollRF = scrollV(11, 58);
parts.handRF = ['59:10 HSSSs', '60:10 SSSSs', '61:10 SmSms', '62:11 sss'];
parts.armLF = mirror(parts.armRF, W, DARKER);
parts.handLF = mirror(HAND_R, W, { H: 'S' });
// 3/4：远臂（画面左）窄，近臂（画面右）握名册
parts.armRQ = ['31:12 LLL', '32:11 LLLM', ...rep(33, 44, '10 LLMG'), ...rep(45, 55, '9 LLMMG'), '56:9 LLMMGg', '57:9 OORRrq', '58:9 rrrrqq'];
parts.handRQ = ['59:11 HSs', '60:11 SSs', '61:11 Sms', '62:12 s'];
parts.armLQ = ['30:30 MG', '31:30 MMGG', ...rep(32, 44, '30 MMMGGg'), ...rep(45, 55, '30 MMMMGGg'), '56:30 MMMMGGgg', '57:30 RRRRrrqq', '58:30 rrrrqqqq'];
parts.scrollLQ = scrollV(32, 58);
parts.handLQ = ['59:31 SSSSs', '60:31 SSSSs', '61:31 SmSms', '62:32 sss'];
// 侧面
parts.armS = ['30:21 LLM', '31:20 GLLMG', ...rep(32, 44, '20 GLLMMG'), ...rep(45, 55, '19 GLLMMMMG'), '56:19 GLLMMMMGg', '57:19 OORRRRrq', '58:19 rrrrrrqq'];
parts.scrollS = scrollV(21, 58);
parts.handS = ['59:20 HSSSs', '60:20 SSSSs', '61:20 SmSms', '62:21 sss'];

// ── 念成绩：两手把名册展开举在胸前；宽袖从小臂垂下成袋 ──
parts.sleeveRF_read = [
  '31:13 LLLL', '32:12 LLLLM', ...rep(33, 43, '12 LLMMG'),
  '44:10 OORRRr', '45:10 rrrrrq',
  '46:9 LLLMMMMG', '47:8 LLLMMMMMGg', '48:8 LLMMMMMMGg', '49:8 LMMMMMMGGg', '50:8 LMMMMMMGGg', '51:9 MMMMMGGgg', '52:9 GMMMGGgg', '53:10 GGGGgg', '54:11 gggg',
];
parts.sleeveLF_read = mirror(parts.sleeveRF_read, W, DARKER);
parts.handRF_read = ['40:11 HSSs', '41:10 HSSSs', '42:10 SmSms', '43:11 SSs'];
parts.handLF_read = mirror(parts.handRF_read, W, { H: 'S' });
{
  // 展开的名册：两根木轴 + 20 格宽的纸，竖排小字（v）一列列
  const p = ['34:12 TD|34 TD'];
  for (let y = 35; y <= 48; y++) {
    let s = '';
    for (let j = 0; j < 20; j++) {
      let c = j >= 18 ? 'y' : 'Y';
      if ([2, 5, 8, 11, 14].includes(j) && y >= 37 && y <= 46 && (y * 7 + j * 3) % 5 !== 0) c = 'v';
      if (j === 16 && y >= 37 && y <= 41) c = 'R';   // 一个红色的「三」字批注
      s += c;
    }
    p.push(`${y}:12 TD${s}TD`);
  }
  p.push('49:12 TD|34 TD');
  parts.scrollOpen = p;
}

// ── 震惊：两手举起张开；第 1 帧右手还攥着名册，第 2 帧名册掉在脚边 ──
parts.armRF_up = G(6, 30, `
  ...OORRr....
  ...LLMMG.LLL
  ..LLLMMGLLLM
  ..LLLMMGLLMG
  ..LLMMMGLLMG
  .LLLMMMGLMMG
  .LLMMMMMLMG.
  .LLMMMMMMMG.
  LLLMMMMMMGG.
  LLMMMMMMMGg.
  LLMMMMMMGGg.
  LMMMMMMGGgg.
  LMMMMMGGGg..
  .MMMMGGGgg..
  .GMMGGGgg...
  ..GGGggg....
  ...ggg......
`);
parts.handRF_up = G(9, 24, `
  .H.S.S
  .HmSmSm
  .HSmSmS
  .HSSSSs
  ..SSSs.
  ..SSss.
`);
parts.fistRF_up = G(9, 25, `
  .HSSSs
  HSSSSs
  SmSmSs
  SSSSss
  .SSss.
`);
parts.scrollUp = scrollV(10, 10).filter((l) => +l.split(':')[0] < 26);
parts.armLF_up = mirror(parts.armRF_up, W, DARKER);
parts.handLF_up = mirror(parts.handRF_up, W, { H: 'S' });
parts.scrollFloor = ['98:30 TYYYYYRYYYyD', '99:30 DyyyyyRyyyyd', '100:31 DDddddddDd'];
parts.sweatF = ['12:33 W', '13:33 Ww', '14:33 ww'];

// ════════════ 表情（脸块 y15..24）════════════
// neutral：平眉、上眼皮压一半（本来就漠然）；bored：一边眉挑起、眼睛眯成缝、嘴角往下；shock：眉飞起、眼白一圈、嘴张开
const FF = {
  neutral: `
    ..............
    HbbbbSSSSbbbbs
    HSSSSSSSSSSSSs
    HSbbbSSSSbbbSs
    HSSBbSSSSBbSSs
    HSssSSSSSSssSs
    SSSSSSSsSSSSss
    SSSSSSssSSSSss
    SSSBbbmmbbBSss
    sSSSSSSSSSSSss`,
  bored: `
    .bbbb.........
    HSSSSSSSSbbbbs
    HSSSSSSSSSSSSs
    HSSSSSSSSSSSSs
    HSbBbSSSSbBbSs
    HSssSSSSSSssSs
    SSSSSSSsSSSSss
    SSSSSSssSSSSss
    SSSBbbbbbbBSss
    sSSSSmSSmSSSss`,
  shock: `
    .bbbb....bbbb.
    HSSSSSSSSSSSSs
    HSSSSSSSSSSSSs
    HSeeeSSSSeeeSs
    HSebeSSSSebeSs
    HSssSSSSSSssSs
    SSSSSSSsSSSSss
    SSSSSSssSSSSss
    SSSBbxxxxbBSss
    sSSSSxxxxSSSss`,
};
const FQ = {
  neutral: `
    ..........
    HbbbSbbbbS
    HSSSSSSSSS
    HbbSSbbbSS
    SBbSSSBbSS
    SssSSSssSs
    SSsSSSSSss
    SssSSSSSss
    BbmmbbBSss
    SSSSSSSss.`,
  bored: `
    .bbb......
    HSSSSbbbbS
    HSSSSSSSSS
    HSSSSSSSSS
    SbBSSbBbSS
    SssSSSssSs
    SSsSSSSSss
    SssSSSSSss
    BbbbbbBSss
    SSSmmSSss.`,
  shock: `
    .bbb.bbbb.
    HSSSSSSSSS
    HSSSSSSSSS
    HeeSSeeeSS
    SebSSebeSS
    SssSSSssSs
    SSsSSSSSss
    SssSSSSSss
    BbxxxbBSss
    SSxxxSSss.`,
};
const FS = {
  neutral: ['......', 'HbbbSS', 'HSSSSS', 'SbbSSS', 'SBbSSS', 'SssSSS', 'SSSSSS', 'SSSSSs', 'bmSSSs', 'SSSSSs'],
  bored: ['.bbb..', 'HSSSSS', 'HSSSSS', 'SSSSSS', 'SbBSSS', 'SssSSS', 'SSSSSS', 'SSSSSs', 'bbSSSs', 'SmSSSs'],
  shock: ['.bbb..', 'HSSSSS', 'HSSSSS', 'SeeSSS', 'SebSSS', 'SssSSS', 'SSSSSS', 'SSSSSs', 'bxSSSs', 'xxSSSs'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(17, 15, v); if (k !== 'shock') FACES.F.talk[k] = ['23:22 mxxm', '24:22 SxxS']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(17, 15, v); if (k !== 'shock') FACES.Q.talk[k] = ['23:18 mxxm', '24:19 xx']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(17, 15, v.join('\n')); if (k !== 'shock') FACES.S.talk[k] = ['23:17 xx', '24:17 xx']; }
// 摇头：正面身体上换 3/4 的头（往左转）和它的镜像（往右转），脸固定 bored
parts.headQ_bored = [...parts.headQ, ...FACES.Q.set.bored];
parts.headQm_bored = mirror(parts.headQ_bored, W);
parts.faceF_shock = FACES.F.set.shock;   // 震惊帧把脸烤进图层

// ════════════ 帧 ════════════
const fr = (view, layers, o = {}) => {
  const h = layers.find((l) => /^head/.test(l.p)) || {};
  return Object.assign({ view, layers, faces: view !== 'B', faceDx: h.dx || 0, faceDy: h.dy || 0 }, o);
};
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const TALKERS = ['neutral', 'bored', 'shock'];
const frames = {
  idleF: fr('F', [L('bodyF'), L('jadeF', 0, 0, true), L('headF'), L('armRF', 0, 0, true), L('scrollRF'), L('handRF'), L('armLF', 0, 0, true), L('handLF')], { exprs: TALKERS, talk: true }),
  idleQ: fr('Q', [L('armRQ'), L('handRQ'), L('bodyQ'), L('jadeQ', 0, 0, true), L('headQ'), L('armLQ', 0, 0, true), L('scrollLQ'), L('handLQ')], { exprs: TALKERS, talk: true }),
  idleS: fr('S', [L('bodyS'), L('jadeS', 0, 0, true), L('headS'), L('armS', 0, 0, true), L('scrollS'), L('handS')], { exprs: TALKERS, talk: true }),
  idleB: fr('B', [L('bodyB'), L('headB'), L('armRF', 0, 0, true), L('handRF'), L('armLF', 0, 0, true), L('scrollRF', 25), L('handLF')]),
  readF0: fr('F', [L('bodyF'), L('jadeF', 0, 0, true), L('headF'), L('sleeveRF_read', 0, 0, true), L('sleeveLF_read', 0, 0, true), L('scrollOpen'), L('handRF_read'), L('handLF_read')],
    { exprs: ['neutral', 'bored'], talk: true }),
  readF1: fr('F', [L('bodyF'), L('jadeF', 0, 0, true), L('headF', 0, -1), L('sleeveRF_read', 0, -2, true), L('sleeveLF_read', 0, -2, true), L('scrollOpen', 0, -3), L('handRF_read', 0, -3), L('handLF_read', 0, -3)],
    { exprs: ['neutral', 'bored'], talk: true }),
  shakeF0: fr('F', [L('bodyF'), L('jadeF', 0, 0, true), L('headQ_bored', -1, 0), L('armRF', 0, 0, true), L('scrollRF'), L('handRF'), L('armLF', 0, 0, true), L('handLF')], { faces: false }),
  shakeF1: fr('F', [L('bodyF'), L('jadeF', 0, 0, true), L('headQm_bored', 1, 0), L('armRF', 0, 0, true), L('scrollRF'), L('handRF'), L('armLF', 0, 0, true), L('handLF')], { faces: false }),
  shockF0: fr('F', [L('bodyF'), L('jadeF', 0, 0, true), L('headF', 0, 1), L('faceF_shock', 0, 1), L('armRF_up', 0, 0, true), L('scrollUp'), L('fistRF_up'), L('armLF_up', 0, 0, true), L('handLF_up')], { faces: false }),
  shockF1: fr('F', [L('bodyF'), L('jadeF', 0, 0, true), L('scrollFloor'), L('headF', 0, -1), L('faceF_shock', 0, -1), L('sweatF', 0, -1), L('armRF_up', 0, -2, true), L('handRF_up', 0, -2), L('armLF_up', 0, -2, true), L('handLF_up', 0, -2)], { faces: false }),
};
const LABELS = { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧', idleB: '站·背', readF0: '念成绩1', readF1: '念成绩2', shakeF0: '摇头·左', shakeF1: '摇头·右', shockF0: '震惊1', shockF1: '震惊2·名册落地' };
const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  read: { seq: [[0.45, 'readF0'], [1, 'readF1']] },
  shake: { seq: [[0.5, 'shakeF0'], [1, 'shakeF1']], loop: true },
  shock: { seq: [[0.35, 'shockF0'], [1, 'shockF1']] },
};
const ANCHORS = { head: [8, 0, 32, 30] };
module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE: 'K', parts, frames, ACTS, FACES, LABELS, ANCHORS };
