// 纳兰嫣然（约 15 岁，云岚宗弟子）手画像素部件。帧 44 宽 × 88 高，脚底点 [22,87]。照 tools/sprite_parts_xiaoyan.js 的部件语法。
// 写法：G(x0, y0, `多行小图`) 或 "行:列 像素串|列 像素串"。'.' 透明，'_' 挖空。光从左上来。
// 材质色带（亮 → 暗，暗部换色相）：
//   月白衣裙 W V U u（白 → 冷蓝紫灰）  淡青边/腰带/鞋 C c t j（淡青 → 深青蓝）
//   黑发 a h B b（高光偏蓝）  皮肤 H S s m（暗部偏红褐）  眼 e p i  口 x l  腮红 k
//   剑鞘 Z z y（灰蓝 → 深蓝）  银饰 A Y  退婚书纸 P Q q  轴头 O o
// 外描边和投影线由 tools/sprite_build.js 自动加：部件里只画填色和内部线。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');

const W = 44, H = 88, FOOT = [22, 87];
const PAL = {
  K: '#1a1020',
  W: '#f6f7fb', V: '#d6dcea', U: '#a6b0ca', u: '#6f789c',
  C: '#c6f1e7', c: '#7fcfc6', t: '#4a969d', j: '#2b5b6c',
  a: '#5b6488', h: '#383e5c', B: '#20233a', b: '#111220',
  H: '#ffe8d4', S: '#f6c6a4', s: '#d39176', m: '#97534c',
  e: '#ffffff', p: '#cdd2e6', i: '#3e3262', x: '#6b2034', l: '#e07f86', k: '#f2a7a2',
  Z: '#62749a', z: '#3d4a6c', y: '#242b44',
  A: '#eef2f8', Y: '#a5afc4',
  P: '#f5e8c6', Q: '#d9c08e', q: '#9e7a52', O: '#a8743f', o: '#5f3c22',
};
const RAMPS = ['WVUu', 'Cctj', 'ahBb', 'HSsm', 'Zzy', 'AYy', 'PQq', 'Oo', 'epp'];
const OUTLINE = 'K';
const DARKER = { W: 'V', V: 'U', U: 'u', u: 'u', C: 'c', c: 't', t: 'j', j: 'j', a: 'h', h: 'B', B: 'b', b: 'b', H: 'S', S: 's', s: 'm', m: 'm', Z: 'z', z: 'y', y: 'y', A: 'Y', Y: 'y', P: 'Q', Q: 'q', q: 'q', O: 'o', o: 'o' };
const far = (part) => recolor(part, DARKER);
const parts = {};

// 斜身：pivotY 以上每 k 行往 dir 方向挪 1 格（鞠躬前倾）
const shear = (part, pivotY, k, dir) => part.map((l) => {
  const m = /^(\d+):(.*)$/.exec(l), y = +m[1];
  const d = y < pivotY ? Math.floor((pivotY - y) / k) * dir : 0;
  return `${y}:` + m[2].split('|').map((seg) => seg.replace(/^\s*(-?\d+)/, (a, x) => String(+x + d))).join('|');
});
const shearAt = (y, pivotY, k, dir) => (y < pivotY ? Math.floor((pivotY - y) / k) * dir : 0);

// 长裙：每行给左右沿，褶线按宽度比例放（裙摆张开时褶线跟着散开）。左沿受光 W，右沿 U u；褶 = 亮 W + 暗 U。
// hem：最后两行淡青裙边。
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
      if (i > 1 && i < w - 2) { a[i] = 'U'; if (y > hemY - 24 && a[i - 1] === 'V') a[i - 1] = 'W'; }
    }
    if (w > 8) a[w - 3] = a[w - 3] === 'W' ? 'V' : 'U';
    if (y === hemY - 1) for (let i = 0; i < w; i++) a[i] = i < w * 0.45 ? 'C' : i < w - 2 ? 'c' : 't';
    if (y === hemY) for (let i = 0; i < w; i++) a[i] = i < w - 3 ? 't' : 'j';
    out.push(`${y}:${xl} ${a.join('')}`);
  }
  return out;
}
// 斜线（剑）：每行按 x(y) 放同一条截面串
const line = (y0, y1, xf, sec) => Array.from({ length: y1 - y0 + 1 }, (_, i) => { const y = y0 + i; return `${y}:${xf(y)} ${typeof sec === 'function' ? sec(y) : sec}`; });

// ════════════ 头 ════════════
// F：高马尾束在头顶偏后，淡青发带；齐眉碎刘海；两缕鬓发垂在脸两侧到肩。脸窄、下巴尖。
parts.headF = G(13, 1, `
  ........BBb.......
  .......BCCcb......
  .....hhBcttBb.....
  ...hhaaBBBBBBb....
  ..haaahBBBBBBBBb..
  .haahhBBBBBBBBBBb.
  .hahBhaaaahBBBBBb.
  hahBBBBBBBBBBBBBBb
  hahBBBBBBhBBBBBBBb
  hhBBBBBBhBBBBBBBBb
  hBBBBBBhBBBhBBBBBb
  hBBBBBhSBBhSSBBBBb
  hBBSSSSSSSSSSSSBBb
  hBSSSSSSSSSSSSSSBb
  hBSSSSSSSSSSSSSSBb
  hBSSSSSSSSSSSSSsBb
  hBSSSSSSSSSSSSSsBb
  hBSSSSSSSSSSSSSsBb
  hBsSSSSSSSSSSSssBb
  hB.SSSSSSSSSSss.Bb
  hB...ssSSSSss...Bb
`);
// 鬓发垂到肩前（盖在肩上）
parts.locksF = ['22:13 hB|29 Bb', '23:13 hB|29 Bb', '24:13 hB|29 Bb', '25:13 hb|29 Bb', '26:14 b|29 b'];
// 马尾（正面只在右肩后露出一截）
parts.tailF = ['6:30 Bb', '7:30 BBb', ...rep(8, 12, '30 hBBb'), ...rep(13, 24, '31 hBb'), ...rep(25, 33, '31 hBb'), ...rep(34, 37, '32 Bb'), '38:32 b'];

// Q：脸朝画面左转，近眼宽远眼窄，后脑头发更多，鬓发一缕在右耳前。
parts.headQ = G(13, 1, `
  .........BBb......
  ........BCCcb.....
  ......hhBcttBbc...
  ....hhaaBBBBBBbt..
  ...haaahBBBBBBBBb.
  ..haahhBBBBBBBBBBb
  .hahBhaaaahBBBBBBb
  .ahBBBBBBBBBBBBBBb
  hahBBBBBhBBBBBBBBb
  hhBBBBBhBBBBBBBBBb
  hBBBBBhBBBhBBBBBBb
  BBBBBhSBBhSBBBBBBb
  .BSSSSSSSSSShBBBBb
  .SSSSSSSSSSShBBBBb
  .SSSSSSSSSSShBBBBb
  .SSSSSSSSSSShBBBBb
  .SSSSSSSSSSsBhBBBb
  SSSSSSSSSSSsBhBBb.
  .SSSSSSSSSssBhBBb.
  ..SSSSSSSssBBhBb..
  ...ssSSSss..BhBb..
`);
parts.locksQ = ['22:25 BhB', '23:25 BhB', '24:26 hB', '25:26 hb', '26:27 b'];
parts.tailQ = ['5:30 Bb', '6:30 BBb', ...rep(7, 12, '30 hBBb'), ...rep(13, 22, '31 hBBb'), ...rep(23, 33, '32 hBb'), ...rep(34, 38, '33 Bb'), '39:33 b'];

// S：侧脸朝左，鼻尖和下巴出轮廓，马尾从头顶后方垂到背上。
parts.headS = G(13, 1, `
  ..........BBb.....
  .........BCCcb....
  .......hhBcttBbc..
  .....hhaaBBBBBBbt.
  ....haaahBBBBBBBb.
  ...haahhBBBBBBBBBb
  ..hahBhaaaahBBBBBb
  ..ahBBBBBBBBBBBBBb
  .hahBBBBBBBBBBBBBb
  .hhBBBBhBBBBBBBBBb
  .hBBBBhBBBBBBBBBBb
  .BBBBhSBBBBBBBBBb.
  .BSSSSSSBBBBBBBBb.
  .SSSSSSShBBBBBBBb.
  .SSSSSSShBBBBBBb..
  SSSSSSSShBBBBBBb..
  .SSSSSSSsBBBBBb...
  .SSSSSSSsBBBBb....
  ..SSSSSssBBBb.....
  ..SSSSssBBBb......
  ...sssss.Bb.......
`);
// 侧面马尾：从头顶后面垂到背，发梢在腰上
parts.tailS = ['3:29 cc', '4:30 tc', '5:29 BBb', ...rep(6, 9, '29 hBBb'), ...rep(10, 14, '29 hBBBb'), ...rep(15, 22, '28 hBBBb'), ...rep(23, 30, '27 hBBb'), ...rep(31, 36, '27 hBb'), '37:27 Bb', '38:27 b'];
// 骑鹏时风把马尾往后吹平（两帧摆动）
parts.tailS_wind0 = ['3:29 ccc', '4:31 tcc', '5:29 BBbB', '6:29 hBBBBb', '7:30 hBBBBBBb', '8:31 hhBBBBBBb', '9:33 hBBBBBBbb', '10:35 hBBBBBb', '11:37 BBBBb', '12:39 BBb', '13:41 b'];
parts.tailS_wind1 = ['3:30 ccc', '4:32 tcc', '5:29 BBbB', '6:29 hBBBBb', '7:30 hBBBBBb', '8:31 hBBBBBBBb', '9:32 hhBBBBBBb', '10:34 hBBBBBBb', '11:36 BBBBBb', '12:38 BBBb', '13:40 Bb'];

// B：背面全是头发，发带结在头顶，马尾从结上垂到腰
parts.headB = G(13, 1, `
  ........BBb.......
  .......BCCcb......
  .....hhBcttBb.....
  ...hhaahaBBBBb....
  ..haaahhaBBBBBBb..
  .haahhBhaBBBBBBBb.
  .hahBBBhaBBBBBBBb.
  hahBBBBhaBBBBBBBBb
  hahBBBBhaBBBBBBBBb
  hhBBBBBhaBBBBBBBBb
  hBBBBBhhaBBBBBBBBb
  hBBBBBhaaBBBBBBBBb
  hBBBBBhaaBBBBBBBBb
  hBBBBBhaaBBBBBBBBb
  hBBBBBhaaBBBBBBBBb
  hBBBBBhaaBBBBBBBBb
  hBBBBBhaaBBBBBBBBb
  hBBBBBhaaBBBBBBBbb
  hBBBBBhaaBBBBBBBbb
  hBBBBBhaaBBBBBBb.b
  hb...BhaaBBBb....b
`);
parts.tailB = [...rep(22, 30, '19 hhaBBb'), ...rep(31, 36, '19 haBBb'), ...rep(37, 40, '20 hBb'), '41:20 Bb', '42:21 b'];
parts.locksB = ['22:13 hB|29 Bb', '23:13 hB|29 Bb', '24:13 hb|29 Bb', '25:14 b|29 b'];

// ════════════ 正面 F 身体 ════════════
// 上衣：交领右衽，淡青领边一条斜线从右颈斜到左腰；淡青腰带束细腰；长裙到脚面，褶线往下散开。
parts.torsoF = G(16, 22, `
  ....ssss....
  ....SSss....
  .WVCWssWCcU.
  WWVCWWWCcVUu
  WWVVCWCcVVUu
  WWVVVCcVVVUu
  WWVVVCcVVVUu
  WWVVCcVVVVUu
  WWVVCcVVUVUu
  WWVCcVVVVVUu
  WWVCcVVVVVUu
  WWVCcVVVVUUu
  .WCcVVVVVUu.
  .WCcVVVVVUu.
  .WCcVVVVUUu.
  .CCCcccccct.
  .Cccccccttj.
  .tttttttjjj.
`);
const SKF = [[40, 43, 17, 26, 16, 27], [44, 55, 16, 27, 15, 28], [56, 70, 15, 28, 14, 29], [71, 82, 14, 29, 13, 30]];
parts.skirtF = skirt(SKF, [0.3, 0.52, 0.74], 82);
parts.shoesF = ['83:17 Cctt|23 cctj', '84:16 Ccttt|23 ctttj', '85:16 jjjjj|23 jjjjj'];
parts.bodyF = [...parts.torsoF, ...parts.skirtF, ...parts.shoesF];
// 腰带结在左前，两条带子垂到大腿
parts.knotF = ['36:18 Cc', '37:17 CCct', '38:17 Ccct', '39:18 ctj', '40:18 Ct|21 Ct', '41:18 ct|21 cj', '42:18 ct|21 cj', '43:18 ct|22 j', '44:18 cj', '45:18 tj', '46:19 j'];
// 右臂（画面左，受光）：宽袖到腕口张开，淡青袖口；手指细长
parts.armRF = ['25:14 WW', '26:13 WWV', ...rep(27, 32, '12 WWVU'), ...rep(33, 40, '11 WWVVU'), ...rep(41, 44, '10 WWVVVU'), '45:10 CCcccc', '46:10 cttttj'];
parts.handRF = ['47:11 HSSs', '48:11 HSSs', '49:11 SSSs', '50:11 SmSs', '51:12 Ss'];
// 左臂（画面右，背光）
parts.armLF = ['25:28 VU', '26:28 VUu', ...rep(27, 32, '28 VUUu'), ...rep(33, 40, '28 VVUUu'), ...rep(41, 44, '28 VVUUUu'), '45:28 cccttj', '46:28 ttttjj'];
parts.handLF = ['47:29 SSss', '48:29 SSss', '49:29 SSss', '50:29 Smsm', '51:30 ss'];
// 剑：挂在左胯（画面右），剑柄朝前上，鞘往后下斜
parts.sheathF = [...line(44, 70, (y) => 29 + Math.floor((y - 44) / 6), (y) => (y === 54 ? 'AY' : y >= 69 ? 'Yy' : 'Zz'))];
parts.hiltF = ['37:27 AY', '38:27 Yy', '39:28 tj', '40:28 tj', '41:28 tj', '42:27 AAYy', '43:28 Yy'];

// ════════════ 3/4 面 Q（朝画面左） ════════════
// 身子转过去：领边斜线更靠左、远侧（画面左）窄、近侧（画面右）宽，裙摆略往后拖。
parts.torsoQ = G(15, 22, `
  ....ssss....
  ...SSsss....
  .VCWssWCcVU.
  WVCWWWCcVVUu
  WVVCWCcVVVUu
  WVVVCcVVVVUu
  WVVVCcVVVVUu
  WVVCcVVVVVUu
  WVVCcVVVUVUu
  WVCcVVVVVVUu
  WVCcVVVVVVUu
  WVCcVVVVVUUu
  .CcVVVVVVUu.
  .CcVVVVVVUu.
  .CcVVVVVUUu.
  .CCcccccctt.
  .Ccccccctjj.
  .ttttttjjjj.
`);
const SKQ = [[40, 43, 16, 25, 15, 26], [44, 55, 15, 26, 14, 28], [56, 70, 14, 28, 13, 29], [71, 82, 13, 29, 12, 30]];
parts.skirtQ = skirt(SKQ, [0.26, 0.48, 0.7], 82);
parts.shoesQ = ['83:15 Cctt|22 cctj', '84:14 Ccttt|22 ctttj', '85:14 jjjjj|22 jjjjj'];
parts.bodyQ = [...parts.torsoQ, ...parts.skirtQ, ...parts.shoesQ];
parts.knotQ = shift(parts.knotF, -2);
// 远臂（画面左，被身体挡住一半，窄，暗一档）
parts.armRQ = far(['25:14 W', '26:13 WV', ...rep(27, 32, '12 WVU'), ...rep(33, 40, '11 WVVU'), ...rep(41, 44, '10 WWVU'), '45:10 Cccc', '46:10 cttj']);
parts.handRQ = far(['47:11 HSs', '48:11 HSs', '49:11 SSs', '50:11 SmS', '51:12 s']);
// 近臂（画面右，宽）
parts.armLQ = ['24:27 WV', '25:27 WVU', '26:27 WVVU', ...rep(27, 32, '27 WVVUu'), ...rep(33, 40, '27 WVVVUu'), ...rep(41, 44, '27 WVVVUUu'), '45:27 CCccctj', '46:27 cttttjj'];
parts.handLQ = ['47:28 HSSss', '48:28 HSSss', '49:28 SSSss', '50:28 SmSms', '51:29 sss'];
parts.sheathQ = [...line(44, 70, (y) => 29 + Math.floor((y - 44) / 4), (y) => (y === 54 ? 'AY' : y >= 69 ? 'Yy' : 'Zz'))];
parts.hiltQ = ['37:25 AY', '38:25 Yy', '39:26 tj', '40:26 tj', '41:27 tj', '42:26 AAYy', '43:27 Yy'];

// ════════════ 侧面 S（朝画面左） ════════════
parts.torsoS = G(16, 22, `
  ....sss...
  ...SSss...
  ..CcWVUu..
  .WCcVVUu..
  WWWCcVVUu.
  WWWVCcVUu.
  WWWVVCcUu.
  WWVVVVcUu.
  WWVVVVVUu.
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
// 侧面裙：前沿（画面左）随前脚外推，后沿往后拖。fh / bh = 下摆前沿 / 后沿横坐标。
const skirtS = (fh, bh, bob = 0) => shift(skirt([[40, 50, 18, 25, 17, 26], [51, 70, 17, 26, Math.round((17 + fh) / 2), Math.round((26 + bh) / 2)], [71, 82, Math.round((17 + fh) / 2), Math.round((26 + bh) / 2), fh, bh]], [0.38, 0.66], 82), 0, bob);
parts.skirtS_mid = skirtS(15, 29);
parts.skirtS_wide = skirtS(13, 31);
parts.skirtS_mid2 = skirtS(14, 30);
parts.skirtS_pass = skirtS(16, 28);
// 侧面鞋：脚尖朝左。0 前脚跟着地（脚尖翘）1 踩实 2 后脚跟抬起 3 后脚离地
const SHOE = [
  ['83:2 .Cc', '84:1 Cctt', '85:2 jjjj'],
  ['83:1 Cctt', '84:0 Ccttt', '85:0 jjjjj'],
  ['83:3 Ct', '84:1 Cctj', '85:0 jjj'],
  ['82:2 Ctj', '83:1 Cctj', '84:1 jjj'],
];
const shoe = (k, x) => shift(SHOE[k], x);
parts.shoeS_a = shoe(1, 18); parts.shoeS_b = far(shoe(1, 22));
// 侧面剑：柄在腰前斜向前上，鞘从胯斜到身后（每 2 行退 1 格）
parts.sheathS = [...line(38, 68, (y) => 14 + Math.floor((y - 38) / 2), (y) => (y <= 39 ? 'AY' : y <= 44 ? 'tj' : y === 45 ? 'AY' : y === 56 ? 'AY' : y >= 67 ? 'Yy' : 'Zz')), '45:15 AY|19 Yy'];
// 侧面手臂（近侧）：中 / 前摆 / 后摆
parts.armS = ['24:21 WV', '25:20 WVVU', ...rep(26, 33, '20 WVVU'), ...rep(34, 40, '20 WWVVU'), ...rep(41, 44, '19 WWVVVU'), '45:19 CCcccc', '46:19 cttttj'];
parts.handS = ['47:20 HSSs', '48:20 HSSs', '49:20 SSSs', '50:20 SmSs', '51:21 ss'];
const armBand = (spec) => spec.flatMap(([y0, y1, x, s]) => rep(y0, y1, `${x} ${s}`));
parts.armS_fwd = ['24:21 WV', '25:20 WVVU', ...armBand([[26, 29, 20, 'WVVU'], [30, 33, 19, 'WVVU'], [34, 36, 18, 'WWVVU'], [37, 39, 17, 'WWVVU'], [40, 42, 16, 'WWVVVU'], [43, 44, 15, 'WWVVVU']]), '45:15 CCcccc', '46:15 cttttj'];
parts.handS_fwd = shift(parts.handS, -4, 0);
parts.armS_back = ['24:21 WV', '25:20 WVVU', ...armBand([[26, 29, 21, 'WVVU'], [30, 33, 22, 'WVVU'], [34, 36, 22, 'WWVVU'], [37, 39, 23, 'WWVVU'], [40, 42, 24, 'WWVVVU'], [43, 44, 25, 'WWVVVU']]), '45:25 CCcccc', '46:25 cttttj'];
parts.handS_back = shift(parts.handS, 6, 0);

// ════════════ 背面 B ════════════
// 背面：后领一圈淡青，背中缝，腰带在后面打平；马尾盖在背中间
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
parts.armRB = ['25:14 WW', '26:13 WWV', ...rep(27, 32, '12 WWVU'), ...rep(33, 40, '11 WWVVU'), ...rep(41, 44, '10 WWVVVU'), '45:10 CCcccc', '46:10 cttttj'];
parts.handRB = ['47:11 SSSs', '48:11 SSSs', '49:11 SSss', '50:12 ss'];
parts.armLB = parts.armLF;
parts.handLB = ['47:29 Ssss', '48:29 Ssss', '49:29 Ssss', '50:30 ss'];
// 背面剑在画面左（她的左胯），只看到鞘往后下
parts.sheathB = line(38, 64, (y) => 15 - Math.floor((y - 38) / 9), (y) => (y === 50 ? 'AY' : y >= 63 ? 'Yy' : 'Zz'));

// ════════════ 表情 ════════════
// 眼：上睫毛一条 + 2×2 虹膜（左上 1 格高光）+ 内眼角眼白；细眉。腮红只在尴尬、笑时出现。
// F：x15..28、y13..20。
const FF = {
  neutral: `
    BSShhSSSShhSSB
    SBBBBSSSSBBBBS
    SBeipSSSSpeiBS
    SSiipSSSSpiiSS
    SSSSSSSSSSSSSs
    SSSSSSSsSSSSss
    SSSSSSmmSSSSss
    .SSSSSSSSSSss.`,
  // 高傲：眉梢挑高，眼皮压低（半睁、往下看人），嘴角一边翘
  proud: `
    BhhSSSSSSSShhB
    SSShSSSSSShSSS
    SBBBBSSSSBBBBS
    SSiipSSSSpiiSS
    SSSSSSSSSSSSSs
    SSSSSSSsSmSSss
    SSSSSSmmmSSSss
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
  // 尴尬：眉头往中间抬，眼神往旁边躲，嘴抿成波浪，脸红
  awkward: `
    BSSShhSShhSSSB
    SBBBBSSSSBBBBS
    SBpeiSSSSpeiBS
    SSpiiSSSSpiiSS
    SkkSSSSSSSSkks
    SSSSSSSsSSSSss
    SSSSSmSmmSSSss
    .SSSSSSSSSSss.`,
  // 笑：眼睛弯成两道弧，嘴角上翘
  smile: `
    BSShhSSSShhSSB
    SSBBSSSSSSBBSS
    SBSSBSSSSBSSBS
    SSSSSSSSSSSSSS
    SkkSSSSSSSSkks
    SSSSSSSsSSSSss
    SSSSSmSSmSSSss
    .SSSSSmmSSSss.`,
};
// Q：x15..24。远眼 2 格，近眼 4 格。
const FQ = {
  neutral: `
    BShhSShhSS
    SBBSSBBBBS
    SeiSSpeiBS
    SiiSSpiiSS
    SSSSSSSSSs
    SSsSSSSSSs
    SSmmSSSSss
    .SSSSSSss.`,
  proud: `
    hhSSShhSSS
    SShSSSShSS
    SBBSSBBBBS
    SiiSSpiiSS
    SSSSSSSSSs
    SSsmSSSSSs
    SmmmSSSSss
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
  awkward: `
    BSShSShSSS
    SBBSSBBBBS
    SpeSSppeiS
    SpiSSppiiS
    SSSSSkkSSs
    SSsSSSSSSs
    SmSmmSSSss
    .SSSSSSss.`,
  smile: `
    BShhSShhSS
    SBSSSBBSSS
    BSBSBSSBSS
    SSSSSSSSSs
    SSSSSkkSSs
    SSsSSSSSSs
    SmSSmSSSss
    .SmmSSSss.`,
};
// S：x15..20。侧脸一只眼，嘴在前沿。
const FS = {
  neutral: ['ShhSSS', 'BBBSSS', 'eiBSSS', 'iiSSSS', 'SSSSSS', 'SSSSSS', 'mSSSSs', 'SSSSss'],
  proud: ['hhSSSS', 'SShSSS', 'BBBSSS', 'iiSSSS', 'SSSSSS', 'mSSSSS', 'SmSSSs', 'SSSSss'],
  shock: ['hhhSSS', 'BBBSSS', 'eeBSSS', 'ipSSSS', 'SSSSSS', 'SSSSSS', 'xSSSSs', 'xSSSss'],
  awkward: ['SShSSS', 'BBBSSS', 'peBSSS', 'piSSSS', 'SkkSSS', 'SSSSSS', 'mSmSSs', 'SSSSss'],
  smile: ['ShhSSS', 'SBBSSS', 'BSSBSS', 'SSSSSS', 'SkkSSS', 'mSSSSS', 'SmSSSs', 'SSSSss'],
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

frames.idleF = fr('F', [L('tailF'), L('sheathF'), L('bodyF'), L('knotF', 0, 0, true), L('headF'), L('armRF', 0, 0, true), L('handRF'), L('armLF', 0, 0, true), L('handLF'), L('hiltF', 0, 0, true), L('locksF', 0, 0, true)], { talk: true });
frames.idleQ = fr('Q', [L('tailQ'), L('armRQ'), L('handRQ'), L('sheathQ'), L('bodyQ'), L('knotQ', 0, 0, true), L('headQ'), L('locksQ', 0, 0, true), L('armLQ', 0, 0, true), L('handLQ'), L('hiltQ', 0, 0, true)], { talk: true });
frames.idleS = fr('S', [L('shoeS_b'), L('shoeS_a'), L('skirtS_mid'), L('tailS'), L('torsoS'), L('sheathS', 0, 0, true), L('headS'), L('armS', 0, 0, true), L('handS')], { talk: true });
frames.idleB = fr('B', [L('sheathB'), L('bodyB'), L('headB'), L('locksB'), L('tailB', 0, 0, true), L('armRB', 0, 0, true), L('handRB'), L('armLB', 0, 0, true), L('handLB')]);
Object.assign(LABELS, { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧', idleB: '站·背' });

// ── 走路 S（6 帧）：长裙盖腿，只露鞋尖；裙摆前后沿随步幅开合，远脚暗一档；袖子反向摆，身体上下 1 格 ──
// 每帧：[近脚相位, 近脚 x, 远脚相位, 远脚 x, 裙摆, 上下, 手臂]
const WALK = [
  [0, 12, 2, 24, 'wide', 1, 'back'], [1, 14, 3, 25, 'mid2', 0, 'back'], [1, 17, 3, 20, 'pass', -1, ''],
  [2, 24, 0, 13, 'wide', 1, 'fwd'], [3, 25, 1, 15, 'mid2', 0, 'fwd'], [3, 20, 1, 18, 'pass', -1, ''],
];
WALK.forEach(([nk, nx, fk, fx, sk, b, a], k) => {
  parts['shoeS_n' + k] = shoe(nk, nx); parts['shoeS_f' + k] = far(shoe(fk, fx));
  frames['walkS' + k] = fr('S', [L('shoeS_f' + k), L('shoeS_n' + k), L('skirtS_' + sk, 0, b), L('tailS', k % 3 === 2 ? 1 : 0, b), L('torsoS', 0, b), L('sheathS', 0, b, true), L('headS', 0, b),
    L(a ? 'armS_' + a : 'armS', 0, b, true), L(a ? 'handS_' + a : 'handS', 0, b)], { exprs: ['neutral', 'proud', 'awkward', 'smile'] });
  LABELS['walkS' + k] = '走' + (k + 1);
});

// ── 举退婚书 Q（2 帧）：卷着的书双手横托在胸前 → 展开举到胸口，字朝前 ──
// 远臂、近臂的上段（肩）每帧都垫一层，手臂抬起时肩不会缺
parts.shRQ = rows(parts.armRQ, 25, 30); parts.shLQ = rows(parts.armLQ, 24, 30);
parts.scrollRolled = ['28:6 O|21 O', '29:6 OPPPPPPPPPPPPPPo', '30:6 OQQQQQQxQQQQQQQo', '31:6 oqqqqqqxqqqqqqqo', '32:6 o|21 o'];
parts.armLQ_hold = G(18, 23, `
  .........WV...
  ........WVVU..
  ........WVVUu.
  ........WVVUu.
  ........WVVUu.
  ........WVVUu.
  ........WVVUu.
  ...WWWWWVVVUu.
  ..CWVVVVVVVUu.
  ..ctVVVVVVUUu.
  ...tUVVVVVUu..
  ....UUVVVUu...
  .....uUUUu....
  .......uu.....
`);
parts.handLQ_hold = ['29:18 HS', '30:17 HSSs', '31:17 SmSs', '32:18 ss'];
parts.armRQ_hold = far(G(8, 25, `
  .....WVU
  ....WVVU
  ...WVVU.
  ..WVVUU.
  .CWVVUu.
  .ctVVUu.
  ..tUUu..
  ...uu...
`));
parts.handRQ_hold = far(['29:7 HS', '30:6 HSSs', '31:6 SmSs', '32:7 ss']);
// 展开的书：上下两根轴，纸面竖排字（右边一列红字是标题）
const paper = (y0, y1, x0, w) => {
  const out = [`${y0 - 2}:${x0 - 1} O${'P'.repeat(w)}o`, `${y0 - 1}:${x0 - 1} o${'Q'.repeat(w)}o`];
  for (let y = y0; y <= y1; y++) {
    const r = y - y0, a = Array(w).fill('P'); a[w - 1] = 'Q';
    for (const cx of [2, 5, 8]) if (r % 6 < 4 && r < y1 - y0 - 1) a[cx] = 'q';
    if (r >= 1 && r <= 8 && r !== 4) a[w - 3] = 'x';
    out.push(`${y}:${x0} ${a.join('')}`);
  }
  out.push(`${y1 + 1}:${x0 - 1} O${'Q'.repeat(w)}o`, `${y1 + 2}:${x0 - 1} o${'q'.repeat(w)}o`);
  return out;
};
parts.scrollOpen = paper(24, 40, 7, 14);
parts.armLQ_up = G(20, 21, `
  ..HS........
  .HSSs.......
  .SSSs.......
  ..CcV.......
  ..cVVU..WV..
  ...VVVU.WVU.
  ...UVVVUWVUu
  ....UVVVVVUu
  .....UVVVVUu
  ......UVVVUu
  .......UVUUu
  ........UUu.
  .........u..
`);
parts.armRQ_up = far(G(4, 24, `
  ...CcV...
  ...cVVU..
  ....VVVU.
  ....UVVVU
  .....UVVV
  ......UVV
`));
parts.handRQ_up = far(['21:7 HS', '22:6 HSSs', '23:6 SSSs']);
frames.scrollQ0 = fr('Q', [L('tailQ'), L('shRQ'), L('sheathQ'), L('bodyQ'), L('knotQ', 0, 0, true), L('headQ'), L('locksQ', 0, 0, true), L('shLQ', 0, 0, true),
  L('armRQ_hold', 0, 0, true), L('scrollRolled', 0, 0, true), L('handRQ_hold'), L('armLQ_hold', 0, 0, true), L('handLQ_hold'), L('hiltQ', 0, 0, true)], { exprs: ['proud', 'neutral', 'smile'], talk: true });
frames.scrollQ1 = fr('Q', [L('tailQ'), L('shRQ'), L('armRQ_up'), L('sheathQ'), L('bodyQ'), L('knotQ', 0, 0, true), L('headQ'), L('locksQ', 0, 0, true), L('shLQ', 0, 0, true),
  L('scrollOpen', 0, 0, true), L('handRQ_up'), L('armLQ_up', 0, 0, true), L('hiltQ', 0, 0, true)], { exprs: ['proud', 'neutral', 'smile'], talk: true });
Object.assign(LABELS, { scrollQ0: '举书1', scrollQ1: '举书2' });

// ── 愣住 Q（2 帧）：书垂下到胸口，手僵着 → 再往下滑、头往后缩、冒汗 ──
parts.sweatQ = ['10:27 C', '11:27 Cc', '12:27 cc'];
frames.stunQ0 = fr('Q', [L('tailQ'), L('shRQ'), L('armRQ_up', 0, 5), L('sheathQ'), L('bodyQ'), L('knotQ', 0, 0, true), L('headQ', 1, 0), L('locksQ', 1, 0, true), L('shLQ', 0, 0, true),
  L('scrollOpen', 0, 5, true), L('handRQ_up', 0, 5), L('armLQ_up', 0, 5, true), L('hiltQ', 0, 0, true)], { exprs: ['shock', 'awkward'] });
frames.stunQ1 = fr('Q', [L('tailQ', 1, 0), L('shRQ'), L('armRQ_up', 0, 8), L('sheathQ'), L('bodyQ'), L('knotQ', 0, 0, true), L('headQ', 2, -1), L('locksQ', 2, -1, true), L('sweatQ', 2, -1), L('shLQ', 0, 0, true),
  L('scrollOpen', 1, 9, true), L('handRQ_up', 1, 8), L('armLQ_up', 0, 8, true), L('hiltQ', 0, 0, true)], { exprs: ['shock', 'awkward'] });
Object.assign(LABELS, { stunQ0: '愣住1', stunQ1: '愣住2' });

// ── 身后撕书 Q（3 帧）：双手背到身后，前面装没事；书从腰两侧露出来 → 拉开 → 撕成两半、碎片往下掉 ──
parts.armLQ_back = G(26, 24, `
  .WV...
  .WVVU.
  .WVVUu
  .WVVUu
  ..WVVUu
  ..WVVUu
  ..WVVUu
  ...WVVUu
  ...WVVUu
  ...WVVUu
  ...CcttU
  ...ctjuu
  .....uu.
`.split('\n').map((s) => s.trim()).filter(Boolean).map((s) => s.padEnd(8, '.')).join('\n'));
parts.armRQ_back = far(['25:14 W', '26:13 WV', ...rep(27, 31, '13 WVU'), '32:13 WVU', '33:14 VU', '34:14 U']);
parts.tear0 = ['37:30 OPPQo', '38:30 OQQqo', '39:30 oqqqo', '37:10 OPPP', '38:10 OQQQ', '39:10 oqqq'];
// 撕开：两半纸从腰两侧往外拉，锯齿撕口朝里，纸上有竖排字
parts.tear1 = [...G(29, 31, `
  ...OPo..
  ..PPPPQ.
  .PPqPqQ.
  PPPqPqQQ
  .PPPPPQQ
  PPPqPqPQ
  .PPqPqPQ
  PPPPPPQQ
  .PPqPPQq
  ..PPPQq.
  ...OQo..
`), ...G(6, 32, `
  ..OPo...
  .PPPPP..
  .PqPqPP.
  PPqPqPPP
  PPPPPPP.
  PPqPqPPP
  .PqPqPP.
  PPPPPQP.
  .PPqPQ..
  ..OQo...
`)];
// 撕成碎片：两手攥着残片，碎纸往下飘
parts.tear2 = [...G(30, 35, `
  .P.PP..
  PPQPPQ.
  PqPPqQ.
  .PPqPQ.
  .PPPQq.
  ..PQq..
`), ...G(7, 36, `
  .P.PP.
  PPPqPP
  PqPPPQ
  .PqPQ.
  ..PQ..
`), '44:36 PQ', '45:36 Qq', '48:32 PP', '49:33 Q', '52:37 P', '53:37 Q', '47:10 PQ', '48:10 Qq', '54:8 P', '55:8 Q'];
const tearBase = (paperP, hd = 0) => [L('tailQ'), L(paperP), L('armRQ_back'), L('sheathQ'), L('bodyQ'), L('knotQ', 0, 0, true), L('headQ', 0, hd), L('locksQ', 0, hd, true), L('armLQ_back', 0, 0, true), L('hiltQ', 0, 0, true)];
frames.tearQ0 = fr('Q', tearBase('tear0'), { exprs: ['smile', 'proud', 'awkward'] });
frames.tearQ1 = fr('Q', tearBase('tear1'), { exprs: ['smile', 'proud', 'awkward'] });
frames.tearQ2 = fr('Q', tearBase('tear2', 1), { exprs: ['smile', 'proud', 'awkward'] });
Object.assign(LABELS, { tearQ0: '撕书1', tearQ1: '撕书2', tearQ2: '撕书3' });

// ── 鞠躬 Q（2 帧）：两手交叠在腹前，上身往前倾（每 k 行前移 1 格），头低下 ──
parts.armLQ_clasp = G(17, 24, `
  ..........WV..
  ..........WVU.
  ..........WVUu
  ..........WVUu
  ..........WVUu
  ..........WVUu
  ..........WVUu
  .........WVVUu
  .........WVVUu
  ........WVVUu.
  ......WWVVVUu.
  ....WWVVVVUu..
  ..CWVVVVVUu...
  ..cVVVVVUUu...
  ...tUVVVUu....
  ....uUUUu.....
  ......uu......
`);
parts.handsQ_clasp = ['35:17 HS', '36:16 HSSs', '37:16 SSSs', '38:16 SmSs', '39:17 ss'];
parts.armRQ_clasp = far(G(11, 25, `
  ...WV...
  ..WVVU..
  ..WVVU..
  ..WVVU..
  .WVVU...
  .WVVU...
  .WVVU...
  .WVVUU..
  .WVVVUU.
  ..WVVVVU
  ...UVVVU
`));
const BOW = [[8, 1], [4, 3]];
BOW.forEach(([k, hdy], n) => {
  const sh = (p) => shear(parts[p], 42, k, -1);
  for (const p of ['torsoQ', 'armLQ_clasp', 'armRQ_clasp', 'handsQ_clasp', 'tailQ', 'locksQ']) parts[p + '_bow' + n] = sh(p);
  parts['upperQ_bow' + n] = rows(parts['torsoQ_bow' + n], 22, 39);
  const hdx = shearAt(18, 42, k, -1);
  frames['bowQ' + n] = fr('Q', [L('tailQ_bow' + n), L('armRQ_clasp_bow' + n), L('sheathQ'), L('skirtQ'), L('shoesQ'), L('upperQ_bow' + n), L('headQ', hdx, hdy), L('locksQ_bow' + n, 0, hdy, true),
    L('armLQ_clasp_bow' + n, 0, 0, true), L('handsQ_clasp_bow' + n), L('hiltQ', 0, 0, true)], { exprs: ['neutral', 'smile', 'awkward'] });
  LABELS['bowQ' + n] = '鞠躬' + (n + 1);
});

// ── 骑鹏坐姿 S（2 帧）：跪坐，双腿收在身下，裙子铺成一团；风从前面吹，马尾和袖子往后飘（鹏另画） ──
const D = 30;
parts.sheathS_seat = [...rows(parts.sheathS, 38, 53), '54:22 Yy'];
parts.seatS = G(8, 70, `
  ..........WWVVVVUu.........
  ........WWWVVVVVVUUu.......
  ......WWWWVVVVVVVVUu.......
  ....WWWWVVVVVVVVVVVUu......
  ...WWWVVVVVVVVVVVVVVUu.....
  ..WWVVVVVVVUVVVVVVVVUUu....
  ..WVVVVVVVVVUVVVVVVVVUu....
  .WWVVVVVVVVVVUVVVVVVVUUu...
  .WVVVVVVVVVVVVUVVVVVVVUu...
  .WVVVVVVVVVVVVVUVVVVVVUu...
  .WVVVVVVVVVVVVVVUVVVVVUUu..
  .UVVVVVVVVVVVVVVVUVVVVVUu..
  .CCCCCCCCcccccccccccctttUu.
  .ttttttttttttttttttttjjjjCc
  ......................jjCct
  .......................jjjj
`);
parts.sleeveWind0 = ['70:24 VUu', '71:25 VUUu', '72:26 UUuu', '73:28 uu'];
parts.sleeveWind1 = ['70:24 VUu', '71:25 VUu', '72:26 VUUu', '73:27 UUuu', '74:29 uu'];
parts.ribbonWind0 = ['3:29 ccc', '4:31 tcc', '5:34 tc'];
parts.ribbonWind1 = ['3:30 cc', '4:32 tccc', '6:35 tc'];
[0, 1].forEach((n) => {
  frames['rideS' + n] = fr('S', [L('tailS_wind' + n, 0, D - 1), L('seatS'), L('torsoS', 0, D), L('sheathS_seat', 1, D - 2, true), L('headS', 0, D - 1 + n), L('ribbonWind' + n, 0, D - 1 + n),
    L('armS_fwd', 0, D - 1, true), L('handS_fwd', 0, D - 1), L('sleeveWind' + n, 0, 0)], { exprs: ['proud', 'neutral', 'smile'], talk: true });
  LABELS['rideS' + n] = '骑鹏' + (n + 1);
});

const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  walk: { seq: [0, 1, 2, 3, 4, 5].map((k) => [(k + 1) / 6, 'walkS' + k]), loop: true },
  leave: { seq: [0, 1, 2, 3, 4, 5].map((k) => [(k + 1) / 6, 'walkS' + k]), loop: true },
  hold: { seq: [[0.4, 'scrollQ0'], [1, 'scrollQ1']] },
  stun: { seq: [[0.5, 'stunQ0'], [1, 'stunQ1']] },
  tear: { seq: [[0.33, 'tearQ0'], [0.66, 'tearQ1'], [1, 'tearQ2']] },
  bow: { seq: [[0.3, 'bowQ0'], [0.75, 'bowQ1'], [1, 'bowQ0']] },
  ride: { seq: [[0.5, 'rideS0'], [1, 'rideS1']], loop: true },
};

module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE, parts, frames, ACTS, FACES, LABELS };
