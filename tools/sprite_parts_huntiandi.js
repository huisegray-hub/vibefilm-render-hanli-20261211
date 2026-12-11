// 魂天帝（魂族族长，斗帝）手画像素部件。帧 56 宽 × 108 高，脚底点 [28,106]（比族人男 crowdM 高一号，同 xiaoyanKing 像素格）。
// 造型：黑金帝袍落地（大袖、金边、前身金边蔽膝）、云肩（金边扇贝下沿）、金腰带红玉扣；黑长发中分、两缕垂在胸前、背后长到腰；金帝冠三尖红玉；红眼。
// 光从左上来。外描边、投影线由 tools/sprite_build.js 自动加。明暗重排、褶线、圆柱袖用 tools/sprite_parts_xiaoyan_common.js 的整格变换。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');
const C = require('./sprite_parts_xiaoyan_common.js');

const W = 56, H = 108, FOOT = [28, 106];
const PAL = {
  K: '#07050b',
  l: '#6b6380', L: '#433d55', M: '#2a2638', G: '#1a1724', g: '#0e0c15',
  Y: '#fff3b0', O: '#e9b949', o: '#a9772b', Q: '#5f3c19',
  R: '#ef4a3c', r: '#9c1d2c', X: '#520c1c',
  H: '#ecc6a8', S: '#d2a688', s: '#9c6e5a', m: '#5e3a40',
  a: '#625b78', h: '#3e3852', B: '#211d2e', b: '#110e19',
  W: '#f2ebe6', x: '#3a0e18', e: '#ffb39a',
  P: '#3a3344', p: '#221d29',
};
const RAMPS = ['lLMGg', 'YOoQ', 'RrX', 'HSsm', 'ahBb', 'Pp', 'We'];
const ROBE = 'lLMGg';
const DARKER = { l: 'L', L: 'M', M: 'G', G: 'g', Y: 'O', O: 'o', o: 'Q', R: 'r', r: 'X', H: 'S', S: 's', s: 'm', a: 'h', h: 'B', B: 'b', P: 'p' };
const far = (p) => recolor(p, DARKER);
const parts = {};
// 左半边写出来，右半边镜像（map 把受光色换成背光色）
const symG = (x0, y0, text, map) => G(x0, y0, text.split('\n').map((s) => s.trim()).filter((s) => s.length)
  .map((r) => r + r.split('').reverse().map((c) => (map[c] !== undefined ? map[c] : c)).join('')).join('\n'));
const shape = (y0, y1, fn) => { const o = []; for (let y = y0; y <= y1; y++) { const [a, b] = fn(y); if (b >= a) o.push(`${y}:${a} ${'M'.repeat(b - a + 1)}`); } return o; };
const lerp = (a, b, t) => a + (b - a) * t;

// ════════════ 头 ════════════
parts.headF = C.merge(symG(17, 0, `
  ..........Y
  ......Y...Y
  ......YO.YO
  ......YOOYR
  ....hhYOOOR
  ...ahBQoooo
  ..ahBBBBBBB
  .ahBBBBBBBB
  .ahBBBBBBBh
  ahBBBBBBBhB
  ahBBBBBBhBS
  ahBBBBBhBHS
  ahBBBBhBHSS
  ahBBBhBHSSS
  ahBBhBHSSSS
  .ahBhHSSSSS
  .ahBhHSSSSS
  .ahBhHSSSSS
  .ahBhHSSSSS
  .ahBhHSSSSS
  .ahBhBHSSSS
  .ahBb.HSSSS
  .ahBb..SSSS
  .ahBb...SSS
  .ahBb...sSS
  ..hBb...mss
  ..hBb...mss
`, { a: 'b', h: 'B', H: 'S', Y: 'O', O: 'o', R: 'X' }), [
  '7:21 aa', '8:20 aaa', '9:19 aa', '7:33 h', '8:34 hh',
  '8:28 b', '9:28 Bb', '13:24 s|31 s', '15:33 s', '16:33 s', '17:33 s', '18:33 s', '19:33 s', '20:32 s', '21:32 s', '22:31 s', '23:30 s',
]);
// 3/4（朝画面左）
parts.headQ = G(17, 0, `
  ........Y.............
  .....Y..YO..Yo........
  .....YO.YOO.YOo.......
  .....YOOYRXOOOo.......
  ....hYOOORXOOOoB......
  ..ahBQoooooooooQBb....
  .ahBBBBBBBBBBBBBBBBb..
  ahBBaaBBBBBBBBBBBBBBb.
  ahBaaBBBhbBBBBBBhBBBb.
  aBBBBBBhBBbBBBBBBBBBBb
  aBBBBBhSSbBBBBBBBBBBBb
  aBBBBhHSSSbBBBBBBBBBBb
  aBBBhHSSSSSbBBBBBBBBBb
  aBBhHSSSSSSSbBBBBBBBBb
  .BhHSSSSSSSSSbBBBBBBBb
  .hHSSSSSSSSSSsbBBBBBBb
  .HSSSSSSSSSSSsbBBBBBBb
  .HSSSSSSSSSSSsbBBBBBBb
  HSSSSSSSSSSSssbBBBBBBb
  HSSSSSSSSSSSsbbBBBBBBb
  .SSSSSSSSSSSsbBBBBBBBb
  .SSSSSSSSSSssbBBBBBBb.
  ..SSSSSSSSssb.BBBBBBb.
  ...SSSSSSss...BBBBBb..
  ....sSSSss....BBBBb...
  ......sss.....BBBb....
  ......sss.....BBb.....
`);
// 侧面（朝画面左）：额 → 眉骨 → 鼻尖 → 唇 → 下巴，长发盖住耳朵
parts.headS = G(17, 0, `
  ...........Y..........
  ........Y..YO..o......
  ........YO.YOo.Oo.....
  ........YOOROOOOo.....
  ......hhYOOOOOOoB.....
  .....ahBQoooooooQBb...
  ....ahBBBBBBBBBBBBBb..
  ...ahBBaaBBBBBBBBBBBb.
  ...aBBaaBBBBBBBBBBBBb.
  ..ahBBBBBBBBBBBBBBBBBb
  ..aBBhBBBBBBBBBBBBBBBb
  ..hSBBhBBBBBBBBBBBBBBb
  ..HSSSBhBBBBBBBBBBBBBb
  ..HSSSSBBhBBBBBBBBBBBb
  ..HSSSSSBBBBBBBBBBBBBb
  ..HSSSSSSbBBBBBBBBBBBb
  .HSSSSSSSsbBBBBBBBBBBb
  ..SSSSSSSsbBBBBBBBBBBb
  .HSSSSSSSsbBBBBBBBBBBb
  HSSSSSSSSsbBBBBBBBBBBb
  ..SSSSSSSsbBBBBBBBBBBb
  .SSSSSSSssbBBBBBBBBBBb
  ..SSSSSSs.bBBBBBBBBBBb
  ..SSSSSSs..BBBBBBBBBb.
  ...sSSSss..BBBBBBBBb..
  .....sss...BBBBBBBb...
  .....sss...BBBBBBb....
`);
// ════════════ 表情（只画五官，'.' 不动底下的皮肤）════════════
// F：x23..32，y14..22。眼 3 格（眼白 · 红瞳 · 眼白），上眼皮一行。
// 加老：浓粗眉、眼袋、法令纹（鼻翼到嘴角的 s/m 阴影线）
const FF = {
  neutral: ['bbbbb.bbbb', 'bbbbb.bbbb', '.bbb..bbb.', '.WRW..WRW.', 's.........', 's....s....', '.s.......s', '..smmmms..', '..........'],
  smirk: ['bbbbb..bbb', 'bbbbb.b...', '.bbb..bbb.', '.bRW..bRW.', 's.........', 's....s....', '.s....m..s', '..smmmm...', '..........'],
  angry: ['bbb....bbb', 'bbbb..bbbb', '..bb..bb..', '.WRb..bRW.', 's.........', 's....s....', '.smmmmmms.', '..mWWWWm..', '...mmmm...'],
  shock: ['.bbb..bbb.', 'bbbbbbbbbb', '.bbb..bbb.', '.WRW..WRW.', 's.WWs.WWW.', 's....s....', '.s...xx..s', '..s.xxxx.s', '....xx....'],
};
// Q：x18..27。远眼 2 格，近眼 3 格。加老：浓眉、眼袋、法令纹
const FQ = {
  neutral: ['..........', '.bbb.bbbbb', '..ss..sss.', '..RW..WRW.', '..s...sss.', 's...s.....', '.s.ahhhas.', '..sammas..', '...ahha...'],
  smirk: ['..........', '.bbb.bbbb.', '..ss..sss.', '..Rb..bRW.', '..s...sss.', 's...s.....', '.s.ahhhas.', '..samma...', '...ahha...'],
  angry: ['.b......bb', '..bbb.bbb.', '..ss..ss..', '..Rb..bRW.', '..s...sss.', 's...s.....', '.sahhhhas.', '..amWWma..', '...ahha...'],
  shock: ['.bbb.bbbb.', '..........', '..ss..sss.', '..RW..WRW.', '..s...sss.', 's...s.....', '.s.ahhhas.', '..saxxas..', '...axxa...'],
};
// 魂天帝 F 正脸同样加眉骨阴影、灰须
FF.neutral = ['..........', 'bbbb..bbbb', '.ss....ss.', '.WRW..WRW.', '.s......s.', 's....s...s', '.s.ahhha.s', '..sammas..', '...ahha...'];
FF.smirk = ['..........', 'bbbb..bbb.', '.ss....ss.', '.bRW..bRW.', '.s......s.', 's....s...s', '.s.ahhha.s', '..samma...', '...ahha...'];
FF.angry = ['bb......bb', '.bbb..bbb.', '.ss....ss.', '.WRb..bRW.', '.s......s.', 's....s...s', '.sahhhhas.', '..amWWma..', '...ahha...'];
FF.shock = ['bbbb..bbbb', '..........', '.ss....ss.', '.WRW..WRW.', '.s......s.', 's....s...s', '.s.ahhha.s', '..saxxas..', '...axxa...'];// S：x17..23，y15..23。加老：粗眉、鼻翼到嘴角法令纹
const FS = {
  neutral: ['...bbb.', '..bbbb.', '...bb..', '...RW..', '.......', 's..s...', 's......', 's.mm...', '.......'],
  smirk: ['...bbb.', '..bbbb.', '...bb..', '...Rb..', '.......', 's..s...', 's..m...', 's.m....', '.......'],
  angry: ['..bbb..', '..bbbb.', '...bb..', '...Rb..', '.......', 's..s...', 's.mm...', 's.WW...', '..mm...'],
  shock: ['...bb..', '..bbbbb', '...bb..', '...RW..', '...WW..', 's..s...', 's.xx...', 's.xx...', '..xx...'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(23, 14, v.join('\n')); FACES.F.talk[k] = ['21:26 mxxm', '22:27 xx']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(18, 14, v.join('\n')); FACES.Q.talk[k] = ['21:20 mxxm', '22:21 xx']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(17, 15, v.join('\n')); FACES.S.talk[k] = ['22:19 xx', '23:19 xx']; }

// 胸前两缕长发（正面）：从鬓角垂到胸口，发梢收尖
parts.locksF = [...rep(27, 33, '18 ahBb|34 BBBb'), ...rep(34, 38, '19 ahb|35 BBb'), '39:19 hb|35 Bb', '40:20 b|35 b'];
parts.locksQ = [...rep(27, 33, '18 ahBb'), ...rep(34, 38, '19 ahb'), '39:19 hb', '40:20 b'];
// 背后长发（侧面）：从后脑一路垂到腰下，发梢分两股
parts.hairS = [
  ...rep(24, 28, '30 hBBBBBBb'), ...rep(29, 36, '31 hBBBBBBb'), ...rep(37, 46, '32 hBBBBBb'), ...rep(47, 54, '33 hBBBBb'),
  '55:33 hBBb|38 b', '56:33 hBBb', '57:34 hBb', '58:34 hb', '59:34 b',
];
parts.hairS = C.marks(parts.hairS, 'ahBb', C.creases([34, 26, 35, 54, null], [36, 30, 37, 50, null]).map((l) => l.replace(/-/g, '+')));
// 背后长发（3/4）：从右肩后面露出来
parts.hairQ = [...rep(22, 30, '37 BBBb'), ...rep(31, 44, '38 BBBb'), ...rep(45, 52, '38 BBb'), '53:38 Bb', '54:38 b'];

// ════════════ 身体 · 正面 ════════════
// 躯干：宽肩 → 收腰（腰带）→ 袍摆一路放宽到落地
const HEM = 101;
const skirtX = (y) => { const t = (y - 56) / (HEM - 56); return [Math.round(lerp(18, 10, t)), Math.round(lerp(37, 45, t))]; };
const torsoF = [...C.block([[26, 26, 22, 33], [27, 27, 19, 36], [28, 28, 16, 39], [29, 29, 15, 40], [30, 34, 14, 41], [35, 44, 17, 38], [45, 51, 18, 37], [52, 55, 19, 36]], 'M'), ...shape(56, HEM, skirtX)];
parts.bodyF = C.relight(torsoF, ROBE, { lit: 0.3, dark: 0.3, row: (y) => (y >= 56 && y <= 58 ? 1 : 0) });
parts.bodyF = C.marks(parts.bodyF, ROBE, C.creases([20, 60, 15, 98, 'L'], [23, 58, 21, 98, 'L'], [34, 60, 38, 98, 'L'], [37, 62, 42, 98, null], [26, 46, 25, 51, null]));
// 交领：右衽，金边斜下；里面红内领
const lapel = []; for (let y = 27; y <= 51; y++) { const x = Math.round(22 + (y - 27) * 11 / 24); lapel.push(`${y}:${x} Oo`); }
parts.collarF = [...lapel, '27:30 rrO', '28:29 rrO', '29:29 rO', '30:28 rO', '31:28 O', '26:24 rRRRRrr', '27:24 rRRRRr', '28:25 RRRr', '29:26 Rr'];
// 金腰带 + 红玉扣
parts.beltF = ['52:19 YYOOOOOOOOOOOOOOOo', '53:19 OOOOOooOOooOOOOOoQ', '54:19 ooooooooooooooooQQ', '55:19 QQQQQQQQQQQQQQQQQQ', '52:26 YRRo', '53:26 RRrX', '54:26 rrXX'];
// 蔽膝：前身中间一条金边长片，中间一只魂族纹（竖眼）
const panel = [];
for (let y = 56; y <= 96; y++) { const t = (y - 56) / 40, xl = Math.round(lerp(23, 21, t)), xr = Math.round(lerp(32, 34, t)); panel.push(`${y}:${xl} O${'G'.repeat(xr - xl - 1)}o`); }
parts.panelF = C.merge(panel, ['62:26 .YO.', '63:25 YoXoO', '64:25 OXRXo', '65:25 oXRXo', '66:25 .oXo.', '67:26 .o.',
  '73:27 o', '74:26 oYo', '75:27 o', '82:27 o', '83:26 oOo', '84:27 o', '90:27 o', '91:26 oOo', '92:27 o']);
// 下摆金边
parts.hemF = ['97:10 YYOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOo', '98:10 oooooooooooooooooooooooooooooooooooQ'];
// 靴尖：落地袍下只露出黑靴头和金靴口
parts.shoesF = ['102:18 PPPPPPp|30 PPPPPPp', '103:17 PPPPPPPp|30 PPPPPPPp', '104:17 ppppppppp|30 ppppppppp'];

// 云肩：圆领短披，五片扇贝下沿，金边；前面 V 开口露出红内领
function mantle(cx, hw, yTop, yBot) {
  const out = new Map();
  for (let y = yTop; y <= yBot; y++) for (let x = cx - hw; x < cx + hw; x++) {
    const au = Math.abs((x + 0.5 - cx) / hw);
    const yStart = yTop + (au > 0.5 ? Math.round((au - 0.5) * 9) : 0);          // 肩线往外往下溜
    const lobe = Math.abs(Math.cos(au * Math.PI * 2.5));                          // 扇贝：中间、0.4、0.8 三处下垂
    const bot = Math.round(yBot - au * 3 - (1 - lobe) * 2.4);
    if (y < yStart || y > bot) continue;
    if (Math.abs(x + 0.5 - cx) < Math.max(0, 4 - (y - yTop) * 0.36)) continue;     // 前面 V 开口
    out.set(`${x},${y}`, 'M');
  }
  return C.fromMap(out);
}
// 金边：下沿两格（上 Y/O 下 o/Q，背光侧暗一档）
function trimEdges(part, cx) {
  const m = C.toMap(part), o = new Map(m);
  for (const [k] of m) {
    const [x, y] = k.split(',').map(Number), lit = x < cx;
    if (!m.has(`${x},${y + 1}`)) { o.set(k, lit ? 'o' : 'Q'); if (m.has(`${x},${y - 1}`)) o.set(`${x},${y - 1}`, lit ? 'O' : 'o'); }
  }
  return C.fromMap(o);
}parts.mantleF = trimEdges(C.relight(mantle(28, 15, 26, 40), ROBE, { lit: 0.34, dark: 0.26, hi: [[26, 29, 0.42]] }), 28);
// 金肩章纹（云纹三点）
parts.mantleFx = ['30:18 o|37 o', '31:17 o.o|36 o.o', '32:18 o|37 o'];

// 大袖（正面）：从肩顶垂下、往下放宽，金袖口，袖里红衬
function sleeveF(top, xl0, xr0, xl1, xr1, cuff) {
  const out = [];
  for (let y = top; y <= cuff + 3; y++) {
    const t = (y - top) / (cuff + 3 - top), xl = Math.round(lerp(xl0, xl1, Math.pow(t, 0.8))), xr = Math.round(lerp(xr0, xr1, t));
    const r = y === top ? [xl + 2, xr - 1] : y === top + 1 ? [xl + 1, xr] : [xl, xr];
    out.push(`${y}:${r[0]} ${'M'.repeat(r[1] - r[0] + 1)}`);
  }
  return out;
}
const SLV = sleeveF(28, 13, 19, 8, 22, 70);
parts.sleeveLF = C.relight(SLV, ROBE, { lit: 0.38, dark: 0.3, hi: [[28, 32, 0.6]] });
parts.sleeveLF = C.marks(parts.sleeveLF, ROBE, C.creases([15, 40, 11, 66, 'L'], [18, 44, 17, 68, 'L'], [20, 54, 21, 69, null]));
parts.sleeveLF = C.merge(parts.sleeveLF, ['70:8 YOOOOOOOOOOOOOo', '71:8 ooooooooooooooQ', '72:9 rrrrrrrrrrrrX', '73:10 XXXXXXXXXXX']);
parts.sleeveRF = mirror(parts.sleeveLF, W, DARKER);
// 手（正面下垂）：掌背朝外，四指分开，拇指在里侧
parts.handLF = G(12, 75, `
  .HSSs..
  HSSSSss
  HSSSSSs
  SmSmSss
  SmSmSs.
  SmSmSs.
  .s.s.s.
`);
parts.handRF = mirror(parts.handLF, W, { H: 'S', S: 's', s: 'm' });

// ════════════ 3/4（朝画面左）════════════
parts.bodyQ = shift(parts.bodyF, -2);
parts.collarQ = shift(parts.collarF, -4);
parts.beltQ = shift(parts.beltF, -2);
parts.panelQ = shift(parts.panelF, -4);
parts.hemQ = shift(parts.hemF, -2);
parts.shoesQ = ['102:14 PPPPPPPp|28 PPPPPPp', '103:13 PPPPPPPPp|28 PPPPPPPp', '104:13 ppppppppp|28 ppppppppp'];
parts.mantleQ = shift(trimEdges(C.relight(mantle(27, 15, 26, 40), ROBE, { lit: 0.3, dark: 0.3, hi: [[26, 29, 0.36]] }), 27), -1);
parts.mantleQx = ['30:16 o', '31:15 o.o', '32:16 o'];
// 远袖（画面左，在身后，只露外沿）；近袖（画面右，盖在身上）
parts.sleeveLQ = shift(C.relight(sleeveF(29, 13, 18, 9, 19, 70), ROBE, { lit: 0.45, dark: 0.2, hi: [[29, 32, 0.6]] }), -2);
parts.sleeveLQ = C.merge(C.marks(parts.sleeveLQ, ROBE, C.creases([11, 42, 9, 66, 'L'])), ['70:7 YOOOOOOOOOo', '71:7 ooooooooooQ', '72:8 rrrrrrrrX', '73:9 XXXXXXX']);
const SLQ = sleeveF(28, 34, 41, 33, 47, 70);
parts.sleeveRQ = C.merge(C.marks(C.relight(SLQ, ROBE, { lit: 0.3, dark: 0.3, shift: 1, hi: [[28, 31, 0.5]] }), ROBE, C.creases([37, 40, 36, 68, 'L'], [41, 46, 43, 68, 'L'])),
  ['70:33 OOOOOOOOOOOOOOo', '71:33 ooooooooooooooQ', '72:34 rrrrrrrrrrrrX', '73:35 XXXXXXXXXXX']);
parts.handLQ = G(8, 75, `
  .HSs.
  HSSSs
  SmSms
  SmSms
  .s.s.
`);
parts.handRQ = far(G(37, 75, `
  .HSSs.
  HSSSSs
  SSSSSs
  SmSmSs
  SmSmSs
  .s.s..
`));

// ════════════ 侧面（朝画面左）════════════
// 胸在左、背在右；袍摆前短后长拖地
const skirtSX = (y) => { const t = (y - 56) / (HEM - 56); return [Math.round(lerp(20, 13, t)), Math.round(lerp(35, 42, Math.pow(t, 0.9)))]; };
parts.bodyS = C.relight([...C.block([[26, 26, 25, 31], [27, 27, 22, 33], [28, 29, 20, 35], [30, 34, 19, 36], [35, 44, 19, 36], [45, 51, 20, 35], [52, 55, 21, 34]], 'M'), ...shape(56, HEM, skirtSX)], ROBE,
  { lit: 0.3, dark: 0.3, row: (y) => (y >= 56 && y <= 58 ? 1 : 0) });
parts.bodyS = C.marks(parts.bodyS, ROBE, C.creases([22, 60, 16, 98, 'L'], [28, 60, 27, 98, 'L'], [33, 60, 38, 98, null], [21, 40, 20, 50, null]));
parts.collarS = ['27:22 YOo', '28:21 YO', ...rep(29, 34, '20 YO'), '35:20 Yo', '36:20 Yo', ...rep(37, 51, '20 Y')];
parts.beltS = ['52:21 YYOOOOOOOOOOOo', '53:21 OOOOOOOOOOOOoQ', '54:21 ooooooooooooQQ', '55:21 QQQQQQQQQQQQQQ', '52:20 YR', '53:20 Rr', '54:20 rX'];
parts.panelS = (() => { const o = []; for (let y = 56; y <= 96; y++) { const [xl] = skirtSX(y); o.push(`${y}:${xl} o`); } return o; })();
parts.hemS = (() => { const o = []; for (const [y, a, b] of [[97, 'Y', 'O'], [98, 'o', 'o']]) { const [xl, xr] = skirtSX(y); o.push(`${y}:${xl} ${a}${b.repeat(xr - xl)}`); } return o; })();parts.shoesS = ['102:13 PPPPPPPp|22 Pp', '103:12 PPPPPPPPp|22 Ppp', '104:12 ppppppppp|22 ppp'];
parts.mantleS = trimEdges(C.relight(mantle(28, 10, 26, 39), ROBE, { lit: 0.34, dark: 0.26, hi: [[26, 29, 0.5]] }), 20);
// 侧面大袖：垂在身侧中间，袖口前后摆开
parts.sleeveS = C.merge(C.marks(C.relight(sleeveF(28, 24, 32, 20, 36, 70), ROBE, { lit: 0.38, dark: 0.3, hi: [[28, 32, 0.6]] }), ROBE, C.creases([26, 38, 23, 68, 'L'], [30, 42, 31, 68, 'L'])),
  ['70:20 YOOOOOOOOOOOOOOOo', '71:20 ooooooooooooooooQ', '72:21 rrrrrrrrrrrrrrX', '73:22 XXXXXXXXXXXXX']);
parts.handS = G(24, 75, `
  .HSs..
  HSSSs.
  HSSSss
  SmSms.
  SmSms.
  .s.s..
`);

// ════════════ 摆架势（3/4）：远手往前平伸立掌（五指张开），近手负在身后；重心压低 1 格 ════════════
const armTube = (pts, r, o = {}) => C.tube(pts, r, ROBE, Object.assign({ t0: 0.4, t1: -0.1, t2: -0.55 }, o));
// 前臂平伸，大袖从小臂下面垂成一片，袖口金边沿着前沿
parts.stArmQ = (() => {
  const arm = armTube([[17, 32], [11, 38], [5, 41]], [3.6, 3.4, 3.2]);
  const drape = [];
  for (let y = 40; y <= 60; y++) {
    const t = (y - 40) / 20, xl = Math.round(lerp(3, 7, t * t)), xr = Math.round(lerp(14, 13, t) - (t > 0.75 ? (t - 0.75) * 20 : 0));
    if (xr >= xl) drape.push(`${y}:${xl} ${'M'.repeat(xr - xl + 1)}`);
  }
  let p = C.merge(C.relight(drape, ROBE, { lit: 0.34, dark: 0.3, shift: 0 }), arm);
  p = C.marks(p, ROBE, C.creases([9, 44, 9, 58, 'L'], [12, 42, 11, 56, null], [14, 36, 10, 41, 'U']));
  const m = C.toMap(p);
  for (const [k] of C.toMap(p)) {   // 袖口金边：每行最左一格 + 腕口一圈
    const [x, y] = k.split(',').map(Number);
    if (y >= 38 && !m.has(`${x - 1},${y}`)) m.set(k, y < 45 ? 'Y' : 'O');
    if (y >= 40 && !m.has(`${x},${y + 1}`)) m.set(k, 'Q');
  }
  return C.fromMap(m);
})();// 立掌：掌心朝前（画面左），四指并起朝上，拇指张开；腕在右下
parts.stPalmQ = G(-1, 32, `
  .S.S....
  HSmSmS..
  HSmSmS..
  HSmSmSs.
  HSSSSSs.
  HSSSSSsHs
  .SSSSSSSs
  ..sSSSss.
`);
// 近臂负在身后：只露出肩到肘的一截袖子
parts.stBackQ = (() => {
  const p = C.relight(sleeveF(28, 34, 41, 36, 46, 56), ROBE, { lit: 0.3, dark: 0.3, shift: 1, hi: [[28, 31, 0.5]] });
  return C.marks(C.merge(p, ['59:37 GGGGGGGGg', '60:39 gggg']), ROBE, C.creases([39, 36, 41, 58, 'L']));
})();
// ════════════ 帧 ════════════
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const fr = (view, layers, o = {}) => Object.assign({ view, layers, faces: true }, o);
const frames = {};
frames.idleF = fr('F', [L('bodyF'), L('panelF'), L('hemF'), L('shoesF'), L('collarF'), L('beltF', 0, 0, true), L('headF'), L('sleeveLF', 0, 0, true), L('sleeveRF', 0, 0, true),
  L('mantleF', 0, 0, true), L('mantleFx'), L('locksF', 0, 0, true), L('handLF'), L('handRF')], { talk: true });
frames.idleQ = fr('Q', [L('hairQ'), L('sleeveLQ'), L('handLQ'), L('bodyQ'), L('panelQ'), L('hemQ'), L('shoesQ'), L('collarQ'), L('beltQ', 0, 0, true), L('headQ'), L('sleeveRQ', 0, 0, true),
  L('mantleQ', 0, 0, true), L('mantleQx'), L('locksQ', 0, 0, true), L('handRQ')], { talk: true });
frames.idleS = fr('S', [L('bodyS'), L('panelS'), L('hemS'), L('shoesS'), L('collarS'), L('beltS', 0, 0, true), L('headS'), L('sleeveS', 0, 0, true), L('mantleS', 0, 0, true),
  L('hairS', 0, 0, true), L('handS')], { talk: true });
frames.stanceQ = fr('Q', [L('hairQ', 0, 1), L('stBackQ', 0, 1), L('bodyQ', 0, 1), L('panelQ', 0, 1), L('hemQ', 0, 1), L('shoesQ', 0, 0), L('collarQ', 0, 1), L('beltQ', 0, 1, true), L('headQ', 0, 1),
  L('stArmQ', 0, 1, true), L('mantleQ', 0, 1, true), L('mantleQx', 0, 1), L('locksQ', 0, 1, true), L('stPalmQ', 0, 1)], { faceDy: 1, exprs: ['neutral', 'smirk', 'angry'], w: 64, ox: 8, foot: [36, 106] });const LABELS = { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧', stanceQ: '摆架势' };
const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  stance: { seq: [[1, 'stanceQ']] },
};
const ANCHORS = { head: [13, 0, 30, 30] };
module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE: 'K', parts, frames, ACTS, FACES, LABELS, ANCHORS };
