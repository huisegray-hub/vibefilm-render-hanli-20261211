// 药老（灵魂体）手画像素部件。帧 48 宽 × 96 高，脚底点 [24,94]（按站立的人算；灵魂飘着，烟尾末端约在 y90）。
// 原著第 8 章：从黑色戒指里飘出的「透明苍老人影」。白发挽髻、长眉、长须；下半身化成烟。
// 写法同萧炎样板：G(x0, y0, `多行小图`) 或 "行:列 像素串|列 像素串"。'.' 透明，'_' 挖空。
// 光从左上来。材质色带（亮 → 暗，暗部换色相）：
//   灵魂袍 L M G g（冷白 → 蓝紫）  袍边/腰带 O R r q（青 → 深蓝）  皮肤 H S s m（暗部偏紫红）
//   白发白须 W w v u（暗部偏薰衣草）  木簪 T D  眼 b e p  口 x  吸管 Y Z z  汗 c
//   烟（半透明 #rrggbbaa，画在 post 层，不描边）：主色 1→5 越来越淡，受光 i j k l。
// 灵魂光 GLOW：剪影填 col，模糊 r 个精灵像素后叠在精灵下面（本项目的 sprite_build.js / player.js 还不读 GLOW，见 report）。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');

const W = 48, H = 96, FOOT = [24, 94];
const PAL = {
  K: '#1c1836',
  L: '#eef3ff', M: '#c3d0f0', G: '#8c9ad0', g: '#5a6098',
  O: '#a6ecf6', R: '#5fb4d6', r: '#3a7aac', q: '#2c4f82',
  H: '#fff1e4', S: '#f2d3c2', s: '#c9a2a8', m: '#8c6680',
  W: '#ffffff', w: '#e2e3f3', v: '#b7b5d8', u: '#7f7aa8',
  T: '#c09060', D: '#7a5440',
  b: '#241c3c', e: '#ffffff', p: '#c9cde6', x: '#5e2a46',
  Y: '#fbf7ee', Z: '#e8505e', z: '#9c2c48', c: '#bfe8ff',
  1: '#c8d4f4e0', 2: '#a9b8e8b8', 3: '#909fdc90', 4: '#7d88cc68', 5: '#6f78bc40',
  i: '#e8efffe0', j: '#d2ddfab8', k: '#bac6f290', l: '#a2aeea68',
};
const RAMPS = ['LMGg', 'ORrq', 'HSsm', 'Wwvu', 'TD', 'Zz', 'epp'];
const OUTLINE = 'K';
const GLOW = { col: '#9fd8ff', a: 0.55, r: 2 };

const parts = {};
const DARKER = { L: 'M', M: 'G', G: 'g', g: 'g', O: 'R', R: 'r', r: 'q', q: 'q', H: 'S', S: 's', s: 'm', W: 'w', w: 'v', v: 'u' };
const far = (part) => recolor(part, DARKER);

// ════════════ 烟（post 层，半透明，不描边） ════════════
// 每行宽度和中心线按函数走（S 形扭动），左沿受光、右沿暗一档；斜向亮纹表现「拧着往下流」；色带交界处棋盘格过渡。
const SM_BASE = ['1', '2', '3', '4', '5'], SM_HI = ['i', 'j', 'k', 'l', '5'], SM_LO = ['2', '3', '4', '5', '5'];
function smoke(y0, y1, cx, hw, o = {}) {
  const out = [];
  const b0 = o.band0 || 0, nb = o.bands === undefined ? 4 : o.bands, ph = o.ph || 0;
  const wob = o.wob === undefined ? 0.45 : o.wob, ribbon = o.ribbon !== false;
  const n = Math.max(1, y1 - y0), perBand = n / Math.max(0.5, nb);
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / n;
    const c = cx(t, y), h = Math.max(0, hw(t, y) + wob * Math.sin(y * 0.75 + ph) * Math.min(1, t * 5) * Math.min(1, hw(t, y) / 3));
    const xa = Math.round(c - h), xb = Math.round(c + h);
    // 色带：整行一档；进入新一档的第 1 行和上一档做棋盘格过渡
    const bf = b0 + t * nb, bi = Math.min(4, Math.floor(bf)), d = (bf - Math.floor(bf)) * perBand;
    // 受光的一条丝带：在左三分之一处随高度左右摆，表现烟在拧
    const rx = c - h * 0.35 + 1.6 * Math.sin(t * PI * 2.2 + ph);
    let s = '';
    for (let x = xa; x <= xb; x++) {
      // 新一档的前 2 行：50% 棋盘格 → 25% 点阵，过渡不成一条横线
      const b = bi > 0 && ((d < 1 && (x + y) & 1) || (d >= 1 && d < 2 && (x + 2 * y) % 4 === 0)) ? bi - 1 : bi;
      let ch = SM_BASE[b];
      if (x === xa || (x === xa + 1 && xb - xa > 6)) ch = SM_HI[b];
      else if (x === xb && xb > xa) ch = SM_LO[b];
      else if (ribbon && Math.abs(x - rx) < 0.6 && xb - xa > 3) ch = SM_HI[b];
      s += ch;
    }
    out.push(`${y}:${xa} ${s}`);
  }
  return out;
}
const PI = Math.PI;
// 站姿（idle）烟尾：从袍摆 y52 起，盖住袍摆的下描边，往下收成一股，末端往回勾
const hwF = (t) => (t < 0.1 ? 10.9 : 0.6 + 10.3 * Math.pow(1 - (t - 0.1) / 0.9, 2.0));
parts.tailF_a = smoke(53, 90, (t) => 23.5 + 3.2 * Math.sin(t * PI * 1.25) - (t > 0.82 ? (t - 0.82) * 14 : 0), hwF);
parts.tailF_b = smoke(53, 90, (t) => 23.5 - 2.6 * Math.sin(t * PI * 1.1) + (t > 0.8 ? (t - 0.8) * 16 : 0), hwF, { ph: 2.1 });
// 两侧飘散的小烟丝
parts.wispF_a = [
  ...G(8, 60, `
  ..kj
  .k..
  k...
  l...
  .l..`),
  ...G(36, 66, `
  j..
  .k.
  .k.
  ..l`),
];
parts.wispF_b = [
  ...G(9, 64, `
  .kj
  k..
  l..
  .l.`),
  ...G(35, 60, `
  jk..
  ..k.
  ..l.
  ...l`),
];
// 侧面：烟尾往身后（画面右）拖
const hwS = (t) => (t < 0.1 ? 8.4 : 0.6 + 7.8 * Math.pow(1 - (t - 0.1) / 0.9, 1.8));
parts.tailS_a = smoke(53, 90, (t) => 23.5 + t * 7 + 1.5 * Math.sin(t * PI * 1.6), hwS);
parts.tailS_b = smoke(53, 90, (t) => 23.5 + t * 9 - 1.5 * Math.sin(t * PI * 1.4), hwS, { ph: 2.1 });

// ════════════ 头 ════════════
// 白发往后梳、头顶挽小髻、一根木簪横穿；额头高、有抬头纹；长白眉梢往下垂；耳朵露在鬓边；鬓角连着胡子。
// 脸块（表情）区域留 '.'，由 FACES 盖上。F 脸块 x17..30、y14..23。
parts.headF = G(15, 3, `
  ..................
  ........WWv.......
  ......TTWWvvDD....
  ....wWWWWWwwwvv...
  ...wWWWWWWwwwvvu..
  ..wWWWWWWwwwwvvvu.
  ..wWWWWwwwwwwvvvu.
  .wWWwwwHHSSSwvvvu.
  .wWwHHSSSSSSSsvvu.
  .wwHSSssSSssSSsvu.
  .wHSSSSSSSSSSSSsuu
  .w..............u.
  .w..............uu
  .H..............s.
  HS..............sm
  Ss..............m.
  .w..............v.
  .w..............v.
  .w..............u.
  wW..............u.
  .w..............u.
`);
// Q（朝画面左 3/4）：鼻尖顶出左轮廓，耳朵在右，后脑头发更多。脸块 x16..27。
parts.headQ = G(15, 3, `
  ..................
  .........WWv......
  .......TTWWvvDD...
  .....wWWWWWwwwvv..
  ....wWWWWWWwwwvvu.
  ...wWWWWWWwwwwvvvu
  ...wWWWwwwwwwvvvvu
  ..wWwwHHSwwwwvvvvu
  ..wHHSSSSSwwwvvvuu
  ..HSSssSSSSwwvvvuu
  ..HSSSSSSSSSwvvvuu
  .............wvvu.
  .............wvvuu
  .............Ssvuu
  .............Smvvu
  .............ssvvu
  .............wvvu.
  .............wvvu.
  .............vvu..
  .............vu...
  .............u....
`);
// S（侧面朝左）：髻在脑后，簪子往后伸；脸块 x16..23。鼻尖在 x15。
parts.headS = G(15, 3, `
  ..................
  ...........WWv....
  .........TTWWvvDD.
  .....wWWWWWWwwwvv.
  ....wWWWWWWwwwwvvu
  ....wWWWWWwwwwwvvu
  ...wWWWWwwwwwwvvvu
  ..HHwwwwwwwwwvvvvu
  ..HSSSwwwwwwwvvvuu
  ..HSsSSwwwwwvvvvuu
  ..HSSSSSwwwwvvvvuu
  .........wwwvvvvu.
  .........wwvvvvuu.
  .........SSvvvvu..
  .........SmSvvvu..
  .........sSmvvu...
  H........wvvvu....
  .........wvvu.....
  w........wvu......
  W........vu.......
  .........u........
`);
// B（背面）：头发一缕缕往上收进发髻；两耳从鬓边露出；后颈一小段皮肤。
parts.headB = G(15, 3, `
  ..................
  ........WWv.......
  ......TTWWvvDD....
  ....wWWvWWwvwvv...
  ...wWWvwWwvwwvvu..
  ..wWWvwWwvwwvwvvu.
  ..wWvwWwvwwvwvvvu.
  .wWvwWwvwwvwvwvvu.
  .wWvwWwvwwvwvwvvu.
  .wwvwWwvwwvwvwvvuu
  .wwvwWwvwvvwvwvvuu
  .wwvwWwvwwvwvwvvuu
  .wwvwWwvwvvwvwvvuu
  .HwvwWwvwvvwvwvvus
  HSwvwWwvwvvwvwvvum
  SswvwwwvwvvwvvvvuS
  .wwvwwwvwvvwvvvvu.
  ..wwwwwvwvvwvvvu..
  ..wwwwvwvvwvvvvu..
  ...wwSSSSSSSsvu...
  ....SSSSSSsss.....
`);

// ════════════ 表情 ════════════
// F：x17..30、y14..23（14 列）。眼 2×2（左上一格高光）；长眉 4 格，眉梢下垂；八字胡盖住嘴，开口时嘴从胡子下露出。
const FF = {
  neutral: `
    wHSSSSSSSSSSSs
    wwWWWvSSvWWWws
    wWvSbbSSbbSvws
    wsSSpbSSpbSSss
    wHSssSSSSssSss
    wSsSSSHsSSSsss
    wSsSwmSSmwSsss
    wSwWWWvvWWWwss
    wwWWWwvvwWWWwu
    wWWWWwWWwWWWvu`,
  smirk: `
    wHSSSSSSvWWWws
    wwWWWvSSSSSSws
    wWvSssSSbbSSws
    wsSSbbSSpbSSss
    wHSssSSSSssSss
    wSsSSSHsSSSsss
    wSsSwmSSmwSsss
    wSwWWWvvWWWwss
    wwWWWwvvmmWWwu
    wWWWWwWWwWWWvu`,
  smile: `
    wwWWWvSSvWWWws
    wHSSSSSSSSSSss
    wHSSbSSSSbSSss
    wsSbSbSSbSbSss
    wHHsSSSSSSsHss
    wSsSSSHsSSSsss
    wSsSwmSSmwSsss
    wSwWWWvvWWWwss
    wwWWWxxxxWWWwu
    wWWWWwmmwWWWvu`,
  shock: `
    wwWWWvSSvWWWws
    wHSSSSSSSSSSss
    wHSebeSSebeSss
    wsSpbpSSpbpSss
    wHSssSSSSssSss
    wSsSSSHsSSSsss
    wSsSwmSSmwSsss
    wSwWWWvvWWWwss
    wwWWWwxxwWWWwu
    wWWWWwxxwWWWvu`,
  sleepy: `
    wHSSSSSSSSSSSs
    wHSSSSSSSSSSSs
    wWWWWvSSvWWWWw
    wvSsbbSSbbsSvs
    wHSssSSSSssSss
    wSsSSSHsSSSsss
    wSsSwmSSmwSsss
    wSwWWWvvWWWwss
    wwWWWwvvwWWWwu
    wWWWWwmmwWWWvu`,
  // 偷看（结尾）：眉挑高，眼皮压低，眼珠斜向画面右，颧骨鼓起（贼笑）
  sly: `
    wWWvSSSSSSvWWs
    wHSWWvSSvWWSss
    wHSbbbSSbbbSss
    wsSSpbSSSpbSss
    wHHsSSSSSSsHss
    wSsSSSHsSSSsss
    wSsSwmSSmwSsss
    wSwWWWvvWWWwss
    wwWWWwvvwWWWwu
    wWWWWwWWwWWWvu`,
};
// Q：x16..27（12 列）。远眼 c2-3，近眼 c6-7；鼻在 c0；八字胡在前。
const FQ = {
  neutral: `
    .HSSSSSSSSSs
    .wWWvSvWWWWs
    .SbbSSbbSvws
    .SpbSSpbSSss
    SSssSSSssSss
    HSSSSSSSsSss
    smSSwSSSSwss
    wWWWvwSSwwss
    WWWwvwWSwwvu
    WWWWWWwwwvvu`,
  smirk: `
    .HSSSvWWWWSs
    .wWWvSSSSSws
    .SssSSbbSSss
    .SbbSSpbSSss
    SSssSSSssSss
    HSSSSSSSsSss
    smSSwSSSSwss
    wWWWvwSSwwss
    WWWmmwWSwwvu
    WWWWWWwwwvvu`,
  smile: `
    .wWWvSvWWWWs
    .SSSSSSSSwws
    .SSbSSSbSSss
    .SbSbSbSbSss
    SHssHSSssSss
    HSSSSSSSsSss
    smSSwSSSSwss
    wWWWvwSSwwss
    WxxxxwWSwwvu
    WWmmWWwwwvvu`,
  shock: `
    .wWWvSvWWWWs
    .SSSSSSSSSss
    .ebeSebeSSss
    .pbpSpbpSSss
    SSssSSSssSss
    HSSSSSSSsSss
    smSSwSSSSwss
    wWWWvwSSwwss
    WxxwvwWSwwvu
    WxxWWWwwwvvu`,
  sleepy: `
    .HSSSSSSSSSs
    .HSSSSSSSSSs
    .wWWvSvWWWWw
    .vbbSSbbsSvs
    SSssSSSssSss
    HSSSSSSSsSss
    smSSwSSSSwss
    wWWWvwSSwwss
    WWWwvwWSwwvu
    WWmmWWwwwvvu`,
  // 吸管三帧：嘴撅起含住吸管（c0-1），眼看吸管那头 → 腮帮鼓起、眼挤紧 → 鼓着腮、一只眼得意地眯
  suck: `
    .HSSSSSSSSSs
    .wWWvSvWWWWs
    .SbbSSbbSvws
    .SbpSSbpSSss
    SSssSSSssSss
    HSSSSSSSsSss
    smSSwSSSSwss
    mmWWvwSSwwss
    mmWwvwWSwwvu
    WWWWWWwwwvvu`,
  puff: `
    .HSSSSSSSSSs
    .HSSSSSSSSSs
    .wWWvSvWWWWw
    .vbbSSbbbSvs
    SSHHsSHHHSss
    HSHHSSHHHHSs
    sSSHSSSHHSss
    mmWWWwSSSwss
    mmWwvwWSwwvu
    WWWWWWwwwvvu`,
  puffSmug: `
    .HSSSvWWWWSs
    .wWWvSSSSSws
    .SssSSbbSSss
    .SbbSSbpSSss
    SSHHsSHHHSss
    HSHHSSHHHHSs
    sSSHSSSHHSss
    mmWWWwSSSwss
    mmWwvwWSwwvu
    WWWWWWwwwvvu`,
};
// S：x16..23（8 列）。一只眼（眼珠在前），八字胡在前沿。
const FS = {
  neutral: ['.HSSSSSS', 'wWWWvSSS', '.SbbvSSS', '.SbpSSSS', 'SSssSSSS', 'HSSSSSSS', 'mSsSSwSS', 'wWWWSwSS', 'WWvWwwSw', 'WWWWWwww'],
  smirk: ['.HSvWWSS', 'wWvSSSSS', '.SssSSSS', '.SbbSSSS', 'SSssSSSS', 'HSSSSSSS', 'mSsSSwSS', 'wWWWSwSS', 'WWWmwwSw', 'WWWWWwww'],
  smile: ['wWWWvSSS', '.SSSSSSS', '.SSbSSSS', '.SbSbSSS', 'SHssHSSS', 'HSSSSSSS', 'mSsSSwSS', 'wWWWSwSS', 'xxxWwwSw', 'WmmWWwww'],
  shock: ['wWWWvSSS', '.SSSSSSS', '.ebeSSSS', '.pbpSSSS', 'SSssSSSS', 'HSSSSSSS', 'mSsSSwSS', 'wWWWSwSS', 'xxWWwwSw', 'xxWWWwww'],
  sleepy: ['.HSSSSSS', '.HSSSSSS', 'wWWWvSSS', '.vbbsSSS', 'SSssSSSS', 'HSSSSSSS', 'mSsSSwSS', 'wWWWSwSS', 'WWWWwwSw', 'WmmWWwww'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(17, 14, v); FACES.F.talk[k] = ['22:23 xx', '23:23 xm']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(16, 14, v); FACES.Q.talk[k] = ['22:17 xx', '23:17 xm']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(16, 14, v.join('\n')); FACES.S.talk[k] = ['22:16 xx', '23:16 xm']; }
// 不走表情的帧用：头 + 脸烤在一起
parts.headF_n = [...parts.headF, ...FACES.F.set.neutral];

// ════════════ 胡子 ════════════
// 一缕缕竖纹（v 为缕间的缝），越往右越暗；每 8 行缕纹错开 1 格，像胡子微微打卷。
function beard(spec) {
  return spec.map(([y, a, b]) => {
    let s = '';
    for (let x = a; x <= b; x++) {
      let ch;
      if (x === a) ch = 'W';
      else if (x === b) ch = 'u';
      else if (x === b - 1 && b - a > 3) ch = 'v';
      else {
        ch = ['W', 'w', 'v'][(x + (y >> 3)) % 3];
        if (x - a > (b - a) * 0.62) ch = { W: 'w', w: 'v', v: 'u' }[ch];
      }
      s += ch;
    }
    return `${y}:${a} ${s}`;
  });
}
const BEARD_F = [[24, 17, 30], [25, 17, 30], [26, 18, 30], [27, 18, 29], [28, 18, 29], [29, 19, 29], [30, 19, 28], [31, 19, 28], [32, 20, 28],
  [33, 20, 27], [34, 20, 27], [35, 21, 27], [36, 21, 26], [37, 21, 26], [38, 22, 26], [39, 22, 25], [40, 23, 25], [41, 23, 24]];
parts.beardF = beard(BEARD_F);
// Q：胡尖偏向脸朝的那边（画面左）
parts.beardQ = beard([[24, 15, 27], [25, 15, 27], [26, 15, 27], [27, 16, 26], [28, 16, 26], [29, 16, 26], [30, 16, 25], [31, 17, 25], [32, 17, 25],
  [33, 17, 24], [34, 17, 24], [35, 18, 24], [36, 18, 23], [37, 18, 23], [38, 19, 23], [39, 19, 22], [40, 20, 22], [41, 20, 21]]);
// S：垂在胸前，胡尖往前飘一点
parts.beardS = beard([[24, 15, 21], [25, 15, 21], [26, 15, 21], [27, 15, 20], [28, 15, 20], [29, 15, 20], [30, 14, 19], [31, 14, 19], [32, 14, 19],
  [33, 14, 18], [34, 14, 18], [35, 13, 17], [36, 13, 17], [37, 13, 16], [38, 12, 15], [39, 12, 14], [40, 11, 13], [41, 11, 12]]);
// 背面：胡子从两颊边上露一点
parts.beardB = ['23:14 Wv', '24:14 Wv', '25:15 w', '23:32 vu', '24:32 vu', '25:32 u'];

// ════════════ 身体 ════════════
// 宽袍交领，青色袍边；腰带在 y44-46；袍摆到 y55，再往下由烟接上。
const ROBE = 'LLMMLMMMMLMMMGMMMLMMGMMG';
const robeRow = (y, a, b) => { const w = b - a + 1; let s = ''; for (let i = 0; i < w; i++) s += i < 2 ? 'L' : i >= w - 2 ? (i === w - 1 ? 'g' : 'G') : ROBE[(i + (y > 47 ? 0 : 3)) % ROBE.length]; return `${y}:${a} ${s}`; };
parts.bodyF = [
  '24:16 LLLLLMMMMMMMMMGG',
  '25:14 LLLLLLMMMMMMMMMMMGGg',
  ...[26, 27, 28, 29].map((y) => robeRow(y, 13, 34)),
  ...Array.from({ length: 14 }, (_, i) => robeRow(30 + i, 14, 33)),
  '44:14 OOORRRRRRRRRRRRRRrrq', '45:14 ORRRRRRRRRRRRRRRRrrq', '46:14 rrrrrrrrrrrrrrrrrqqq',
  ...[47, 48, 49, 50].map((y) => robeRow(y, 14, 33)),
  ...[51, 52, 53].map((y) => robeRow(y, 13, 34)),
  ...[54, 55].map((y) => robeRow(y, 13, 34)),
];
// 交领斜边（大半被胡子挡住，胡尖下露出来）和前襟中缝
parts.collarF = [...Array.from({ length: 19 }, (_, i) => `${25 + i}:${18 + Math.floor(i / 2)} OR`), ...rep(47, 55, '24 Rr')];
parts.bodyQ = shift(parts.bodyF, -1);
parts.collarQ = shift(parts.collarF, -2);
parts.bodyB = [
  '24:16 LLLLLMMMMMMMMMGG',
  '25:14 LLLLLLMMMMMMMMMMMGGg',
  ...[26, 27, 28, 29].map((y) => robeRow(y, 13, 34)),
  ...Array.from({ length: 14 }, (_, i) => robeRow(30 + i, 14, 33)),
  '44:14 OOORRRRRRRRRRRRRRrrq', '45:14 ORRRRRRRRRRRRRRRRrrq', '46:14 rrrrrrrrrrrrrrrrrqqq',
  ...[47, 48, 49, 50].map((y) => robeRow(y, 14, 33)),
  ...[51, 52, 53].map((y) => robeRow(y, 13, 34)),
  ...[54, 55].map((y) => robeRow(y, 13, 34)),
  ...rep(26, 43, '24 G'),     // 背缝
  '23:19 OOORRRRRRRr',        // 后领
];
// 侧面躯干：背是直的，胸口略挺；领边在前
parts.bodyS = [
  '24:20 LLMMMG',
  '25:18 LORMMMMGG',
  '26:17 LLORMMMMMGGg',
  ...Array.from({ length: 17 }, (_, i) => robeRow(27 + i, 17, 30)),
  '44:17 OOORRRRRRRrrq', '45:17 ORRRRRRRRRrrq', '46:17 rrrrrrrrrrrqq',
  ...[47, 48, 49, 50].map((y) => robeRow(y, 17, 30)),
  ...[51, 52, 53].map((y) => robeRow(y, 16, 31)),
  ...[54, 55].map((y) => robeRow(y, 15, 32)),
];

// ════════════ 手臂 ════════════
// 拢袖（正面）：两只宽袖在腹前对上，手藏在袖里；袖子在小臂下兜成袋。画左半（画面左、受光），右半镜像暗一档。
parts.tuckL = G(9, 25, `
  .....LLL.......
  ....LLLLM......
  ...LLLLMMG.....
  ...LLLMMMG.....
  ..LLLLMMMG.....
  ..LLLMMMMG.....
  ..LLLMMMMG.....
  ..LLLMMMGG.....
  .LLLMMMMGG.....
  .LLLMMMMGG.....
  .LLLMMMGGg.....
  .LLLMMMGGg.....
  .LLMMMGMGGg....
  .LLMMMGMGGg....
  .LLMMMMGMGGg...
  .LLMMMMMGGLL...
  LLLMMMMMMLLLLLL
  LLMMMMMMMMMMMRO
  LLMMMMMMMMMMMRR
  LMMMMMMMMMMGGRr
  LMMMMMMMMGGGGrq
  .MMMMMMMGGGGgg.
  .GMMMMMGGGGgg..
  ..GMMMMGGgg....
  ...GMMGGgg.....
  ....GGggg......
`);
parts.tuckR = mirror(parts.tuckL, W, DARKER);
// 背后看：只看到上臂和两侧垂下的袖袋
parts.tuckBL = [...rows(parts.tuckL, 25, 37), '38:9 LLLMMMMG', '39:9 LLMMMMGG', '40:9 LMMMMGGg', '41:10 MMMGGg', '42:10 GMGgg', '43:11 ggg'];
parts.tuckBR = mirror(parts.tuckBL, W, DARKER);
// 背手（画面右那只手背在身后）：只露上臂
parts.armBackR = ['25:31 MMG', '26:31 MMGG', ...rep(27, 35, '31 MMGGg'), '36:31 MGGgg', '37:31 GGgg', '38:31 Ggg', '39:31 gg'];
// 侧面拢袖：上臂垂下，小臂往前（画面左）平端，袖口在胸前，袖袋垂在小臂下
parts.tuckS = G(13, 25, `
  ........LLLM...
  .......LLLMMG..
  .......LLLMMGG.
  .......LLMMMGG.
  .......LLMMMGG.
  .......LLMMMGG.
  .......LLMMMGG.
  .......LLMMMGG.
  .......LLMMMGG.
  .......LLMMMGG.
  .......LLMMMGG.
  .......LLMMMGG.
  ......LLLMMMGG.
  .ROLLLLLLLMMMGg
  .RLLMMMMMMMMMGg
  .rMMMMMMMMMMGGg
  .rqGMMMMMMMGGg.
  ...GMMMMMMGGg..
  ...GMMMMMGGg...
  ....GMMMGGg....
  .....GGggg.....
  ......ggg......
`);

// 捋须（正面，画面左那只手）：小臂斜着抬到胡子上，宽袖从小臂垂下，手指捏住一缕胡子
parts.strokeL = G(9, 25, `
  .....LLL.......
  ....LLLLM......
  ...LLLLMMG.....
  ...LLLMMMG.....
  ..LLLLMMMG.....
  ..LLLMMMMG.....
  ..LLLMMMMG.....
  ..LLLMMMMG..LOR
  .LLLMMMMGLLLMRr
  .LLLMMMMLLMMMRq
  .LLLMMMLLMMMGG.
  .LLMMMLLMMMGGg.
  .LLMMMMMMMGGg..
  .LMMMMMMMGGgg..
  .MMMMMMMGGgg...
  .GMMMMMGGgg....
  ..GMMMMGGg.....
  ..GGMMGGgg.....
  ...GGGggg......
  ....ggg........
`);
parts.strokeHandL = G(22, 28, `
  ..HS
  .HSSs
  HSmSm
  SSmSs
  .Sss.
`);

// 惊慌（正面）：两手猛举到头边，五指张开；宽袖滑到肘，露出细瘦的小臂；袖子在上臂下兜着
parts.panicL = G(3, 13, `
  ...S.S.S.....
  ...S.S.S.....
  .S.SmSmS.....
  .SSSSSSS.....
  ..SSSSSs.....
  ...SSSs......
  ...HSs.......
  ...HSs.......
  ...HSs.......
  ..OORr.......
  ..LLLMG......
  ..LLMMG..LLLL
  ..LLMMMLLLLLLM
  ..LLMMMMMMMMMG
  ..LMMMMMMMMMGG
  ..LMMMMMMMMGGg
  ..MMMMMMMGGGg.
  ..GMMMMMGGGg..
  ...GMMMGGgg...
  ...GGGGgg.....
  ....ggg.......
`);
parts.panicR = mirror(parts.panicL, W, DARKER);
parts.sweatF = ['10:33 c', '11:33 cc', '12:34 c', '14:12 c', '15:11 cc'];

// 指人（Q，远臂朝画面左平伸）：食指伸直，拇指翘着，其余三指蜷起；宽袖垂在小臂下
parts.pointQ = G(0, 25, `
  ....HS...........
  ....HSS.OLLLLLLL.
  HHSSSSSsORLLMMMMM
  ...SmSmsORMMMMMMG
  ....SSms.RMMMMMMG
  .....ss..rMMMMMGG
  .........GMMMMMGg
  .........GMMMMGGg
  ..........GMMMGgg
  ..........GGMGgg.
  ...........GGgg..
  ............gg...
`);
// 指人第 1 帧：小臂还没完全伸出去，手在胸前
parts.pointQ0 = G(5, 27, `
  ....HS.......
  HHSSSSs.OLLLL
  ...SmSmORLMMM
  ....SSmORMMMG
  .....s..rMMMG
  ........GMMGG
  ........GMMGg
  .........GGg.
`);
parts.armBackQ = shift(parts.armBackR, -1);

// 吸管（Q）：远臂抬到嘴边捏住吸管
parts.sipArm = G(7, 19, `
  ....HS......
  ...HSSs.....
  ...SmSs.....
  ...SSSs.....
  ....Ss......
  ...ORr......
  ..LLMG..LL..
  ..LLMMGLLLLM
  ..LLMMMMMMMG
  ..LMMMMMMMGG
  ..LMMMMMMGGg
  ..MMMMMMGGg.
  ..GMMMMGGg..
  ...GMMGGg...
  ....GGgg....
`);
// 鼓腮时脸前沿往外顶 1 格
parts.puffBulgeQ = ['20:15 S', '21:15 s'];

// ════════════ 吸管（宽帧 72，ox 24；post 层坐标是整帧坐标） ════════════
// 红白条纹细吸管，2 格粗（上沿受光、下沿暗）；嘴边一小段是可弯的波纹；往画面左边伸，每 12 格往下斜 1 格。
function straw(x1, y0, x0) {
  const out = [];
  for (let x = x1; x >= x0; x--) {
    const k = x1 - x, dy = Math.floor(k / 12), y = y0 + dy;
    let a, b;
    if (k < 5) { a = k % 2 ? 'v' : 'Y'; b = 'v'; }
    else { const st = Math.floor((k - 5) / 3) % 2; a = st ? 'Z' : 'Y'; b = st ? 'z' : 'v'; }
    out.push(`${y}:${x} ${a}`, `${y + 1}:${x} ${b}`);
  }
  return out;
}
parts.straw = straw(39, 21, 0);
// 捏吸管的两根手指盖在吸管前面
parts.sipFingers = ['21:35 HS', '22:35 Sm'];

// ════════════ 从戒指里冒出（3 帧，由小变大） ════════════
// 1：戒指口冒出一缕细烟，顶上一团魂火
parts.emerge0 = [
  ...smoke(74, 94, (t) => 24 + 2.2 * Math.sin(t * PI * 2.2), (t) => 1.6 - 1.2 * t, { band0: 0, bands: 2, ribbon: false, wob: 0 }),
  ...G(21, 67, `
  ..jij..
  .jiWij.
  jiWWWij
  iWWOWWi
  jiWWWij
  .jiWij.
  ..jij..`),
  '64:19 k', '62:27 j', '63:27 k', '70:17 l',
];
// 2：半身大小的小药老（手画缩小版：发髻、长眉、长须、拢袖），下面一股粗烟连到戒指口
parts.mini = G(17, 56, `
  ......WWv.....
  ....TTWWvDD...
  .....wWWvv....
  ...wWWWwwvv...
  ..wWWwwwwvvu..
  ..wHHSSSSSvu..
  ..wwWSSSWwvu..
  ..HSbSSSbSsu..
  ..HSSSHsSSsu..
  ..wWWmmmWWwu..
  ..wWWWWWWWvu..
  .LLwWWWWWvvMG.
  LLLLwWWWWvMMGg
  LLLMMwWWvMMMGg
  LLMMMMwvMMMMGg
  LMMORRRRRRrMGg
  LMMMMMMMMMMGGg
  .MMMMMMMMMGGg.
`);
parts.emerge1 = [
  ...smoke(71, 94, (t) => 23.5 + 2.5 * Math.sin(t * PI * 1.5), (t) => 7.5 * Math.pow(1 - t, 1.2) + 0.5, { band0: 0, bands: 3 }),
  '60:13 j', '61:12 k', '62:12 l', '58:33 k', '59:34 l',
];
// 3：全身成形，烟尾拉长一直连到戒指口（脚底点 = 戒指）
parts.emerge2 = [
  ...smoke(52, 94, (t) => 23.5 + 3.5 * Math.sin(t * PI * 1.8) * (1 - t), (t) => (t < 0.08 ? 12.5 : 12.5 * Math.pow(1 - (t - 0.08) / 0.92, 1.25) + 0.4), { bands: 3 }),
  ...parts.wispF_a,
];

// ════════════ 半张脸探头（结尾，2 帧） ════════════
// 只露头顶到鼻子；截断线以下由戒指 / 萧炎的手挡住。截断处一排烟丝。
const peekSrc = [...parts.headF, ...FACES.F.set.sly];
parts.peek0 = shift(rows(peekSrc, 3, 18), 0, 76);   // 头顶 → 眼睛（含眼袋），落在 y79..94
parts.peek1 = shift(rows(peekSrc, 3, 20), 0, 74);   // 头顶 → 鼻子，落在 y77..94
parts.peekCut = ['95:0 ' + '_'.repeat(W)];
parts.peekWisp0 = ['94:14 jk', '93:12 l', '94:31 kj', '93:34 l'];
parts.peekWisp1 = ['94:13 jik', '93:11 kl', '94:31 kij', '93:34 lk', '92:10 l'];

// ════════════ 帧 ════════════
const fr = (view, layers, o = {}) => {
  const h = layers.find((L) => /^head/.test(L.p)) || {};
  return Object.assign({ view, layers, faces: view !== 'B', faceDx: h.dx || 0, faceDy: h.dy || 0 }, o);
};
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const P_ = (p, dx = 0, dy = 0) => ({ p, dx, dy });
const EX = ['neutral', 'smirk', 'smile', 'shock', 'sleepy'];
const LABELS = {};
const frames = {};

// ── idle 四向（飘浮）：每向 2 帧，第 2 帧整个人上浮 1 格、烟尾换一个扭向 ──
const idleF = (b) => [L('bodyF', 0, b), L('collarF', 0, b), L('tuckL', 0, b, true), L('tuckR', 0, b, true), L('headF', 0, b), L('beardF', 0, b, true)];
const idleQ = (b) => [L('tuckL', -2, b), L('bodyQ', 0, b), L('collarQ', 0, b), L('tuckR', -1, b, true), L('headQ', 0, b), L('beardQ', 0, b, true)];
const idleS = (b) => [L('bodyS', 0, b), L('headS', 0, b), L('tuckS', 0, b, true), L('beardS', 0, b, true)];
const idleB = (b) => [L('beardB', 0, b), L('tuckBL', 0, b), L('tuckBR', 0, b), L('bodyB', 0, b), L('headB', 0, b)];
frames.idleF = fr('F', idleF(0), { exprs: EX, talk: true, post: [P_('tailF_a'), P_('wispF_a')] });
frames.idleQ = fr('Q', idleQ(0), { exprs: EX, talk: true, post: [P_('tailF_a', -1), P_('wispF_a', -1)] });
frames.idleS = fr('S', idleS(0), { exprs: EX, talk: true, post: [P_('tailS_a')] });
frames.idleB = fr('B', idleB(0), { post: [P_('tailF_b'), P_('wispF_b')] });
frames.idleF2 = fr('F', idleF(-1), { exprs: EX, talk: true, post: [P_('tailF_b', 0, -1), P_('wispF_b', 0, -1)] });
frames.idleQ2 = fr('Q', idleQ(-1), { exprs: EX, talk: true, post: [P_('tailF_b', -1, -1), P_('wispF_b', -1, -1)] });
frames.idleS2 = fr('S', idleS(-1), { exprs: EX, talk: true, post: [P_('tailS_b', 0, -1)] });
frames.idleB2 = fr('B', idleB(-1), { post: [P_('tailF_a', 0, -1), P_('wispF_a', 0, -1)] });
Object.assign(LABELS, { idleF: '飘·正', idleQ: '飘·斜', idleS: '飘·侧', idleB: '飘·背', idleF2: '飘·正2', idleQ2: '飘·斜2', idleS2: '飘·侧2', idleB2: '飘·背2' });

// ── 从戒指里冒出（3 帧）──
frames.emergeF0 = { view: 'F', layers: [], faces: false, outline: false, post: [P_('emerge0')] };
frames.emergeF1 = { view: 'F', layers: [L('mini')], faces: false, post: [P_('emerge1')] };
frames.emergeF2 = fr('F', [L('bodyF', 0, 0), L('collarF'), L('tuckL', 0, 0, true), L('tuckR', 0, 0, true), L('headF'), L('beardF', 0, 0, true)],
  { exprs: ['smirk', 'neutral', 'smile'], post: [P_('emerge2')] });
Object.assign(LABELS, { emergeF0: '冒出1', emergeF1: '冒出2', emergeF2: '冒出3' });

// ── 吸管吸气 Q（3 帧，宽帧）：含住 → 鼓腮猛吸 → 鼓着腮得意 ──
const sipL = (hd) => [L('bodyQ'), L('collarQ'), L('headQ', 0, hd), L('beardQ', 0, hd, true), L('armBackQ', 0, 0, true), L('sipArm', 0, hd, true)];
frames.sipQ0 = fr('Q', sipL(0), { faces: false, face: 'suck', w: 72, ox: 24, foot: [48, 94], post: [P_('straw'), P_('sipFingers'), P_('tailF_a', 23), P_('wispF_a', 23)] });
frames.sipQ1 = fr('Q', [...sipL(0), L('puffBulgeQ')], { faces: false, face: 'puff', w: 72, ox: 24, foot: [48, 94], post: [P_('straw'), P_('sipFingers'), P_('tailF_b', 23), P_('wispF_b', 23)] });
frames.sipQ2 = fr('Q', [...sipL(-1), L('puffBulgeQ', 0, -1)], { faces: false, face: 'puffSmug', w: 72, ox: 24, foot: [48, 94], post: [P_('straw', 0, -1), P_('sipFingers', 0, -1), P_('tailF_a', 23, -1), P_('wispF_a', 23, -1)] });
Object.assign(LABELS, { sipQ0: '吸管1', sipQ1: '吸管2', sipQ2: '吸管3' });

// ── 得意捋须笑 F（2 帧）：一手背后，一手捋须；第 2 帧手顺着胡子往下捋，头往后仰 1 格 ──
frames.laughF0 = fr('F', [L('armBackR'), L('bodyF'), L('collarF'), L('headF'), L('beardF', 0, 0, true), L('strokeL', 0, 0, true), L('strokeHandL')],
  { exprs: ['smile', 'smirk'], talk: true, post: [P_('tailF_a'), P_('wispF_a')] });
frames.laughF1 = fr('F', [L('armBackR'), L('bodyF'), L('collarF'), L('headF', 0, -1), L('beardF', 0, -1, true), L('strokeL', 1, 4, true), L('strokeHandL', 1, 4)],
  { exprs: ['smile', 'smirk'], talk: true, post: [P_('tailF_b'), P_('wispF_b')] });
Object.assign(LABELS, { laughF0: '捋须笑1', laughF1: '捋须笑2' });

// ── 被划掉时惊慌 F（2 帧）：双手举到头边 → 往后缩、手更高、冒汗 ──
frames.panicF0 = fr('F', [L('bodyF'), L('collarF'), L('headF'), L('beardF', 0, 0, true), L('panicL', 0, 0, true), L('panicR', 0, 0, true)],
  { exprs: ['shock', 'sleepy'], post: [P_('tailF_a'), P_('wispF_a')] });
frames.panicF1 = fr('F', [L('bodyF', 0, 1), L('collarF', 0, 1), L('headF', 0, 2), L('beardF', 0, 2, true), L('panicL', -1, -1, true), L('panicR', 1, -1, true), L('sweatF', 0, 1)],
  { exprs: ['shock', 'sleepy'], post: [P_('tailF_b', 0, 1), P_('wispF_b', 0, 1)] });
Object.assign(LABELS, { panicF0: '惊慌1', panicF1: '惊慌2' });

// ── 半张脸探头 F（2 帧）──
frames.peekF0 = { view: 'F', layers: [L('peek0')], faces: false, post: [P_('peekCut'), P_('peekWisp0')] };
frames.peekF1 = { view: 'F', layers: [L('peek1')], faces: false, post: [P_('peekCut'), P_('peekWisp1')] };
Object.assign(LABELS, { peekF0: '探头1', peekF1: '探头2' });

// ── 指人 Q（2 帧）──
frames.pointQ0 = fr('Q', [L('bodyQ'), L('collarQ'), L('headQ'), L('beardQ', 0, 0, true), L('armBackQ', 0, 0, true), L('pointQ0', 0, 0, true)],
  { exprs: ['smirk', 'neutral', 'shock'], talk: true, post: [P_('tailF_a', -1), P_('wispF_a', -1)] });
frames.pointQ1 = fr('Q', [L('bodyQ'), L('collarQ'), L('headQ', -1, 0), L('beardQ', -1, 0, true), L('armBackQ', 0, 0, true), L('pointQ', 0, 0, true)],
  { exprs: ['smirk', 'neutral', 'shock'], talk: true, post: [P_('tailF_b', -1), P_('wispF_b', -1)] });
Object.assign(LABELS, { pointQ0: '指人1', pointQ1: '指人2' });

const ACTS = {
  idle: { seq: [[0.5, 'idle*'], [1, 'idle*2']], loop: true },
  emerge: { seq: [[0.3, 'emergeF0'], [0.6, 'emergeF1'], [1, 'emergeF2']] },
  sip: { seq: [[0.3, 'sipQ0'], [0.65, 'sipQ1'], [1, 'sipQ2']] },
  laugh: { seq: [[0.5, 'laughF0'], [1, 'laughF1']], loop: true },
  panic: { seq: [[0.35, 'panicF0'], [1, 'panicF1']] },
  peek: { seq: [[0.5, 'peekF0'], [1, 'peekF1']] },
  point: { seq: [[0.4, 'pointQ0'], [1, 'pointQ1']] },
};

module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE, GLOW, parts, frames, ACTS, FACES, LABELS };
