// 云山（云岚宗宗主，斗宗）手画像素部件。帧 48 × 104，脚底点 [24,102]（同云棱一格，比族人男 crowdM 高 8 格；宗主小冠再高 1 格）。
// 造型：白发挽髻、金色宗主小冠（正中一颗蓝宝石）；白长眉、白长须垂到胸口；
// 白金长袍：暖白底、金镶边、金色云纹袍摆和袖口、金腰带挂蓝玉；肩比云棱宽 2 格、袍摆张得更开，站姿更有压迫感。
// 站姿：一手横在腹前（手指看得到），一手负在身后；侧面两手都背在身后。
// 部件语法照 tools/sprite_parts_xiaoyanKing.js；明暗重排、褶线、圆柱臂用 tools/sprite_parts_xiaoyan_common.js。光从左上来。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');
const C = require('./sprite_parts_xiaoyan_common.js');

const W = 48, H = 104, FOOT = [24, 102];
const PAL = {
  K: '#1a1222',
  l: '#fffdf6', L: '#f2ebda', M: '#e6dcc4', G: '#bfac8b', g: '#827059',      // 暖白袍
  O: '#ffe596', R: '#d9a843', r: '#9c6b26', q: '#5f3d1a',                    // 金镶边 / 冠 / 云纹
  A: '#ffffff', E: '#e6e4ec', F: '#b6b1c6', X: '#7e7896',                    // 白发白须
  H: '#f8dcc2', S: '#e2b391', s: '#b67f64', m: '#7e4c44',                    // 皮肤
  b: '#1a1224', B: '#4a3650', e: '#ffffff', x: '#5a1a2a',
  N: '#4a3c36', n: '#2e2420', d: '#1a1412',                                  // 鞋
  J: '#8ad8ff', j: '#3a7ac0',                                                // 蓝宝石 / 蓝玉
};
const RAMPS = ['lLMGg', 'ORrq', 'AEFX', 'HSsm', 'Nnd', 'Jj', 'Bb'];
const OUTLINE = 'K';
const ROBE = 'lLMGg';
const DARKER = { l: 'L', L: 'M', M: 'G', G: 'g', O: 'R', R: 'r', r: 'q', A: 'E', E: 'F', F: 'X', H: 'S', S: 's', s: 'm', N: 'n', n: 'd', J: 'j' };
const LIGHTER = { M: 'L', G: 'M', g: 'G' };
const far = (part) => recolor(part, DARKER);
const parts = {};

// ════════════ 头（y1..25，脸块另盖）════════════
// 宗主小冠：金冠三齿，正中蓝宝石，冠下白发髻；冠带两侧压住发
const CROWN = `
  ..O..O..O.
  ..OR.OR.Or
  .OOROOJjRr
  .ORRROJjRr
  ORRRRRRRRq
  rrrrrrrrqq`;
parts.headF = C.merge(G(19, 2, CROWN), G(15, 7, `
  ....AAAEEEEEFX....
  ...AAEEEAEEEEEFX..
  ..AAEEEAEEEEEEFFX.
  ..AEEAEEEEEAEEEFX.
  .AEEAEEEEEEEAEEFFX
  .AEAEEEEEEEEEAEEFX
  .AEHHSSSSSSSSSSEFX
  .AHSSSSSSSSSSSSsFX
  .ASSSSSSSSSSSSSsFX
  .E..............FX
  SE..............Fs
  Ss..............sm
  .E..............Fm
  .E..............F.
  .E..............X.
  .E..............X.
  .F..............X.
  .F..............X.
  .F..............X.
`));
parts.headQ = C.merge(G(21, 2, CROWN), G(15, 7, `
  .....AAAEEEEEEFX..
  ...AAEEEAEEEEEEFX.
  ..AAEEEAEEEEEEEFFX
  ..AEEAEEEEEAEEEEFX
  .AEEAEEEEEEEAEEEFX
  .AEAEEEEEEEEEAEEFX
  .AHHSSSSSSSSEEEEFX
  .HSSSSSSSSSSSEEEFX
  .SSSSSSSSSSSSEEFFX
  .............EEFFX
  .............SsEFX
  .............SmEFX
  .............sEFFX
  .............EFFX.
  S............EFFX.
  s............EFX..
  .............EFX..
  .............FX...
  .............X....
`));
parts.headS = C.merge(G(23, 2, CROWN), G(15, 7, `
  ......AAAEEEEEEFX.
  ....AAEEEAEEEEEEFX
  ...AAEEEAEEEEEEEFX
  ..AEEAEEEEAEEEEEFX
  ..AEAEEEEEEAEEEEFX
  .AEAEEEEEEEEAEEEFX
  .AHSSSSEEEEEEAEEFX
  .HSSSSSSEEEEEEEFFX
  .SSSSSSSSSEEEEEFX.
  .........SsEEEEFX.
  .........SmsEEFFX.
  .........ssEEEFX..
  .........SEEEFFX..
  .........SEEFFX...
  S........SEEFX....
  s........sEFX.....
  .........EFX......
  .........FX.......
  .........X........
`));

// ════════════ 表情 ════════════
// F：x17..30、y16..25。白长眉眉梢往下垂到眼角外；眼更窄更利；八字胡连到长须
const FF = {
  neutral: `
    HSSSSsSSsSSSSs
    AEEEEFSSFEEEEA
    ESSSSSSSSSSSSE
    HSbbbbSSbbbbSs
    HSsBbSSSSBbsSs
    HSssSSSSSSssSs
    SSSSSSHsSSSSss
    SSSSSsssSSSSss
    SAEEEEFFEEEEAs
    AEESSmmmmSSEEA`,
  smirk: `
    HSSSSsSSFEEEEA
    AEEEEFSSSSSSSE
    ESSSSSSSSSSSSs
    HSbbbbSSbbbbSs
    HSsBbSSSSsBbSs
    HSssSSSSSSssSs
    SSSSSSHsSSSSss
    SSSSSsssSSSSss
    SAEEEEFFEEEmAs
    AEESSSmmmmSEEA`,
  angry: `
    HSSSSsSSsSSSSs
    AEESSSSSSSSEEA
    ESSEEFsSFEESSE
    HSbbbbSSbbbbSs
    HSSbBSSSSBbSSs
    HSssSSSSSSssSs
    SSSSSSHsSSSSss
    SSSSSsssSSSSss
    SAEEEmxxmEEEAs
    AEESmxeexmSEEA`,
  shock: `
    AEEEEFSSFEEEEA
    ESSSSSSSSSSSSE
    HSSSSSSSSSSSSs
    HSeeeSSSSeeeSs
    HSebeSSSSebeSs
    HSssSSSSSSssSs
    SSSSSSHsSSSSss
    SSSSSsssSSSSss
    SAEEEExxEEEEAs
    AEESSxxxxSSEEA`,
  laugh: `
    HSSSSsSSsSSSSs
    AEEEEFSSFEEEEA
    ESSSSSSSSSSSSE
    HSSbbSSSSbbSSs
    HSbSSbSSbSSbSs
    HSssSSSSSSssSs
    SSSSSSHsSSSSss
    SSSSSsssSSSSss
    SAEEEmxxmEEEAs
    AEESmxeexmSEEA`,
};
const FQ = {
  neutral: `
    HSSSSsSSSSSs
    EEFSSEEEEFSs
    HSSSSSSSSSSE
    HbbSSbbbbSSs
    HBbSSSBbsSSs
    HssSSSSssSSs
    SSSSSSSSSSss
    sSSSSSSSSSss
    AEEEFFEEEFss
    EEmmmSSSSEss`,
  smirk: `
    HSSSSFEEEEFs
    EEFSSSSSSSSE
    HSSSSSSSSSSs
    HbbSSbbbbSSs
    HBbSSSsBbSSs
    HssSSSSssSSs
    SSSSSSSSSSss
    sSSSSSSSSSss
    AEEEFFEEmFss
    EESmmmmSSEss`,
  angry: `
    HSSSSsSSSSSs
    EFSSSSSSEEEs
    HSEEsSEFSSSE
    HbbSSbbbbSSs
    HbBSSBbSSSSs
    HssSSSSssSSs
    SSSSSSSSSSss
    sSSSSSSSSSss
    AEmxxmEEEFss
    EEmeemSSSEss`,
  shock: `
    EEFSSEEEEFSs
    HSSSSSSSSSSE
    HSSSSSSSSSSs
    HeeSSeeeSSSs
    HbeSSebeSSSs
    HssSSSSssSSs
    SSSSSSSSSSss
    sSSSSSSSSSss
    AEExxEEEEFss
    EExxxSSSSEss`,
  laugh: `
    HSSSSsSSSSSs
    EEFSSEEEEFSs
    HSSSSSSSSSSE
    HSbSSSbbSSSs
    HbSbSbSSbSSs
    HssSSSSssSSs
    SSSSSSSSSSss
    sSSSSSSSSSss
    AEmxxmEEEFss
    EEmeemSSSEss`,
};
const FS = {
  neutral: ['HSSSSsSS', 'EEEFSSSS', 'HSSESSSS', 'SSbbbSSS', 'SSBbSSSS', 'SssSSSSS', 'SSSSSSSs', 'sSSSSSSs', 'AEEFSSSs', 'EmmESSSs'],
  smirk: ['HSEEFSSS', 'HSSSESSS', 'HSSSSSSS', 'SSbbbSSS', 'SSsBSSSS', 'SssSSSSS', 'SSSSSSSs', 'sSSSSSSs', 'AEEmSSSs', 'ESmmSSSs'],
  angry: ['HSSSSsSS', 'HSSSEFSS', 'HSEEsSSS', 'SSbbbSSS', 'SSbBSSSS', 'SssSSSSS', 'SSSSSSSs', 'sSSSSSSs', 'AmxxSSSs', 'EmeeSSSs'],
  shock: ['EEEFSSSS', 'HSSSSSSS', 'HSSSSSSS', 'SSeeSSSS', 'SSbeSSSS', 'SssSSSSS', 'SSSSSSSs', 'sSSSSSSs', 'AExxSSSs', 'ExxxSSSs'],
  laugh: ['HSSSSsSS', 'EEEFSSSS', 'HSSESSSS', 'SSSbSSSS', 'SSbSbSSS', 'SssSSSSS', 'SSSSSSSs', 'sSSSSSSs', 'AmxxSSSs', 'EmeeSSSs'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(17, 16, v); FACES.F.talk[k] = ['24:22 mxxm', '25:22 xxxx']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(16, 16, v); FACES.Q.talk[k] = ['24:17 mxxm', '25:17 xxx']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(16, 16, v.join('\n')); FACES.S.talk[k] = ['24:16 Axx', '25:16 xxx']; }

// ════════════ 长须（垂到胸口，一缕缕竖纹，越往右越暗；每 6 行错一格像微卷）════════════
function beard(spec) {
  return spec.map(([y, a, b]) => {
    let s = '';
    for (let x = a; x <= b; x++) {
      let ch;
      if (x === a) ch = 'A';
      else if (x === b) ch = 'X';
      else if (x === b - 1 && b - a > 3) ch = 'F';
      else {
        ch = ['A', 'E', 'F'][(x + Math.floor(y / 6)) % 3];
        if (x - a > (b - a) * 0.62) ch = { A: 'E', E: 'F', F: 'X' }[ch];
      }
      s += ch;
    }
    return `${y}:${a} ${s}`;
  });
}
const BF = [[26, 17, 30], [27, 17, 30], [28, 18, 29], [29, 18, 29], [30, 19, 28], [31, 19, 28], [32, 19, 28], [33, 20, 27], [34, 20, 27], [35, 20, 27],
  [36, 21, 26], [37, 21, 26], [38, 21, 26], [39, 22, 25], [40, 22, 25], [41, 22, 25], [42, 23, 24], [43, 23, 24]];
parts.beardF = beard(BF);
parts.beardQ = beard(BF.map(([y, a, b]) => { const d = 2 + Math.floor((y - 26) / 6); return [y, a - d, b - d - (y < 30 ? 1 : 0)]; }));
parts.beardS = beard([[26, 15, 22], [27, 15, 22], [28, 15, 21], [29, 15, 21], [30, 15, 21], [31, 15, 20], [32, 15, 20], [33, 14, 19], [34, 14, 19], [35, 14, 19],
  [36, 14, 18], [37, 14, 18], [38, 13, 17], [39, 13, 17], [40, 13, 16], [41, 13, 16], [42, 13, 15]]);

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
// 金色云纹带（底色 R，云纹 O，背光侧暗一档）
const CLOUD = ['.OOO....', 'O...O.OO', 'O.O.OO..', '.OO.....'];
function hemBand(spec, y0, y1, phase = 0) {
  const out = [];
  for (let y = y0; y <= y1; y++) {
    const [x0, x1] = ext(spec, y); let s = '';
    for (let x = x0; x <= x1; x++) {
      let c = 'r';
      const k = y - y0;
      if (k === 0) c = 'O';
      else if (k === 1) c = 'R';
      else if (k >= 2 && k <= 5) { const t = CLOUD[k - 2][(((x + phase) % 8) + 8) % 8]; c = t === 'O' ? 'O' : 'R'; }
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
const BELT = (x, w) => [`49:${x} OOO${'R'.repeat(w - 5)}rr`, `50:${x} O${'R'.repeat(w - 3)}rq`, `51:${x} ${'r'.repeat(w - 2)}qq`];

// ── 正面：肩 x13..34（比云棱宽 2 格），袍摆到 x10..37 ──
const torsoSpecF = [[29, 29, 20, 27], [30, 30, 15, 32], [31, 33, 13, 34], [34, 48, 14, 33]];
const skirtSpecF = skirtSpec([14, 33], [10, 37]);
const collarF = [];
for (let y = 29; y <= 48; y++) collarF.push(`${y}:${Math.round(27 - (y - 29) * 9 / 19)} OR`);
for (let y = 29; y <= 33; y++) collarF.push(`${y}:${20 + Math.round((y - 29) * 0.75)} OR`);
const placketF = []; for (let y = SKIRT_TOP; y <= 87; y++) placketF.push(`${y}:${Math.round(18 - (y - SKIRT_TOP) * 3 / 44)} OR`);
// 肩头一道金边（披肩缘）
const shoulderTrimF = ['31:13 OOR', '32:13 OR', '33:13 R', '31:32 Rrq', '32:33 rq', '33:34 q'];
parts.bodyF = C.merge(
  ['27:21 ssssss', '28:21 smmmms'],
  fold(robe(torsoSpecF, { hi: [[30, 33, 0.4]], row: (y) => (y >= 46 ? 1 : 0) }), C.creases([29, 35, 31, 47, 'L'], [16, 40, 18, 47, null])),
  ['29:22 llll', '30:23 ll'],
  collarF, shoulderTrimF, BELT(14, 20),
  fold(robe(skirtSpecF, { lit: 0.34, dark: 0.26, row: (y) => (y <= 53 ? 1 : 0) }),
    C.creases([22, 54, 21, 87, 'L'], [26, 53, 27, 87, 'L'], [30, 53, 34, 87, 'L'], [15, 58, 13, 87, null], [24, 76, 25, 86, 'L'])),
  placketF, hemBand(skirtSpecF, 88, 96),
  ['97:17 NNNnd|26 NNNnd', '98:16 NNNnnd|26 NNNnnd', '99:15 NNnnnnd|26 NNnnnnd', '100:15 OOOOOOR|26 OOOOOOR'],
);
parts.jadeF = ['52:28 Rr', '53:28 JJ', '54:27 JJJj', '55:27 Jjjj', '56:28 jj', '57:28 R', '58:28 r', '59:28 q'];
parts.bodyQ = shift(parts.bodyF, -1);
parts.jadeQ = shift(parts.jadeF, -2);

// ── 侧面（朝画面左）──
const torsoSpecS = [[29, 29, 19, 26], [30, 30, 17, 30], [31, 34, 16, 31], [35, 48, 16, 32]];
const skirtSpecS = skirtSpec([16, 32], [12, 36]);
const placketS = []; for (let y = SKIRT_TOP; y <= 87; y++) { const [x0] = ext(skirtSpecS, y); placketS.push(`${y}:${x0 + 1} OR`); }
parts.bodyS = C.merge(
  ['27:20 sssss', '28:20 smmms'],
  fold(robe(torsoSpecS, { hi: [[30, 34, 0.45]], row: (y) => (y >= 46 ? 1 : 0) }), C.creases([23, 35, 25, 47, 'L'], [28, 33, 30, 44, null])),
  ['29:19 OR', '30:18 OR', '31:17 OR', '32:17 OR', '33:16 OR', '34:16 OR', '29:21 ll', '30:20 l', '30:28 OR', '31:29 Rr', '32:30 r'],
  BELT(16, 17),
  fold(robe(skirtSpecS, { lit: 0.3, dark: 0.3, row: (y) => (y <= 53 ? 1 : 0) }), C.creases([23, 54, 22, 87, 'L'], [28, 53, 32, 87, 'L'], [20, 70, 18, 87, 'L'])),
  placketS, hemBand(skirtSpecS, 88, 96, 3),
  ['97:14 NNNnd|24 nnd', '98:13 NNNnnnnnd', '99:12 NNnnnnnnnd', '100:12 OOOOOOOOOR'],
);
parts.jadeS = ['52:18 Rr', '53:18 JJ', '54:17 JJJj', '55:17 Jjjj', '56:18 jj', '57:18 r'];

// ════════════ 手臂 ════════════
const SLEEVE = 'lLMG';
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
const cuffAt = (el, wr) => {
  const ux = wr[0] - el[0], uy = wr[1] - el[1], d = Math.hypot(ux, uy) || 1;
  return C.tube([[wr[0] - ux / d * 2.5, wr[1] - uy / d * 2.5], [wr[0] + ux / d * 0.2, wr[1] + uy / d * 0.2]], 3.2, 'ORrq');
};
// 伸出的胳膊：圆柱宽袖 + 金袖口 + 小臂下兜着的袖袋（trail 让袖袋往肘后多拖几格）
function reachArm(sh, el, wr, bagDep, trail, r = [3.8, 3.6, 3.3]) {
  const arm = C.tube([sh, el, wr], r, SLEEVE);
  const xa = Math.round(Math.min(wr[0], el[0])) + 1, xb = Math.round(Math.max(wr[0], el[0])) + trail;
  const topY = (x) => { const t = Math.max(0, Math.min(1, (x - wr[0]) / ((el[0] - wr[0]) || 1))); return wr[1] + (el[1] - wr[1]) * t + 2; };
  const dep = (x) => { const t = (x - xa) / Math.max(1, xb - xa); return bagDep * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.95)) + 1; };
  return C.merge(bag(xa, xb, topY, dep), arm, cuffAt(el, wr));
}

// 正面：画面左那只手横在腹前（肘在身侧，小臂往里收，手搭在腰带上方），宽袖从小臂垂下成袋
parts.armFrontF = C.merge(
  C.tube([[14, 32], [11.5, 39], [11, 45]], [3.9, 4, 4], SLEEVE),
  bag(8, 20, (x) => 45 + (x - 8) * 0.1, (x) => 13 - Math.abs(x - 12) * 0.55),
  C.tube([[11, 45], [15, 47], [19, 47.5]], [3.9, 3.6, 3.4], SLEEVE),
  C.tube([[17.5, 47.4], [20.2, 47.6]], 3.2, 'ORrq'),
);
parts.handFrontF = G(21, 45, `
  .HSSs..
  HSSSSSs
  SSSmSmS
  SSSmSms
  .Sss.s.
`);
// 负手（画面右，背光）：上臂到肘，小臂收到背后
parts.armBackF = G(31, 30, `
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
// 仰头冷笑时两只手都负在身后：画面左那只是镜像、亮一档
parts.armBackFL = mirror(parts.armBackF, W, LIGHTER);
// 3/4：远臂（画面左）垂在身侧，近臂背在身后
parts.armRQ = G(6, 30, `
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
parts.handRQ = G(9, 59, `
  .HSSs..
  HSSSSs.
  HSSSSsS
  SSSSSsS
  SmSmSs.
  SmSmSm.
  .s.s...
`);
parts.armBackQ = shift(parts.armBackF, -1);
// 侧面负手
parts.armBackS = C.merge(
  bag(25, 34, (x) => 44 + (x - 25) * 0.5, (x) => 10 + Math.sin((x - 25) / 9 * Math.PI) * 5),
  C.tube([[24, 32], [25.5, 38], [26, 43], [31, 48]], [4, 4.1, 4.1, 3.5], SLEEVE),
  C.tube([[30.2, 47.2], [32, 49]], 3.1, 'ORrq'),
);
parts.handBackS = G(32, 47, `
  .HSs
  HSSSs
  SmSms
  .Sms.
`);
parts.armBackSfar = far(shift(parts.armBackS, 1)); parts.handBackSfar = far(shift(parts.handBackS, 1));

// ── 出掌（侧面 3 帧，宽帧 64、ox 12）──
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
parts.palmArm0 = reachArm([24, 33], [24, 42], [17, 38], 7, 2);
parts.palm0 = PALM_S(17 - 9, 38 - 4);
parts.palmArm1 = reachArm([23, 33], [14, 37], [6, 36], 8, 3);
parts.palm1 = PALM_S(6 - 9, 36 - 4);
parts.palmArm2 = reachArm([22, 33], [11, 35], [-1, 34], 7, 6);
parts.palm2 = PALM_S(-1 - 9, 34 - 4);

// ── 袖子横扫（3/4，3 帧，宽帧 64、ox 14）：远臂从右肩前蓄势 → 平扫过身前 → 甩到左下，宽袖像扇面展开 ──
// 张开的手（掌心朝下、四指并拢朝前）
const OPEN_L = (x, y) => G(x, y, `
  ...HSs..
  HHSSSSSs
  SmSmSSs.
  .SSSSs..`);
const FIST_IN = (x, y) => G(x, y, `
  .HSs
  HSSSs
  SmSms
  .ss.`);
parts.sweepArm0 = C.merge(
  bag(16, 27, (x) => 38 - (x - 16) * 0.5, (x) => 6 + (x - 16) * 0.55),
  C.tube([[15, 33], [19, 41], [27, 33]], [3.8, 3.7, 3.4], SLEEVE),
  cuffAt([19, 41], [27, 33]),
);
parts.sweepHand0 = FIST_IN(28, 28);
// 扫到身前：小臂平伸，袖子在下面展成一大片扇面，下沿一排云纹金边
function fan(xa, xb, top, dep) {
  const p = bag(xa, xb, top, dep), m = C.toMap(p), out = new Map(m);
  for (let x = xa; x <= xb; x++) {
    let yb = -1; for (const k of m.keys()) { const [kx, ky] = k.split(',').map(Number); if (kx === x && ky > yb) yb = ky; }
    if (yb < 0) continue;
    out.set(`${x},${yb}`, 'r'); out.set(`${x},${yb - 1}`, x % 3 ? 'R' : 'O');
  }
  return C.fromMap(out);
}
parts.sweepArm1 = C.merge(
  fan(-1, 16, (x) => 37 + (16 - x) * 0.05, (x) => 4 + (x + 1) * 0.75),
  C.tube([[14, 33], [6, 36], [-3, 36]], [3.8, 3.6, 3.3], SLEEVE),
  cuffAt([6, 36], [-3, 36]),
);
parts.sweepHand1 = OPEN_L(-3 - 8, 36 - 2);
parts.sweepArm2 = C.merge(
  fan(-5, 14, (x) => 43 - (x + 5) * 0.35, (x) => 3 + (x + 5) * 0.8),
  C.tube([[14, 33], [5, 40], [-5, 45]], [3.8, 3.6, 3.3], SLEEVE),
  cuffAt([5, 40], [-5, 45]),
);
parts.sweepHand2 = OPEN_L(-5 - 8, 45 - 2);
// 扫袖带起的气流线（袍色最亮档，画在 post 层不描边）
parts.sweepWind1 = ['28:-6 lll', '27:-2 ll', '45:-8 LL', '46:-12 LLL'];
parts.sweepWind2 = ['52:-12 LLLL', '53:-15 LLL', '40:-12 ll', '58:-6 LL'];

// ════════════ 帧 ════════════
const fr = (view, layers, o = {}) => {
  const h = layers.find((L) => /^head/.test(L.p)) || {};
  return Object.assign({ view, layers, faces: true, faceDx: h.dx || 0, faceDy: h.dy || 0 }, o);
};
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const EX = ['neutral', 'smirk', 'angry', 'shock', 'laugh'];
const LABELS = {};
const frames = {};

frames.idleF = fr('F', [L('armBackF'), L('bodyF'), L('jadeF', 0, 0, true), L('headF'), L('beardF', 0, 0, true), L('armFrontF', 0, 0, true), L('handFrontF')], { exprs: EX, talk: true });
frames.idleQ = fr('Q', [L('armRQ'), L('handRQ'), L('bodyQ'), L('jadeQ', 0, 0, true), L('headQ'), L('beardQ', 0, 0, true), L('armBackQ', 0, 0, true)], { exprs: EX, talk: true });
frames.idleS = fr('S', [L('bodyS'), L('jadeS', 0, 0, true), L('headS'), L('beardS', 0, 0, true), L('armBackS', 0, 0, true), L('handBackS')], { exprs: EX, talk: true });
Object.assign(LABELS, { idleF: '站·正', idleQ: '站·斜', idleS: '负手·侧' });

const SW = { w: 64, ox: 16, foot: [40, 102] };
frames.sweepQ0 = fr('Q', [L('armRQ', 1, -2), L('bodyQ'), L('jadeQ', 0, 0, true), L('headQ', 1, 0), L('beardQ', 1, 0, true), L('armBackQ', 0, 0, true), L('sweepArm0', 0, 0, true), L('sweepHand0')],
  Object.assign({ exprs: EX, talk: true }, SW));
frames.sweepQ0.layers.shift();
frames.sweepQ1 = fr('Q', [L('sweepArm1'), L('sweepHand1'), L('bodyQ'), L('jadeQ', 0, 0, true), L('headQ', -1, 0), L('beardQ', -1, 0, true), L('armBackQ', 0, 0, true)],
  Object.assign({ exprs: EX, talk: true }, SW));
frames.sweepQ2 = fr('Q', [L('sweepArm2'), L('sweepHand2'), L('bodyQ'), L('jadeQ', 0, 0, true), L('headQ', -1, 0), L('beardQ', -1, 0, true), L('armBackQ', 0, 0, true)],
  Object.assign({ exprs: EX, talk: true }, SW));
Object.assign(LABELS, { sweepQ0: '扫袖·蓄势', sweepQ1: '扫袖·扫过', sweepQ2: '扫袖·甩出' });

const WIDE = { w: 64, ox: 12, foot: [36, 102] };
const palmF = (i, hd) => fr('S', [L('armBackSfar'), L('handBackSfar'), L('bodyS'), L('jadeS', 0, 0, true), L('headS', hd, 0), L('beardS', hd, 0, true), L('palmArm' + i, 0, 0, true), L('palm' + i)],
  Object.assign({ exprs: EX, talk: true }, WIDE));
frames.palmS0 = palmF(0, 0); frames.palmS1 = palmF(1, -1); frames.palmS2 = palmF(2, -1);
Object.assign(LABELS, { palmS0: '出掌·蓄力', palmS1: '出掌·推出', palmS2: '出掌·定格' });

// 仰头冷笑（正面 2 帧）：两手负后，头往后仰（上提），胡子跟着往前翘；第 2 帧肩也耸起 1 格
frames.laughF0 = fr('F', [L('armBackF'), L('armBackFL'), L('bodyF'), L('jadeF', 0, 0, true), L('headF', 0, -1), L('beardF', 0, -1, true)], { exprs: ['laugh', 'smirk'], talk: true });
frames.laughF1 = fr('F', [L('armBackF', 0, -1), L('armBackFL', 0, -1), L('bodyF'), L('jadeF', 0, 0, true), L('headF', 0, -2), L('beardF', 0, -2, true)], { exprs: ['laugh', 'smirk'], talk: true });
Object.assign(LABELS, { laughF0: '冷笑1', laughF1: '冷笑2·仰头' });

const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  sweep: { seq: [[0.3, 'sweepQ0'], [0.6, 'sweepQ1'], [1, 'sweepQ2']] },
  palm: { seq: [[0.3, 'palmS0'], [0.55, 'palmS1'], [1, 'palmS2']] },
  laugh: { seq: [[0.5, 'laughF0'], [1, 'laughF1']], loop: true },
};
const ANCHORS = { head: [8, 0, 32, 34] };
module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE, parts, frames, ACTS, FACES, LABELS, ANCHORS };
