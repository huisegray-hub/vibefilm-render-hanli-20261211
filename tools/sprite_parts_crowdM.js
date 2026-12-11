// 萧家少年（族人·男，约 14–16 岁）手画像素部件。帧 48 宽 × 96 高，脚底点 [24,94]，跟萧炎同一身高格。
// 跟萧炎的区别：交领短袍只到膝盖 + 布腰带 + 长裤 + 白绑腿 + 黑布鞋；三种发型（顶髻 / 短发 / 发带）；眼睛小一号，没有高光。
// 变体：袍色 8 种 × 镶边 4 种 × 发型 3 种，排成 8 组（v0..v7），一组一套帧，帧名后缀 _v<n>，动作名 <act>_v<n>。
// 部件里用模板色（袍 L M G g、镶边 O R r q），出帧时按变体换成各自的色字符（recolor，像素不变）。
// 光从左上来。外描边和投影线由 tools/sprite_build.js 自动加。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');

const W = 48, H = 96, FOOT = [24, 94];

// ── 色带：亮部偏暖，暗部往冷紫偏（只算颜色，像素是手画的）──
function hsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60;
  }
  return [h, s, l];
}
function hex([h, s, l]) {
  h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(1, s)); l = Math.max(0, Math.min(1, l));
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
}
const toward = (h, t, k) => { let d = ((t - h + 540) % 360) - 180; return h + d * k; };
// 中间色 → [亮, 中, 暗, 最暗]
function ramp4(mid) {
  const [h, s, l] = hsl(mid);
  return [hex([toward(h, 45, 0.08), s * 0.78, l + 0.12]), mid, hex([toward(h, 265, 0.2), s * 0.85, l - 0.11]), hex([toward(h, 265, 0.34), s * 0.8, l - 0.2])];
}

const PAL = {
  K: '#1a1020',
  W: '#f1ebe2', w: '#c9c0c4', v: '#8f8596',                    // 白内领 / 鞋底
  Y: '#e6dccb', y: '#a89c9a',                                  // 白绑腿
  P: '#5e566e', N: '#433c52', n: '#2a2336',                    // 裤
  T: '#4a3c42', D: '#2e252c', d: '#1b1419',                    // 黑布鞋
  H: '#ffe0c2', S: '#efb790', s: '#c7835f', m: '#8a4638',      // 皮肤
  a: '#6a6488', h: '#433d5c', B: '#25203a', b: '#120e1c',      // 黑发
  e: '#ffffff', p: '#cfc6da', x: '#5a1626',
};
const RAMPS = ['LMGg', 'ORrq', 'Wwv', 'Yy', 'PNn', 'TDd', 'HSs', 'mm', 'ahBb', 'epp'];

// 袍色（中间色）和镶边色。v0 用模板字符本身。
const ROBES = { 青蓝: '#4b6a8a', 褐: '#7c5a40', 墨绿: '#3f6450', 绛紫: '#6a4b74', 土黄: '#8c7746', 灰蓝: '#66707e', 暗红: '#86393c', 青: '#367070' };
const TRIMS = { 褐边: '#5e3e2c', 米边: '#bba783', 红边: '#8e2a33', 黑边: '#2f2a38' };
const CHARS = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζηθικλμνξοπρστυφχψω';
function variantMaps(defs, robeKey, trimKey) {
  // defs: [{ robe, trim, hair }]；返回 { maps: [ {L:'Α',...} ], pal: {...} }
  let ci = 0; const pal = {}, robeCh = {}, trimCh = {};
  const alloc = (table, name, slot, tmpl) => {
    if (table[name]) return table[name];
    const r = ramp4(slot[name]), map = {};
    for (let i = 0; i < 4; i++) {
      if (name === Object.keys(slot)[0]) { map[tmpl[i]] = tmpl[i]; pal[tmpl[i]] = r[i]; continue; }
      const ch = CHARS[ci++]; map[tmpl[i]] = ch; pal[ch] = r[i];
    }
    table[name] = map; return map;
  };
  const maps = defs.map((d) => Object.assign({}, alloc(robeCh, d.robe, robeKey, 'LMGg'), alloc(trimCh, d.trim, trimKey, 'ORrq')));
  return { maps, pal, ramps: Object.values(robeCh).concat(Object.values(trimCh)).map((m) => Object.values(m).join('')) };
}

const VDEF = [
  { robe: '青蓝', trim: '褐边', hair: 'A', name: '青蓝·顶髻' },
  { robe: '褐', trim: '米边', hair: 'B', name: '褐·短发' },
  { robe: '墨绿', trim: '红边', hair: 'C', name: '墨绿·发带' },
  { robe: '绛紫', trim: '米边', hair: 'A', name: '绛紫·顶髻' },
  { robe: '土黄', trim: '褐边', hair: 'B', name: '土黄·短发' },
  { robe: '灰蓝', trim: '红边', hair: 'C', name: '灰蓝·发带' },
  { robe: '暗红', trim: '黑边', hair: 'B', name: '暗红·短发' },
  { robe: '青', trim: '米边', hair: 'A', name: '青·顶髻' },
];
const VM = variantMaps(VDEF, ROBES, TRIMS);
Object.assign(PAL, VM.pal);
RAMPS.push(...VM.ramps);

const parts = {};

// ════════════ 头 ════════════
// 正面：x15..32（18 列），y3..23。脸块 x17..30、y15..22 由表情盖上。顶髻 / 短发 / 发带三种只换 y3..y14 的头发。
const F_LOW = `
  .BHSbbbSSSSbbbSsB.
  .SHSSSSSSSSSSSSss.
  HsHSSBbSSSSBbSSssm
  SsHSSbbSSSSbbSSssm
  .SHSSSSSSsSSSSsss.
  ..SSSSSSSsSSSSss..
  ..SSSSSSmmSSSSss..
  ...SSSSSSSSSSss...
  .....sSSSSsss.....`;
const F_TOP = {
  A: `
  .......hBBb.......
  ......haaBBb......
  ......hBBBBb......
  .......ORRr.......
  .....hhaBBBBbb....
  ...hhaaaBBBBBBb...
  ..haaaBBBBBBBBBb..
  .haahBBBBBBBBBBBb.
  .hahBBBBBBBBBBBBb.
  hhBBBBBBBBBBBBBBBb
  hBBBHSSSSSSSSSBBBb
  hBBHSSSSSSSSSSSsBb`,
  B: `
  ..................
  ..................
  ......hhBBBbb.....
  ....hhaaBBBBBBb...
  ...haaaBBBBBBBBb..
  ..haahBBBBBBBBBBb.
  .haahBBBBBBBBBBBb.
  .hahBBBBBBBBBBBBBb
  hhaBBBBBBBBBBBBBBb
  hBBBBBBBBBhBBBBBBb
  hBBBBBBBBhSSSSSBBb
  hBBBhSSSSSSSSSSsBb`,
  C: `
  ..................
  ..................
  .......hhBBb......
  .....hhaaBBBBb....
  ...hhaaaBBBBBBb...
  ..haaahBBBBBBBBb..
  .haahBBBBBBBBBBBb.
  .hahBBBBBBBBBBBBb.
  hhaBBBBBBBBBBBBBBb
  OOORRRRRRRRRRRRRrr
  rrrrrrrrrrrrrrrrqq
  hBBHSSSSSSSSSSSsBb`,
};
// 发带两根带尾，从脑后右侧飘出来
const TAIL_F = ['12:33 Rr', '13:33 rRq', '14:34 rq', '15:34 rq', '16:35 q'];
for (const k of 'ABC') parts['headF_' + k] = [...G(15, 3, F_TOP[k] + F_LOW), ...(k === 'C' ? TAIL_F : [])];

// 3/4：脸朝画面左。脸块 x17..26、y15..22；耳朵在 x27..28；后脑头发在右。
const Q_LOW = `
  ..HbbSSbbbSSSBBBb.
  ..HSSSSSSSSSHsBBb.
  ..HBbSSBbSSSSmsBb.
  ..SbbSSbbSSsSmBBb.
  .SSSsSSSSSsssBBb..
  .SSssSSSSSssbBb...
  ..SSmmSSSSssbb....
  ...SSSSSSss.......
  ....sSSSss........`;
const Q_TOP = {
  A: `
  ........hBBb......
  .......haaBBb.....
  .......hBBBBb.....
  ........ORRr......
  ......hhaBBBBbb...
  ....hhaaaBBBBBBb..
  ...haaaBBBBBBBBBb.
  ..haahBBBBBBBBBBBb
  .hahBBBBBBBBBBBBBb
  .hBBBBBBBBBBBBBBBb
  .hBHSSSSSSSSBBBBBb
  ..HSSSSSSSSSSBBBBb`,
  B: `
  ..................
  ..................
  ......hhBBBbb.....
  ....hhaaBBBBBBb...
  ...haaaBBBBBBBBb..
  ..haahBBBBBBBBBBb.
  .haahBBBBBBBBBBBBb
  .hahBBBBBBBBBBBBBb
  hhaBBBBBBBBBBBBBBb
  hBBBBBBBhBBBBBBBBb
  hBBBBBBhSSSSBBBBBb
  .hBBhSSSSSSSSBBBBb`,
  C: `
  ..................
  ..................
  .......hhBBb......
  .....hhaaBBBBb....
  ...hhaaaBBBBBBb...
  ..haaahBBBBBBBBb..
  .haahBBBBBBBBBBBb.
  .hahBBBBBBBBBBBBBb
  hhaBBBBBBBBBBBBBBb
  OOORRRRRRRRRRRRrrq
  .rrrrrrrrrrrrrrqqq
  ..HSSSSSSSSSSBBBBb`,
};
const TAIL_Q = ['12:33 Rr', '13:33 rRq', '14:34 rq', '15:34 rq', '16:35 q'];
for (const k of 'ABC') parts['headQ_' + k] = [...G(15, 3, Q_TOP[k] + Q_LOW), ...(k === 'C' ? TAIL_Q : [])];

// 侧面：脸朝画面左。脸块 x17..22、y15..22；耳朵 x24..25；鼻尖顶出 x15。
const S_LOW = `
  ..HbbbSSSSSBBBBBb.
  ..HSSSSSSHsBBBBb..
  ..SBbSSSSSmBBBBb..
  .SSbbSSSssmBBBb...
  SSSSSSSSsssBBb....
  .sSSSSSSssBbb.....
  ..SmSSSss.........
  ..SSSSss..........
  ...ssss...........`;
const S_TOP = {
  A: `
  ..........hBBb....
  .........haaBBb...
  .........hBBBBb...
  ..........ORRr....
  .......hhaBBBBbb..
  .....hhaaaBBBBBBb.
  ....haaaBBBBBBBBBb
  ...haahBBBBBBBBBBb
  ..hahBBBBBBBBBBBBb
  ..hBBBBBBBBBBBBBBb
  ..hHSSSSSBBBBBBBBb
  ..HSSSSSSSBBBBBBb.`,
  B: `
  ..................
  ..................
  .......hhBBBbb....
  .....hhaaBBBBBBb..
  ....haaaBBBBBBBBb.
  ...haahBBBBBBBBBBb
  ..haahBBBBBBBBBBBb
  .hahBBBBBBBBBBBBBb
  .haBBBBBBBBBBBBBBb
  .hBBBBhBBBBBBBBBBb
  .hBBhSSSBBBBBBBBBb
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
  .hhaBBBBBBBBBBBBBb
  .OORRRRRRRRRRRRrrq
  ..rrrrrrrrrrrrrqqq
  ..HSSSSSSSBBBBBBb.`,
};
const TAIL_S = ['12:33 Rr', '13:33 rRq', '14:34 rRq', '15:35 rq', '16:35 rq', '17:36 q'];
for (const k of 'ABC') parts['headS_' + k] = [...G(15, 3, S_TOP[k] + S_LOW), ...(k === 'C' ? TAIL_S : [])];

// ════════════ 身体 ════════════
// 正面：交领右衽，镶边 2 格；布腰带；短袍到膝（y62），前襟镶边一路竖下来；长裤 → 白绑腿 → 黑布鞋。
const WRAP = (y0, y1, x, w) => Array.from({ length: y1 - y0 + 1 }, (_, i) => `${y0 + i}:${x} ${((y0 + i) % 2 ? 'Y' + 'Y'.repeat(w - 3) + 'yy' : 'y' + 'Y'.repeat(w - 3) + 'Yy')}`);
parts.torsoF = [
  '24:21 ssssss',
  '25:20 ORWWWwRr',
  '26:16 LLLLMORWWwRRMMGG',
  '27:15 LLLLLMMORwORMMMGGg',
  '28:15 LLLMMMMMMMORMMMGGg',
  ...rep(29, 30, '15 LLMMMMMMMORMMMMGGg'),
  ...rep(31, 32, '15 LLMMMMMMORMMMMMGGg'),
  ...rep(33, 34, '15 LLMMMMMORMMMMMMGGg'),
  ...rep(35, 36, '15 LLMMMMORMMMMMMMGGg'),
  '37:16 LMMMORMMGMMMGGGg',
  '38:17 LMMORMGMMGMGGg',
  '39:17 LMORMMGMMMGMGg',
  '40:17 OOORRRRRRRRRrr',
  '41:17 ORRRRRRRRRRRrq',
  '42:17 rrrrrrrrrrrrqq',
];
parts.skirtF = [
  ...rep(43, 49, '17 LMORMMLMMGMMGg'),
  ...rep(50, 57, '16 LLMORMLLMMGMMGGg'),
  ...rep(58, 66, '15 LLMLORMLLMGGMMGGgg'),
  '67:15 OOOORRRRRRRRRRrrrq',
  '68:15 rrrrrrrrrrrrrrqqqq',
];
parts.legsF = [
  '69:17 PNNNNNNNNNNNnn',
  ...rep(70, 79, '17 PNNNNn|25 PNNNnn'),
  ...WRAP(80, 87, 17, 6), ...WRAP(80, 87, 25, 6),
  '88:17 TDDDDd|25 TDDDdd',
  '89:16 TTDDDDd|25 TDDDDdd',
  '90:15 TTDDDDDd|25 TDDDDDdd',
  '91:15 TDDDDDDd|25 TDDDDDDd',
  '92:15 wwwwwwwv|25 wwwwwwvv',
];
// 腰带结：一个结两条短垂带（画面左）
parts.knotF = ['40:19 OR', '41:19 ORr', '42:19 Rrq', '43:19 Rr|22 r', '44:19 Rr|22 q', '45:19 rq', '46:20 q'];
parts.bodyF = [...parts.torsoF, ...parts.skirtF, ...parts.legsF];

// 正面手臂（窄袖，袖口镶边）：右臂（画面左，受光）
parts.armRF = [
  '27:14 LLL', '28:13 LLLM',
  ...rep(29, 35, '12 LLMMG'),
  ...rep(36, 39, '11 LLMMG'), '40:11 LLGMG', '41:11 LMMGG', ...rep(42, 44, '11 LLMMG'),
  ...rep(45, 48, '11 LLMMMG'),
  '49:11 OORRr', '50:11 rrrrq',
];
parts.handRF = ['51:11 HSSs', '52:11 SSSs', '53:11 SSSs', '54:11 SmSm', '55:12 ss'];
parts.armLF = [
  '27:31 MMG', '28:31 MMGG',
  ...rep(29, 35, '31 MMGGg'),
  ...rep(36, 39, '32 MMGGg'), '40:32 MGMGg', '41:32 MMGgg', ...rep(42, 44, '32 MMGGg'),
  ...rep(45, 48, '31 MMMGGg'),
  '49:32 RRrrq', '50:32 rrqqq',
];
parts.handLF = ['51:32 SSss', '52:32 SSss', '53:32 Ssss', '54:32 mSms', '55:33 ss'];

// 3/4（朝画面左）
parts.torsoQ = [
  '24:20 ssssss',
  '25:19 ORWWwRr',
  '26:15 LLLLMORWwRRMMMGGg',
  '27:14 LLLLLMMMMORMMMMGGGg',
  '28:14 LLLLMMMMMORMMMMGGGg',
  ...rep(29, 30, '14 LLLMMMMMORMMMMMGGGg'),
  ...rep(31, 32, '14 LLLMMMMORMMMMMMGGGg'),
  ...rep(33, 34, '14 LLMMMMORMMMMMMMGGGg'),
  ...rep(35, 36, '14 LLMMMORMMMMMMMMGGGg'),
  '37:15 LMMORMMGMMMMGMGGg',
  '38:16 LORMGMMMGMMGMGg',
  '39:16 ORMMGMMMGMMMGGg',
  '40:16 OOORRRRRRRRRRrr',
  '41:16 ORRRRRRRRRRRRrq',
  '42:16 rrrrrrrrrrrrrqq',
];
parts.skirtQ = [
  ...rep(43, 49, '16 LMORMMLMMGMMGGg'),
  ...rep(50, 57, '15 LLMORMLLMMGMMGGGg'),
  ...rep(58, 66, '14 LLLMORMLLMGGMMMGGgg'),
  '67:14 OOOORRRRRRRRRRRrrrq',
  '68:14 rrrrrrrrrrrrrrrqqqq',
];
parts.legsQ = [
  '69:16 PNNNNNNNNNNNNn',
  ...rep(70, 79, '16 PNNNnn|24 PNNNNn'),
  ...WRAP(80, 87, 16, 6), ...WRAP(80, 87, 24, 6),
  '88:16 TDDDdd|24 TDDDDd',
  '89:15 TTDDDdd|23 TTDDDDd',
  '90:14 TTDDDDdd|22 TTDDDDDd',
  '91:13 TTDDDDDdd|21 TTDDDDDDd',
  '92:13 wwwwwwwvv|21 wwwwwwwwv',
];
parts.knotQ = shift(parts.knotF, -2);
parts.bodyQ = [...parts.torsoQ, ...parts.skirtQ, ...parts.legsQ];
// 远臂（画面左，窄）
parts.armRQ = [
  '27:14 LL', '28:13 LLL', ...rep(29, 35, '12 LLMG'), ...rep(36, 39, '11 LLMG'), '40:11 LGMG', ...rep(41, 44, '11 LLMG'),
  ...rep(45, 48, '11 LLMG'), '49:11 ORRr', '50:11 rrrq',
];
parts.handRQ = ['51:11 HSs', '52:11 SSs', '53:11 SSs', '54:11 Sms', '55:12 s'];
// 近臂（画面右，宽）
parts.armLQ = [
  '26:30 MG', '27:30 MMGG', '28:30 MMGGg', ...rep(29, 35, '30 MMMGGg'),
  ...rep(36, 39, '31 MMMGGg'), '40:31 MGMGGg', '41:31 MMGGgg', ...rep(42, 44, '31 MMMGGg'),
  ...rep(45, 48, '31 MMMGGg'), '49:31 RRRrrq', '50:31 rrrqqq',
];
parts.handLQ = ['51:32 SSSs', '52:32 SSSs', '53:32 SSss', '54:32 SmSs', '55:33 ss'];

// 侧面（朝画面左）
parts.torsoS = [
  '24:20 sssss',
  '25:19 OWRRRr',
  '26:18 LORLMMMMGGg',
  '27:17 LLLORLMMMMGGg',
  '28:17 LLLLORMMMMGGg',
  ...rep(29, 31, '16 LLLLLMMMMMMGGg'),
  ...rep(32, 34, '17 LLLLMMMMMMGGg'),
  ...rep(35, 36, '18 LLMMMMMMMGGg'),
  ...rep(37, 39, '18 LLMMMMMMMGg'),
  '40:18 OOORRRRRRRrr', '41:18 ORRRRRRRRRrq', '42:18 rrrrrrrrrrqq',
];
parts.skirtS = [
  ...rep(43, 49, '18 LLMMMMMMGGGg'),
  ...rep(50, 57, '17 LLMMLMMMMGMGGg'),
  ...rep(58, 66, '16 LLMMLMMMGMMGGGg'),
  '67:16 OOOORRRRRRRRrrq', '68:16 rrrrrrrrrrrrqqq',
];
// 两腿一前一后站着：远腿（靠右、暗一档）露出后缘
parts.legsS = [
  ...rep(69, 79, '19 PNNNNn|25 nn'),
  ...WRAP(80, 87, 19, 6), ...rep(80, 87, '25 yy'),
  '88:19 TDDDDd|25 dd', '89:17 TTDDDDDd|25 dd', '90:16 TTDDDDDDDdd', '91:16 TDDDDDDDDdd', '92:16 wwwwwwwwwvv',
];
parts.knotS = ['40:16 OR', '41:16 ORr', '42:16 Rrq', '43:17 rq', ...rep(44, 46, '16 Rr'), '47:16 rq'];
parts.bodyS = [...parts.torsoS, ...parts.skirtS, ...parts.legsS];
parts.armS = [
  '26:21 LLM', '27:20 GLLMG', ...rep(28, 39, '20 GLLMMG'), '40:20 GLGMMG', '41:20 GLMGMG', ...rep(42, 48, '20 GLLMMG'),
  '49:20 OORRrr', '50:20 rrrrqq',
];
parts.handS = ['51:21 HSSs', '52:21 HSSs', '53:20 SSSSs', '54:20 SmSms', '55:21 sss'];

// ════════════ 动作部件 ════════════
const DARKER = { L: 'M', M: 'G', G: 'g', g: 'g', P: 'N', N: 'n', n: 'n', T: 'D', D: 'd', d: 'd', w: 'v', H: 'S', S: 's', s: 'm', O: 'R', R: 'r', r: 'q' };
const shear = (part, pivotY, k, dir) => part.map((l) => {
  const m = /^(\d+):(.*)$/.exec(l), y = +m[1];
  const d = y < pivotY ? Math.floor((pivotY - y) / k) * dir : 0;
  return `${y}:` + m[2].split('|').map((seg) => seg.replace(/^\s*(-?\d+)/, (a, x) => String(+x + d))).join('|');
});
const shearAt = (y, pivotY, k, dir) => (y < pivotY ? Math.floor((pivotY - y) / k) * dir : 0);

// 哄笑·捂肚子：两只小臂横到肚子前，右手（画面左）按上腹，左手按下腹，手指张开
parts.armRF_belly = [
  '27:14 LLL', '28:13 LLLM', ...rep(29, 36, '12 LLMMG'),
  '37:11 LLMMG', '38:11 LLMMGG',
  '39:11 LLMMLLLLOR', '40:11 LMMMMMMMORr', '41:11 GMMMMMMMRRr', '42:12 GGGMMMGGrrq', '43:14 GGGgggqq',
];
parts.handRF_belly = ['39:21 HSSs', '40:22 SSSSs', '41:22 SmSms', '42:22 SmSms', '43:23 sss'];
parts.armLF_belly = [
  '27:31 MMG', '28:31 MMGG', ...rep(29, 36, '31 MMGGg'), ...rep(37, 41, '32 MMGGg'), '42:32 MMGGgg',
  '43:25 RRMMMMMGGGgg', '44:24 rRRMMMMMMGGgg', '45:25 qrGGGMMGGgg', '46:27 gggggg',
];
parts.handLF_belly = ['43:21 SSSS', '44:20 SmSmS', '45:20 SmSms', '46:21 sss'];
// 仰头笑：左臂（画面右）甩开、手掌朝外拍
parts.armLF_fling = [
  '27:31 MMG', '28:31 MMGG', ...rep(29, 33, '31 MMGGg'), ...rep(34, 37, '32 MMGGg'), ...rep(38, 41, '33 MMGGg'),
  '42:34 MMGGg', '43:35 RRrrq', '44:35 rrqq',
];
parts.handLF_fling = G(34, 45, `
  .SSSs
  SmSmSs
  SmSmS.
  .S.S..
`);

// 震惊：两手抬到胸前张开（照萧炎的画法，窄袖）
parts.armRF_up = [
  '27:14 LLL', '28:13 LLLM', ...rep(29, 32, '12 LLMMG'),
  ...G(10, 33, `
  ..LLMMG.OOR.
  .LLMMGLORRr.
  .LLMMLLMRrq.
  .LLMLLMMGq..
  .LLLLMMMGG..
  .LLLMMMMGg..
  .LLMMMMGGg..
  .LMMMMGGgg..
  ..MMGGGgg...
  ...GGggg....
  `),
];
parts.handRF_open = G(16, 27, `
  .H.S..
  .HmSmS
  HSmSmS
  SSSSSsS
  SSSSSss
  .SSSss.
`);
parts.armLF_up = mirror(parts.armRF_up, W, DARKER);
parts.handLF_open = mirror(parts.handRF_open, W, { H: 'S' });
parts.sweatF = ['12:32 W', '13:32 Ww', '14:32 ww'];

// 指人（3/4 远臂朝画面左平伸，食指伸直）
parts.armRQ_point0 = [
  '27:14 LL', '28:13 LLL', ...rep(29, 31, '12 LLMG'), '32:9 ORLLLMG', '33:9 ORLMMMMG', '34:9 RrMMMMGg', '35:9 rqGMMGGg', '36:11 GGGgg', '37:12 gg',
];
parts.handRQ_point1 = G(0, 27, `
  ...HS.
  HHSSSs
  ..SmSs
  ..Smss
  ...ss.
`);
parts.handRQ_point0 = shift(parts.handRQ_point1, 3, 4);
parts.armRQ_point1 = [
  '27:14 LL', '28:6 ORLLLLLLLM', '29:6 ORLLMMMMMMG', '30:6 ORMMMMMMMMG', '31:6 RrMMMMMMMGg',
  '32:6 RrGMMMMMMGg', '33:6 rq.GMMMMGGg', '34:9 GGMMGgg', '35:10 GGgg', '36:11 gg',
];
// 近臂按肚子（边指边笑）
parts.armLQ_belly = [
  '26:30 MG', '27:30 MMGG', '28:30 MMGGg', ...rep(29, 39, '30 MMMGGg'),
  '40:23 RRMMMMMMMGGg', '41:22 rRRMMMMMMGGgg', '42:22 qrrGGGGGGGggg', '43:24 qqgggggg',
];
parts.handLQ_belly = ['40:19 HSSS', '41:18 SSSSs', '42:18 SmSms', '43:19 sss'];

// 鞠躬拱手（3/4）：近臂小臂横在胸前，两手在身前抱拳（左手包右拳，拇指朝上）
parts.armLQ_bow = [
  '26:30 MG', '27:30 MMGG', '28:30 MMGGg', ...rep(29, 32, '30 MMMGGg'),
  '33:19 ORRMMMMMMMMMMGGg', '34:19 ORRMMMMMMMMMMGGg', '35:19 RrrMMMMMMMMGGGgg', '36:20 rqGGGGGGGGGggg', '37:23 gggggggg',
];
parts.handsQ_bow = G(13, 30, `
  .HS...
  HSSSs.
  HSmSSs
  SSmSSs
  SSSSSs
  .SmSs.
  ..ss..
`);
parts.armRQ_bow = ['27:14 LL', '28:13 LLL', ...rep(29, 32, '12 LLMG'), '33:12 LLMG', '34:13 LMG'];
// 鞠躬两档：上身以腰为轴往前（画面左）压
// lean：腰（pivot 行）以上整段往前倒——越往上越往前（dx），同时竖向压扁（sq），像上身朝观众左前方俯下去
const lean = (part, pivot, dx, sq) => part.map((l) => {
  const m = /^(\d+):(.*)$/.exec(l), y = +m[1];
  if (y >= pivot) return l;
  const t = (pivot - y) / (pivot - 24), ny = pivot - Math.round((pivot - y) * sq), d = -Math.round(t * dx);
  return ny + ':' + m[2].split('|').map((seg) => seg.replace(/^\s*(-?\d+)/, (a, x) => String(+x + d))).join('|');
});
const leanHead = (pivot, dx, sq) => [-Math.round(((pivot - 18) / (pivot - 24)) * dx), Math.round((pivot - 23) * (1 - sq))];
const LEAN = { b0: [43, 3, 0.86], b1: [43, 7, 0.66] };
for (const [n, [pv, dx, sq]] of Object.entries(LEAN)) {
  for (const p of ['torsoQ', 'armLQ_bow', 'handsQ_bow', 'armRQ_bow', 'knotQ']) parts[p + '_' + n] = lean(parts[p], pv, dx, sq);
}

// ════════════ 表情 ════════════
// F：x17..30、y14..22（第一行 y14 只给抬眉用，'.' 不动底图）。
const FF = {
  neutral: `
    ..............
    HSbbbSSSSbbbSs
    HSSSSSSSSSSSSs
    HSSBbSSSSBbSSs
    HSSbbSSSSbbSSs
    HSSSSSSsSSSSss
    SSSSSSSsSSSSss
    SSSSSSmmSSSSss
    .SSSSSSSSSSss.`,
  smirk: `
    ..............
    HSSSSSSSSbbbSs
    HSbbbSSSSSSSSs
    HSSSSSSSSSSSSs
    HSSBbSSSSBbSSs
    HSSSSSSsSSSSss
    SSSSSSSsSSSmss
    SSSSSmmmmmSSss
    .SSSSSSSSSSss.`,
  laugh: `
    ..............
    HSSbbSSSSbbSSs
    HSbSSSSSSSSbSs
    HSSbbSSSSbbSSs
    HSbSSbSSbSSbSs
    HSSSSSSsSSSSss
    SSSSmWWWWmSSss
    SSSSSxxxxSSSss
    .SSSSSxxSSSss.`,
  shock: `
    ..bbb....bbb..
    HSSSSSSSSSSSSs
    HSSSSSSSSSSSSs
    HSeeeSSSSeeeSs
    HSebeSSSSebeSs
    HSSSSSSsSSSSss
    SSSSSSmmSSSSss
    SSSSSmxxmSSSss
    .SSSSSxxSSSss.`,
};
// Q：x17..26、y14..22
const FQ = {
  neutral: `
    ..........
    HbbSSbbbSS
    HSSSSSSSSS
    HBbSSBbSSS
    SbbSSbbSSs
    SSsSSSSSss
    SssSSSSSss
    SSmmSSSSss
    .SSSSSSss.`,
  smirk: `
    ..........
    HSSSSbbbSS
    HbbSSSSSSS
    HSSSSSSSSS
    SBbSSBbSSs
    SSsSSSSSss
    SssSSmSSss
    SSmmmSSSss
    .SSSSSSss.`,
  laugh: `
    ..........
    HSbbSSbbSS
    HSSSSSSSSS
    HSbbSSbbSS
    SbSSbbSSbs
    SSsSSSSSss
    SmWWmSSSss
    SSxxSSSSss
    .SxSSSSss.`,
  shock: `
    .bb..bbb..
    HSSSSSSSSS
    HSSSSSSSSS
    HeeSSeeeSS
    SebSSebeSs
    SSsSSSSSss
    SsmmSSSSss
    SmxxmSSSss
    .SmmSSSss.`,
};
// S：x17..22、y14..22
const FS = {
  neutral: ['......', 'HbbbSS', 'HSSSSS', 'SBbSSS', 'SbbSSS', 'SSSSSS', 'SSSSSS', 'SmSSSs', 'SSSSss'],
  smirk: ['......', 'HSSSSS', 'HbbbSS', 'SSSSSS', 'SBbSSS', 'SSSSSS', 'SSmSSS', 'SmmSSs', 'SSSSss'],
  laugh: ['......', 'HSbbSS', 'HSSSSS', 'SSbbSS', 'SbSSbS', 'SSSSSS', 'mWWSSS', 'xxSSSs', 'xSSSss'],
  shock: ['.bbb..', 'HSSSSS', 'HSSSSS', 'SeeSSS', 'SbeSSS', 'SSSSSS', 'mSSSSS', 'xxSSSs', 'xSSSss'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) FACES.F.set[k] = G(17, 14, v);
for (const [k, v] of Object.entries(FQ)) FACES.Q.set[k] = G(17, 14, v);
for (const [k, v] of Object.entries(FS)) FACES.S.set[k] = G(17, 14, v.join('\n'));
parts.faceF_shock = FACES.F.set.shock;   // 震惊帧把脸烤进图层：不管场景要哪个表情都能取到帧

// ════════════ 帧（先写基础帧，再按变体展开）════════════
// 'HEAD' 是占位，展开时换成 head<朝向>_<发型>。faceDx/faceDy 跟着 HEAD 层走。
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const fr = (view, layers, exprs) => {
  const h = layers.find((l) => l.p === 'HEAD') || {};
  return { view, layers, faces: !!exprs, exprs: exprs || undefined, faceDx: h.dx || 0, faceDy: h.dy || 0 };
};
const ALL = ['neutral', 'smirk', 'laugh', 'shock'];
const bowHead = (k) => shearAt(14, 44, k, -1);
const BASE = {
  idleF: fr('F', [L('bodyF'), L('knotF', 0, 0, true), L('HEAD'), L('armRF', 0, 0, true), L('handRF'), L('armLF', 0, 0, true), L('handLF')], ALL),
  idleQ: fr('Q', [L('armRQ'), L('handRQ'), L('bodyQ'), L('knotQ', 0, 0, true), L('HEAD'), L('armLQ', 0, 0, true), L('handLQ')], ALL),
  idleS: fr('S', [L('bodyS'), L('knotS', 0, 0, true), L('HEAD'), L('armS', 0, 0, true), L('handS')], ALL),
  laughF0: fr('F', [L('bodyF'), L('knotF', 0, 0, true), L('HEAD', 0, 1), L('armRF_belly', 0, 0, true), L('handRF_belly'), L('armLF_belly', 0, 0, true), L('handLF_belly')], ['laugh', 'smirk', 'neutral']),
  laughF1: fr('F', [L('skirtF'), L('legsF'), L('torsoF'), L('torsoF', 0, -1), L('knotF', 0, -1, true), L('HEAD', 0, -1), L('armRF_belly', 0, -1, true), L('handRF_belly', 0, -1),
    L('armLF_fling', 0, -1, true), L('handLF_fling', 0, -1)], ['laugh', 'smirk', 'neutral']),
  pointQ0: fr('Q', [L('armRQ_point0'), L('handRQ_point0'), L('bodyQ'), L('knotQ', 0, 0, true), L('HEAD'), L('armLQ_belly', 0, 0, true), L('handLQ_belly')], ['smirk', 'laugh', 'neutral']),
  pointQ1: fr('Q', [L('armRQ_point1'), L('handRQ_point1'), L('bodyQ'), L('knotQ', 0, 0, true), L('HEAD', -1, 0), L('armLQ_belly', 0, 0, true), L('handLQ_belly')], ['smirk', 'laugh', 'neutral']),
  bowQ0: fr('Q', [L('armRQ_bow_b0'), L('skirtQ'), L('legsQ'), L('torsoQ_b0'), L('knotQ_b0', 0, 0, true), L('HEAD', ...leanHead(...LEAN.b0)), L('armLQ_bow_b0', 0, 0, true), L('handsQ_bow_b0')], ['smirk', 'neutral']),
  bowQ1: fr('Q', [L('armRQ_bow_b1'), L('skirtQ'), L('legsQ'), L('torsoQ_b1'), L('knotQ_b1', 0, 0, true), L('HEAD', ...leanHead(...LEAN.b1)), L('armLQ_bow_b1', 0, 0, true), L('handsQ_bow_b1')], ['smirk', 'neutral']),
  shockF0: fr('F', [L('bodyF'), L('knotF', 0, 0, true), L('HEAD', 0, 1), L('faceF_shock', 0, 1), L('armRF_up', 0, 1, true), L('handRF_open', 0, 1), L('armLF_up', 0, 1, true), L('handLF_open', 0, 1)], null),
  shockF1: fr('F', [L('bodyF'), L('knotF', 0, 0, true), L('HEAD', 0, -1), L('faceF_shock', 0, -1), L('sweatF', 0, -1), L('armRF_up', 0, -2, true), L('handRF_open', 0, -2), L('armLF_up', 0, -2, true), L('handLF_open', 0, -2)], null),
};
const BASE_LABELS = { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧', laughF0: '哄笑·捂肚', laughF1: '哄笑·仰头', pointQ0: '指人笑1', pointQ1: '指人笑2', bowQ0: '鞠躬1', bowQ1: '鞠躬2', shockF0: '震惊1', shockF1: '震惊2' };
const BASE_ACTS = {
  idle: [[1, 'idle*']],
  laugh: [[0.5, 'laughF0'], [1, 'laughF1']],
  point: [[0.35, 'pointQ0'], [1, 'pointQ1']],
  bow: [[0.4, 'bowQ0'], [1, 'bowQ1']],
  shock: [[0.3, 'shockF0'], [1, 'shockF1']],
};
const LOOP = { laugh: true };

// 展开：每个变体一套帧（换色 + 换发型），帧名 <基础帧>_v<n>，动作名 <act>_v<n>；不带后缀的动作 = v0
function expand(parts, BASE, VDEF, maps, labels, acts, loop) {
  const frames = {}, LABELS = {}, ACTS = {};
  const vpart = (p, i) => {
    if (i === 0) return p;
    const k = `${p}~${i}`;
    if (!parts[k]) parts[k] = recolor(parts[p], maps[i]);
    return k;
  };
  VDEF.forEach((v, i) => {
    for (const [bn, b] of Object.entries(BASE)) {
      const layers = b.layers.map((l) => Object.assign({}, l, { p: vpart(l.p === 'HEAD' ? `head${b.view}_${v.hair}` : l.p, i) }));
      frames[`${bn}_v${i}`] = Object.assign({}, b, { layers });
    }
    for (const [a, seq] of Object.entries(acts)) {
      const s = seq.map(([t, n]) => [t, `${n}_v${i}`]);
      ACTS[`${a}_v${i}`] = Object.assign({ seq: s }, loop[a] ? { loop: true } : {});
      if (i === 0) ACTS[a] = Object.assign({ seq: s }, loop[a] ? { loop: true } : {});
    }
  });
  Object.assign(LABELS, labels);
  return { frames, LABELS, ACTS };
}
const EX = expand(parts, BASE, VDEF, VM.maps, BASE_LABELS, BASE_ACTS, LOOP);
const ANCHORS = { variants: VDEF.map((v) => v.name), head: [8, 0, 32, 30] };

module.exports = {
  W, H, FOOT, PAL, RAMPS, OUTLINE: 'K', parts, frames: EX.frames, ACTS: EX.ACTS, FACES, LABELS: EX.LABELS, ANCHORS,
  VARIANTS: VDEF,
  // crowdF 复用
  lib: { ramp4, hsl, hex, variantMaps, expand, shear, shearAt, lean, leanHead, DARKER, CHARS },
};
