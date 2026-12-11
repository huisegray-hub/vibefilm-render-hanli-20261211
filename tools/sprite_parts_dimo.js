// 地魔老鬼（七星斗宗，冰寒属性）手画像素部件。帧 48 × 104，脚底点 [24,102]——成年，和测验员同高一号（族人男 96）。
// 造型：枯瘦驼背老者，头往前探、比肩低；秃顶，两鬓和后脑稀疏白发，山羊须几缕；青白皮肤、深眼窝、颧骨突、两腮凹；
// 冰蓝破旧长袍（下摆撕成锯齿、打补丁、袖口破），草绳腰带；手指细长、指甲长而发黄。
// 光从左上来。材质色带：袍 l L M G g（冰白 → 深蓝）  旧镶边 O R r q  皮肤 H S s m（暗部偏青灰）  白发 W w v
//   指甲 N n  草绳 T D  鞋 P Z z  鞋底 k j  眼 b（瞳）i（冰蓝反光）e（眼白）  口 x y  霜 c
// 部件写法照 tools/sprite_parts_xiaoyanKing.js：头、脸、手、鞋手画网格；袍身按行给左右边界后 relight 分明暗、creases 压褶。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');
const C = require('./sprite_parts_xiaoyan_common.js');

const W = 48, H = 104, FOOT = [24, 102];
const PAL = {
  K: '#0b1120',
  l: '#bfe2ee', L: '#86b8d0', M: '#5a8cac', G: '#3a6184', g: '#223c5a',
  O: '#9aabb6', R: '#61707f', r: '#3e4a5a', q: '#262e3c',
  H: '#d9e8e4', S: '#a8c2c3', s: '#7c96a0', m: '#526677',
  W: '#ffffff', w: '#e2eaf0', v: '#a2b2c2',
  N: '#dcd6aa', n: '#9c9568',
  T: '#8a7656', D: '#544636',
  P: '#46506a', Z: '#2c3346', z: '#1a1f2e', k: '#a4acbc', j: '#646c80',
  b: '#0d1626', i: '#86ecff', e: '#e9fbff', x: '#2a1630', y: '#5a2a48', c: '#e8fdff',
};
const RAMPS = ['clLMGg', 'ORrq', 'HSsm', 'Wwv', 'Nn', 'TD', 'PZz', 'kj', 'ei'];
const ROBE = 'lLMGg';
const DARKER = { l: 'L', L: 'M', M: 'G', G: 'g', g: 'g', O: 'R', R: 'r', r: 'q', H: 'S', S: 's', s: 'm', W: 'w', w: 'v', N: 'n', T: 'D', P: 'Z', Z: 'z' };
const far = (part) => recolor(part, DARKER);
const parts = {};
const chk = (name, w, txt) => { txt.split('\n').map((s) => s.trim()).filter(Boolean).forEach((r, i) => { if (r.length !== w) throw new Error(`${name} row ${i} len ${r.length}`); }); return txt; };

// ════════════ 头（y9..29，比测验员低 6 格：驼背，头往前探）════════════
// 正面：秃顶亮、两鬓白发稀疏翘起、大耳朵；脸块 x18..29、y16..25 由 FACES 盖上；下巴尖、几缕山羊须。
const FQ_ = '.'.repeat(12);
parts.headF = G(15, 9, chk('headF', 18, `
  .......SSSs.......
  .....HHSSSSss.....
  ....HSSSSSSSss....
  ...HSSSSSSSSSss...
  ..wHSSSSSSSSSSsv..
  .wWHSSSSSSSSSSsvv.
  wWwHSSSSSSSSSSsmvv
  Www${FQ_}mvv
  wwH${FQ_}mwv
  .Hs${FQ_}sm.
  HSm${FQ_}msm
  SSm${FQ_}mmm
  .sm${FQ_}mm.
  ..s${FQ_}m..
  ..w${FQ_}v..
  ...${FQ_}...
  ...${FQ_}...
  ....wsSSSSSsmv....
  .....wWsssmwv.....
  ......wWwvv.......
  .......wWv........
`));
// 3/4（朝画面左）：鼻尖顶出左轮廓，耳朵在右；脸块 x17..26
const FQ10 = '.'.repeat(10);
parts.headQ = G(15, 9, chk('headQ', 18, `
  ........SSSs......
  ......HSSSSss.....
  .....HSSSSSSss....
  ....HSSSSSSSSss...
  ...HSSSSSSSSSSsv..
  ..HSSSSSSSSSSSsvv.
  ..HSSSSSSSSSSSsmvv
  ..${FQ10}SSmvv.
  ..${FQ10}Ssmwv.
  ..${FQ10}sHSmv.
  ..${FQ10}sSsmm.
  .S${FQ10}sSmmm.
  Ss${FQ10}smsm..
  ..${FQ10}mwm...
  ..${FQ10}wv....
  ..${FQ10}......
  ..${FQ10}......
  ...wsSSSSsmv......
  ....wWssmwv.......
  .....wWwv.........
  ......Wv..........
`));
// 侧面（朝画面左）：秃顶往后斜、眉骨压着深眼窝、鹰钩鼻顶在最前；嘴瘪进去、尖下巴往前翘挂几缕须；耳朵在头中间，后脑一撮白发翘着。
// 脸块 x15..21、y15..24（底图里已经画了 neutral，表情只改眉眼、嘴）
parts.headS = G(15, 9, chk('headS', 18, `
  .......wSSSSs.....
  .....HSSSSSSSsv...
  ....HSSSSSSSSSsvw.
  ...HSSSSSSSSSSSsvw
  ...HSsssSSSSSSSswv
  ..HSSSSSsssSSSSsvw
  ..wwwvSSSSSSSSsmwv
  .HSibmSSSSHSssmwv.
  .HSmmsSSSSSsmsmwv.
  HSSSSSSSSSsSmsmv..
  SSSSsSSSSSsmmsmv..
  .msSSSSSSSsmsmw...
  ..sSSSSSSSssmmv...
  .mmSSSSSSssmmw....
  ..sSSSSSSsmm......
  .HSSSSSSsmm.......
  .SSSSSssmm........
  .wsSssmm..........
  .wWwmm............
  ..wWv.............
  ..Wv..............
`));

// ════════════ 表情 ════════════
// F：x18..29、y16..25。白浓眉压在深眼窝上，瞳孔带一点冰蓝反光；颧骨下两腮凹（m）；薄嘴一条线。
const FF = {
  neutral: ['wwwvSSSSvwww', 'mibmSSSSmibm', 'smmsSHSSsmms', 'HSSSSHsSSSSs', 'HsSSSSsSSSsm', 'mmSSSssSSSmm', 'msSSSSSSSSsm', 'msSmmmmmmSsm', '.sSSSSSSSSs.', '..sSSSSSSs..'],
  smirk: ['wwwvSSSSSvww', 'mmmmSSSSmibm', 'smbmSHSSsmms', 'HSSSSHsSSSSs', 'HsSSSSsSSSsm', 'mmSSSssSSSmm', 'msSSSSSSSmsm', 'msSmmmmmmssm', '.sSSSSSSSSs.', '..sSSSSSSs..'],
  angry: ['wvSSSSSSSSvw', 'mwwvSSSSvwwm', 'smibSSSSbims', 'HSmsSHsSsmSs', 'HsSSSSsSSSsm', 'mmSSSssSSSmm', 'msSmmmmmmSsm', 'msmNNNNNNmsm', '.sSmmmmmmSs.', '..sSSSSSSs..'],
  shock: ['wwwvSSSSvwww', 'meeemSSmeeem', 'mebemSSmebem', 'smmsSHSSsmms', 'HsSSSSsSSSsm', 'mmSSSxxSSSmm', 'msSSxxxxSSsm', 'msSSxyyxSSsm', '.sSSSxxSSSs.', '..sSSSSSSs..'],
};
// Q：x17..26。远眼 c0-1，近眼 c5-8
const FQ = {
  neutral: ['wwvSSvwwwv', 'ibmSSmibmS', 'mmsSSsmmsS', 'SSSSSSSSSs', 'SSsSSSSSsm', 'msSSSSSSmm', 'SsSSSSSSsm', 'mmmmmSSSsm', 'SSSSSSSs..', '.sSSSSs...'],
  smirk: ['wwvSSSvwwv', 'mmmSSmibmS', 'mmsSSsmmsS', 'SSSSSSSSSs', 'SSsSSSSSsm', 'msSSSSSSmm', 'SsSSmSSSsm', 'mmmmSSSSsm', 'SSSSSSSs..', '.sSSSSs...'],
  angry: ['wSSSSSSSvS', 'wwvSSvwwwm', 'ibmSSmbimS', 'mmsSSsmmsS', 'SSsSSSSSsm', 'msSSSSSSmm', 'mmmmmmSSsm', 'mNNNmmSSsm', 'mmmmSSSs..', '.sSSSSs...'],
  shock: ['wwvSSvwwwv', 'eeSSmeeemS', 'ebmSSmebmS', 'mmsSSsmmsS', 'SSsSSSSSsm', 'msSSSSSSmm', 'SxxSSSSSsm', 'xyxxSSSSsm', 'SxxSSSSs..', '.sSSSSs...'],
};
// S：x15..21、y15..24
const FS0 = ['..wwwvS', '.HSibmS', '.HSmmsS', 'HSSSSSS', 'SSSSsSS', '.msSSSS', '..sSSSS', '.mmSSSS', '..sSSSS', '.HSSSSS'];
const fsx = (o) => FS0.map((r, i) => (o[i] !== undefined ? o[i] : r));
const FS = {
  neutral: FS0,
  smirk: fsx({ 1: '.HSmmmS', 6: '..sSSmS', 7: '.mmmmSS' }),
  angry: fsx({ 0: '..SSwww', 1: '.Hwwibm', 6: '..mmSSS', 7: '.NNmSSS', 8: '..mmSSS' }),
  shock: fsx({ 1: '.HebmmS', 2: '.HeemsS', 6: '..xxSSS', 7: '.xyxSSS', 8: '..xxSSS' }),
  // 吐寒气：怒眉 + 下巴掉下来、嘴张圆（S 专用，只给 breath 帧）
  breath: fsx({ 0: '..SSwww', 1: '.Hwwibm', 6: '.xxmSSS', 7: 'xyyxSSS', 8: '.xxmSSS', 9: '.HmSSSS' }),
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(18, 16, v.join('\n')); if (k !== 'shock') FACES.F.talk[k] = ['23:21 mxxxxm', '24:22 mxxm']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(17, 16, v.join('\n')); if (k !== 'shock') FACES.Q.talk[k] = ['23:17 xxxm', '24:17 xxm']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(15, 15, v.join('\n')); if (k !== 'shock' && k !== 'breath') FACES.S.talk[k] = ['22:16 xx', '23:16 xm']; }
parts.headF = [...parts.headF, ...FACES.F.set.neutral];
parts.headQ = [...parts.headQ, ...FACES.Q.set.neutral];
parts.headS = [...parts.headS, ...FACES.S.set.neutral];
const EX = ['neutral', 'smirk', 'angry', 'shock'];

// ════════════ 工具：破下摆、补丁、袖口 ════════════
// 破边：每列往上撕掉 tooth[x] 格，剩下的最底一格压成最暗（布边卷着的影子），偶尔挂一格霜
const TOOTH = [0, 2, 3, 1, 0, 0, 1, 3, 4, 2, 0, 1, 0, 0, 2, 1, 3, 2, 0, 0, 1, 4, 3, 1, 0, 2, 0, 1, 3, 1, 0, 0, 2, 3, 1, 0, 1, 0, 2, 0, 0, 1, 3, 2, 0, 1, 0, 0];
function tear(part, yb, o = {}) {
  const m = C.toMap(part), low = new Map(), ph = o.ph || 0;
  for (const k of [...m.keys()]) {
    const [x, y] = k.split(',').map(Number);
    const t = TOOTH[(x + ph + 48) % 48] * (o.k || 1);
    if (y > yb - Math.round(t)) { m.delete(k); continue; }
    if (!low.has(x) || low.get(x) < y) low.set(x, y);
  }
  for (const [x, y] of low) {
    const k = `${x},${y}`, ch = m.get(k), i = ROBE.indexOf(ch);
    if (i >= 0) m.set(k, ROBE[Math.min(4, i + 2)]);
    if ((x * 7 + (o.ph || 0)) % 5 === 0 && m.has(`${x},${y - 1}`)) m.set(`${x},${y - 1}`, 'c');
  }
  return C.fromMap(m);
}
// 补丁：一块旧镶边色的布，四周针脚
const PATCH = (x, y) => G(x, y, `
  ORRRr
  RrRrr
  RRrRr
  rrrqq`);
// 圆柱袖 + 下垂袖袋（胳膊抬起、往前伸时宽袖往下兜）
function drape(a, b, d0, d1, sh = 0) {
  const out = new Map(), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = Math.round(a[0] + (b[0] - a[0]) * t), y = Math.round(a[1] + (b[1] - a[1]) * t), d = Math.round(d0 + (d1 - d0) * t);
    for (let k = 0; k <= d; k++) {
      const key = `${x},${y + k}`; const ch = k === d ? 'g' : k >= d - 1 ? 'G' : (x + y + k) % 7 === 0 ? 'G' : 'M';
      if (!out.has(key) || ROBE.indexOf(out.get(key)) < ROBE.indexOf(ch)) out.set(key, ch);
    }
  }
  return recolor(C.fromMap(out), sh ? DARKER : {});
}
const sleeve = (pts, r, o = {}) => [...C.tube(pts, r, 'LMGg', { shift: o.far ? 1 : 0 }), ...(o.drape ? drape(pts[pts.length - 2], pts[pts.length - 1], o.drape[0], o.drape[1], o.far) : [])];

// ════════════ 身体 · 正面 ════════════
// 肩耸到下巴（驼背从正面看就是缩脖子），交领右衽、旧镶边；草绳腰带打结垂下；长袍到脚面，下摆撕成锯齿。
const torsoF = C.block([[27, 27, 17, 30], [28, 29, 14, 33], [30, 34, 13, 34], [35, 49, 14, 33]], 'M');
const lapF = []; for (let y = 28; y <= 49; y++) lapF.push(`${y}:${Math.round(27 - (y - 28) * 8 / 21)} OR`);
const skirtSpec = (y0, y1, a0, a1, b0, b1) => { const s = []; for (let y = y0; y <= y1; y++) { const t = (y - y0) / (y1 - y0); s.push([y, y, Math.round(a0 + (b0 - a0) * t), Math.round(a1 + (b1 - a1) * t)]); } return s; };
const shade = (p, o) => C.relight(p, ROBE, o);
const UPPER = { hi: [[27, 31, 0.4], [32, 34, 0.16]], row: (y) => (y >= 48 ? 1 : 0) };
const SKIRT = { lit: 0.34, dark: 0.26, row: (y) => (y <= 54 ? 1 : 0) };
const ROPE = (x0, x1) => { let a = '', b = ''; for (let x = x0; x <= x1; x++) { a += (x % 3 === 0) ? 'D' : 'T'; b += (x % 3 === 1) ? 'T' : 'D'; } return [`50:${x0} ${a}`, `51:${x0} ${b}`]; };
const KNOT = (x) => [`50:${x} TT`, `51:${x - 1} TDDT`, `52:${x} TD`, `53:${x} D|${x + 1} T`, `54:${x} T|${x + 1} D`, `55:${x} D|${x + 1} D`, `56:${x} T`, `57:${x} D`];
parts.bodyF = C.merge(
  shade(torsoF, UPPER),
  C.marks(shade(C.block(skirtSpec(52, 96, 14, 33, 10, 37), 'M'), SKIRT), ROBE, C.creases([19, 56, 16, 94, 'L'], [24, 54, 24, 95, 'L'], [29, 56, 32, 95, 'L'], [34, 60, 36, 94, null])),
  ['28:20 wwwwwww', '29:21 vwwwv'], lapF, ROPE(14, 33),
);
parts.bodyF = C.marks(parts.bodyF, ROBE, C.creases([18, 36, 22, 47, 'L'], [30, 33, 29, 46, null], [15, 46, 32, 46, 'U']));
parts.bodyF = tear(parts.bodyF, 96);
parts.knotF = KNOT(19);
parts.patchF = PATCH(28, 68);
parts.feetF = ['96:16 PPPZz|27 PPZZz', '97:16 PPPZz|27 PPZZz', '98:15 PPPZZz|27 PPZZZz', '99:15 PPZZZz|27 PZZZZz', '100:15 kkkkkj|27 kkkkkj'];
// 胳膊：宽破袖垂着，越往下越宽，袖口撕成两三个尖；袖口里伸出枯瘦的手，五指细长、指甲长
const armSpan = [[28, 28, 13, 16], [29, 29, 11, 16], [30, 33, 10, 16], [34, 40, 9, 16], [41, 48, 8, 16], [49, 58, 7, 16]];
parts.armRF = tear(C.marks(shade(C.block(armSpan, 'M'), { lit: 0.42, dark: 0.3, hi: [[28, 32, 0.6]] }), ROBE, C.creases([10, 42, 14, 45, 'U'], [12, 47, 12, 57, 'L'])), 58, { ph: 3 });
parts.cuffRF = ['56:9 gGGg', '57:9 gggg'];
parts.handRF = G(8, 58, `
  ..HSSs.
  .HSSSSs
  HSSsSSs
  S.SmSmS
  S.S.S.S
  N.S.S.S
  ..S.S.s
  ..N.N.N
  ..n.n.n`);
parts.armLF = mirror(parts.armRF, W, DARKER);
parts.cuffLF = mirror(parts.cuffRF, W);
parts.handLF = mirror(parts.handRF, W, { H: 'S' });

// ════════════ 3/4（朝画面左）════════════
// 头前探 2 格、低 1 格；右边鼓出驼背；远臂（画面左）窄、近臂（画面右）宽
const torsoQ = C.block([[25, 25, 25, 31], [26, 26, 21, 34], [27, 27, 16, 35], [28, 29, 13, 35], [30, 34, 12, 34], [35, 49, 13, 32]], 'M');
const lapQ = []; for (let y = 28; y <= 49; y++) lapQ.push(`${y}:${Math.round(24 - (y - 28) * 7 / 21)} OR`);
parts.bodyQ = C.merge(
  C.marks(shade(torsoQ, { hi: [[25, 30, 0.42], [31, 33, 0.16]], row: (y) => (y >= 48 ? 1 : 0) }), ROBE, C.creases([30, 27, 34, 33, null], [17, 36, 21, 47, 'L'], [14, 46, 31, 46, 'U'])),
  C.marks(shade(C.block(skirtSpec(52, 96, 13, 32, 9, 35), 'M'), SKIRT), ROBE, C.creases([17, 56, 14, 94, 'L'], [22, 54, 21, 95, 'L'], [27, 56, 29, 95, 'L'])),
  ['28:17 wwwwww', '29:18 vwwv'], lapQ, ROPE(13, 32),
);
parts.bodyQ = tear(parts.bodyQ, 96, { ph: 5 });
parts.knotQ = KNOT(16);
parts.patchQ = PATCH(26, 70);
parts.feetQ = ['96:14 PPPZz|25 PZZz', '97:13 PPPZZz|24 PPZZz', '98:12 PPPZZZz|24 PPZZZz', '99:12 PPZZZZz|24 PZZZZz', '100:12 kkkkkkj|24 kkkkkj'];
parts.armRQ = tear(far(shade(C.block([[29, 29, 12, 14], [30, 40, 10, 14], [41, 49, 9, 14], [50, 57, 8, 14]], 'M'), { lit: 0.5, dark: 0.25 })), 57, { ph: 9 });
parts.handRQ = G(9, 57, `
  .SSs.
  SSSSs
  SsSms
  S.S.s
  S.S.s
  n.n.n`);
const armLQspan = [[28, 28, 30, 34], [29, 34, 31, 37], [35, 48, 31, 38], [49, 58, 31, 39]];
parts.armLQ = tear(C.marks(shade(C.block(armLQspan, 'M'), { lit: 0.36, dark: 0.3, shift: 0, hi: [[28, 31, 0.5]] }), ROBE, C.creases([32, 41, 36, 44, 'U'], [35, 47, 35, 57, 'L'])), 58, { ph: 1 });
parts.cuffLQ = ['56:33 gGGg', '57:33 gggg'];
parts.handLQ = shift(parts.handRF, 24);

// ════════════ 侧面（朝画面左）════════════
// 背弓成一道弧（最高点在 x31,y31），胸口内凹，头从肩前探出去、比肩低；手垂在身前
const upS = C.block([[26, 26, 21, 28], [27, 27, 20, 30], [28, 28, 19, 31], [29, 29, 18, 32], [30, 32, 17, 33], [33, 36, 16, 33], [37, 40, 16, 32], [41, 46, 17, 31], [47, 49, 17, 30]], 'M');
parts.upperS = C.merge(
  C.marks(shade(upS, { hi: [[26, 31, 0.55], [32, 35, 0.2]], row: (y) => (y >= 48 ? 1 : 0) }), ROBE, C.creases([22, 34, 21, 46, 'L'], [27, 31, 30, 38, null])),
  ['27:20 Ow', '28:19 OR', '29:18 OR', '30:17 OR'], ROPE(17, 30),
);
parts.skirtS = tear(C.merge(
  C.marks(shade(C.block(skirtSpec(52, 96, 17, 30, 14, 34), 'M'), SKIRT), ROBE, C.creases([21, 55, 18, 94, 'L'], [26, 56, 28, 95, 'L'])),
), 96, { ph: 11 });
parts.knotS = ['50:16 TT', '51:15 TDT', '52:15 TD', '53:15 D', '54:15 T', '55:15 D'];
parts.feetS = ['96:14 PPPZz|23 Zz', '97:13 PPPZZzz', '98:12 PPPZZZZzz', '99:11 PPZZZZZZZz', '100:11 kkkkkkkkkj'];
parts.farFootS = far(['97:24 PZz', '98:23 PZZz', '99:23 ZZZz', '100:23 kkkj']);
const SH_S = [24, 31];
const HAND_S = (x, y) => G(x, y, `
  .HSs.
  HSSSs
  SSSSm
  SmSSm
  S.SSm
  N.Sm.
  ..Sm.
  .NN..`);
// （站姿的胳膊在下面算：上身要先绕胯往前弯）

// ════════════ 吐寒气 S（3 帧）════════════
// 0 吸气：上身往后挺 5°、头抬起，两爪收到胸前  1 前倾 9°、头探出去张嘴吐  2 再压 14°、头伸到最前，两手往后甩
const HIP_S = [24, 50];
const rot = (p, deg, d = [0, 0]) => C.clean(C.rotate(p, HIP_S[0], HIP_S[1], deg, d[0], d[1]));
const at = (x, y, deg, d = [0, 0]) => { const a = deg * Math.PI / 180, rx = x - HIP_S[0], ry = y - HIP_S[1]; return [HIP_S[0] + rx * Math.cos(a) - ry * Math.sin(a) + d[0], HIP_S[1] + rx * Math.sin(a) + ry * Math.cos(a) + d[1]]; };
const NECK_S = [22, 28];
const headOff = (deg, ex = [0, 0]) => { const p = at(NECK_S[0], NECK_S[1], deg); return [Math.round(p[0] - NECK_S[0] + ex[0]), Math.round(p[1] - NECK_S[1] + ex[1])]; };
const CLAW_UP = (x, y) => G(x, y, `
  N.N.N.
  S.S.S.
  SmSmSs
  HSSSSs
  .SSSs.
  ..Ss..`);
// 站姿：上身绕胯往前弯 10°，背上的弓就鼓出来；胳膊从肩往下垂（重力朝下，不跟着身子转）
const HUNCH = -10;
parts.upperS_i = rot(parts.upperS, HUNCH);
{
  const sh = at(...SH_S, HUNCH);
  parts.armS = [...sleeve([sh, [sh[0] - 2, sh[1] + 11], [sh[0] - 3, sh[1] + 21]], [3.2, 3.8, 4.4]), ...C.tube([[sh[0] - 3, sh[1] + 19], [sh[0] - 4, sh[1] + 24]], [4.6, 4.8], 'MGgg')];
  parts.handS = HAND_S(Math.round(sh[0] - 4) - 2, Math.round(sh[1] + 25));
}
const BR = [
  { deg: -4, ex: [-1, -1] },
  { deg: -16, ex: [-3, 1] },
  { deg: -21, ex: [-4, 2] },
];
BR.forEach((b, i) => {
  parts['upperS_b' + i] = rot(parts.upperS, b.deg);
  const sh = at(...SH_S, b.deg);
  if (i === 0) {
    parts['armS_b' + i] = sleeve([sh, [sh[0] - 3, sh[1] + 10], [sh[0] - 9, sh[1] + 6]], [3.2, 3.6, 4], { drape: [2, 5] });
    parts['handS_b' + i] = CLAW_UP(Math.round(sh[0] - 9) - 4, Math.round(sh[1] + 6) - 6);
  } else {
    const back = i === 1 ? [6, 18, 9, 23] : [8, 15, 13, 18];
    const e = [sh[0] + back[0], sh[1] + back[1]], w = [sh[0] + back[2], sh[1] + back[3]];
    parts['armS_b' + i] = sleeve([sh, e, w], [3.2, 3.8, 4.6]);
    parts['handS_b' + i] = HAND_S(Math.round(w[0]) - 2, Math.round(w[1]) + 3);
  }
});
parts.farArmS_b0 = far([...sleeve([[26, 32], [25, 42], [18, 38]], [2.8, 3.2, 3.6]), ...CLAW_UP(12, 31)]);

// ════════════ 弹一指 S（2 帧）════════════
// 0 抬手到胸前，中指被拇指扣住蓄劲  1 小臂平伸出去，中指弹直、长指甲朝前
const FLICK0 = (x, y) => G(x, y, `
  ..HSs.
  .HSSSs
  HSmSSs
  NNmSSs
  .SSss.`);
const FLICK1 = (x, y) => G(x, y, `
  .....HSs
  NNSSSSSs
  ...SmSSs
  ...SSmSs
  ....Sss.`);
const FL = [{ deg: -9, e: [-6, 8], w: [-13, 4] }, { deg: -11, e: [-8, 4], w: [-17, 3] }];
FL.forEach((f, i) => {
  parts['upperS_f' + i] = rot(parts.upperS, f.deg);
  const sh = at(...SH_S, f.deg);
  const e = [sh[0] + f.e[0], sh[1] + f.e[1]], w = [sh[0] + f.w[0], sh[1] + f.w[1]];
  parts['armS_f' + i] = sleeve([sh, e, w], [3.2, 3.4, 3.6], { drape: [3, 6] });
  parts['handS_f' + i] = i === 0 ? FLICK0(Math.round(w[0]) - 5, Math.round(w[1]) - 2) : FLICK1(Math.round(w[0]) - 8, Math.round(w[1]) - 2);
});
parts.farHandS_f = far([...C.tube([[27, 34], [27, 45], [24, 55]], [2.8, 3.2, 3.6], 'LMGg', { shift: 1 }), ...HAND_S(21, 56)]);

// ════════════ 帧 ════════════
const fr = (view, layers, o = {}) => {
  const h = layers.find((l) => /^head/.test(l.p)) || {};
  return Object.assign({ view, layers, faces: true, faceDx: h.dx || 0, faceDy: h.dy || 0, exprs: EX }, o);
};
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const frames = {}, LABELS = {};
frames.idleF = fr('F', [L('feetF'), L('bodyF'), L('patchF'), L('knotF', 0, 0, true), L('armRF', 0, 0, true), L('cuffRF'), L('handRF'), L('armLF', 0, 0, true), L('cuffLF'), L('handLF'), L('headF', 0, 0, true)], { talk: true });
frames.idleQ = fr('Q', [L('armRQ'), L('handRQ'), L('feetQ'), L('bodyQ'), L('patchQ'), L('knotQ', 0, 0, true), L('headQ', -2, 1, true), L('armLQ', 0, 0, true), L('cuffLQ'), L('handLQ')], { talk: true });
frames.idleS = fr('S', [L('farFootS'), L('feetS'), L('skirtS'), L('upperS_i'), L('knotS', 0, 0, true), L('headS', -4 + headOff(HUNCH, [-2, 2])[0], 2 + headOff(HUNCH, [-2, 2])[1], true), L('armS', 0, 0, true), L('handS')], { talk: true });
Object.assign(LABELS, { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧' });
BR.forEach((b, i) => {
  const [hx, hy] = headOff(b.deg, b.ex);
  frames['breathS' + i] = fr('S', [...(i === 0 ? [L('farArmS_b0')] : []), L('farFootS'), L('feetS'), L('skirtS'), L('upperS_b' + i), L('knotS', 0, 0, true), L('headS', -4 + hx, 2 + hy, true),
    L('armS_b' + i, 0, 0, true), L('handS_b' + i)], { exprs: i === 0 ? ['angry', 'smirk', 'neutral'] : ['breath'], w: 56, ox: 8, foot: [32, 102] });
  LABELS['breathS' + i] = ['吐息·吸气', '吐息·吐', '吐息·压'][i];
});
FL.forEach((f, i) => {
  const [hx, hy] = headOff(f.deg, [-2, 2]);
  frames['flickS' + i] = fr('S', [L('farHandS_f'), L('farFootS'), L('feetS'), L('skirtS'), L('upperS_f' + i), L('knotS', 0, 0, true), L('headS', -4 + hx, 2 + hy, true),
    L('armS_f' + i, 0, 0, true), L('handS_f' + i)], { exprs: ['smirk', 'neutral', 'angry'], w: 56, ox: 8, foot: [32, 102] });
  LABELS['flickS' + i] = ['弹指·扣', '弹指·弹'][i];
});

const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  breath: { seq: [[0.3, 'breathS0'], [0.6, 'breathS1'], [1, 'breathS2']] },
  flick: { seq: [[0.55, 'flickS0'], [1, 'flickS1']] },
};
const ANCHORS = { head: [8, 4, 32, 30] };
module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE: 'K', parts, frames, ACTS, FACES, LABELS, ANCHORS };
