// 萧媚（约 14 岁，萧家族人，原著第 1 章「清纯与妩媚」）手画像素部件。帧 44 宽 × 86 高，脚底点 [22,85]。照 tools/sprite_parts_xiaoyan.js 的部件语法。
// 写法：G(x0, y0, `多行小图`) 或 "行:列 像素串|列 像素串"。'.' 透明，'_' 挖空。光从左上来。
// 材质色带（亮 → 暗，暗部换色相）：
//   粉紫衣裙 W V U u（浅粉 → 紫）  紫腰带/领边/鞋 C c t j（淡紫 → 深靛）
//   梅褐发 a h B b（高光偏粉）  皮肤 H S s m  眼 e p i（虹膜偏玫瑰褐）  唇 l  口 x  腮红 k
// 外描边和投影线由 tools/sprite_build.js 自动加：部件里只画填色和内部线。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');

const W = 44, H = 86, FOOT = [22, 85];
const PAL = {
  K: '#1e1020',
  W: '#ffe6f1', V: '#f2afcf', U: '#cc7fb0', u: '#87508c',
  C: '#d2b8f4', c: '#9a7ddb', t: '#6650aa', j: '#3b2c6a',
  a: '#a47282', h: '#6e4458', B: '#46293a', b: '#261420',
  H: '#ffe8d4', S: '#f6c6a4', s: '#d39176', m: '#97534c',
  e: '#ffffff', p: '#dccfe2', i: '#6a2e4c', x: '#6b2034', l: '#e46a86', k: '#f4a0a6',
};
const RAMPS = ['WVUu', 'Cctj', 'ahBb', 'HSsm', 'epp'];
const OUTLINE = 'K';
const DARKER = { W: 'V', V: 'U', U: 'u', u: 'u', C: 'c', c: 't', t: 'j', j: 'j', a: 'h', h: 'B', B: 'b', b: 'b', H: 'S', S: 's', s: 'm', m: 'm', l: 'm' };
const far = (part) => recolor(part, DARKER);
const parts = {};

// 斜身：pivotY 以上每 k 行往 dir 方向挪 1 格（凑近前倾）
const shear = (part, pivotY, k, dir) => part.map((l) => {
  const m = /^(\d+):(.*)$/.exec(l), y = +m[1];
  const d = y < pivotY ? Math.floor((pivotY - y) / k) * dir : 0;
  return `${y}:` + m[2].split('|').map((seg) => seg.replace(/^\s*(-?\d+)/, (a, x) => String(+x + d))).join('|');
});
const shearAt = (y, pivotY, k, dir) => (y < pivotY ? Math.floor((pivotY - y) / k) * dir : 0);
// 甩：y0 以下每 k 行往 dir 方向挪 1 格（马尾被甩出去）
const swing = (part, y0, k, dir) => part.map((l) => {
  const m = /^(\d+):(.*)$/.exec(l), y = +m[1];
  const d = y > y0 ? Math.floor((y - y0) / k) * dir : 0;
  return `${y}:` + m[2].split('|').map((seg) => seg.replace(/^\s*(-?\d+)/, (a, x) => String(+x + d))).join('|');
});

// 裙：每行给左右沿，褶线按宽度比例放；左沿受光 W，右沿 U u；最后两行紫边。
function skirt(spec, folds, hemY) {
  const out = [];
  for (const [y0, y1, xl0, xr0, xl1, xr1] of spec) for (let y = y0; y <= y1; y++) {
    const f = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
    const xl = Math.round(xl0 + ((xl1 ?? xl0) - xl0) * f), xr = Math.round(xr0 + ((xr1 ?? xr0) - xr0) * f);
    const w = xr - xl + 1, a = Array(w).fill('V');
    a[0] = 'W'; if (w > 6) a[1] = 'W';
    a[w - 1] = 'u'; a[w - 2] = 'U';
    for (const fr of folds) {
      const i = Math.round(fr * (w - 1));
      if (i > 1 && i < w - 2) { a[i] = 'U'; if (y > hemY - 12 && a[i - 1] === 'V') a[i - 1] = 'W'; }
    }
    if (w > 8) a[w - 3] = a[w - 3] === 'W' ? 'V' : 'U';
    if (y === hemY - 1) for (let i = 0; i < w; i++) a[i] = i < w * 0.45 ? 'C' : i < w - 2 ? 'c' : 't';
    if (y === hemY) for (let i = 0; i < w; i++) a[i] = i < w - 3 ? 't' : 'j';
    out.push(`${y}:${xl} ${a.join('')}`);
  }
  return out;
}

// ════════════ 头 ════════════
// F：双马尾扎在头两侧偏上，紫发带打成小蝴蝶结；斜刘海往右扫（左边长、右边露额头）；脸圆一点、下巴小。
parts.headF = G(13, 1, `
  ......BBBBBb......
  ....hBBBBBBBBb....
  ...haaBBBBBBBBb...
  ..haaahBBBBBBBBb..
  .haahhBBBBBBBBBBb.
  .hahBhaaaahBBBBBb.
  hahBBBBBBBBBBBBBBb
  hahBBBBBBBBBBBBBBb
  hhBBBBhBBBBBBBBBBb
  hBBBBhBBBBBBhBBBBb
  hBBBhBBBBBBhSBBBBb
  hBBhSBBBBBhSSSBBBb
  hBBSSSBBBhSSSSSBBb
  hBSSSSSSSSSSSSSSBb
  hBSSSSSSSSSSSSSSBb
  hBSSSSSSSSSSSSSsBb
  .BSSSSSSSSSSSSSsB.
  .BSSSSSSSSSSSSSsB.
  .BsSSSSSSSSSSSssB.
  ..hSSSSSSSSSSssB..
  .....ssSSSSss.....
`);
// 双马尾（正面，画在头后面）：从头两侧垂到胸口，发梢往外卷一下
parts.tailLF = G(8, 6, `
  ..hBB.
  .haBBb
  .haBBb
  haBBBb
  haBBBb
  haBBb.
  haBBb.
  hBBBb.
  .hBBb.
  .hBBBb
  .haBBb
  ..hBBb
  ..hBBb
  ..haBb
  ..hBBb
  .haBBb
  .hBBb.
  hBBBb.
  hBBb..
  hBBb..
  .hBb..
  .hBBb.
  ..hBb.
  ..hBb.
  ...Bb.
  ...b..
`);
parts.tailRF = recolor(mirror(parts.tailLF, W), { a: 'h', h: 'B' });
// 发带蝴蝶结（盖在头上）
parts.bowsF = ['5:11 CcC|31 cCc', '6:10 CcBcC|30 ctBct', '7:11 c.c|31 t.t'];

// Q：脸朝画面左，近侧马尾在右耳后，远侧马尾大半被头挡住
parts.headQ = G(13, 1, `
  .......BBBBb......
  .....hBBBBBBBb....
  ....haaBBBBBBBb...
  ...haaahBBBBBBBb..
  ..haahhBBBBBBBBBb.
  .hahBhaaaahBBBBBBb
  .ahBBBBBBBBBBBBBBb
  hahBBBBBBBBBBBBBBb
  hhBBBhBBBBBBBBBBBb
  hBBBhBBBBBhBBBBBBb
  hBBhBBBBBhSBBBBBBb
  BBhSBBBBhSSSBBBBBb
  .BSSSBBBhSSSShBBBb
  .SSSSSSSSSSShBBBBb
  .SSSSSSSSSSShBBBBb
  .SSSSSSSSSSShBBBb.
  .SSSSSSSSSSsBhBB..
  SSSSSSSSSSSsBhB...
  .SSSSSSSSSssBB....
  ..SSSSSSSssBb.....
  ...ssSSSss........
`);
parts.tailNQ = shift(parts.tailRF, -1, 0);
parts.tailFQ = far(rows(shift(parts.tailLF, 1, 1), 7, 30));
parts.bowsQ = ['5:29 cCc', '6:28 ctBct', '7:29 t.t'];

// S：侧脸朝左，近侧马尾扎在后脑上方，垂到背
parts.headS = G(13, 1, `
  ........BBBBb.....
  ......hBBBBBBBb...
  .....haaBBBBBBBb..
  ....haaahBBBBBBBb.
  ...haahhBBBBBBBBb.
  ..hahBhaaaahBBBBBb
  ..ahBBBBBBBBBBBBBb
  .hahBBBBBBBBBBBBBb
  .hhBBBBhBBBBBBBBBb
  .hBBBBhBBBBBBBBBBb
  .BBBBhBBBBBBBBBBBb
  .BBBhSBBBBBBBBBBb.
  .BSSSSSSBBBBBBBBb.
  .SSSSSSShBBBBBBBb.
  .SSSSSSShBBBBBBb..
  SSSSSSSShBBBBBb...
  .SSSSSSSsBBBBb....
  .SSSSSSSsBBBb.....
  ..SSSSSssBBb......
  ..SSSSss.b........
  ...sssss..........
`);
parts.tailS = ['6:27 hBBb', '7:27 haBBb', ...rep(8, 12, '28 haBBb'), ...rep(13, 17, '29 hBBb'), ...rep(18, 22, '29 haBb'), ...rep(23, 27, '28 hBBb'), '28:28 hBb', '29:29 hBb', '30:29 Bb', '31:29 b'];
parts.ribbonS = ['4:27 cCc', '5:26 ctBct', '6:27 t.t'];

// B：背面，头发从中缝分到两边，两条马尾垂在两侧
parts.headB = G(13, 1, `
  ......BBBBBb......
  ....hBBBhBBBBb....
  ...haaBBhBBBBBb...
  ..haaahBhBBBBBBb..
  .haahhBBhBBBBBBBb.
  .hahBhaBhaBBBBBBb.
  hahBBBBBhBBBBBBBBb
  hahBBBBBhBBBBBBBBb
  hhBBBBBBhBBBBBBBBb
  hBBBBBBBhBBBBBBBBb
  hBBBBBBBhBBBBBBBBb
  hBBBBBBBhBBBBBBBBb
  hBBBBBBBhBBBBBBBBb
  hBBBBBBBhBBBBBBBBb
  hBBBBBBBhBBBBBBBBb
  hBBBBBBBhBBBBBBBBb
  .BBBBBBBhBBBBBBBB.
  .BBBBBBBhBBBBBBBB.
  .bBBBBBBhBBBBBBBb.
  ..bBBBBBhBBBBBBb..
  .....sSSSSss......
`);
parts.tailLB = recolor(parts.tailLF, { a: 'h' });
parts.tailRB = parts.tailRF;
parts.bowsB = ['5:11 cCc|31 cCc', '6:10 ctBct|30 ctBct', '7:11 t.t|31 t.t'];

// ════════════ 正面 F 身体 ════════════
// 上衣：对襟 V 领，淡紫领边；紫腰带正中打一个大蝴蝶结；裙分两层：上层短裙到大腿、紫边，下层长裙到脚面。
parts.torsoF = G(16, 22, `
  ....ssss....
  ....SSss....
  .WVCWssWcVU.
  WWVVCWWcVVUu
  WWVVVCcVVVUu
  WWVVVVVVVVUu
  WWVVVVVVVUUu
  WWVVVVVVVVUu
  WWVVUVVVUVUu
  WWVVVVVVVVUu
  WWVVVVVVVVUu
  WWVVVVVVVUUu
  .WVVVVVVVUu.
  .WVVVVVVVUu.
  .WVVVVVVUUu.
  .CCCcccccct.
  .Cccccccttj.
  .tttttttjjj.
`);
const SK1F = [[40, 44, 17, 26, 15, 28], [45, 57, 15, 28, 14, 29]];
const SK2F = [[58, 66, 15, 28, 14, 29], [67, 80, 14, 29, 13, 30]];
// 上层短裙颜色深一档，和下层长裙分开
const over = (p) => recolor(p, { W: 'V', V: 'U' });
parts.skirtF = [...skirt(SK2F, [0.25, 0.5, 0.75], 80), ...over(skirt(SK1F, [0.33, 0.66], 57))];
parts.shoesF = ['81:17 Cctt|23 cctj', '82:16 Ccttt|23 ctttj', '83:16 jjjjj|23 jjjjj'];
parts.bodyF = [...parts.torsoF, ...parts.skirtF, ...parts.shoesF];
// 腰前大蝴蝶结 + 两条垂带
parts.bowF = G(17, 35, `
  .CC....cc.
  CCcc..cctj
  CcccCCcctj
  .ctjctjtj.
  ...Ct.cj..
  ...ct.cj..
  ...ct..j..
  ...cj..j..
  ....j.....
`);
parts.armRF = ['25:14 WW', '26:13 WWV', ...rep(27, 32, '12 WWVU'), ...rep(33, 40, '11 WWVVU'), ...rep(41, 44, '10 WWVVVU'), '45:10 CCcccc', '46:10 cttttj'];
parts.handRF = ['47:11 HSSs', '48:11 HSSs', '49:11 SSSs', '50:11 SmSs', '51:12 Ss'];
parts.armLF = ['25:28 VU', '26:28 VUu', ...rep(27, 32, '28 VUUu'), ...rep(33, 40, '28 VVUUu'), ...rep(41, 44, '28 VVUUUu'), '45:28 cccttj', '46:28 ttttjj'];
parts.handLF = ['47:29 SSss', '48:29 SSss', '49:29 SSss', '50:29 Smsm', '51:30 ss'];

// ════════════ 3/4 面 Q（朝画面左） ════════════
parts.torsoQ = G(15, 22, `
  ....ssss....
  ...SSsss....
  .VCWssWcVVU.
  WVVCWWcVVVUu
  WVVVCcVVVVUu
  WVVVVVVVVVUu
  WVVVVVVVVUUu
  WVVVVVVVVVUu
  WVVUVVVVUVUu
  WVVVVVVVVVUu
  WVVVVVVVVVUu
  WVVVVVVVVUUu
  .VVVVVVVVUu.
  .VVVVVVVVUu.
  .VVVVVVVUUu.
  .CCcccccctt.
  .Ccccccctjj.
  .ttttttjjjj.
`);
const SK1Q = [[40, 44, 16, 25, 14, 27], [45, 57, 14, 27, 13, 29]];
const SK2Q = [[58, 66, 14, 28, 13, 29], [67, 80, 13, 29, 12, 30]];
parts.skirtQ = [...skirt(SK2Q, [0.22, 0.46, 0.7], 80), ...over(skirt(SK1Q, [0.3, 0.62], 57))];
parts.shoesQ = ['81:15 Cctt|22 cctj', '82:14 Ccttt|22 ctttj', '83:14 jjjjj|22 jjjjj'];
parts.bodyQ = [...parts.torsoQ, ...parts.skirtQ, ...parts.shoesQ];
parts.bowQ = shift(parts.bowF, -2);
parts.armRQ = far(['25:14 W', '26:13 WV', ...rep(27, 32, '12 WVU'), ...rep(33, 40, '11 WVVU'), ...rep(41, 44, '10 WWVU'), '45:10 Cccc', '46:10 cttj']);
parts.handRQ = far(['47:11 HSs', '48:11 HSs', '49:11 SSs', '50:11 SmS', '51:12 s']);
parts.armLQ = ['24:27 WV', '25:27 WVU', '26:27 WVVU', ...rep(27, 32, '27 WVVUu'), ...rep(33, 40, '27 WVVVUu'), ...rep(41, 44, '27 WVVVUUu'), '45:27 CCccctj', '46:27 cttttjj'];
parts.handLQ = ['47:28 HSSss', '48:28 HSSss', '49:28 SSSss', '50:28 SmSms', '51:29 sss'];
parts.shRQ = rows(parts.armRQ, 25, 30); parts.shLQ = rows(parts.armLQ, 24, 30);

// ════════════ 侧面 S（朝画面左） ════════════
parts.torsoS = G(16, 22, `
  ....sss...
  ...SSss...
  ..CcWVUu..
  .WCcVVUu..
  WWWCVVVUu.
  WWWVVVVUu.
  WWWVVVVUu.
  WWVVVVVUu.
  WWVVVUVUu.
  .WVVVVVUu.
  .WVVVVVUu.
  .WVVVVUUu.
  ..WVVVVUu.
  ..WVVVVUu.
  ..WVVVUUu.
  ..CCcccct.
  ..Ccccctj.
  ..ttttttj.
`);
// 侧面裙：前沿随前脚外推，后沿往后拖。上层短裙在外。
const skirtS = (fh, bh) => {
  const mf = Math.round((17 + fh) / 2), mb = Math.round((26 + bh) / 2);
  return [...skirt([[58, 66, mf, mb], [67, 80, mf, mb, fh, bh]], [0.38, 0.66], 80),
    ...over(skirt([[40, 46, 18, 25, 16, 27], [47, 57, 16, 27, mf - 1, mb + 1]], [0.45], 57))];
};
parts.skirtS_mid = skirtS(15, 29);
parts.skirtS_wide = skirtS(13, 31);
parts.skirtS_pass = skirtS(16, 28);
parts.bowS = ['37:24 cC', '38:25 ccj', '39:26 tj', '40:26 cj', '41:26 cj', '42:27 j'];
const SHOE = [
  ['81:2 .Cc', '82:1 Cctt', '83:2 jjjj'],
  ['81:1 Cctt', '82:0 Ccttt', '83:0 jjjjj'],
  ['81:3 Ct', '82:1 Cctj', '83:0 jjj'],
  ['80:2 Ctj', '81:1 Cctj', '82:1 jjj'],
];
const shoe = (k, x) => shift(SHOE[k], x);
parts.armS = ['24:21 WV', '25:20 WVVU', ...rep(26, 33, '20 WVVU'), ...rep(34, 40, '20 WWVVU'), ...rep(41, 44, '19 WWVVVU'), '45:19 CCcccc', '46:19 cttttj'];
parts.handS = ['47:20 HSSs', '48:20 HSSs', '49:20 SSSs', '50:20 SmSs', '51:21 ss'];
const armBand = (spec) => spec.flatMap(([y0, y1, x, s]) => rep(y0, y1, `${x} ${s}`));
parts.armS_fwd = ['24:21 WV', '25:20 WVVU', ...armBand([[26, 29, 20, 'WVVU'], [30, 33, 19, 'WVVU'], [34, 36, 18, 'WWVVU'], [37, 39, 17, 'WWVVU'], [40, 42, 16, 'WWVVVU'], [43, 44, 15, 'WWVVVU']]), '45:15 CCcccc', '46:15 cttttj'];
parts.handS_fwd = shift(parts.handS, -4, 0);
parts.armS_back = ['24:21 WV', '25:20 WVVU', ...armBand([[26, 29, 21, 'WVVU'], [30, 33, 22, 'WVVU'], [34, 36, 22, 'WWVVU'], [37, 39, 23, 'WWVVU'], [40, 42, 24, 'WWVVVU'], [43, 44, 25, 'WWVVVU']]), '45:25 CCcccc', '46:25 cttttj'];
parts.handS_back = shift(parts.handS, 6, 0);

// ════════════ 背面 B ════════════
parts.torsoB = G(16, 22, `
  ....ssss....
  ....sSss....
  .WCcccccctU.
  WWVVVVVVVVUu
  WWVVVVVVVUUu
  WWVVVVUVVVUu
  WWVVVVUVVVUu
  WWVVVVUVVVUu
  WWVVVVUVVVUu
  WWVVVVUVVVUu
  WWVVVVUVVVUu
  WWVVVVUVVUUu
  .WVVVUVVVUu.
  .WVVVUVVVUu.
  .WVVVUVVUUu.
  .CCCcccccct.
  .Cccccccttj.
  .tttttttjjj.
`);
parts.bodyB = [...parts.torsoB, ...parts.skirtF, ...parts.shoesF];
// 背后腰带结（蝴蝶结的背面，两条长带垂下）
parts.bowB = ['37:20 CccC', '38:19 CctjcC', '39:20 ctjt', '40:20 Cj|23 c', '41:20 cj|23 cj', '42:20 cj|23 cj', '43:20 j|24 j'];
parts.armRB = parts.armRF;
parts.handRB = ['47:11 SSSs', '48:11 SSSs', '49:11 SSss', '50:12 ss'];
parts.armLB = parts.armLF;
parts.handLB = ['47:29 Ssss', '48:29 Ssss', '49:29 Ssss', '50:30 ss'];

// ════════════ 表情 ════════════
// 眼：外眼角睫毛往上挑（妩媚），虹膜偏玫瑰褐；唇色比纳兰重一点。
// F：x15..28、y13..20。
const FF = {
  neutral: `
    BSShhSSSShhSSB
    BBBBBSSSSBBBBB
    SBeipSSSSpeiBS
    SSiipSSSSpiiSS
    SSSSSSSSSSSSSs
    SSSSSSSsSSSSss
    SSSSSSllSSSSss
    .SSSSSSSSSSss.`,
  // 嘲笑：一边眉压低一边挑起，眼皮半垂斜眼看人，嘴角一边翘
  smirk: `
    BSSSSSSSSShhSB
    BShhhSSSSSSSSB
    BBBBBSSSSBBBBB
    SSiipSSSSpiiSS
    SSSSSSSSSSSSSs
    SSSSSSSsSmSSss
    SSSSSSllmSSSss
    .SSSSSSSSSSss.`,
  shock: `
    BShhhSSSShhhSB
    SBBBBSSSSBBBBS
    SBeepSSSSpeeBS
    SSpipSSSSpipSS
    SSSSSSSSSSSSSs
    SSSSSSSsSSSSss
    SSSSSSxxSSSSss
    .SSSSSxxSSSss.`,
  // 笑（讨好）：眯眼弯弧、脸红、张嘴笑
  smile: `
    BSShhSSSShhSSB
    SSBBSSSSSSBBSS
    SBSSBSSSSBSSBS
    SSSSSSSSSSSSSS
    SkkSSSSSSSSkks
    SSSSSSSsSSSSss
    SSSSSmxxmSSSss
    .SSSSSllSSSss.`,
};
const FQ = {
  neutral: `
    BShhSShhSS
    BBBSSBBBBB
    SeiSSpeiBS
    SiiSSpiiSS
    SSSSSSSSSs
    SSsSSSSSSs
    SSllSSSSss
    .SSSSSSss.`,
  smirk: `
    BSSSSShhSS
    BhhSSSSSSS
    BBBSSBBBBB
    SiiSSpiiSS
    SSSSSSSSSs
    SSsmSSSSSs
    SllmSSSSss
    .SSSSSSss.`,
  shock: `
    BhhSShhhSS
    SBBSSBBBBS
    SeeSSpeeBS
    SipSSpipSS
    SSSSSSSSSs
    SSsSSSSSSs
    SxxSSSSSss
    .xxSSSSss.`,
  smile: `
    BShhSShhSS
    SBSSSBBSSS
    BSBSBSSBSS
    SSSSSSSSSs
    SSSSSkkSSs
    SSsSSSSSSs
    SmxxmSSSss
    .SllSSSss.`,
};
const FS = {
  neutral: ['ShhSSS', 'BBBBSS', 'eiBSSS', 'iiSSSS', 'SSSSSS', 'SSSSSS', 'lSSSSs', 'SSSSss'],
  smirk: ['SSShSS', 'hhSSSS', 'BBBBSS', 'iiSSSS', 'SSSSSS', 'mSSSSS', 'lmSSSs', 'SSSSss'],
  shock: ['hhhSSS', 'BBBSSS', 'eeBSSS', 'ipSSSS', 'SSSSSS', 'SSSSSS', 'xSSSSs', 'xSSSss'],
  smile: ['ShhSSS', 'SBBSSS', 'BSSBSS', 'SSSSSS', 'SkkSSS', 'mSSSSS', 'xmSSSs', 'lSSSss'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(15, 13, v); FACES.F.talk[k] = ['19:21 xx', '20:21 lx']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(15, 13, v); FACES.Q.talk[k] = ['19:16 xx', '20:16 lx']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(15, 13, v.join('\n')); FACES.S.talk[k] = ['19:15 xx', '20:15 xS']; }
const bake = (head, face) => [...head, ...face];
parts.headF = bake(parts.headF, FACES.F.set.neutral);
parts.headQ = bake(parts.headQ, FACES.Q.set.neutral);
parts.headS = bake(parts.headS, FACES.S.set.neutral);

// ════════════ 帧 ════════════
const fr = (view, layers, o = {}) => {
  const h = layers.find((L) => /^head/.test(L.p)) || {};
  return Object.assign({ view, layers, faces: view !== 'B', faceDx: h.dx || 0, faceDy: h.dy || 0 }, o);
};
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const LABELS = {};
const frames = {};

frames.idleF = fr('F', [L('tailLF'), L('tailRF'), L('bodyF'), L('bowF', 0, 0, true), L('headF'), L('bowsF', 0, 0, true), L('armRF', 0, 0, true), L('handRF'), L('armLF', 0, 0, true), L('handLF')], { talk: true });
frames.idleQ = fr('Q', [L('tailFQ'), L('tailNQ'), L('armRQ'), L('handRQ'), L('bodyQ'), L('bowQ', 0, 0, true), L('headQ'), L('bowsQ', 0, 0, true), L('armLQ', 0, 0, true), L('handLQ')], { talk: true });
parts.shoeS_a = shoe(1, 18); parts.shoeS_b = far(shoe(1, 22));
frames.idleS = fr('S', [L('shoeS_b'), L('shoeS_a'), L('skirtS_mid'), L('tailS'), L('torsoS'), L('bowS', 0, 0, true), L('headS'), L('ribbonS', 0, 0, true), L('armS', 0, 0, true), L('handS')], { talk: true });
frames.idleB = fr('B', [L('bodyB'), L('bowB', 0, 0, true), L('headB'), L('tailLB', 0, 0, true), L('tailRB', 0, 0, true), L('bowsB', 0, 0, true), L('armRB', 0, 0, true), L('handRB'), L('armLB', 0, 0, true), L('handLB')]);
Object.assign(LABELS, { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧', idleB: '站·背' });

// ── 走路 S（4 帧）：前脚着地 → 交错 → 换脚 → 交错；裙摆开合，袖子反向摆，马尾跟着晃 ──
const WALK = [[0, 12, 2, 24, 'wide', 1, 'back'], [1, 17, 3, 20, 'pass', -1, ''], [2, 24, 0, 13, 'wide', 1, 'fwd'], [3, 20, 1, 18, 'pass', -1, '']];
WALK.forEach(([nk, nx, fk, fx, sk, b, a], k) => {
  parts['shoeS_n' + k] = shoe(nk, nx); parts['shoeS_f' + k] = far(shoe(fk, fx));
  frames['walkS' + k] = fr('S', [L('shoeS_f' + k), L('shoeS_n' + k), L('skirtS_' + sk, 0, 0), L('tailS', b < 0 ? 1 : 0, b), L('torsoS', 0, b), L('bowS', 0, b, true), L('headS', 0, b), L('ribbonS', 0, b, true),
    L(a ? 'armS_' + a : 'armS', 0, b, true), L(a ? 'handS_' + a : 'handS', 0, b)], { exprs: ['neutral', 'smirk', 'smile'] });
  LABELS['walkS' + k] = '走' + (k + 1);
});

// ── 嘲笑捂嘴 Q（2 帧）：近手抬到嘴前，手背朝外 → 笑得耸肩、头往后仰、马尾一颤 ──
parts.armLQ_mouth = G(15, 17, `
  ..SS............
  .HSSs...........
  HSSSs...........
  HSSSSs..........
  .SSSss..........
  ..CcV...........
  ..cVVU......WV..
  ..uVVVU....WVVU.
  ..uUVVVU...WVVUu
  ...uUVVVU..WVVUu
  ....uUVVVU.WVVUu
  ......UVVVUWVVUu
  .......UVVVVVVUu
  ........UVVVVVUu
  .........UVVVVUu
  ..........UVVUu.
  ...........UUu..
  ............u...
`);
parts.armRQ_hip = far(['25:14 W', '26:13 WV', ...rep(27, 32, '12 WVU'), '33:12 WVVU', '34:13 WVVU', '35:14 WVVU', '36:15 CcVU', '37:15 ctUu', '36:13 HS', '37:13 SS', '38:14 s']);
const laugh = (n) => fr('Q', [L('tailFQ', n, -n), L('tailNQ', n, -n), L('armRQ_hip', 0, -n), L('bodyQ'), L('bowQ', 0, 0, true), L('headQ', n, -n), L('bowsQ', n, -n, true), L('armLQ_mouth', n, -n, true)], { exprs: ['smirk', 'smile'] });
frames.laughQ0 = laugh(0); frames.laughQ1 = laugh(1);
Object.assign(LABELS, { laughQ0: '捂嘴笑1', laughQ1: '捂嘴笑2' });

// ── 转身甩头（2 帧）：Q 侧过脸、下巴一抬，两条马尾往画面左甩开 → 背过身，马尾甩到画面右、裙摆往左飘 ──
parts.tailNQ_sw = swing(parts.tailNQ, 9, 4, -1);
parts.tailFQ_sw = swing(parts.tailFQ, 9, 4, -1);
frames.turnQ0 = fr('Q', [L('tailFQ_sw'), L('tailNQ_sw'), L('armRQ'), L('handRQ'), L('bodyQ'), L('bowQ', 0, 0, true), L('headQ', 1, -1), L('bowsQ', 1, -1, true), L('armLQ', 0, 0, true), L('handLQ')], { exprs: ['smirk', 'neutral'] });
parts.tailLB_sw = swing(parts.tailLB, 9, 7, 1);
parts.tailRB_sw = swing(parts.tailRB, 9, 3, 1);
parts.skirtB_sw = swing(parts.skirtF, 62, 6, -1);
parts.bowB_sw = swing(parts.bowB, 40, 2, -1);
frames.turnB1 = fr('B', [L('skirtB_sw'), L('shoesF'), L('torsoB'), L('bowB_sw', 0, 0, true), L('headB', -1, 0), L('tailLB_sw', -1, 0, true), L('tailRB_sw', -1, 0, true), L('bowsB', -1, 0, true), L('armRB', 0, 0, true), L('handRB'), L('armLB', 0, 0, true), L('handLB')]);
Object.assign(LABELS, { turnQ0: '转身甩头1', turnB1: '转身甩头2' });

// ── 凑近讨好 Q（2 帧）：身体前倾（每 k 行前移 1 格），双手合在胸前，头一歪 ──
parts.armLQ_clasp = G(16, 23, `
  ...........WV.
  ..........WVVU
  ..........WVVUu
  ...HS.....WVVUu
  ..HSSs....WVVUu
  ..SSSs....WVVUu
  ..SmSsC..WVVVUu
  ...ssccWWVVVUu.
  .....tVVVVVUUu.
  ......UVVVVUu..
  .......UUUUu...
  .........uu....
`);
parts.armRQ_clasp = far(['25:14 W', '26:13 WV', ...rep(27, 30, '12 WVU'), '31:13 WVU', '32:14 WVVU', '33:15 CcVU', '34:15 ctUu', '28:17 HS', '29:16 SSS', '30:17 Ss']);
[[10, 0], [6, 1]].forEach(([k, n]) => {
  const sh = (p) => shear(parts[p], 44, k, -1);
  for (const p of ['torsoQ', 'armLQ_clasp', 'armRQ_clasp', 'tailNQ', 'bowQ']) parts[p + '_fl' + n] = sh(p);
  parts['upperQ_fl' + n] = rows(parts['torsoQ_fl' + n], 22, 39);
  const hdx = shearAt(16, 44, k, -1);
  frames['flatterQ' + n] = fr('Q', [L('tailFQ', hdx, n), L('tailNQ_fl' + n, 0, n), L('armRQ_clasp_fl' + n), L('skirtQ'), L('shoesQ'), L('upperQ_fl' + n), L('bowQ_fl' + n, 0, 0, true), L('headQ', hdx, n), L('bowsQ', hdx, n, true),
    L('armLQ_clasp_fl' + n, 0, 0, true)], { exprs: ['smile', 'neutral'], talk: true });
  LABELS['flatterQ' + n] = '凑近讨好' + (n + 1);
});

const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  walk: { seq: [0, 1, 2, 3].map((k) => [(k + 1) / 4, 'walkS' + k]), loop: true },
  laugh: { seq: [[0.5, 'laughQ0'], [1, 'laughQ1']], loop: true },
  turn: { seq: [[0.45, 'turnQ0'], [1, 'turnB1']] },
  flatter: { seq: [[0.5, 'flatterQ0'], [1, 'flatterQ1']], loop: true },
};

module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE, parts, frames, ACTS, FACES, LABELS };
