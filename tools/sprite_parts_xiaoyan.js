// 萧炎（少年版，约 15 岁）手画像素部件。帧 48 宽 × 96 高，脚底点 [24,94]。照 ep3 测验官的部件语法。
// 写法：G(x0, y0, `多行小图`) 或 "行:列 像素串|列 像素串"。'.' 透明，'_' 挖空。
// 光从左上来。材质色带（亮 → 暗，暗部换色相）：
//   深灰袍 L M G g（暖灰 → 冷紫灰）  暗红边/腰带 O R r q（橙红 → 紫）  裤 P N n  布靴 T D d  靴底 w v
//   皮肤 H S s m（暗部偏红褐）  黑发 a h B b（高光偏蓝紫）  白内领 W w v  眼白 e p  口腔 x
// 外描边和投影线由 tools/sprite_build.js 自动加：部件里只画填色和内部线。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');
const C = require('./sprite_parts_xiaoyan_common.js');

const W = 48, H = 96, FOOT = [24, 94];
// v3：袍子加一档受光 l（偏暖的浅灰），中间 M 偏中性，暗部 G g 往蓝紫走，明度跨度拉大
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

const parts = {};

// ════════════ 正面 F ════════════
// 头：短刺发（左上、头顶、右上三簇朝上，右后一簇、左鬓一簇朝外），额前碎发；直眉、硬下颌。
parts.headF = G(15, 3, `
  .........B........
  ...B....hB....B...
  ...hB...hBb..hB...
  ....hB.haBb..Bb...
  ....hB.aaBB.hBb...
  ....haaaBBBBhBBb.B
  ...haahBBBBBBBBBBb
  .BhaahBBBBBBBBBBb.
  BhhahBBBBBBBBBBBb.
  .hBBBBBhBBBBBBBBb.
  .hBHBBSBBBSBBBBBb.
  .bBHHBSSBSSSBBBBb.
  .BBHbbbSSSSbbbsBb.
  .HBHSSSSSSSSSSsBs.
  .SHSbbbSSSSbbbSss.
  .SHSpbbSSSSbbpSsm.
  .sHSSSSSSsSSSSssm.
  ..HSSSSSSsSSSSss..
  ..SSSSSsmmsSSSss..
  ...SSSSSSSSSSss...
  .....sSSSSsss.....
`);
// 身体：交领右衽（从观众看是 y 字），暗红领边 2 格宽，白内领；腰带束腰；袍到小腿，前襟下摆开衩露出裤子。
parts.bodyF = [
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
  '42:17 RRRRRRRRRRRrrq',
  '43:17 rrrrrrrrrrrrqq',
  ...rep(44, 50, '17 LMORMMLMMGMMGg'),
  ...rep(51, 57, '16 LLMORMLLMMGMMGGg'),
  ...rep(58, 64, '15 LLMLORMLLMGGMMGGgg'),
  ...rep(65, 71, '14 LLMMLORMLLMGGMMMGGgg'),
  ...rep(72, 77, '13 LLMMLMORMLLMGGMMMGGgGg'),
  '78:13 OOOORRRRRRRRRRRRRRrrrq',
  '79:13 rrrrrrrrrrrrrrrrrrqqqq',
  // 裤
  ...rep(80, 83, '17 PNNNNn|25 PNNNnn'),
  '84:17 PNnNNn|25 PNNnNn',
  '85:17 nnnnnn|25 nnnnnn',
  // 布靴，白底
  '86:17 TTDDDd|25 TTDDdd',
  '87:17 TDDDDd|25 TDDDdd',
  '88:17 TDDDDd|25 TDDDdd',
  '89:16 TTDDDDd|25 TTDDDdd',
  '90:16 TDDDDDd|25 TDDDDdd',
  '91:15 TTDDDDDd|25 TTDDDDdd',
  '92:15 wwwwwwwv|25 wwwwwwvv',
];
// 腰带结和两条垂带（在观众左侧）
parts.knotF = [
  '39:19 OR', '40:19 OOR', '41:19 ORRr', '42:19 RRrq', '43:19 rrq',
  '44:19 Rr|22 Rr', '45:19 Rr|22 rq', '46:19 Rr|22 rq', '47:19 Rr|22 q', '48:19 rq', '49:19 rq', '50:20 q',
];
// 前襟开衩：两片下摆往两边分，露出里面的深色裤子
parts.slitF = [
  ...rep(68, 69, '19 RnO'),
  ...rep(70, 71, '18 RnnO'),
  ...rep(72, 73, '18 RNnnO'),
  ...rep(74, 75, '17 RPNNnO'),
  ...rep(76, 77, '17 RPNNNnO'),
  '78:16 RPPNNNnO', '79:16 rPNNNNnR',
];
// 右臂（画面左，受光），自然下垂、略外张，袖口暗红；手掌侧面，能看到两根手指的缝
parts.armRF = [
  '27:14 LLL', '28:13 LLLM',
  ...rep(29, 35, '12 LLMMG'),
  ...rep(36, 39, '11 LLMMG'), '40:11 LLGMG', '41:11 LMMGG', ...rep(42, 43, '11 LLMMG'),
  ...rep(44, 49, '10 LLMMMG'),
  '50:10 OORRRr', '51:10 ORRRRr', '52:10 rrrrrq',
];
parts.handRF = ['53:11 HSSs', '54:11 SSSs', '55:11 SSSs', '56:11 SmSm', '57:11 SmSs', '58:12 ss'];
// 左臂（画面右，背光）
parts.armLF = [
  '27:31 MMG', '28:31 MMGG',
  ...rep(29, 35, '31 MMGGg'),
  ...rep(36, 39, '32 MMGGg'), '40:32 MGMGg', '41:32 MMGgg', ...rep(42, 43, '32 MMGGg'),
  ...rep(44, 49, '32 MMGGgg'),
  '50:32 RRRrrq', '51:32 RRrrrq', '52:32 rrrqqq',
];
parts.handLF = ['53:33 SSss', '54:33 SSss', '55:33 Ssss', '56:33 mSms', '57:33 sSms', '58:34 ss'];

// 两条腿（正面/背面共用）：裤 + 布靴
parts.legsF = rows(parts.bodyF, 80, 92);

// ════════════ 3/4 正面 Q（朝画面左） ════════════
// 脸往左转：远眼窄（2 格）、近眼 3 格，鼻尖顶出左轮廓，耳朵在右边，后脑头发更多；下颌从耳根斜到下巴。
parts.headQ = G(15, 3, `
  .......B..........
  ..B....hB.....B...
  ..hB...hBb...hBB..
  ...hB.haBb..hBBb..
  ...hBBaaBBB.hBBbB.
  ...haaaBBBBBhBBBBb
  ..haahBBBBBBBBBBBb
  .haahBBBBBBBBBBBb.
  BhahBBBBBBBBBBBBBb
  .hBBBBhBBBBBBBBBbb
  .hBHBBBSBBBBBBBBb.
  ..HHBSSBSSSBBBBBb.
  ..HbbSSbbbSBBBBBb.
  ..HSSSSSSSSBSsBBb.
  ..HbbSSbbbSsSsBBb.
  ..SbbSSbbpSsmsBb..
  ..SSSsSSSSSsssb...
  .SSSssSSSSSss.....
  ..SSmmmSSSss......
  ...SSSSSss........
  ....sSSss.........
`);
parts.bodyQ = [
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
  '42:16 RRRRRRRRRRRRrrq',
  '43:16 rrrrrrrrrrrrrqq',
  ...rep(44, 50, '16 LMORMMLMMGMMGGg'),
  ...rep(51, 57, '15 LLMORMLLMMGMMGGGg'),
  ...rep(58, 64, '14 LLLMORMLLMGGMMMGGgg'),
  ...rep(65, 71, '13 LLLLMORMLLMGGMMMGGGgg'),
  ...rep(72, 77, '12 LLLLLMORMLLMGGMMMMGGGgg'),
  '78:12 OOOORRRRRRRRRRRRRRrrrrq',
  '79:12 rrrrrrrrrrrrrrrrrrrqqqq',
  ...rep(80, 83, '16 PNNNnn|24 PNNNNn'),
  '84:16 PNnNnn|24 PNNnNn',
  '85:16 nnnnnn|24 nnnnnn',
  '86:16 TTDDdd|24 TTDDDd',
  '87:16 TDDDdd|24 TDDDDd',
  '88:16 TDDDdd|24 TDDDDd',
  '89:15 TTDDDdd|23 TTDDDDd',
  '90:14 TTDDDDdd|22 TTDDDDDd',
  '91:13 TTDDDDDdd|21 TTDDDDDDd',
  '92:13 wwwwwwwvv|21 wwwwwwwwv',
];
parts.knotQ = shift(parts.knotF, -2);
parts.slitQ = shift(parts.slitF, -1);
// 远臂（画面左，身体挡住一半，窄）
parts.armRQ = [
  '27:14 LL', '28:13 LLL', ...rep(29, 35, '12 LLMG'), ...rep(36, 39, '11 LLMG'), '40:11 LGMG', ...rep(41, 43, '11 LLMG'),
  ...rep(44, 49, '10 LLMMG'), '50:10 OORRr', '51:10 ORRRr', '52:10 rrrrq',
];
parts.handRQ = ['53:11 HSs', '54:11 SSs', '55:11 SSs', '56:11 SmS', '57:11 Sms', '58:12 s'];
// 近臂（画面右，离镜头近，宽）
parts.armLQ = [
  '26:30 MG', '27:30 MMGG', '28:30 MMGGg', ...rep(29, 35, '30 MMMGGg'),
  ...rep(36, 39, '31 MMMGGg'), '40:31 MGMGGg', '41:31 MMGGgg', ...rep(42, 43, '31 MMMGGg'),
  ...rep(44, 49, '31 MMMGGgg'), '50:31 RRRRrrq', '51:31 RRRrrrq', '52:31 rrrrqqq',
];
parts.handLQ = ['53:32 SSSss', '54:32 SSSss', '55:32 SSsss', '56:32 SmSms', '57:32 smSms', '58:33 sss'];

// ════════════ 侧面 S（朝画面左） ════════════
parts.headS = G(15, 3, `
  .........B........
  ....B....hB...B...
  ....hB..hBBb..hB..
  .....hB.haBb.hBB.b
  .....haBaBBBBhBBBb
  ....haaaBBBBBBBBBB
  ...haahBBBBBBBBBBb
  ..haahBBBBBBBBBBBB
  ..hahBBBBBBBBBBBBb
  ..hBBBhBBBBBBBBBb.
  ..BHBBSBBBBBBBBBb.
  ..HSBSSSBBBBBBBBb.
  ..HbbbSSBBBBBBBBb.
  ..HSSSSSBBBBBBBb..
  ..SbbSSSSsBBBBb...
  ..SbpSSSmsBBBb....
  .SSSSSSSssBBb.....
  ..sSSSSSsBbb......
  ..SmSSSss.........
  ..SSSSss..........
  ...ssss...........
`);
parts.bodyS = [
  '24:20 sssss',
  '25:19 OWRRRr',
  '26:18 LORLMMMMGGg',
  '27:17 LLLORLMMMMGGg',
  '28:17 LLLLORMMMMGGg',
  ...rep(29, 31, '16 LLLLLMMMMMMGGg'),
  ...rep(32, 34, '17 LLLLMMMMMMGGg'),
  ...rep(35, 36, '18 LLMMMMMMMGGg'),
  ...rep(37, 39, '18 LLMMMMMMMGg'),
  '40:18 OOORRRRRRRrr', '41:18 ORRRRRRRRRrq', '42:18 RRRRRRRRRrrq', '43:18 rrrrrrrrrrqq',
  ...rep(44, 50, '18 LLMMMMMMGGGg'),
  ...rep(51, 57, '17 LLMMLMMMMGMGGg'),
  ...rep(58, 64, '16 LLMMLMMMGMMGGGg'),
  ...rep(65, 71, '15 LLLMMLMMMGMMGGGgg'),
  ...rep(72, 77, '14 LLLMMMLMMMGMMGGGgg'),
  '78:14 OOOORRRRRRRRRRrrrq',
  '79:14 rrrrrrrrrrrrrrqqqq',
];
parts.knotS = ['40:16 OR', '41:16 ORr', '42:16 Rrq', '43:17 rq', ...rep(44, 49, '16 Rr'), '50:16 rq'];
parts.slitS = [...rep(64, 67, '23 RnO'), ...rep(68, 71, '22 RNnO'), ...rep(72, 77, '22 RNNnO'), '78:21 RPNNnO', '79:21 rPNNnR'];
parts.legsS = [
  ...rep(80, 83, '19 PNNNNn|25 nn'), '84:19 PNNnNn|25 nn', '85:19 nnnnnn|25 nn',
  '86:19 TTDDDd|25 dd', '87:19 TDDDDd|25 dd', '88:19 TDDDDd|25 dd',
  '89:17 TTTDDDDdd|26 d', '90:16 TTDDDDDDddd', '91:16 TDDDDDDDddd', '92:16 wwwwwwwwwvv',
];
parts.armS = [
  '26:21 LLM', '27:20 GLLMG', ...rep(28, 39, '20 GLLMMG'), '40:20 GLGMMG', '41:20 GLMGMG', ...rep(42, 49, '19 GLLMMMG'),
  '50:19 OORRRRr', '51:19 ORRRRRr', '52:19 rrrrrrq',
];
parts.handS = ['53:20 HSSs', '54:20 HSSs', '55:19 SSSSs', '56:19 SmSms', '57:20 SmSs', '58:21 ss'];

// ════════════ 背面 B ════════════
parts.headB = [
  ...rows(parts.headF, 3, 12),
  ...G(15, 13, `
  .hBBhBBBBBBBBBBBb.
  .hBBBhBBBBBBBBBBb.
  .BhBBBhBBBBBBBBBb.
  .sBhBBBhBBBBBBBBs.
  .SBBhBBBhBBBBBBBs.
  .sBBBhBBBBBBBBBbm.
  ..BBBBBBBBBBBBbb..
  ..bBBBBBBBBBBbbb..
  ...bBhBBBBBhBbb...
  ....bBbBBbBbb.....
  ......sSSSs.......
  `),
];
parts.bodyB = [
  '24:20 OORRRrr',
  '25:19 LOORRRrrM',
  '26:16 LLLLMMMMMMMMMGGG',
  '27:15 LLLLLMMMMMMMMMGGGg',
  ...rep(28, 36, '15 LLLLMMMMMGMMMMGGGg'),
  '37:16 LLLMMMMMGMMMMGGg',
  ...rep(38, 39, '17 LLMMMMMGMMMGGg'),
  '40:17 OOOORRRRRRRRrr', '41:17 ORRRRRRRRRRRrq', '42:17 RRRRRRRRRRRrrq', '43:17 rrrrrrrrrrrrqq',
  ...rep(44, 50, '17 LLMMMMMGMMMGGg'),
  ...rep(51, 57, '16 LLLMMMMMGMMMMGGg'),
  ...rep(58, 64, '15 LLLMMLMMMGMMMMGGgg'),
  ...rep(65, 71, '14 LLLMMMLMMMGMMMMGGGgg'),
  ...rep(72, 77, '13 LLLLMMMLMMMGMMMMMGGGgg'),
  '78:13 OOOOORRRRRRRRRRRRRrrrq',
  '79:13 rrrrrrrrrrrrrrrrrrqqqq',
];

// ════════════ 动作部件 · 侧面腿、袍摆、手臂 ════════════
// 上身（肩到上段袍）
parts.upperS = rows(parts.bodyS, 24, 57);
// 斜身：pivotY 以上每 k 行往 dir 方向挪 1 格（跑步前倾、被击后仰）。台阶等长，所以轮廓台阶是匀的。
const shear = (part, pivotY, k, dir) => part.map((l) => {
  const m = /^(\d+):(.*)$/.exec(l), y = +m[1];
  const d = y < pivotY ? Math.floor((pivotY - y) / k) * dir : 0;
  return `${y}:` + m[2].split('|').map((seg) => seg.replace(/^\s*(-?\d+)/, (a, x) => String(+x + d))).join('|');
});
const shearAt = (y, pivotY, k, dir) => (y < pivotY ? Math.floor((pivotY - y) / k) * dir : 0);
// 远侧（被身体挡、离光远）整体暗一档
const DARKER = { l: 'L', L: 'M', M: 'G', G: 'g', g: 'g', P: 'N', N: 'n', n: 'n', T: 'D', D: 'd', d: 'd', w: 'v', H: 'S', S: 's', s: 'm', O: 'R', R: 'r', r: 'q' };
const far = (part) => recolor(part, DARKER);

// 袍下段（y58..79）：每行给 [前沿 F, 后沿 B, 开衩左 sl, 开衩右 sr]（开衩为 null 时合上）。
// 面料花纹从前沿往后取（褶线跟着前沿一起外扩），后片右对齐；开衩两边是暗红边，缝里透明，露出后面画的腿和衬里。
const FRONT_P = 'LLLMMLMMMGMMLMMMGMMMG';
const BACK_P = 'MMMGMMGMMMGGGgg';
function skirtS(spec) {
  const out = [], lining = [];
  for (const [y0, y1, F, B, sl, sr, ft] of spec) for (let y = y0; y <= y1; y++) {
    let s;
    if (sl == null) {
      const w = B - F + 1; s = FRONT_P.slice(0, Math.max(0, w - 3)).padEnd(w - 3, 'M') + 'GGg';
    } else {
      const n1 = sl - F, n3 = B - sr;
      const fp = n1 >= 2 ? FRONT_P.slice(0, n1 - 2).padEnd(n1 - 2, 'M') + 'GR' : 'R'.repeat(Math.max(0, n1));
      const bp = n3 >= 1 ? 'O' + BACK_P.slice(-(n3 - 1) || BACK_P.length).padStart(n3 - 1, 'M').slice(0, n3 - 1) : '';
      s = fp + '.'.repeat(sr - sl + 1) + bp;
      lining.push(`${y}:${sl} ${(y < 72 ? 'n' : 'N').repeat(sr - sl + 1)}`);
    }
    if (y === 78 || y === 79) {   // 下摆暗红边
      s = s.split('').map((c, i) => (c === '.' ? c : y === 78 ? (i < 4 ? 'O' : i >= s.length - 3 ? 'r' : 'R') : (i >= s.length - 3 ? 'q' : 'r'))).join('');
    }
    if (ft) s = 'R' + s.slice(1);   // 前沿暗红边（跑步时前片往后掀）
    out.push(`${y}:${F} ${s}`);
  }
  return { skirt: out, lining };
}
const SK = {
  mid: [[58, 63, 16, 30, null], [64, 67, 16, 30, 24, 24], [68, 71, 15, 31, 23, 24], [72, 77, 14, 31, 23, 25], [78, 79, 14, 31, 22, 25]],
  wide: [[58, 61, 16, 30, null], [62, 65, 15, 31, 24, 24], [66, 69, 14, 32, 23, 25], [70, 73, 13, 33, 22, 26], [74, 77, 12, 34, 21, 27], [78, 79, 11, 35, 20, 28]],
  pass: [[58, 64, 16, 30, null], [65, 71, 15, 31, null], [72, 75, 15, 32, 24, 24], [76, 79, 14, 32, 24, 25]],
  runA: [[58, 60, 17, 31, null, null, 1], [61, 63, 18, 32, null, null, 1], [64, 66, 19, 34, null, null, 1], [67, 69, 20, 35, null, null, 1], [70, 72, 21, 37, null, null, 1], [73, 75, 22, 38, null, null, 1], [76, 77, 23, 40, null, null, 1], [78, 79, 24, 41, null, null, 1]],
  runB: [[58, 60, 17, 31, null, null, 1], [61, 63, 18, 32, null, null, 1], [64, 66, 19, 33, null, null, 1], [67, 69, 20, 34, null, null, 1], [70, 72, 21, 36, null, null, 1], [73, 75, 22, 37, null, null, 1], [76, 77, 23, 38, null, null, 1], [78, 79, 24, 38, null, null, 1]],
  lunge: [[58, 59, 15, 31, null], [60, 63, 14, 33, 24, 25], [64, 67, 13, 35, 23, 27], [68, 71, 12, 37, 22, 29], [72, 75, 11, 39, 21, 31], [76, 77, 10, 41, 20, 33], [78, 79, 10, 42, 19, 34]],
};
for (const [k, spec] of Object.entries(SK)) { const r = skirtS(spec); parts['skirtS_' + k] = r.skirt; parts['liningS_' + k] = r.lining; }

// 小腿 + 布靴（近侧那条；远侧用 far() 暗一档、往后挪 1 格）。6 个相位：
// 0 前脚跟着地（脚尖翘）  1 前脚踩实  2 脚在身下  3 后脚蹬地（脚跟抬）  4 后脚离地屈膝  5 往前摆（脚抬起）
const shin = (spec) => spec.flatMap(([y0, y1, x]) => rep(y0, y1, `${x} PNNNNn`));
const LEG = [];
LEG[0] = [...shin([[68, 69, 24], [70, 71, 23], [72, 73, 22], [74, 75, 21], [76, 77, 20], [78, 79, 19], [80, 81, 18], [82, 82, 17], [83, 83, 16]]), '84:15 PNNnNn', '85:14 nnnnnn',
  ...G(8, 86, `
  .....TTDDDd.
  ...TTTDDDDd.
  ..TTDDDDDDd.
  .wTDDDDDDDd.
  ..wwDDDDDdd.
  ....wwwDDdd.
  .......wwwv.`)];
LEG[1] = [...shin([[70, 74, 21], [75, 77, 20], [78, 80, 19], [81, 83, 18]]), '84:17 PNNnNn', '85:17 nnnnnn',
  '86:17 TTDDDd', '87:17 TDDDDd', '88:17 TDDDDd', '89:15 TTTDDDDd', '90:14 TTDDDDDDd', '91:14 TDDDDDDDd', '92:14 wwwwwwwwv'];
LEG[2] = [...shin([[70, 83, 19]]), '84:19 PNNnNn', '85:19 nnnnnn',
  '86:19 TTDDDd', '87:19 TDDDDd', '88:19 TDDDDd', '89:17 TTTDDDDd', '90:16 TTDDDDDDd', '91:16 TDDDDDDDd', '92:16 wwwwwwwwv'];
LEG[3] = [...shin([[68, 70, 22], [71, 72, 23], [73, 74, 24], [75, 76, 25], [77, 78, 26], [79, 80, 27], [81, 82, 28], [83, 83, 29]]), '84:29 PNNnNn', '85:30 nnnnnn',
  ...G(25, 86, `
  ......TTDDDd
  .....TTDDDDd
  ....TTDDDDdd
  ...TTDDDDddv
  ..TDDDDDddv.
  .TDDDDddv...
  wwwwwv......`)];
LEG[4] = [...shin([[70, 71, 22], [72, 73, 23], [74, 75, 24], [76, 77, 25], [78, 79, 26], [80, 81, 27]]), '82:27 nnnnnn',
  ...G(26, 83, `
  ..TTDDDd
  ..TDDDDd
  ..TDDDDd
  .TTDDDDv
  TTDDDDwv
  TDDDDwv.
  .ddwwv..`)];
LEG[5] = [...shin([[70, 73, 20], [74, 77, 21], [78, 81, 22]]), '82:22 nnnnnn',
  '83:22 TTDDDd', '84:22 TDDDDd', '85:22 TDDDDd', '86:20 TTDDDDDd', '87:19 TTDDDDDdv', '88:19 wwDDDDddv', '89:20 wwwwwvv'];
for (let k = 0; k < 6; k++) { parts['legS' + k] = LEG[k]; parts['legSfar' + k] = far(LEG[k]); }
// 跑步腿：整条腿（大腿 + 小腿 + 靴）。前片袍摆被风往后掀，前腿的膝盖和小腿露出来。
// limb：沿关节折线逐行取横坐标，每行同一条截面串（亮边 P → 暗边 n），所以每条腿的明暗方向一致。
const limb = (pts, sec) => {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    for (let y = y0; y < y1 || (i === pts.length - 2 && y === y1); y++) {
      const x = Math.round(x0 + (x1 - x0) * (y - y0) / Math.max(1, y1 - y0));
      out.push(`${y}:${x} ${typeof sec === 'function' ? sec(y) : sec}`);
    }
  }
  return out;
};
const THIGH = 'PPNNNNn', SHIN = 'PNNNNn';
const RLEG = [];
// 0 前脚着地：大腿前伸，小腿斜下，脚跟着地脚尖翘
RLEG[0] = [...limb([[23, 58], [18, 69]], THIGH), ...limb([[18, 70], [13, 85]], SHIN), ...G(7, 86, `
  .....TTDDDd.
  ...TTTDDDDd.
  ..TTDDDDDDd.
  .wTDDDDDDDd.
  ..wwDDDDDdd.
  ....wwwDDdd.
  .......wwwv.`)];
// 1 踩实在身下，膝微屈
RLEG[1] = [...limb([[23, 58], [21, 70]], THIGH), ...limb([[21, 71], [19, 85]], SHIN),
  '86:19 TTDDDd', '87:19 TDDDDd', '88:19 TDDDDd', '89:17 TTTDDDDd', '90:16 TTDDDDDDd', '91:16 TDDDDDDDd', '92:16 wwwwwwwwv'];
// 2 蹬地：整条腿往后蹬直，脚尖点地
RLEG[2] = [...limb([[23, 58], [27, 70]], THIGH), ...limb([[27, 71], [31, 84]], SHIN), ...G(26, 85, `
  .....TTDDDd
  ....TTDDDDd
  ...TTDDDDdv
  ..TDDDDDdv.
  .TDDDDddv..
  TDDDdwv....
  wwwwv......`)];
// 3 后腿收起：膝在后，小腿往后上翻，脚底朝后上
RLEG[3] = [...limb([[23, 58], [27, 69]], THIGH), ...limb([[28, 70], [34, 74]], SHIN), ...G(33, 72, `
  ....TTDd
  ...TTDDd
  ..TTDDDv
  .TDDDDwv
  TDDDDwv.
  dDDwwv..
  .dwv....`)];
// 4 前膝高抬：大腿近水平，小腿垂下，脚尖朝下
RLEG[4] = [...limb([[23, 58], [15, 63]], THIGH), ...rep(64, 65, '14 PPNNNNn'), ...limb([[14, 66], [17, 77]], SHIN), ...G(13, 78, `
  ...TTDDd.
  ...TDDDDd
  ..TTDDDDd
  .TTDDDDdd
  wwwwwwwv.`)];
// 5 往前摆：膝在身前，小腿往后斜，脚离地
RLEG[5] = [...limb([[23, 58], [18, 67]], THIGH), ...limb([[18, 68], [22, 80]], SHIN),
  '81:22 TTDDDd', '82:22 TDDDDd', '83:22 TDDDDd', '84:20 TTDDDDDd', '85:19 TTDDDDDdv', '86:19 wwDDDDddv', '87:20 wwwwwvv'];
for (let k = 0; k < 6; k++) { parts['rlegS' + k] = RLEG[k]; parts['rlegSfar' + k] = far(RLEG[k]); }

// 侧面手臂：前摆 / 中 / 后摆（近侧手臂，盖在身上）
const armBand = (spec) => spec.flatMap(([y0, y1, x, s]) => rep(y0, y1, `${x} ${s}`));
parts.armS_fwd = [
  '26:21 LLM', '27:20 GLLMG', ...armBand([[28, 30, 20, 'GLLMG'], [31, 33, 19, 'GLLMG'], [34, 36, 18, 'GLLMMG'], [37, 39, 17, 'GLLMMG'], [40, 42, 16, 'GLLMMG'], [43, 45, 15, 'GLLMMMG'], [46, 47, 14, 'GLLMMMG']]),
  '48:14 OORRRRr', '49:14 ORRRRRr', '50:14 rrrrrrq',
];
parts.handS_fwd = shift(parts.handS, -5, -3);
parts.armS_back = [
  '26:21 LLM', '27:20 GLLMG', ...armBand([[28, 30, 21, 'GLLMG'], [31, 33, 22, 'GLLMG'], [34, 36, 23, 'GLLMMG'], [37, 39, 24, 'GLLMMG'], [40, 42, 25, 'GLLMMG'], [43, 45, 25, 'GLLMMMG'], [46, 47, 26, 'GLLMMMG']]),
  '48:26 OORRRRr', '49:26 ORRRRRr', '50:26 rrrrrrq',
];
parts.handS_back = shift(parts.handS, 7, -3);
// 远侧手：前摆时从胸前露出来，后摆时从背后露出来（画在身体下面）
parts.farHand_fwd = far(['44:14 GLLMG', '45:14 GLLMG', '46:13 OORRRr', '47:13 rrrrrq', '48:14 HSSs', '49:14 SSSs', '50:14 SmSs', '51:15 ss']);
parts.farHand_back = far(['43:29 MMGG', '44:29 MMMGg', '45:30 RRRrq', '46:30 rrrqq', '47:31 SSs', '48:31 SSs', '49:31 sms']);
// 跑步手臂：屈肘约 90°，握拳摆动
parts.armS_runF = [
  '26:21 LLM', '27:20 GLLMG', ...armBand([[28, 30, 19, 'GLLMG'], [31, 33, 18, 'GLLMG'], [34, 35, 17, 'GLLMMG']]),
  '36:12 GLLLLMMMMMG', '37:11 GLLLMMMMMMG', '38:11 OORRMMMMMGg', '39:11 ORRrGGGGgg', '40:12 rrq',
];
parts.fistS_runF = ['34:9 HSSs', '35:9 SSSs', '36:9 SmSs', '37:10 ss'];
parts.armS_runB = [
  '26:21 LLM', '27:21 GLLMG', ...armBand([[28, 30, 22, 'GLLMG'], [31, 33, 24, 'GLLMG'], [34, 36, 26, 'GLLMMG'], [37, 38, 27, 'GLLMMG']]),
  '39:27 GLLMMMG', '40:28 GLLMMG', '41:29 GLMMG', '42:29 OORRr', '43:29 ORRrq', '44:30 rrq',
];
parts.fistS_runB = ['45:30 HSs', '46:30 SSs', '47:30 Sms', '48:31 s'];
parts.farFist_runF = far(['33:12 MMG', '34:11 OORr', '35:10 HSSs', '36:10 SSms', '37:11 ss']);
parts.farFist_runB = far(['38:30 MMGg', '39:31 RRrq', '40:31 SSs', '41:31 Sms']);
// 风吹头发（跑、出掌）：头顶几簇往后倒
parts.headS_wind = [
  ...G(15, 3, `
  ............B.....
  .....B......hB....
  .....hBB...hBBBb..
  ......hBBbhaBBBBBb
  ......haBaBBBBBBBB
  ....haaaBBBBBBBBBB
  ...haahBBBBBBBBBBb
  ..haahBBBBBBBBBBBB
  ..hahBBBBBBBBBBBBb
  ..hBBBhBBBBBBBBBb.
  `),
  ...rows(parts.headS, 13, 25),
];

// ════════════ 动作部件 · 出掌（侧面） ════════════
// 掌：掌心朝前、四指朝上分开（指缝用 m），拇指在后上方翘起。手比手腕宽一点，正片里才看得清。
parts.palmS = G(1, 23, `
  ..S.S...
  .HSmSmS.
  HSmSmSmS
  HSmSmSmS
  HSSSSSSsSs
  HSSSSSSsSs
  HSSSSSSss.
  .SSSSSSs..
  ..SSSss...
`);
// 平伸的手臂：上沿受光，宽袖在手臂下面垂成兜，袖口竖着贴在手腕
parts.armS_palm = [
  '27:20 LLLLM', '28:9 ORLLLLLLLLLLLMMG', '29:9 ORLLLMMMMMMMMMMG', '30:9 ORMMMMMMMMMMMMMGg', '31:9 RrMMMMMMMMMMMGGg',
  '32:9 RrGMMMMMMMMMGGg', '33:9 rq.GMMMMMMMGGg', '34:12 GGMMMMMGGg', '35:13 GGMMGGgg', '36:15 GGggg', '37:16 ggg',
];
// 半伸（前冲）
parts.armS_thrust = [
  '26:21 LLM', '27:19 LLLLMG', '28:14 ORLLLLLLMMMG', '29:14 ORLLMMMMMMMG', '30:14 ORMMMMMMMMGg', '31:14 RrMMMMMMMGGg',
  '32:14 RrGMMMMMMGg', '33:14 rq.GMMMMGGg', '34:17 GGMMGgg', '35:18 GGgg', '36:19 gg',
];
parts.palmS_half = shift(parts.palmS, 5, 1);
// 蓄力：手肘往后拉，掌收在腰侧（掌心朝前）
parts.armS_pull = [
  '26:21 LLM', '27:20 GLLMG', ...armBand([[28, 30, 21, 'GLLMG'], [31, 33, 22, 'GLLMG'], [34, 35, 23, 'GLLMMG'], [36, 37, 24, 'GLLMMG']]),
  '38:22 OGLLLMMMG', '39:21 ORGLMMMMMGg', '40:21 ORMMMMMMGGg', '41:21 RrGMMMMGGg', '42:21 rq.GGGggg', '43:25 ggg',
];
parts.palmS_pull = shift(parts.palmS, 13, 13);
// 蓄力（新）：整条手臂往后下方拉到后腰，掌心朝前、指尖朝下；前手（远侧）平举在身前护着
parts.armS_pull2 = ['26:21 LLM', '27:21 GLLMG', '28:22 GLLMG', '29:22 GLLMG', '30:23 GLLMG', '31:24 GLLMG', '32:25 GLLMG', '33:26 GLLMMG', '34:27 GLLMMG', '35:27 GLLMMG', '36:28 GLLMMG', '37:28 GLLMMMG', '38:29 OORRRRr', '39:29 ORRRRRr', '40:29 rrrrrrq'];
parts.palmS_pull2 = ['41:30 HSSSs', '42:30 HSSSSs', '43:30 HSSSSs', '44:30 SmSmSs', '45:30 SmSmS', '46:30 S.S.S'];
parts.farGuard = far([...shift(parts.armS_thrust, 2, 8), ...shift(parts.palmS_half, 2, 8)]);
// 收势：手臂放下，小臂横在腹前，掌心朝下
parts.armS_recover = [
  '26:21 LLM', '27:20 GLLMG', ...armBand([[28, 36, 20, 'GLLMG'], [37, 39, 20, 'GLLMMG']]),
  '40:15 ORLLLLMMMMG', '41:15 ORMMMMMMMMGg', '42:15 RrGMMMMMGGg', '43:15 rq.GGGGggg',
];
parts.handS_flat = ['40:10 HHSSs', '41:9 HSSSSs', '42:10 SmSms', '43:11 sss'];
// 远侧手握拳收在后腰
parts.farFist_hip = far(['39:29 MMGg', '40:29 MMGGg', '41:29 RRRrq', '42:29 rrrqq', '43:30 HSSs', '44:30 SmSs', '45:31 ss']);

// ════════════ 动作部件 · 正面手臂 ════════════
// 抬起的小臂 + 张开的手（震惊）：手在胸前，掌心朝观众，指头分开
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
  ....ggg.....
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
parts.handLF_open = mirror(parts.handRF_open, W, { H: 'S', S: 'S', s: 's' });
// 半抬（震惊第 3 帧，手往下落）
parts.armRF_half = [...rows(parts.armRF, 27, 39), ...G(9, 40, `
  ..LLMMGG..
  .LLMMMMGg.
  .LLMMMMGG.
  .OORRRRr..
  .ORRRRrq..
  ..rrrqq...
`)];
parts.handRF_half = G(9, 46, `
  .HSmSmS
  .SSmSmS
  HSSSSSs
  .SSSss.
`);
parts.armLF_half = mirror(parts.armRF_half, W, DARKER);
parts.handLF_half = mirror(parts.handRF_half, W, { H: 'S' });
// 握拳（垂手）：拳面朝前，指节一排
parts.fistRF = ['53:11 HSSs', '54:10 HSSSs', '55:10 SmSms', '56:10 Smsms', '57:11 sss'];
parts.fistLF = ['53:33 SSss', '54:33 SSSss', '55:33 mSmss', '56:33 smsms', '57:34 sss'];
// 抱臂：两只袖子在胸前横成一条，袖口在正中竖着对上，一只手从袖里露出几根指头抓着另一边的胳膊
parts.armsX = [
  '27:14 LLL', '28:13 LLLM', ...rep(29, 33, '12 LLMMG'),
  '27:31 MMG', '28:31 MMGG', ...rep(29, 33, '31 MMGGg'),
  '34:11 LLLLLLMMMMMMMMMMMMMMMMMMGGg',
  '35:11 LLMMMMMMMMMMRRMMMMMMMMMMGGg',
  ...rep(36, 38, '11 LMMMMMMMMMMMORMMMMMMMMMMGGg'),
  '39:11 GMMMMMMMMMMMRrMMMMMMMMMGGgg',
  '40:11 GGMMMMMMMMMMrrGMMMMMMMGGggg',
  '41:11 gGGGGGGGGGGGqqGGGGGGGGGgggg',
  '42:11 LMMMMGG|30 MMMMGGg', '43:11 LMMMGg|31 MMMGg', '44:12 MMGg|32 MGGg', '45:12 GGg|33 Gg', '46:13 g',
  '34:29 HS', '35:28 HSs', '36:29 s',
];
// 看戒指：右手（画面左）抬到胸前，手背朝观众，中指上一枚黑戒指（一格高光）
parts.armRF_ring = [
  '27:14 LLL', '28:13 LLLM', ...rep(29, 33, '12 LLMMG'),
  ...G(10, 34, `
  .LLMMG.......
  .LLMMG.......
  .LLMMG.......
  .LLMMGLLLOOR.
  .LLMMLLMMORRr
  .LLMLLMMMRRrq
  .LMMMMMMGGrq.
  ..MMMMGGGg...
  ...GGGggg....
  ....ggg......
  `),
];
parts.handRF_ring = G(22, 36, `
  HSSS..
  SSSSs.
  SbaSSs
  SmSmSs
  .SmSms
  ..ss..
`);
// 另一只手过来摸戒指（画面右）
parts.armLF_touch = shift(mirror(parts.armRF_ring, W, DARKER), 3);
parts.handLF_touch = ['38:28 SSs', '39:26 SSSSs', '40:26 Smss', '41:27 ss'];
// 打坐：小臂收在腹前，两手叠放结定印（拇指相对）
parts.armsSit = [
  '59:14 LLL', '60:13 LLLM', ...rep(61, 67, '12 LLMMG'), ...rep(68, 71, '11 LLMMMG'),
  '72:11 LLMMMMLLLLMMMG', '73:11 LMMMMMMMMMMMGG', '74:12 OORRRRRRRrq', '75:13 rrrrrrrrq',
  '59:31 MMG', '60:31 MMGG', ...rep(61, 67, '31 MMGGg'), ...rep(68, 71, '31 MMGGgg'),
  '72:23 MMMMMMMMGGgg', '73:23 MMMMMMMGGGgg', '74:24 RRRRRrrrqq', '75:25 rrrrrqqq',
];
parts.handsSit = ['71:19 HSSSSSSSs', '72:18 HSSSmmSSSs', '73:19 SSsSSsSs', '74:21 ssss'];
// 盘腿：袍子盖住大腿，膝盖往两边撑，前面露出交叉的小腿和一只靴底
parts.legsSit = G(5, 79, `
  ...........LLMMMMMMMMMMMGGg
  ........LLLLMMMMMMMMMMMMMGGgg
  ......LLLLMMMMMMLMMMMMMMMGGGgg
  ....LLLLMMMMMMMLMMMMMMMMMMGGGgg
  ...LLLLMMMMMMMLMMMMMMMMMMMMMGGGg
  ..LLLMMMMMMMMMMMMMMMMMMMMMMMMGGGgg
  .LLLMMMMGMMMMMMMMMMMMMMMMMGMMMMGGgg
  .LLMMMMGMMMMMMMMMMMMMMMMMMMGMMMMGGg
  LLMMMMGMMMMMMMMMMMMMMMMMMMMMGMMMGGgg
  LLMMMGMMMORRRRRRRRRRRRRRRRrMMMGMGGgg
  .LLMMMMMrPPNNNNNNNNNNNNNNNnqMMMGGgg
  ..OOORRRPNNNTTDDDdNNTTDDDdNnRRRrrq
  ...rrrrnNNTwDDDDdNTwDDDDdnnrrrqq
  .....nnnnnwwwwwvvnwwwwwvvnnn
`);

// ════════════ 动作部件 · 3/4 面（远臂朝画面左伸） ════════════
// 指人：手臂平伸，宽袖垂在下面，食指伸直
parts.armRQ_point1 = [
  '27:14 LL', '28:6 ORLLLLLLLM', '29:6 ORLLMMMMMMG', '30:6 ORMMMMMMMMG', '31:6 RrMMMMMMMGg',
  '32:6 RrGMMMMMMGg', '33:6 rq.GMMMMGGg', '34:9 GGMMGgg', '35:10 GGgg', '36:11 gg',
];
parts.handRQ_point1 = G(0, 27, `
  ...HS.
  HHSSSs
  ..SmSs
  ..Smss
  ...ss.
`);
parts.armRQ_point0 = [
  '27:14 LL', '28:13 LLL', ...rep(29, 31, '12 LLMG'), '32:9 ORLLLMG', '33:9 ORLMMMMG', '34:9 RrMMMMGg', '35:9 rqGMMGGg', '36:11 GGGgg', '37:12 gg',
];
parts.handRQ_point0 = shift(parts.handRQ_point1, 3, 4);
// 按碑：手臂往前伸，掌心平贴在前面（画面左）的碑上
parts.armRQ_press1 = [
  '27:14 LL', '28:7 ORLLLLLLLM', '29:7 ORLLMMMMMMG', '30:7 ORMMMMMMMMG', '31:7 RrMMMMMMMGg',
  '32:7 RrGMMMMMMGg', '33:7 rq.GMMMMGGg', '34:10 GGMMGgg', '35:11 GGgg', '36:12 gg',
];
parts.handRQ_press1 = G(3, 24, `
  .S..
  .SS.
  SSSs
  SSSs
  HSSs
  HSSSs
  HSSSs
  .SSss
  ..ss.
`);
parts.armRQ_press0 = shift(parts.armRQ_point0, 0, 0);
parts.handRQ_press0 = G(6, 30, `
  .SS..
  HSSs.
  HSSSs
  HSmSs
  .Sss.
`);

// ════════════ 倒地：整个侧身像素旋转 90°（无损），仰面躺着、头在右 ════════════
// 旋转是整格的，不会糊；光从左上变成从上方，正好是躺着时受光的那面。
function rotCW(partsList, srcBottom, srcLeft, ox, oy, Wd, Hd) {
  const px = new Map();
  for (const part of partsList) for (const line of part) {
    const m = /^(\d+):(.*)$/.exec(line); const y = +m[1];
    for (const seg of m[2].split('|')) {
      const mm = /^\s*(-?\d+)\s(.*)$/.exec(seg), x0 = +mm[1];
      for (let i = 0; i < mm[2].length; i++) {
        const ch = mm[2][i]; if (ch === '.' || ch === ' ') continue;
        const nx = ox + (srcBottom - y), ny = oy + (x0 + i - srcLeft);
        if (nx < 0 || ny < 0 || nx >= Wd || ny >= Hd) continue;
        if (ch === '_') px.delete(`${nx},${ny}`); else px.set(`${nx},${ny}`, ch);
      }
    }
  }
  const out = [];
  for (const [k, ch] of px) { const [x, y] = k.split(',').map(Number); out.push(`${y}:${x} ${ch}`); }
  return out;
}

// ════════════ 表情 ════════════
// 每个朝向一组脸块，盖在头上（帧的 faceDx/faceDy 跟着头一起动）。眼睛：2×2 深色瞳 + 左上 1 格高光 + 外眼角睫毛。
// F：x17..30、y15..22。眉 4 格粗直眉；不画腮红。
const FF = {
  neutral: `
    BbbbbSSSSbbbbB
    BHSSSSSSSSSSsB
    HSBebSSSSebBSs
    HSSbbSSSSbbSSs
    HSSSSSSsSSSSss
    HSSSSSSsSSSSss
    SSSSSSmmSSSSss
    .SSSSSSSSSSss.`,
  serious: `
    BHSSSSSSSSSSsB
    BbbbbSSSSbbbbB
    HSbbbSSSSbbbSs
    HSSbbSSSSbbSSs
    HSSSSSSsSSSSss
    HSSSSSSsSSSSss
    SSSSSmmmmSSSss
    .SSSSSSSSSSss.`,
  smirk: `
    BHSSSSSSSbbbbB
    BbbbbSSSSSSSsB
    HSBbbSSSSebBSs
    HSSbbSSSSbbSSs
    HSSSSSSsSSSSss
    HSSSSSSsSmSSss
    SSSSSSmmmSSSss
    .SSSSSSSSSSss.`,
  shock: `
    BHbbbSSSSbbbsB
    BHSSSSSSSSSSsB
    HSebeSSSSebeSs
    HSpbpSSSSpbpSs
    HSSSSSSsSSSSss
    HSSSSSSsSSSSss
    SSSSSsxxsSSSss
    .SSSSSxxSSSss.`,
  sad: `
    BHSSbbSSbbSSsB
    BbbbSSSSSSbbbB
    HSBbbSSSSbbBSs
    HSSbbSSSSbbSSs
    HSSSSSSsSSSSss
    HSSSSSSsSSSSss
    SSSSSSmmSSSSss
    .SSSSmSSmSSss.`,
  angry: `
    BbbSSSSSSSSbbB
    BHSbbbSSbbbSsB
    HSbbbSSSSbbbSs
    HSSbbSSSSbbSSs
    HSSSSSSsSSSSss
    HSSSSSSsSSSSss
    SSSSSmWWmSSSss
    .SSSSSmmSSSss.`,
  determined: `
    BbbbbSSSSbbbbB
    BHSSbSSSSbSSsB
    HSBebSSSSebBSs
    HSSbbSSSSbbSSs
    HSSSSSSsSSSSss
    HSSSSSSsSSSSss
    SSSSSmmmmSSSss
    .SSSSSSSSSSss.`,
  // 打坐专用：闭眼
  calm: `
    BbbbbSSSSbbbbB
    BHSSSSSSSSSSsB
    HSSSSSSSSSSSSs
    HSbbbSSSSbbbSs
    HSSSSSSsSSSSss
    HSSSSSSsSSSSss
    SSSSSSmmSSSSss
    .SSSSSSSSSSss.`,
};
// Q：x17..26、y15..22。远眼 2 格，近眼 3 格（瞳 + 睫毛）。
const FQ = {
  neutral: `
    HbbSSbbbbB
    HSSSSSSSSB
    HebSSebBSs
    SbbSSbbSSs
    SSSsSSSSSs
    SSssSSSSSs
    SSmmSSSSSs
    .SSSSSss..`,
  serious: `
    HSSSSSSSSB
    HbbSSbbbbB
    HbbSSbbbSs
    SbbSSbbSSs
    SSSsSSSSSs
    SSssSSSSSs
    SmmmSSSSSs
    .SSSSSss..`,
  smirk: `
    HSSSSbbbbB
    HbbSSSSSSB
    HbbSSebBSs
    SbbSSbbSSs
    SSSsSSSSSs
    SSssSmSSSs
    SSmmmSSSSs
    .SSSSSss..`,
  shock: `
    HbbSSbbbSB
    HSSSSSSSSB
    HebSSebeSs
    SpbSSpbpSs
    SSSsSSSSSs
    SSssSSSSSs
    SSxxSSSSSs
    .SxxSSss..`,
  sad: `
    HSbSSbbSSB
    HbSSSSSbbB
    HbbSSbbBSs
    SbbSSbbSSs
    SSSsSSSSSs
    SSssSSSSSs
    SSmmSSSSSs
    .mSSmSss..`,
  angry: `
    HbSSSSSbbB
    HSbbSbbbSB
    HbbSSbbbSs
    SbbSSbbSSs
    SSSsSSSSSs
    SSssSSSSSs
    SmWWmSSSSs
    .SmmSSss..`,
  determined: `
    HbbSSbbbbB
    HSbSSbSSSB
    HebSSebBSs
    SbbSSbbSSs
    SSSsSSSSSs
    SSssSSSSSs
    SmmmSSSSSs
    .SSSSSss..`,
};
// S：x17..22、y15..22（侧脸只有一只眼，嘴在前沿）。
const FS = {
  neutral: ['HbbbSS', 'HSSSSS', 'SebSSS', 'SbbSSS', 'SSSSSS', 'sSSSSS', 'SmSSSs', 'SSSSss'],
  serious: ['HSSSSS', 'HbbbSS', 'SbbSSS', 'SbbSSS', 'SSSSSS', 'sSSSSS', 'SmSSSs', 'SSSSss'],
  smirk: ['HSbbSS', 'HbSSSS', 'SbbSSS', 'SbbSSS', 'SSSSSS', 'sSmSSS', 'SmSSSs', 'SSSSss'],
  shock: ['HbbbSS', 'HSSSSS', 'SebSSS', 'SpbSSS', 'SSSSSS', 'sSSSSS', 'xxSSSs', 'xSSSss'],
  sad: ['HSSbSS', 'HbbSSS', 'SbbSSS', 'SbbSSS', 'SSSSSS', 'sSSSSS', 'SmSSSs', 'mSSSss'],
  angry: ['HSbbbS', 'HbbSSS', 'SbbSSS', 'SbbSSS', 'SSSSSS', 'sSSSSS', 'SxSSSs', 'SmSSss'],
  determined: ['HbbbSS', 'HSbSSS', 'SebSSS', 'SbbSSS', 'SSSSSS', 'sSSSSS', 'SmSSSs', 'SmSSss'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(17, 15, v); FACES.F.talk[k] = ['21:22 mxxm', '22:23 xx']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(17, 15, v); FACES.Q.talk[k] = ['21:18 mxxm', '22:19 xx']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(17, 15, v.join('\n')); FACES.S.talk[k] = ['21:17 xx', '22:17 mS']; }
// 头部底图的脸换成 neutral（不带表情版本的帧直接用）
const bake = (head, face) => [...head, ...face];
parts.headF = bake(parts.headF, FACES.F.set.neutral);
parts.headQ = bake(parts.headQ, FACES.Q.set.neutral);
parts.headS = bake(parts.headS, FACES.S.set.neutral);

// ════════════ v3 明暗：袍子重排成大块亮面 / 中间 / 暗面，再手放横褶、斜褶 ════════════
// 规则见 tools/sprite_parts_xiaoyan_common.js 的 relight / marks。光从左上：左边亮面约 1/3，肩顶最亮，右边暗面，最右 1 格最暗。
const ROBE = 'lLMGg';
const hasRobe = (p) => [...C.toMap(p).values()].some((c) => ROBE.includes(c));
// 手画的弯胳膊、抱臂、看戒指：形状横竖混着，不按行重排，只补上沿亮边
const KEEP = new Set(['armsX', 'armRF_ring', 'armLF_touch', 'armS_runF', 'armS_runB', 'armS_recover', 'armS_pull', 'farFist_runF', 'farFist_runB', 'farFist_hip', 'farHand_back']);
// 横着的胳膊：按列分档（上沿亮、下沿暗）
const AXIS_Y = new Set(['armS_palm', 'armS_thrust', 'armRQ_point1', 'armRQ_press1', 'farGuard']);
for (const [n, p] of Object.entries(parts)) {
  if (!Array.isArray(p) || !hasRobe(p)) continue;
  if (KEEP.has(n)) { parts[n] = C.rim(p, ROBE); continue; }
  const o = {};
  if (/^(body[FQBS]|upper[FQS]$)/.test(n)) Object.assign(o, { hi: [[24, 28, 0.38], [29, 31, 0.18]], row: (y) => (y === 44 || y === 45 ? 1 : 0) });
  else if (/^skirtS_/.test(n)) Object.assign(o, { lit: 0.36, dark: 0.26 });
  else if (/^(arm|far|hand)/.test(n)) Object.assign(o, { lit: 0.42, dark: 0.3, hi: [[25, 31, 0.6]] });
  else if (n === 'legsSit') Object.assign(o, { hi: [[79, 81, 0.5]] });
  if (/^(armLF|armLQ|far)/.test(n)) o.shift = 1;
  if (AXIS_Y.has(n)) o.axis = 'y';
  parts[n] = C.relight(p, ROBE, o);
}
// 褶：[x0, y0, x1, y1, 亮边方向]。横褶在腰带上方（袍子在腰带上鼓出来）、袖肘、膝；斜褶从腰带往下摆散开、从腋下拉向腰结
// 斜褶只压暗一条线（不加亮边，免得一道道像划痕）；横褶在上沿加亮，读成鼓出来的布
const FOLD_SKIRT_F = [[28, 58, 30, 76, null], [17, 60, 15, 72, null]];
const FOLD_F = C.creases([31, 30, 27, 37, null], [24, 39, 30, 39, 'U'], [27, 45, 31, 58, null], ...FOLD_SKIRT_F);
const FOLD_B = C.creases([20, 30, 23, 37, null], [29, 30, 26, 37, null], [18, 39, 30, 39, 'U'], [27, 45, 30, 58, null], ...FOLD_SKIRT_F);
const FOLD_S = C.creases([26, 30, 27, 36, null], [18, 39, 28, 39, 'U'], [25, 45, 27, 57, null]);
const FOLD_SK = C.creases([26, 59, 29, 76, null], [19, 60, 17, 72, null]);
const FOLD_RUN = C.creases([24, 59, 31, 77, null], [29, 61, 36, 76, null]);
const FOLD_LUNGE = C.creases([26, 59, 33, 77, null], [19, 60, 14, 74, null]);
const FOLD_ARM_R = C.creases([11, 39, 14, 41, 'U'], [10, 46, 13, 47, 'U']);
const FOLD_ARM_L = C.creases([36, 39, 33, 41, 'U'], [37, 46, 34, 47, 'U']);
const FOLD_ARM_S = C.creases([20, 39, 23, 41, 'U'], [24, 45, 21, 46, 'U']);
const fold = (n, f) => { parts[n] = C.marks(parts[n], ROBE, f); };
fold('bodyF', FOLD_F); fold('bodyQ', shift(FOLD_F, -1)); fold('bodyB', FOLD_B); fold('bodyS', FOLD_S); fold('upperS', FOLD_S);
for (const k of ['mid', 'wide', 'pass']) fold('skirtS_' + k, FOLD_SK);
fold('skirtS_runA', FOLD_RUN); fold('skirtS_runB', FOLD_RUN); fold('skirtS_lunge', FOLD_LUNGE);
for (const n of ['armRF', 'armRF_half']) fold(n, FOLD_ARM_R);
for (const n of ['armLF', 'armLF_half']) fold(n, FOLD_ARM_L);
fold('armRQ', FOLD_ARM_R); fold('armLQ', shift(FOLD_ARM_L, -1));
fold('armS', FOLD_ARM_S);
fold('armS_fwd', C.creases([16, 38, 19, 40, 'U'], [15, 43, 18, 44, 'U']));
fold('armS_back', C.creases([24, 37, 27, 38, 'U'], [25, 43, 28, 44, 'U']));
fold('armRF_up', C.creases([12, 33, 15, 34, 'U'], [12, 38, 16, 40, 'U']));
fold('armLF_up', C.creases([35, 33, 32, 34, 'U'], [35, 38, 31, 40, 'U']));
fold('legsSit', C.creases([10, 84, 20, 87, 'U'], [37, 84, 28, 87, 'U'], [16, 80, 22, 82, 'U'], [30, 80, 26, 82, 'U']));
fold('armsSit', C.creases([12, 64, 15, 66, 'U'], [35, 64, 32, 66, 'U']));

// ════════════ 帧 ════════════
// fr()：头图层（p 以 head 开头）的 dx/dy 自动传给表情，脸跟着头走。
const fr = (view, layers, o = {}) => {
  const h = layers.find((L) => /^head/.test(L.p)) || {};
  return Object.assign({ view, layers, faces: view !== 'B', faceDx: h.dx || 0, faceDy: h.dy || 0 }, o);
};
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const LABELS = {};
const frames = {};
const upperF = rows(parts.bodyF, 24, 43), lowerF = rows(parts.bodyF, 44, 92);
parts.upperF = upperF; parts.lowerF = lowerF;
parts.upperQ = rows(parts.bodyQ, 24, 43); parts.lowerQ = rows(parts.bodyQ, 44, 92);

// ── idle 四向 ──
frames.idleF = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), L('headF'), L('armRF', 0, 0, true), L('handRF'), L('armLF', 0, 0, true), L('handLF')], { talk: true });
frames.idleQ = fr('Q', [L('armRQ'), L('handRQ'), L('bodyQ'), L('slitQ'), L('knotQ', 0, 0, true), L('headQ'), L('armLQ', 0, 0, true), L('handLQ')], { talk: true });
frames.idleS = fr('S', [L('liningS_mid'), L('legSfar2', 1), L('legS2'), L('skirtS_mid'), L('upperS'), L('knotS', 0, 0, true), L('headS'), L('armS', 0, 0, true), L('handS')], { talk: true });
frames.idleB = fr('B', [L('legsF'), L('bodyB'), L('headB'), L('armRF', 0, 0, true), L('handRF'), L('armLF', 0, 0, true), L('handLF')]);
Object.assign(LABELS, { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧', idleB: '站·背' });

// ── 走路 S（6 帧）：腿 6 相位，远腿差半个周期；袍摆随步幅开合；手臂和腿反向摆；身体上下起伏 ──
const WALK_BOB = [0, 1, -1, 0, 1, -1], WALK_SK = ['wide', 'mid', 'pass', 'wide', 'mid', 'pass'];
const WALK_ARM = ['back', 'back', '', 'fwd', 'fwd', ''];
for (let k = 0; k < 6; k++) {
  const b = WALK_BOB[k], a = WALK_ARM[k], sk = WALK_SK[k];
  const Ls = [];
  if (a === 'back') Ls.push(L('farHand_fwd', 0, b)); if (a === 'fwd') Ls.push(L('farHand_back', 0, b));
  Ls.push(L('liningS_' + sk, 0, b), L('legSfar' + ((k + 3) % 6), 1), L('legS' + k), L('skirtS_' + sk, 0, b), L('upperS', 0, b), L('knotS', 0, b, true), L('headS', 0, b));
  Ls.push(L(a ? 'armS_' + a : 'armS', 0, b, true), L(a ? 'handS_' + a : 'handS', 0, b));
  frames['walkS' + k] = fr('S', Ls, { exprs: ['neutral', 'serious', 'determined'] });
  LABELS['walkS' + k] = '走' + (k + 1);
}

// ── 跑步 S（6 帧）：上身绕胯整块前倾 11°（肩线、腰带一起斜，不是按行错位），袍摆往后飘，屈肘摆臂，风吹头发 ──
// 头和两臂跟着肩膀整块平移：脖子 (-6,+1)，肩 (-6,+1)
const RUN_BOB = [1, 0, -2, 1, 0, -2], RUN_SK = ['runA', 'runB', 'runA', 'runB', 'runA', 'runB'];
const RUN_DEG = -11;
parts.upperS_run = C.clean(C.rotate(parts.upperS, 24, 57, RUN_DEG));
parts.knotS_run = C.clean(C.rotate(parts.knotS, 24, 57, RUN_DEG));
// 袖子跟上身一起转（摆臂角度相对身体不变），拳不转、只跟着位置走
for (const n of ['armS_runF', 'armS_runB']) parts[n + '_l'] = C.clean(C.rotate(parts[n], 24, 57, RUN_DEG));
for (const n of ['fistS_runF', 'fistS_runB', 'farFist_runF', 'farFist_runB']) parts[n + '_l'] = C.follow(parts[n], 24, 57, RUN_DEG);
for (let k = 0; k < 6; k++) {
  const b = RUN_BOB[k], fwd = k >= 3;
  frames['runS' + k] = fr('S', [
    L(fwd ? 'farFist_runB_l' : 'farFist_runF_l', 0, b),
    L('liningS_' + RUN_SK[k], 0, b), L('rlegSfar' + ((k + 3) % 6), 1), L('rlegS' + k), L('skirtS_' + RUN_SK[k], 0, b),
    L('upperS_run', 0, b), L('knotS_run', 0, b, true), L('headS_wind', -6, b + 1),
    L(fwd ? 'armS_runF_l' : 'armS_runB_l', 0, b, true), L(fwd ? 'fistS_runF_l' : 'fistS_runB_l', 0, b),
  ], { exprs: ['determined', 'serious', 'angry'] });
  LABELS['runS' + k] = '跑' + (k + 1);
}

// ── 打坐 F（3 帧）：上身整体下移 32 行坐到盘腿上；呼吸：吸气时肩和头抬 1 格 ──
const SIT = 35;
for (let k = 0; k < 3; k++) {
  const up = [0, -1, -1][k], hd = [0, -1, -2][k];
  frames['sitF' + k] = fr('F', [L('legsSit'), L('upperF', 0, SIT + up), L('knotF', 0, SIT + up, true), L('headF', 0, SIT + hd), L('armsSit', 0, up + 3, true), L('handsSit', 0, up + 3)],
    { exprs: ['calm', 'determined', 'neutral'] });
  LABELS['sitF' + k] = '打坐' + (k + 1);
}

// ── 出掌 S（4 帧）：蓄力后拉 → 前冲 → 出掌定格 → 收势 ──
// 前倾 / 后仰都绕胯 (24,57) 整块转；手臂跟着肩膀平移，不再逐行错位
const lean = (n, deg) => C.clean(C.rotate(parts[n], 24, 57, deg));
parts.upperS_back2 = lean('upperS', 4);
parts.knotS_back2 = lean('knotS', 4);
parts.upperS_lean3 = lean('upperS', -6); parts.knotS_lean3 = lean('knotS', -6);
parts.upperS_lean4 = lean('upperS', -7); parts.knotS_lean4 = lean('knotS', -7);
for (const n of ['armS_pull', 'palmS_pull']) parts[n + '_b'] = shift(parts[n], 2, 0);
for (const n of ['armS_thrust', 'palmS_half']) parts[n + '_l'] = shift(parts[n], -2, 0);
for (const n of ['armS_palm', 'palmS']) parts[n + '_l'] = shift(parts[n], -3, 0);
frames.palmS0 = fr('S', [L('farGuard', 0, 2), L('liningS_wide', 0, 2), L('legSfar3', 2), L('legS1', -1), L('skirtS_wide', 0, 2), L('upperS_back2', 0, 2), L('knotS_back2', 0, 2, true),
  L('headS', 2, 2), L('armS_pull2', 1, 2, true), L('palmS_pull2', 1, 2)], { exprs: ['determined', 'serious', 'angry'] });
frames.palmS1 = fr('S', [L('farFist_hip', -2, 1), L('liningS_lunge', -2, 1), L('legSfar3', 3), L('rlegS0', 0), L('skirtS_lunge', -2, 1), L('upperS_lean3', -2, 1), L('knotS_lean3', -2, 1, true),
  L('headS_wind', -5, 1), L('armS_thrust_l', -2, 1, true), L('palmS_half_l', -2, 1)], { exprs: ['determined', 'angry'], w: 60, ox: 12, foot: [36, 94] });
frames.palmS2 = fr('S', [L('farFist_hip', -3, 2), L('liningS_lunge', -3, 2), L('legSfar3', 3), L('rlegS0', -1), L('skirtS_lunge', -3, 2), L('upperS_lean4', -3, 2), L('knotS_lean4', -3, 2, true),
  L('headS_wind', -7, 2), L('armS_palm_l', -3, 2, true), L('palmS_l', -3, 2)], { exprs: ['angry', 'determined'], w: 60, ox: 12, foot: [36, 94] });
frames.palmS3 = fr('S', [L('liningS_mid'), L('legSfar2', 1), L('legS1'), L('skirtS_mid'), L('upperS'), L('knotS', 0, 0, true), L('headS'), L('armS_recover', 0, 0, true), L('handS_flat')],
  { exprs: ['determined', 'serious'] });
Object.assign(LABELS, { palmS0: '出掌·蓄力', palmS1: '出掌·前冲', palmS2: '出掌·定格', palmS3: '出掌·收势' });

// ── 被击后仰 + 倒地（3 帧）──
// 被击：上身绕胯往后（画面右）整块仰 14°，头再往后甩；双手被带得往前（跟着肩膀平移 +7）
parts.upperS_hit1 = lean('upperS', 14);
parts.knotS_h1 = lean('knotS', 14);
parts.armS_thrust_h1 = shift(parts.armS_thrust, 7, 0);
parts.palmS_half_h1 = shift(parts.palmS_half, 7, 0);
// 腰桥：上身转了以后前腰和袍摆之间会缺一块，垫一段没转的腰（被上身盖住，只补缺口）
parts.waistS = rows(parts.upperS, 50, 57);
frames.hitS0 = fr('S', [L('liningS_mid'), L('legSfar2', 3), L('legS0', 2), L('skirtS_mid', 1), L('waistS', 1), L('upperS_hit1', 1), L('knotS_h1', 1, 0, true), L('headS', 10, 2),
  L('armS_thrust_h1', 1, 0, true), L('palmS_half_h1', 1, 0)], { exprs: ['shock', 'angry'] });
// 倒下：分两节转，不再是一整块斜板。腿和下摆绕脚跟 (24,92) 往后倒 16°（站着的脚脚尖翘起），
// 上身绕胯再多仰到 34°、背弓起来；两条袖子被甩向前上方，手掌张开；头往后甩。
{
  const T1 = 16, T2 = 34, hip = [24 + 35 * Math.sin(T1 * Math.PI / 180), 92 - 35 * Math.cos(T1 * Math.PI / 180)];
  const low = (n) => C.clean(C.rotate(parts[n], 24, 92, T1));
  const up = (n) => C.clean(C.rotate(parts[n], 24, 57, T2, hip[0] - 24, hip[1] - 57));
  for (const n of ['liningS_mid', 'legSfar2', 'rlegS4', 'skirtS_mid', 'waistS']) parts[n + '_h2'] = low(n);
  for (const n of ['upperS', 'knotS']) parts[n + '_h2'] = up(n);
  // 两条宽袖从肩 (48,33) 甩向前方（画面左），近臂低、远臂高；袖口暗红，手掌张开朝前
  const hand = G(27, 30, `
    .S.S...
    .SmSmS.
    HSmSmSs
    HSSSSSs
    HSSSSSs
    .SSSSs.
    ..Sss..`);
  parts.armS_thrust_h2 = [...C.tube([[48, 33], [41, 37], [35, 36.5]], [3, 2.6, 2.8], 'lLMG'), ...C.tube([[36, 36.5], [34.6, 36.5]], 3, 'ORrq')];
  parts.palmS_half_h2 = hand;
  parts.farArm_h2 = far([...C.tube([[46, 31], [41, 29], [36, 26]], [2.6, 2.4, 2.6], 'LMGg'), ...C.tube([[37, 26], [35.6, 25.4]], 2.7, 'ORrq')]);
  parts.farPalm_h2 = far(shift(hand, 2, -9));
}
frames.hitS1 = fr('S', [L('farPalm_h2'), L('farArm_h2'), L('liningS_mid_h2'), L('legSfar2_h2', 1), L('rlegS4_h2'), L('skirtS_mid_h2'), L('waistS_h2'), L('upperS_h2'), L('knotS_h2', 0, 0, true), L('headS', 27, 6),
  L('palmS_half_h2'), L('armS_thrust_h2', 0, 0, true)], { w: 64, exprs: ['shock'] });Object.assign(LABELS, { hitS0: '被击后仰', hitS1: '倒下', fallS: '倒地' });

// ── 震惊 F/Q（3 帧）：缩肩抬手 → 后仰、手张开到胸前 → 手落下僵住、冒汗 ──
parts.sweatF = ['13:32 W', '14:32 Ww', '15:32 ww'];
parts.sweatQ = shift(parts.sweatF, -3);
frames.shockF0 = fr('F', [L('bodyF', 0, 0), L('slitF'), L('knotF', 0, 0, true), L('headF', 0, 1), L('armRF_up', 0, 1, true), L('handRF_open', 0, 1), L('armLF_up', 0, 1, true), L('handLF_open', 0, 1)], { exprs: ['shock', 'serious'] });
frames.shockF1 = fr('F', [L('bodyF', 0, 0), L('slitF'), L('knotF', 0, 0, true), L('headF', 0, -1), L('armRF_up', 0, -2, true), L('handRF_open', 0, -2), L('armLF_up', 0, -2, true), L('handLF_open', 0, -2)], { exprs: ['shock', 'serious'] });
frames.shockF2 = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), L('headF'), L('sweatF'), L('armRF_half', 0, 0, true), L('handRF_half'), L('armLF_half', 0, 0, true), L('handLF_half')], { exprs: ['shock', 'serious'] });
frames.shockQ0 = fr('Q', [L('armRQ'), L('handRQ'), L('bodyQ'), L('slitQ'), L('knotQ', 0, 0, true), L('headQ', 0, 1), L('armLF_up', -1, 1, true), L('handLF_open', -1, 1)], { exprs: ['shock', 'serious'] });
frames.shockQ1 = fr('Q', [L('bodyQ'), L('slitQ'), L('knotQ', 0, 0, true), L('headQ', 1, -1), L('armRF_up', 0, -2, true), L('handRF_open', 0, -2), L('armLF_up', -1, -2, true), L('handLF_open', -1, -2)], { exprs: ['shock', 'serious'] });
frames.shockQ2 = fr('Q', [L('armRQ'), L('handRQ'), L('bodyQ'), L('slitQ'), L('knotQ', 0, 0, true), L('headQ'), L('sweatQ'), L('armLF_half', -1, 0, true), L('handLF_half', -1, 0)], { exprs: ['shock', 'serious'] });
for (let k = 0; k < 3; k++) { LABELS['shockF' + k] = '震惊·正' + (k + 1); LABELS['shockQ' + k] = '震惊·斜' + (k + 1); }

// ── 握拳低头 F（2 帧）──
frames.fistF0 = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), L('headF', 0, 1), L('armRF', 0, 0, true), L('fistRF'), L('armLF', 0, 0, true), L('fistLF')], { exprs: ['sad', 'angry', 'determined'] });
frames.fistF1 = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), L('headF', 0, 2), L('armRF', -1, -2, true), L('fistRF', -1, -2), L('armLF', 1, -2, true), L('fistLF', 1, -2)], { exprs: ['angry', 'sad', 'determined'] });
Object.assign(LABELS, { fistF0: '握拳低头1', fistF1: '握拳低头2' });

// ── 抱臂 F/Q ──
frames.crossF = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), L('headF'), L('armsX', 0, 0, true)], { exprs: ['smirk', 'neutral', 'serious'] });
frames.crossQ = fr('Q', [L('bodyQ'), L('slitQ'), L('knotQ', 0, 0, true), L('headQ'), L('armsX', -1, 0, true)], { exprs: ['smirk', 'neutral', 'serious'] });
Object.assign(LABELS, { crossF: '抱臂·正', crossQ: '抱臂·斜' });

// ── 指人 Q（2 帧）、按碑 Q（2 帧）──
const qBase = (armP, handP, hdx = 0, hdy = 0) => [L(armP, 0, 0, false), L(handP), L('bodyQ'), L('slitQ'), L('knotQ', 0, 0, true), L('headQ', hdx, hdy), L('armLQ', 0, 0, true), L('handLQ')];
frames.pointQ0 = fr('Q', qBase('armRQ_point0', 'handRQ_point0'), { exprs: ['angry', 'smirk', 'determined'] });
frames.pointQ1 = fr('Q', qBase('armRQ_point1', 'handRQ_point1'), { exprs: ['angry', 'smirk', 'determined'] });
frames.pressQ0 = fr('Q', qBase('armRQ_press0', 'handRQ_press0'), { exprs: ['serious', 'neutral', 'shock'] });
frames.pressQ1 = fr('Q', qBase('armRQ_press1', 'handRQ_press1', -1, 1), { exprs: ['serious', 'neutral', 'shock'] });
Object.assign(LABELS, { pointQ0: '指人1', pointQ1: '指人2', pressQ0: '按碑1', pressQ1: '按碑2' });

// ── 低头看戒指 F（2 帧）──
frames.ringF0 = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), L('headF', 0, 1), L('armLF', 0, 0, true), L('handLF'), L('armRF_ring', 0, 0, true), L('handRF_ring')], { exprs: ['serious', 'neutral', 'sad'] });
frames.ringF1 = fr('F', [L('bodyF'), L('slitF'), L('knotF', 0, 0, true), L('headF', 0, 2), L('armRF_ring', 0, -1, true), L('handRF_ring', 0, -1), L('armLF_touch', 0, -1, true), L('handLF_touch', 0, -1)], { exprs: ['serious', 'neutral', 'sad'] });
Object.assign(LABELS, { ringF0: '看戒指1', ringF1: '看戒指2' });

// ── 倒地（宽帧 96，像素旋转）──
{
  const faceRows = FACES.S.set.shock;
  const src = [parts.liningS_pass, parts.legSfar2.map((l) => l), shift(parts.legS2, 0, 0), parts.skirtS_pass, parts.upperS, parts.knotS, parts.headS, faceRows, parts.armS, parts.handS];
  parts.fallBody = rotCW(src, 92, 12, 4, 72, 96, 96);
  frames.fallS = { view: 'S', w: 96, foot: [12, 94], layers: [L('fallBody')], faces: false };
}

// ── 抱拳躬身 Q（2 帧，第 9 章「恭恭敬敬的对着老者行了拜师礼」）──
// 3/4 面朝画面左：两手抱在胸前、往前伸出躯干左轮廓。右拳（远手）在下，左掌（近手）从右边包住拳面，四指朝左上。
// 近臂（画面右）肘往外撑，小臂斜着横过胸口，宽袖在小臂下垂成兜；远臂从左肩往下，袖子在拳下面堆成一团。
parts.armBowQ_near = G(14, 26, `
  ................LG......
  ................LLGG....
  ................LLMGg...
  ................LLMMGg..
  ................LLMMGg..
  .................LLMMGg.
  .................LLMMGg.
  ORlllll..........LLMMGg.
  ORLLLLLllllll....LLMMGg.
  ORMMLLLLLLLLlllllLLMMGg.
  RrMMMMMMMLLLLLLLLLLMMMGg
  RrGMMMMMMMMMMMMMMMMMMMGg
  rqGGMMMMMMMMMMMMMMMMMGGg
  .qgGGGMMMMMMMMMMMMMMGGgg
  ...gGGGGMMMMMMMMMMMGGgg.
  ....ggGGGGGMMMMMMGGGgg..
  ......gggGGGGGGGGGggg...
  .........gggggGggg......
  ...........ggggg........
`);
// 远臂：上臂顺着躯干左沿下来（大半被手和近臂挡住），小臂朝前伸到拳下，袖口在拳下，宽袖垂成一兜
parts.armBowQ_far = G(3, 27, `
  ..........LL.
  .........LLL.
  .........LLMG
  .........LLMG
  .........LLMG
  .........LLMG
  ........LLMG.
  ........LLMG.
  ........LLMG.
  .......LLMGG.
  ......LLMMGG.
  ..ORRrLMMMGg.
  ..ORRrMMMGGg.
  ..rrqqMMGGgg.
  ..LMMGGGGGgg.
  ..MMGGGGGgg..
  ...GGGGggg...
  ....Gggg.....
  .....gg......
`);
// 两手：左掌（近手）掌背朝外、四指朝上（指缝 m），从右边包住右拳；右拳（远手）在左边露出半个，指节两道缝
parts.handsBowQ = G(4, 29, `
  .....HS...
  ....HSmS..
  ....HSmSm.
  .HS.HSmSmS
  HSSmHSmSmS
  SSSmHSSSSs
  SmSmHSSSss
  SmSmSSSss.
  .sss.sss..
`);
frames.bowQ0 = fr('Q', [L('bodyQ'), L('slitQ'), L('knotQ', 0, 0, true), L('headQ'), L('armBowQ_far', 0, 0, true), L('armBowQ_near', 0, 0, true), L('handsBowQ')],
  { exprs: ['neutral', 'serious', 'smirk'] });
// 躬身：腰带以上整块绕胯 (24,57) 往前（画面左）转 25°；头再多低 10°，绕脖子转、跟着肩膀走。袖子跟上身一起转，手只平移。
{
  const DEG = -25, rad = DEG * Math.PI / 180;
  const rot = (p) => C.clean(C.rotate(p, 24, 57, DEG));
  parts.upperQ_bow = rot(rows(parts.bodyQ, 24, 57));
  parts.knotQ_bow = rot(parts.knotQ);
  parts.armBowQ_far1 = rot(parts.armBowQ_far);
  parts.armBowQ_near1 = rot(parts.armBowQ_near);
  parts.handsBowQ1 = C.follow(parts.handsBowQ, 24, 57, DEG);
  parts.lowerQ_bow = rows(parts.bodyQ, 58, 92);
  parts.waistQ_bow = rows(parts.bodyQ, 50, 57);
  const nx = Math.round(-(24 - 57) * Math.sin(rad)), ny = Math.round(57 + (24 - 57) * Math.cos(rad) - 24);
  parts.headQ_bow = C.clean(C.rotate(parts.headQ, 24, 24, DEG - 10, nx, ny));
}
frames.bowQ1 = { view: 'Q', w: 60, ox: 12, foot: [36, 94], faces: false,
  layers: [L('lowerQ_bow'), L('slitQ'), L('waistQ_bow'), L('upperQ_bow'), L('knotQ_bow', 0, 0, true), L('headQ_bow'), L('armBowQ_far1', 0, 0, true), L('armBowQ_near1', 0, 0, true), L('handsBowQ1')] };
Object.assign(LABELS, { bowQ0: '抱拳', bowQ1: '躬身' });

const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  walk: { seq: [0, 1, 2, 3, 4, 5].map((k) => [(k + 1) / 6, 'walkS' + k]), loop: true },
  run: { seq: [0, 1, 2, 3, 4, 5].map((k) => [(k + 1) / 6, 'runS' + k]), loop: true },
  sit: { seq: [[1 / 3, 'sitF0'], [2 / 3, 'sitF1'], [1, 'sitF2']], loop: true },
  palm: { seq: [[0.25, 'palmS0'], [0.4, 'palmS1'], [0.85, 'palmS2'], [1, 'palmS3']] },
  hit: { seq: [[0.3, 'hitS0'], [0.55, 'hitS1'], [1, 'fallS']] },
  shock: { seq: [[0.25, 'shock*0'], [0.55, 'shock*1'], [1, 'shock*2']] },
  fist: { seq: [[0.5, 'fistF0'], [1, 'fistF1']] },
  cross: { seq: [[1, 'cross*']] },
  point: { seq: [[0.4, 'pointQ0'], [1, 'pointQ1']] },
  press: { seq: [[0.4, 'pressQ0'], [1, 'pressQ1']] },
  ring: { seq: [[0.5, 'ringF0'], [1, 'ringF1']] },
  bow: { seq: [[0.45, 'bowQ0'], [1, 'bowQ1']] },
};

module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE, parts, frames, ACTS, FACES, LABELS };