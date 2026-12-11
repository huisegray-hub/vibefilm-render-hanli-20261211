// 云棱（云岚宗首席长老，斗王）手画像素部件。帧 48 × 104，脚底点 [24,102]（成年人，比族人男 crowdM 的 96 高 8 格，同 5× 像素格）。
// 造型：老者，灰白头发挽成发髻、蓝绳束髻；灰白短须（八字胡 + 山羊须）；高颧、眼袋、抬头纹；
// 云纹白蓝长袍：白底冷蓝暗部，蓝色交领镶边、前襟镶边，袍摆和袖口一圈深蓝云纹带；深蓝腰带挂青玉。
// 站姿负手：一手垂在身侧（看得到手指），一手背在身后；侧面两手都背在身后。
// 部件语法照 tools/sprite_parts_xiaoyanKing.js；明暗重排、褶线、圆柱臂用 tools/sprite_parts_xiaoyan_common.js。光从左上来。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');
const C = require('./sprite_parts_xiaoyan_common.js');

const W = 48, H = 104, FOOT = [24, 102];
const PAL = {
  K: '#161226',
  l: '#f7f9fd', L: '#dde4f2', M: '#b4c0dc', G: '#8390bc', g: '#555c8e',      // 白蓝袍
  O: '#8cc2ee', R: '#4a82c4', r: '#2f5896', q: '#1d3466',                    // 蓝镶边 / 云纹
  A: '#eceaf0', E: '#c4c0cc', F: '#948fa4', X: '#625c76',                    // 灰白发须
  H: '#f6d8bc', S: '#e0b08e', s: '#b47e64', m: '#7c4c44',                    // 老人皮肤
  b: '#1c1428', B: '#4a3a52', e: '#ffffff', x: '#5a1a2a',                    // 眼、口
  N: '#3a3c5c', n: '#26283e', d: '#16172a',                                  // 布鞋
  J: '#a8dcc0', j: '#5a9a80',                                                // 青玉
};
const RAMPS = ['lLMGg', 'ORrq', 'AEFX', 'HSsm', 'Nnd', 'Jj', 'Bb'];
const OUTLINE = 'K';
const ROBE = 'lLMGg';
const DARKER = { l: 'L', L: 'M', M: 'G', G: 'g', O: 'R', R: 'r', r: 'q', A: 'E', E: 'F', F: 'X', H: 'S', S: 's', s: 'm', N: 'n', n: 'd' };
const far = (part) => recolor(part, DARKER);
const parts = {};

// ════════════ 头（y3..25，脸块另盖）════════════
// 正面：发髻在头顶、蓝绳；头发往后梳，几缕亮发丝；鬓角灰白连到胡子。脸块 x17..30、y16..25。
parts.headF = G(15, 3, `
  ........AAE.......
  .......AAEEF......
  .......AEEEF......
  .......ROORr......
  ......AAEEEFX.....
  ....AAAEEEEEFFX...
  ...AAEEEAEEEEEFX..
  ..AAEEEAEEEEEEFFX.
  ..AEEAEEEEEAEEEFX.
  .AEEAEEEEEEEAEEFFX
  .AEAEEEEEEEEEAEEFX
  .AEHHSSSSSSSSSSEFX
  .AHSSSSSSSSSSSSsFX
  .A..............FX
  .E..............FX
  SE..............Fs
  Ss..............sm
  .E..............Fm
  .E..............F.
  .F..............X.
  .F..............X.
  .F..............X.
  .F..............X.
`);
// 3/4（朝画面左）：脸块 x16..27，鼻尖顶出 x15；耳朵在 x28；后脑头发更厚，发髻偏后。
parts.headQ = G(15, 3, `
  ..........AAE.....
  .........AAEEF....
  .........AEEEF....
  .........ROORr....
  ........AAEEEFX...
  .....AAAEEEEEEFX..
  ...AAEEEAEEEEEEFX.
  ..AAEEEAEEEEEEEFFX
  ..AEEAEEEEEAEEEEFX
  .AEEAEEEEEEEAEEEFX
  .AEAEEEEEEEEEAEEFX
  .AHHSSSSSSSSEEEEFX
  .HSSSSSSSSSSSEEEFX
  .............EEFFX
  .............EEFFX
  .............SsEFX
  .............SmEFX
  .............sEFFX
  .............EFFX.
  S............EFX..
  s............FFX..
  .............FX...
  .............X....
`);
// 侧面（朝画面左）：脸块 x16..23，鼻尖 x15；耳朵 x24..26，发髻在脑后。
parts.headS = G(15, 3, `
  ...........AAE....
  ..........AAEEF...
  ..........AEEEF...
  ..........ROORr...
  .........AAEEEFX..
  ......AAAEEEEEEFX.
  ....AAEEEAEEEEEEFX
  ...AAEEEAEEEEEEEFX
  ..AEEAEEEEAEEEEEFX
  ..AEAEEEEEEAEEEEFX
  .AEAEEEEEEEEAEEEFX
  .AHSSSSEEEEEEAEEFX
  .HSSSSSSEEEEEEEFFX
  .........SEEEEEFX.
  .........SsEEEEFX.
  .........SmsEEFFX.
  .........ssEEEFX..
  .........SEEEFFX..
  .........SEEFFX...
  S........SEFFX....
  s........sFFX.....
  .........FX.......
  .........X........
`);

// ════════════ 表情 ════════════
// F：x17..30、y16..25（14 列 × 10 行）：抬头纹、灰眉、眼（眼皮线 + 瞳）、眼袋、鼻、八字胡、嘴
const FF = {
  neutral: `
    HSSSSsSSsSSSSs
    HSEEEFSSFEEESs
    HSSSSSSSSSSSSs
    HSbbbSSSSbbbSs
    HSsBbSSSSBbsSs
    HSssSSSSSSssSs
    SSSSSSHsSSSSss
    SSSSSsssSSSSss
    SSFEEEFFEEEFss
    SsSSSmmmmSSSss`,
  smirk: `
    HSSSSsSSFEEEFs
    HSEEEFSSSSSSSs
    HSSSSSSSSSSSSs
    HSbbbSSSSbbbSs
    HSsBbSSSSsBbSs
    HSssSSSSSSssSs
    SSSSSSHsSSSSss
    SSSSSsssSSSSss
    SSFEEEFFEEEmss
    SsSSSSmmmmSSss`,
  angry: `
    HSSSSsSSsSSSSs
    HSEESSSSSSEESs
    HSSSEFsSFESSSs
    HSbbbSSSSbbbSs
    HSSbBSSSSBbSSs
    HSssSSSSSSssSs
    SSSSSSHsSSSSss
    SSSSSsssSSSSss
    SSFEEmxxmEEFss
    SsSSmxeexmSSss`,
  shock: `
    HSEEEFSSFEEESs
    HSSSSSSSSSSSSs
    HSSSSSSSSSSSSs
    HSeeeSSSSeeeSs
    HSebeSSSSebeSs
    HSssSSSSSSssSs
    SSSSSSHsSSSSss
    SSSSSsssSSSSss
    SSFEEExxEEEFss
    SsSSSxxxxSSSss`,
};
// Q：x16..27（12 列）：远眼 c1-2，近眼 c6-8；鼻尖在头部件 x15
const FQ = {
  neutral: `
    HSSSSsSSSSSs
    HEEFSSEEEFSs
    HSSSSSSSSSSs
    HbbSSSbbbSSs
    HBbSSSSBbsSs
    HssSSSSssSSs
    SSSSSSSSSSss
    sSSSSSSSSSss
    FEEEFFEEFSss
    SSmmmSSSSSss`,
  smirk: `
    HSSSSsFEEEFs
    HEEFSSSSSSSs
    HSSSSSSSSSSs
    HbbSSSbbbSSs
    HBbSSSSsBbSs
    HssSSSSssSSs
    SSSSSSSSSSss
    sSSSSSSSSSss
    FEEEFFEEmSss
    SSSmmmmSSSss`,
  angry: `
    HSSSSsSSSSSs
    HEFSSSSSSEEs
    HSSEsSEFSSSs
    HbbSSSbbbSSs
    HbBSSSBbSSSs
    HssSSSSssSSs
    SSSSSSSSSSss
    sSSSSSSSSSss
    FEmxxmEEFSss
    SSmeemSSSSss`,
  shock: `
    HEEFSSEEEFSs
    HSSSSSSSSSSs
    HSSSSSSSSSSs
    HeeSSSeeeSSs
    HbeSSSebeSSs
    HssSSSSssSSs
    SSSSSSSSSSss
    sSSSSSSSSSss
    FEExxEEEFSss
    SSxxxSSSSSss`,
};
// S：x16..23（8 列）
const FS = {
  neutral: ['HSSSSsSS', 'HEEFSSSS', 'HSSSSSSS', 'SSbbSSSS', 'SSBbSSSS', 'SssSSSSS', 'SSSSSSSs', 'sSSSSSSs', 'FEEFSSSs', 'SmmSSSSs'],
  smirk: ['HSEEFSSS', 'HSSSSSSS', 'HSSSSSSS', 'SSbbSSSS', 'SSsBSSSS', 'SssSSSSS', 'SSSSSSSs', 'sSSSSSSs', 'FEEmSSSs', 'SSmmSSSs'],
  angry: ['HSSSSsSS', 'HSSSEFSS', 'HSEEsSSS', 'SSbbSSSS', 'SSbBSSSS', 'SssSSSSS', 'SSSSSSSs', 'sSSSSSSs', 'FmxxSSSs', 'SmeeSSSs'],
  shock: ['HEEFSSSS', 'HSSSSSSS', 'HSSSSSSS', 'SSeeSSSS', 'SSbeSSSS', 'SssSSSSS', 'SSSSSSSs', 'sSSSSSSs', 'FExxSSSs', 'SxxxSSSs'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(17, 16, v); FACES.F.talk[k] = ['24:22 mxxm', '25:22 xxxx']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(16, 16, v); FACES.Q.talk[k] = ['24:17 mxxm', '25:17 xxx']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(16, 16, v.join('\n')); FACES.S.talk[k] = ['24:16 Fxx', '25:16 xxx']; }

// ════════════ 胡须（山羊须，一缕缕）════════════
parts.beardF = G(17, 26, `
  .AEEAEEEAEEFF.
  ..AEEAEEEEFX..
  ...AEEAEEFX...
  ....AEEEFX....
  .....AEFX.....
  ......EX......
`);
parts.beardQ = G(15, 26, `
  AEEAEEEFFX..
  .AEEAEEEFX..
  ..AEEAEFX...
  ...AEEFX....
  ....AEX.....
  .....X......
`);
parts.beardS = G(15, 26, `
  AEEAEEFX
  .AEEAEFX
  .AEEEFX.
  ..AEFX..
  ..AX....
`);

// ════════════ 身体 ════════════
const SKIRT_TOP = 52, HEM = 96;
const skirtSpec = (top, bot) => {
  const out = [];
  for (let y = SKIRT_TOP; y <= HEM; y++) {
    const t = (y - SKIRT_TOP) / (HEM - SKIRT_TOP);
    out.push([y, y, Math.round(top[0] + (bot[0] - top[0]) * t), Math.round(top[1] + (bot[1] - top[1]) * t)]);
  }
  return out;
};
const ext = (spec, y) => { const r = spec.find((s) => y >= s[0] && y <= s[1]); return r ? [r[2], r[3]] : null; };
// 云纹带：袍摆一圈深蓝，浅蓝卷云（8 × 4 的回纹），右边背光暗一档
const CLOUD = ['.OOO....', 'O...O.OO', 'O.O.OO..', '.OO.....'];
function hemBand(spec, y0, y1, phase = 0) {
  const out = [];
  for (let y = y0; y <= y1; y++) {
    const [x0, x1] = ext(spec, y); let s = '';
    for (let x = x0; x <= x1; x++) {
      let c = 'R';
      const k = y - y0;
      if (k === 0) c = 'O';
      else if (k >= 2 && k <= 5) { const t = CLOUD[k - 2][(((x + phase) % 8) + 8) % 8]; if (t === 'O') c = 'O'; }
      else if (k === y1 - y0 - 1) c = 'r';
      else if (k === y1 - y0) c = 'q';
      if (x >= x1 - 2) c = { O: 'R', R: 'r', r: 'q', q: 'q' }[c];
      if (x === x1) c = 'q';
      s += c;
    }
    out.push(`${y}:${x0} ${s}`);
  }
  return out;
}
const robe = (spec, o) => C.relight(C.block(spec, 'M'), ROBE, o);
const fold = (p, f) => C.marks(p, ROBE, f);

// ── 正面 ──
const torsoSpecF = [[29, 29, 20, 27], [30, 30, 16, 31], [31, 33, 14, 33], [34, 48, 15, 32]];
const skirtSpecF = skirtSpec([15, 32], [11, 36]);
const collarF = [];
for (let y = 29; y <= 48; y++) collarF.push(`${y}:${Math.round(27 - (y - 29) * 9 / 19)} OR`);
for (let y = 29; y <= 33; y++) collarF.push(`${y}:${20 + Math.round((y - 29) * 0.75)} OR`);
const placketF = []; for (let y = SKIRT_TOP; y <= 87; y++) placketF.push(`${y}:${Math.round(18 - (y - SKIRT_TOP) * 3 / 44)} OR`);
const BELT = (x, w) => [`49:${x} OOO${'R'.repeat(w - 5)}rr`, `50:${x} O${'R'.repeat(w - 3)}rq`, `51:${x} ${'r'.repeat(w - 2)}qq`];
parts.bodyF = C.merge(
  ['27:21 ssssss', '28:21 smmmms'],
  fold(robe(torsoSpecF, { hi: [[30, 33, 0.4]], row: (y) => (y >= 46 ? 1 : 0) }), C.creases([29, 35, 31, 47, 'L'], [17, 40, 19, 47, null])),
  ['29:22 llll', '30:23 ll'],
  collarF, BELT(15, 18),
  fold(robe(skirtSpecF, { lit: 0.34, dark: 0.26, row: (y) => (y <= 53 ? 1 : 0) }),
    C.creases([22, 54, 21, 87, 'L'], [26, 53, 27, 87, 'L'], [30, 53, 33, 87, 'L'], [16, 58, 14, 87, null], [24, 78, 25, 86, 'L'])),
  placketF, hemBand(skirtSpecF, 88, 96),
  ['97:17 NNNnd|26 NNNnd', '98:16 NNNnnd|26 NNNnnd', '99:15 NNnnnnd|26 NNnnnnd', '100:15 EEEEEEF|26 EEEEEEF'],
);
parts.jadeF = ['52:27 Rr', '53:27 JJ', '54:26 JJJj', '55:26 Jjjj', '56:27 jj', '57:27 r', '58:27 q'];
parts.bodyQ = shift(parts.bodyF, -1);
parts.jadeQ = shift(parts.jadeF, -2);

// ── 侧面（朝画面左）：胸在左、背在右，袍摆往后（右）张得多 ──
const torsoSpecS = [[29, 29, 19, 26], [30, 30, 17, 29], [31, 34, 16, 30], [35, 48, 16, 31]];
const skirtSpecS = skirtSpec([16, 31], [13, 35]);
const placketS = []; for (let y = SKIRT_TOP; y <= 87; y++) { const [x0] = ext(skirtSpecS, y); placketS.push(`${y}:${x0 + 1} OR`); }
parts.bodyS = C.merge(
  ['27:20 sssss', '28:20 smmms'],
  fold(robe(torsoSpecS, { hi: [[30, 34, 0.45]], row: (y) => (y >= 46 ? 1 : 0) }), C.creases([23, 35, 25, 47, 'L'], [27, 33, 29, 44, null])),
  ['29:19 OR', '30:18 OR', '31:17 OR', '32:17 OR', '33:16 OR', '34:16 OR', '29:21 ll', '30:20 l'],
  BELT(16, 16),
  fold(robe(skirtSpecS, { lit: 0.3, dark: 0.3, row: (y) => (y <= 53 ? 1 : 0) }), C.creases([23, 54, 22, 87, 'L'], [28, 53, 31, 87, 'L'], [20, 70, 19, 87, 'L'])),
  placketS, hemBand(skirtSpecS, 88, 96, 3),
  ['97:15 NNNnd|24 nnd', '98:14 NNNnnnnnd', '99:13 NNnnnnnnnd', '100:13 EEEEEEEEEF'],
);
parts.jadeS = ['52:18 Rr', '53:18 JJ', '54:17 JJJj', '55:17 Jjjj', '56:18 jj', '57:18 r'];

// ════════════ 手臂 ════════════
// 正面垂手（画面左，受光）：宽袖往下越来越宽，一道肘褶；云纹袖口；手指微曲、拇指朝里
parts.armRF = G(6, 30, `
  ........lLLM.
  ......lLLLLMM
  .....lLLLLMMM
  ....lLLLLMMMG
  ....lLLLMMMMG
  ...lLLLLMMMMG
  ...lLLLMMMMGG
  ...lLLLMMMMGG
  ..lLLLMMMMMGG
  ..lLLMMMGMMGG
  ..lLLMMMGMMGG
  .lLLLMMMMGMGG
  .lLLMMMMMGMGg
  .lLLMMMMGMMGg
  .lLLMMMMGMMGg
  lLLLMMMMGMMGg
  lLLMMMMGMMMGg
  lLLMMMMGMMGGg
  lLLMMMGMMMGGg
  lLLMMMGMMGGGg
  lLLMMGMMMGGGg
  lLLMMGMMMGGgg
  lLMMMGMMGGGgg
  lLMMGMMMGGGgg
  lLMMGMMGGGgg.
  OOOORRRRRRrq.
  ROOORROOORrq.
  RRORRRRORRrq.
  rrrrrrrrrrqq.
`);
parts.handRF = G(9, 59, `
  .HSSs..
  HSSSSs.
  HSSSSsS
  SSSSSsS
  SmSmSs.
  SmSmSm.
  .s.s...
`);
// 负手（画面右，背光）：只看到上臂和肘，小臂收到背后
parts.armBackF = G(30, 30, `
  MMGG....
  MMMGGg..
  MMMMGGg.
  MMMMGGgg
  MMMMGGgg
  MMMMGGgg
  MMMMGGgg
  MMMGMGgg
  MMMGMGgg
  MMMGMGgg
  MMMGGGgg
  MMMGGGgg
  MMGMGGgg
  MMGMGGgg
  MMGMGGgg
  MMGGGGg.
  MGGGGgg.
  GGGGgg..
  .GGgg...
  ..gg....
`);
// 3/4：远臂（画面左）在身侧垂下，近臂背在身后
parts.armRQ = shift(parts.armRF, 1);
parts.handRQ = shift(parts.handRF, 1);
parts.armBackQ = shift(parts.armBackF, -1);

// 侧面负手：上臂往后下斜到肘，手背在腰后露出半只（手指蜷着），宽袖从小臂垂下
const SLEEVE = 'lLMG';
// 肩 (24,32) → 肘 (26,43) 贴着身侧垂下 → 小臂往后收到腰后 (32,48)；袖袋从小臂垂到 y60
parts.armBackS = C.merge(
  bag(25, 33, (x) => 44 + (x - 25) * 0.5, (x) => 9 + Math.sin((x - 25) / 8 * Math.PI) * 5),
  C.tube([[24, 32], [25.5, 38], [26, 43], [31, 48]], [3.8, 3.9, 3.9, 3.4], SLEEVE),
  C.tube([[30.2, 47.2], [32, 49]], 3, 'ORrq'),
);
parts.handBackS = G(32, 47, `
  .HSs
  HSSSs
  SmSms
  .Sms.
`);

// ── 出掌（侧面 3 帧，宽帧 64、ox 12）：蓄力 → 推出 → 定格，掌心朝前、四指朝上；宽袖兜在小臂下 ──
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
// 袖袋：沿小臂 [xa..xb]，上沿 top(x)，往下垂 dep(x) 格；左列亮、往下暗
function bag(xa, xb, top, dep) {
  const out = [];
  for (let x = xa; x <= xb; x++) {
    const y0 = Math.round(top(x)), n = Math.max(1, Math.round(dep(x)));
    for (let k = 0; k < n; k++) {
      let c = k < n * 0.35 ? 'M' : k < n - 1 ? 'G' : 'g';
      if (x === xa && k < n - 1) c = 'L';
      if (x === xa + 1 && k === 0) c = 'L';
      out.push(`${y0 + k}:${x} ${c}`);
    }
  }
  return C.fromMap(C.toMap(out));
}
const cuff = (p0, p1) => C.tube([p0, p1], 3, 'ORrq');
function palmArm(sh, el, wr, bagDep, trail) {
  const arm = C.tube([sh, el, wr], [3.4, 3.4, 3.1], SLEEVE);
  const ux = wr[0] - el[0], uy = wr[1] - el[1], d = Math.hypot(ux, uy) || 1;
  const cf = cuff([wr[0] - ux / d * 2.5, wr[1] - uy / d * 2.5], [wr[0] + ux / d * 0.2, wr[1] + uy / d * 0.2]);
  const xa = Math.round(Math.min(wr[0], el[0])) + 1, xb = Math.round(Math.max(wr[0], el[0])) + trail;
  const topY = (x) => { const t = Math.max(0, Math.min(1, (x - wr[0]) / ((el[0] - wr[0]) || 1))); return wr[1] + (el[1] - wr[1]) * t + 2; };
  const dep = (x) => { const t = (x - xa) / Math.max(1, xb - xa); return bagDep * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.95)) + 1; };
  return C.merge(bag(xa, xb, topY, dep), arm, cf);
}
parts.palmArm0 = palmArm([24, 33], [24, 42], [17, 38], 7, 2);
parts.palm0 = PALM_S(17 - 8 - 1, 38 - 4);
parts.palmArm1 = palmArm([23, 33], [14, 37], [6, 36], 7, 3);
parts.palm1 = PALM_S(6 - 9, 36 - 4);
parts.palmArm2 = palmArm([22, 33], [11, 35], [-1, 34], 6, 6);
parts.palm2 = PALM_S(-1 - 9, 34 - 4);
// 出掌时背后那只手的袖子往后飘
parts.flapS = G(30, 44, `
  .MMGG..
  MMMGGgg
  .MGGggg
  ..Gggg.
  ...gg..
`);

// ── 指人（3/4，2 帧）：远臂抬起朝画面左，食指伸直、拇指翘、三指蜷；宽袖垂在小臂下 ──
const POINT = (x, y) => G(x, y, `
  .....HS.
  HHSSSSSs
  ...SmSms
  ....SSms
  .....ss.`);
const POINT_DOWN = (x, y) => G(x, y, `
  ...HSs.
  ..HSSSs
  .HSmSms
  HS.SSs.
  S...ss.`);
parts.pointArm1 = palmArm([14, 33], [7, 37], [-1, 35], 7, 4);
parts.point1 = POINT(-1 - 8, 35 - 2);
parts.pointArm0 = palmArm([14, 33], [9, 42], [3, 45], 5, 3);
parts.point0 = POINT_DOWN(3 - 6, 45 - 2);

// ════════════ 帧 ════════════
const fr = (view, layers, o = {}) => {
  const h = layers.find((L) => /^head/.test(L.p)) || {};
  return Object.assign({ view, layers, faces: true, faceDx: h.dx || 0, faceDy: h.dy || 0 }, o);
};
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const EX = ['neutral', 'smirk', 'angry', 'shock'];
const LABELS = {};
const frames = {};

frames.idleF = fr('F', [L('armBackF'), L('bodyF'), L('jadeF', 0, 0, true), L('headF'), L('beardF', 0, 0, true), L('armRF', 0, 0, true), L('handRF')], { exprs: EX, talk: true });
frames.idleQ = fr('Q', [L('armRQ'), L('handRQ'), L('bodyQ'), L('jadeQ', 0, 0, true), L('headQ'), L('beardQ', 0, 0, true), L('armBackQ', 0, 0, true)], { exprs: EX, talk: true });
frames.idleS = fr('S', [L('bodyS'), L('jadeS', 0, 0, true), L('headS'), L('beardS', 0, 0, true), L('armBackS', 0, 0, true), L('handBackS')], { exprs: EX, talk: true });
Object.assign(LABELS, { idleF: '负手·正', idleQ: '负手·斜', idleS: '负手·侧' });

const WIDE = { w: 64, ox: 12, foot: [36, 102] };
parts.armBackSfar = far(shift(parts.armBackS, 1)); parts.handBackSfar = far(shift(parts.handBackS, 1));
const palmF = (i, hd) => fr('S', [L('armBackSfar'), L('handBackSfar'), L('bodyS'), L('jadeS', 0, 0, true), L('headS', hd, 0), L('beardS', hd, 0, true), L('palmArm' + i, 0, 0, true), L('palm' + i)],
  Object.assign({ exprs: EX, talk: true }, WIDE));
frames.palmS0 = palmF(0, 0); frames.palmS1 = palmF(1, -1); frames.palmS2 = palmF(2, -1);
Object.assign(LABELS, { palmS0: '出掌·蓄力', palmS1: '出掌·推出', palmS2: '出掌·定格' });

const PW = { w: 56, ox: 10, foot: [34, 102] };
frames.pointQ0 = fr('Q', [L('pointArm0'), L('point0'), L('bodyQ'), L('jadeQ', 0, 0, true), L('headQ'), L('beardQ', 0, 0, true), L('armBackQ', 0, 0, true)], Object.assign({ exprs: EX, talk: true }, PW));
frames.pointQ1 = fr('Q', [L('pointArm1'), L('point1'), L('bodyQ'), L('jadeQ', 0, 0, true), L('headQ', -1, 0), L('beardQ', -1, 0, true), L('armBackQ', 0, 0, true)], Object.assign({ exprs: EX, talk: true }, PW));
Object.assign(LABELS, { pointQ0: '指人·抬手', pointQ1: '指人' });

const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  palm: { seq: [[0.3, 'palmS0'], [0.55, 'palmS1'], [1, 'palmS2']] },
  point: { seq: [[0.35, 'pointQ0'], [1, 'pointQ1']] },
};
const ANCHORS = { head: [8, 0, 32, 34] };
module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE, parts, frames, ACTS, FACES, LABELS, ANCHORS };
