// 北龙王（太虚古龙族，吞了族人变强）手画像素部件。帧 56 宽 × 108 高，脚底点 [28,106]（同 huntiandi，比族人男高一号，同 xiaoyanKing 像素格）。
// 造型：人形龙族。墨绿乱长发（刺状刘海，背后炸开垂到腰），头上一对往后弯的象牙色龙角，脸两侧、手背有青鳞；金竖瞳；
// 暗金鳞甲胸甲（一片片鱼鳞错开排）、三层鳞片大护肩、鳞甲护臂；墨绿战裙两侧挂金鳞甲片，深色长裤、金口战靴。手指有尖爪。
// 光从左上来。外描边、投影线由 tools/sprite_build.js 自动加。圆柱臂腿、整格旋转用 tools/sprite_parts_xiaoyan_common.js。
'use strict';
const { G, rep, mirror, shift, recolor } = require('./sprite_lib.js');
const C = require('./sprite_parts_xiaoyan_common.js');

const W = 56, H = 108, FOOT = [28, 106];
const PAL = {
  K: '#050907',
  Y: '#e0bf6a', O: '#a07c32', o: '#64491b', Q: '#30220b',
  l: '#4a6557', L: '#31493c', M: '#1f3228', G: '#13211a', g: '#0a120e',
  a: '#4f7a62', h: '#2f5443', B: '#1a3429', b: '#0c1b15',
  N: '#5aa58a', n: '#2c6152',
  H: '#f3dcc0', S: '#d4b494', s: '#9e7c64', m: '#68463c',
  W: '#f2ead4', w: '#bba887', v: '#6c5f4a',
  I: '#3d3833', i: '#2a2621', J: '#1c1916', j: '#100e0c',
  E: '#ffd23e', x: '#2c0a10', R: '#b8243a',
};
const RAMPS = ['YOoQ', 'lLMGg', 'ahBb', 'Nn', 'HSsm', 'Wwv', 'IiJj', 'E', 'R'];
const DARKER = { Y: 'O', O: 'o', o: 'Q', l: 'L', L: 'M', M: 'G', G: 'g', a: 'h', h: 'B', B: 'b', N: 'n', H: 'S', S: 's', s: 'm', W: 'w', w: 'v', I: 'i', i: 'J', J: 'j' };
const far = (p) => recolor(p, DARKER);
const parts = {};
const lerp = (a, b, t) => a + (b - a) * t;
const symG = (x0, y0, text, map) => G(x0, y0, text.split('\n').map((s) => s.trim()).filter((s) => s.length)
  .map((r) => r + r.split('').reverse().map((c) => (map[c] !== undefined ? map[c] : c)).join('')).join('\n'));
const fill = (y0, y1, fn, ch = 'M') => { const o = []; for (let y = y0; y <= y1; y++) { const r = fn(y); if (r && r[1] >= r[0]) o.push(`${y}:${Math.round(r[0])} ${ch.repeat(Math.round(r[1]) - Math.round(r[0]) + 1)}`); } return o; };
const edgeMap = (part, fn) => {
  const m = C.toMap(part), o = new Map(m), has = (x, y) => m.has(`${x},${y}`);
  for (const [k, ch] of m) { const [x, y] = k.split(',').map(Number); const v = fn(x, y, ch, has); if (v) o.set(k, v); }
  return C.fromMap(o);
};
const tube = (pts, r, ramp, o = {}) => C.tube(pts, r, ramp, Object.assign({ t0: 0.4, t1: -0.1, t2: -0.55 }, o));
// 鱼鳞纹：4×3 一片，隔行错开 2 格；每片下沿和片缝压暗一档
const scales = (part, ramp) => {
  const m = C.toMap(part), d = [];
  for (const k of m.keys()) {
    const [x, y] = k.split(',').map(Number), cy = Math.floor(y / 3), lx = ((x + (cy % 2) * 2) % 4 + 4) % 4, ly = ((y % 3) + 3) % 3;
    if (ly === 2 && lx !== 3) d.push(`${y}:${x} -`); else if (ly === 0 && lx === 1) d.push(`${y}:${x} +`);
  }
  return C.marks(part, ramp, d);
};

// ════════════ 头（不含角）════════════
parts.headF = C.merge(symG(17, 4, `
  .......h...
  ....h..ha.a
  ....ha.haaB
  ...haBhaBBB
  ..haBBBBBBB
  .haBBBBBBBB
  .aBBBBBBBBB
  haBBBBBBBBh
  aBBBBBhBBhS
  aBBBBhBBhSS
  aBBBBhBhSSS
  aBBBhBhHSSS
  aBBhBNHSSSS
  aBBhnNSSSSS
  aBBhNnSSSSS
  aBBhnNSSSSS
  aBBhBNSSSSS
  aBBhBnSSSSS
  aBBhB.NSSSS
  aBBhB..SSSS
  aBBhB..sSSS
  .aBhB...sSS
  .aBhB...mss
  .aBhB...mss
`, { a: 'b', h: 'B', H: 'S' }), ['16:33 s', '17:33 s', '18:33 s', '19:33 s', '20:33 s', '21:33 s', '22:32 s', '23:31 s', '24:31 s', '25:30 s', '8:21 a', '9:20 aa', '10:19 a']);
parts.headQ = G(17, 4, `
  ......h....h..........
  ...h..ha..ha..h.......
  ...ha.haBhaBBhaB......
  ..haBhaBBBBBBBBBBb....
  .haBBBBBBBBBBBBBBBb...
  haBBBBBBBBBBBBBBBBBb..
  aBBBBBBBBBBBBBBBBBBBb.
  aBBBBBhBBhBBBBBBBBBBb.
  aBBBBhSBhSbBBBBBBBBBBb
  aBBBhSSShSSbBBBBBBBBBb
  aBBhSSSSSSSSbBBBBBBBBb
  .BhHSSSSSSSSSbBBBBBBBb
  .hHSSSSSSSSSNnbBBBBBBb
  .HSSSSSSSSSSnNbBBBBBBb
  .HSSSSSSSSSSNnbBBBBBBb
  HSSSSSSSSSSSnNbBBBBBBb
  HSSSSSSSSSSSNbBBBBBBBb
  .SSSSSSSSSSSnbBBBBBBBb
  .SSSSSSSSSSssbBBBBBBb.
  ..SSSSSSSSssb.BBBBBBb.
  ..SSSSSSSss...BBBBBb..
  ...sSSSSss....BBBBBb..
  .....sss......BBBBb...
  .....sss......BBBb....
`);
parts.headS = G(17, 4, `
  ........h...h.........
  ......h.ha.ha..h......
  ......haBhaBBhaB.h....
  .....haBBBBBBBBBBhb...
  ....haBBBBBBBBBBBBBb..
  ...haBBBBBBBBBBBBBBBb.
  ..haBBBBBBBBBBBBBBBBBb
  ..aBBhBBBBBBBBBBBBBBBb
  ..hSBBhBBBBBBBBBBBBBBb
  ..HSSSBhBBBBBBBBBBBBBb
  ..HSSSSBBhBBBBBBBBBBBb
  ..HSSSSSBBBBBBBBBBBBBb
  ..HSSSSSSbBBBBBBBBBBBb
  .HSSSSSSNnbBBBBBBBBBBb
  ..SSSSSSnNbBBBBBBBBBBb
  .HSSSSSSNnbBBBBBBBBBBb
  HSSSSSSSnNbBBBBBBBBBBb
  ..SSSSSSNnbBBBBBBBBBBb
  .SSSSSSSnsbBBBBBBBBBBb
  ..SSSSSSs.bBBBBBBBBBBb
  ..SSSSSSs..BBBBBBBBBb.
  ...sSSSss..BBBBBBBBb..
  .....sss...BBBBBBBb...
  .....sss...BBBBBBb....
`);
// 龙角：从发里长出来，往外往上、尖端往后勾；圆柱按光分档（象牙 → 暗）
const horn = (pts, r) => tube(pts, r, 'Wwvv');
parts.hornF = C.merge(horn([[23, 9], [20, 5], [18, 2], [17, 0]], [1.8, 1.5, 1.1, 0.6]), horn([[32, 9], [35, 5], [37, 2], [38, 0]], [1.8, 1.5, 1.1, 0.6]).map((l) => l));
parts.hornF = C.merge(horn([[23, 9], [20, 5], [18, 2], [17, 0]], [1.8, 1.5, 1.1, 0.6]), far(horn([[32, 9], [35, 5], [37, 2], [38, 0]], [1.8, 1.5, 1.1, 0.6])));
parts.hornQ = C.merge(far(horn([[20, 9], [18, 5], [17, 2], [17, 0]], [1.4, 1.2, 0.9, 0.5])), horn([[29, 8], [32, 4], [35, 2], [37, 1]], [1.9, 1.6, 1.2, 0.6]));
parts.hornS = horn([[27, 8], [31, 4], [35, 2], [39, 2]], [1.9, 1.6, 1.2, 0.6]);

// ════════════ 表情 ════════════
// F：x23..32，y15..24。金竖瞳（金 · 黑缝 · 金），上眼皮一行。
// 加老：粗眉皱、眉间竖纹、眼角纹、白须（短须八字胡 + 山羊须，象牙色 W/w/v）
const FF = {
  neutral: ['.bbbb.bbbb', 'bbbbb.bbbb', '..........', '.EbE..EbE.', '.....s....', 's....s...s', '.s.......s', '..WwWwW...', '..wwEww...', '..w.w.w...'],
  smirk: ['.bbbb..bbb', 'bbbbb.b...', '..........', '.EbE..bbE.', '.....s....', 's....s...s', '.s....m..s', '..WwWwW...', '..wwEww...', '..w.w.w...'],
  angry: ['bbb...bbbb', 'bbbb..bbbb', '.bb...bb..', '.EbE..EbE.', '.....s....', 's....s...s', '.smmmmmms.', '..WWwwWW..', '..wwEww...', '..w.w.w...'],
  shock: ['.bbb..bbb.', 'bbbbbbbbb.', 'b...b.b..b', '.EbE..EbE.', '.EEEs.EEE.', 's....s...s', '.s...xx..s', '..s.xxx.s.', '...WwWwW..', '...w.w.w..'],
};
const FQ = {
  neutral: ['..bb..bbb.', 'b.bb..bbbb', '..........', '..Eb..EbE.', '....s.....', 's...s....s', '.s.......s', '..sWwWw...', '..swwEw...', '..sw.w.w..'],
  smirk: ['..bb..bb..', 'b.bb..bbb.', '..........', '..Eb..bbE.', '....s.....', 's...s....s', '.s....m..s', '..sWwWw...', '..swwEw...', '..sw.w.w..'],
  angry: ['..b....bbb', '..bb..bbbb', '..bb..bb..', '..Eb..EbE.', '....s.....', 's...s....s', '.smmmmms..', '..mWwWwWW.', '..swwEw...', '..sw.w.w..'],
  shock: ['..b...bb..', 'b.bb.bbbbb', '..b..b..b.', '..Eb..EbE.', '..EEs.EEE.', 's...s....s', '.s..xx...s', '..sxxx...s', '...sWwW...', '...sw.w.w.'],
};
const FS = {
  neutral: ['...bbb.', '..bbbb.', '...bb..', '...Eb..', '.......', 's..s...', 's......', 's.WwW..', 's.wEw..', 's.w.w..'],
  smirk: ['...bbb.', '..bbbb.', '...bb..', '...bb..', '.......', 's..s...', 's..m...', 's.WwW..', 's.wEw..', 's.w.w..'],
  angry: ['..bbb..', '..bbbb.', '...bbb.', '...Eb..', '.......', 's..s...', 's.mm...', 's.WWwW.', 's.wEw..', 's.w.w..'],
  shock: ['...bb..', '..bbbbb', '..b..b.', '...Eb..', '...EE..', 's..s...', 's.xx...', 's.xx...', 's.WwW..', 's.w.w..'],
};
const FACES = { F: { set: {}, talk: {} }, Q: { set: {}, talk: {} }, S: { set: {}, talk: {} } };
for (const [k, v] of Object.entries(FF)) { FACES.F.set[k] = G(23, 15, v.join('\n')); FACES.F.talk[k] = ['23:26 mxxm', '24:27 xx']; }
for (const [k, v] of Object.entries(FQ)) { FACES.Q.set[k] = G(18, 15, v.join('\n')); FACES.Q.talk[k] = ['23:20 mxxm', '24:21 xx']; }
for (const [k, v] of Object.entries(FS)) { FACES.S.set[k] = G(17, 16, v.join('\n')); FACES.S.talk[k] = ['23:19 xx', '24:19 xx']; }

// ════════════ 背后乱长发（炸开往下，发梢一根根尖）════════════
function hairMass(cx, y0, y1, hw0, hw1, ph = 0, lean = 0) {
  const m = new Map();
  for (let y = y0; y <= y1; y++) {
    const t = (y - y0) / (y1 - y0), hw = lerp(hw0, hw1, Math.pow(t, 0.7)), c = cx + lean * t * t;
    for (let x = Math.floor(c - hw); x <= Math.ceil(c + hw); x++) {
      const u = (x - (c - hw)) / (2 * hw); if (u < 0 || u > 1) continue;
      const spike = Math.abs(((x + ph) % 4) - 1.5);                 // 发梢锯齿
      if (y > y1 - 2 - spike * 3 - Math.abs(u - 0.5) * 8) continue;
      m.set(`${x},${y}`, 'B');
    }
  }
  let p = C.relight(C.fromMap(m), 'ahBb', { lit: 0.22, dark: 0.3 });
  const lines = []; for (let i = 0; i < 6; i++) { const x0 = Math.round(cx - hw0 + 2 + i * hw0 * 0.4); lines.push([x0, y0 + 4, Math.round(x0 + (x0 - cx) * 0.4 + lean), y1 - 6, 'L']); }
  return C.marks(p, 'ahBb', C.creases(...lines));
}
parts.hairF = hairMass(27.5, 18, 62, 11, 19, 0);
parts.hairQ = hairMass(31, 18, 62, 10, 15, 1, 3);
parts.hairS = hairMass(35, 18, 66, 7, 9, 2, 3);

// ════════════ 身体 · 正面 ════════════
const ARM = 'YOoQ', CLOTH = 'lLMGg', PANTS = 'IiJj';
parts.torsoF = scales(C.relight(C.block([[27, 27, 22, 33], [28, 28, 18, 37], [29, 29, 16, 39], [30, 33, 15, 40], [34, 44, 17, 38], [45, 51, 18, 37]], 'O'), ARM, { lit: 0.3, dark: 0.3, hi: [[28, 32, 0.4]] }), ARM);
// 胸口正中一道竖脊（龙脊甲）
parts.ridgeF = rep(30, 50, '27 YQ');
parts.collarF = ['25:24 LLMMGg', '26:23 LLMMMGgg', '27:23 lLMMMGGg'];
// 腰带：墨绿布带 + 龙首金扣
parts.beltF = ['52:18 LLMMMMMMMMMMMMMMMGGg', '53:18 MMMMMMMMMMMMMMMMMGGg', '54:18 GGGGGGGGGGGGGGGGGGgg', '55:18 gggggggggggggggggggg',
  '51:25 .YOOo.', '52:24 YOWOWOo', '53:24 OoOOOoQ', '54:24 oOxxOoQ', '55:25 oQQQQ'];
// 战裙：墨绿到膝，前片垂布、两侧金鳞甲片
const skirtXF = (y) => [lerp(18, 15, (y - 56) / 24), lerp(37, 40, (y - 56) / 24)];
parts.skirtF = C.marks(C.relight(fill(56, 80, skirtXF), CLOTH, { lit: 0.3, dark: 0.3, row: (y) => (y <= 57 ? 1 : 0) }), CLOTH, C.creases([20, 60, 17, 79, 'L'], [36, 60, 39, 79, null], [29, 58, 30, 79, null]));
parts.flapF = (() => { const o = []; for (let y = 56; y <= 82; y++) o.push(`${y}:24 O${'G'.repeat(6)}o`); o.push('83:24 oQQQQQQQ'); return C.merge(o, ['62:26 YOOo', '63:27 oo']); })();
const tassetL = edgeMap(C.relight(fill(56, 70, (y) => [lerp(17, 15, (y - 56) / 14), lerp(22, 21, (y - 56) / 14)], 'M'), CLOTH, { lit: 0.35, dark: 0.3, shift: 1 }), (x, y, ch, has) => (!has(x - 1, y) || y === 56 ? 'O' : undefined));
parts.tassetF = C.merge(edgeMap(tassetL, (x, y, ch, has) => (!has(x, y + 1) ? 'Q' : undefined)), far(mirror(edgeMap(tassetL, (x, y, ch, has) => (!has(x, y + 1) ? 'Q' : undefined)), W)));
// 腿：深色长裤 + 金口战靴（靴头包金）
parts.legsF = [...rep(81, 89, '19 IIiiJj|30 IiiJJj'),
  '90:18 YOOOOOOo|30 OOOOOOoQ', '91:18 oooooooQ|30 ooooooQQ', ...rep(92, 101, '18 JJJjjjjj|30 JJjjjjjj'), '102:17 YOOOJjjjj|30 JJjjOOOo', '103:17 OoooJJjjj|30 JJjjoooQ', '104:17 jjjjjjjjj|30 jjjjjjjjj'];
// 三层鳞片大护肩
parts.padLF = G(8, 26, `
  .....YYOO....
  ...YYOOOOOo..
  ..YOOOOOOOoo.
  .YOOOOOOOOooQ
  YOOoooooooooQ
  YoQQQQQQQQQQ.
  YOOOOOOOOOoQ.
  OOoooooooooQ.
  oQQQQQQQQQQ..
  .OOOOOOOOoQ..
  .ooooooooQ...
  ..QQQQQQQ....
`);
parts.padRF = mirror(parts.padLF, W, DARKER);
// 胳膊：上臂墨绿袖，小臂鳞甲护臂，手背青鳞、指尖爪
parts.armLF = C.merge(tube([[14, 36], [13, 48]], [3.2, 3], CLOTH), scales(tube([[13, 49], [12, 62]], [3.4, 3.2], ARM), ARM), ['49:9 QQQQQQQ']);
parts.handLF = G(9, 64, `
  .SNnSs.
  HNnNSss
  HSSSSSs
  SmSmSms
  SmSmSms
  WmWmWm.
  W.W.W..
`);
parts.armRF = mirror(parts.armLF, W, DARKER);
parts.handRF = mirror(parts.handLF, W, { H: 'S', S: 's', s: 'm', W: 'w' });

// ════════════ 3/4（朝画面左）════════════
parts.torsoQ = shift(parts.torsoF, -2);
parts.ridgeQ = rep(30, 50, '24 YQ');
parts.collarQ = shift(parts.collarF, -3);
parts.beltQ = C.merge(shift(parts.beltF.slice(0, 4), -2), ['51:21 .YOOo.', '52:20 YOWOWOo', '53:20 OoOOOoQ', '54:20 oOxxOoQ', '55:21 oQQQQ']);
parts.skirtQ = shift(parts.skirtF, -2);
parts.flapQ = shift(parts.flapF, -4);
parts.tassetQ = shift(parts.tassetF, -2);
parts.legsQ = ['81:16 IIiiJj|28 IiiJJj', ...rep(82, 89, '16 IIiiJj|28 IiiJJj'),
  '90:15 YOOOOOOo|28 OOOOOOoQ', '91:15 oooooooQ|28 ooooooQQ', ...rep(92, 101, '15 JJJjjjjj|28 JJjjjjjj'), '102:13 YOOOOJjjjj|27 YOOJjjjj', '103:13 OooooJJjjj|27 oooJJjjj', '104:13 jjjjjjjjjj|27 jjjjjjjjj'];
parts.padLQ = shift(parts.padLF, -1);
parts.padRQ = shift(parts.padRF, -3);
parts.armLQ = far(C.merge(tube([[13, 37], [12, 48]], [2.8, 2.6], CLOTH), scales(tube([[12, 49], [11, 61]], [3, 2.8], ARM), ARM)));
parts.handLQ = far(G(8, 63, `
  .SNs.
  HNnSs
  SmSms
  SmSms
  WmWm.
  W.W..
`));
parts.armRQ = C.merge(tube([[39, 36], [40, 48]], [3.2, 3], CLOTH, { shift: 1 }), scales(tube([[40, 49], [41, 62]], [3.4, 3.2], ARM, { shift: 1 }), ARM), ['49:37 QQQQQQQ']);
parts.handRQ = far(G(38, 64, `
  .SNnSs.
  HNnNSss
  HSSSSSs
  SmSmSms
  SmSmSms
  WmWmWm.
  W.W.W..
`));

// ════════════ 侧面（朝画面左）════════════
parts.torsoS = scales(C.relight(C.block([[27, 27, 24, 31], [28, 29, 21, 34], [30, 33, 19, 35], [34, 44, 19, 35], [45, 51, 20, 34]], 'O'), ARM, { lit: 0.3, dark: 0.3, hi: [[28, 32, 0.4]] }), ARM);
parts.collarS = ['25:24 LLMMGg', '26:23 LLMMMGg', '27:23 lLMMMGg'];
parts.beltS = ['52:20 LLMMMMMMMMMMMGGg', '53:20 MMMMMMMMMMMMMGGg', '54:20 GGGGGGGGGGGGGGgg', '55:20 gggggggggggggggg', '51:18 YOo', '52:17 YOWOo', '53:17 OoOoQ', '54:17 oxxQ'];
const skirtXS = (y) => [lerp(19, 15, (y - 56) / 24), lerp(35, 38, (y - 56) / 24)];
parts.skirtS = C.marks(C.relight(fill(56, 80, skirtXS), CLOTH, { lit: 0.3, dark: 0.3, row: (y) => (y <= 57 ? 1 : 0) }), CLOTH, C.creases([21, 60, 17, 79, 'L'], [28, 60, 28, 79, 'L'], [33, 60, 37, 79, null]));
parts.tassetS = edgeMap(C.relight(fill(56, 72, (y) => [lerp(23, 21, (y - 56) / 16), lerp(31, 32, (y - 56) / 16)], 'M'), CLOTH, { lit: 0.35, dark: 0.3, shift: 1 }), (x, y, ch, has) => (!has(x, y + 1) ? 'o' : !has(x - 1, y) || y === 56 ? 'O' : undefined));
// 战靴（侧面，脚尖朝左）
const BOOT = (x, y) => G(x, y, `
  .YOOOOOo
  .ooooooQ
  .JJJjjjj
  .JJJjjjj
  .JJJjjjj
  .JJJjjjj
  .JJJjjjj
  YOJJjjjj
  OOoJJjjj
  jjjjjjjjj
`);
const legT = (hip, knee, ankle, o = {}) => {
  const p = [...tube([hip, knee], [3.3, 3], PANTS), ...tube([knee, ankle], [3, 2.8], PANTS), ...BOOT(Math.round(ankle[0]) - 4, Math.round(ankle[1]) - 2)];
  return o.far ? far(p) : p;
};
parts.legS_n = legT([25, 80], [24, 88], [24, 94]);
parts.legS_f = far(legT([29, 80], [29, 88], [29, 94]));
parts.padS = G(20, 26, `
  ....YYOOO...
  ..YYOOOOOOo.
  .YOOOOOOOOoo
  YOOoooooooQQ
  YoQQQQQQQQQ.
  YOOOOOOOOoQ.
  OOoooooooQ..
  oQQQQQQQQQ..
  .OOOOOOOoQ..
  ..QQQQQQQ...
`);
parts.armS = C.merge(tube([[27, 36], [26, 48]], [3.2, 3], CLOTH), scales(tube([[26, 49], [25, 62]], [3.4, 3.2], ARM), ARM), ['49:23 QQQQQQQ']);
parts.handS = G(22, 64, `
  .SNs..
  HNnSs.
  HSSSss
  SmSms.
  SmSms.
  WmWm..
  W.W...
`);

// ════════════ 仰头怒吼（侧面 2 帧）════════════
// 头整块往后仰（含角、吼开的大嘴），胸往前挺，两臂往后下方甩开、爪张开
const roarFace = G(17, 16, ['..bbb..', '...bbb.', '...Eb..', '.......', '.......', '...s...', '.xx....', 'xxWx...', 'xxxx...', '.Wxx...'].join('\n'));
const headRoar = (deg, dx, dy) => C.clean(C.rotate(C.merge(parts.headS, parts.hornS, roarFace), 27, 26, deg, dx, dy));
parts.headRoar0 = headRoar(14, 1, 0);
parts.headRoar1 = headRoar(26, 2, 1);
const CLAW_DN = (x, y) => G(x, y, `
  .SNs..
  HNnSs.
  SSSSSs
  SmSmSs
  WmWmWs
  W.W.W.
  .....W
`);
parts.roarArm0 = C.merge(tube([[29, 35], [33, 45]], [3.2, 3], CLOTH), scales(tube([[33, 46], [37, 56]], [3.4, 3.2], ARM), ARM));
parts.roarHand0 = CLAW_DN(35, 57);
parts.roarArm1 = C.merge(tube([[30, 35], [36, 43]], [3.2, 3], CLOTH), scales(tube([[36, 44], [43, 51]], [3.4, 3.2], ARM), ARM));
parts.roarHand1 = G(42, 50, `
  .SNs...
  HNnSSs.
  SSSSSSs
  SmSmSmW
  SmSmSmW
  .W.W.W.
`);
parts.roarFar0 = far(C.merge(tube([[24, 34], [21, 44]], [3, 2.8], CLOTH), tube([[21, 45], [22, 55]], [3, 2.8], ARM)));
parts.roarFarH0 = far(CLAW_DN(19, 56));
parts.roarFar1 = far(C.merge(tube([[25, 34], [20, 42]], [3, 2.8], CLOTH), tube([[20, 43], [17, 52]], [3, 2.8], ARM)));
parts.roarFarH1 = far(CLAW_DN(13, 52));

// ════════════ 龙爪横扫（侧面 3 帧）════════════
// 0 蓄：近臂高举到肩后，五爪朝天；1 扫：整条胳膊从后往前横扫过胸前，爪平伸朝前；2 收：爪扫到前下方，爪尖朝下
const CLAW_UP = (x, y) => G(x, y, `
  W.W.W..
  S.S.S.W
  SmSmSmS
  SSSSSSs
  SNnSSs.
  SnNSs..
  .sss...
`);
const CLAW_FWD = (x, y) => G(x, y, `
  WWSSs....
  ...SSSs..
  WWSSSSNSs
  ..SSSnNSs
  WWSSSSSSs
  ...ssSSs.
  ...WSs...
`);
parts.clawArm0 = C.merge(tube([[29, 34], [36, 26]], [3.2, 3], CLOTH), scales(tube([[36, 25], [35, 14]], [3.4, 3.2], ARM), ARM));
parts.clawHand0 = CLAW_UP(31, 6);
parts.clawArm1 = C.merge(tube([[27, 34], [18, 37]], [3.2, 3], CLOTH), scales(tube([[17, 37], [6, 38]], [3.4, 3.2], ARM), ARM));
parts.clawHand1 = CLAW_FWD(-4, 35);
parts.clawArm2 = C.merge(tube([[26, 35], [19, 44]], [3.2, 3], CLOTH), scales(tube([[18, 45], [12, 55]], [3.4, 3.2], ARM), ARM));
parts.clawHand2 = G(6, 55, `
  ..SNs.
  .HNnSs
  HSSSSs
  SmSmSs
  WmWmS.
  W.W.W.
  W.....
`);
parts.clawFar = far(C.merge(tube([[24, 34], [28, 42]], [3, 2.8], CLOTH), tube([[28, 43], [26, 51]], [3, 2.8], ARM), ['50:23 SSSs', '51:23 SmSs', '52:23 WWW.']));
// 弓步腿：前腿往前（画面左）屈膝，后腿往后蹬直
parts.lunge_n = legT([24, 80], [16, 88], [14, 96]);
parts.lunge_f = far(legT([30, 80], [36, 88], [40, 96]));

// ════════════ 帧 ════════════
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const fr = (view, layers, o = {}) => Object.assign({ view, layers, faces: true }, o);
const frames = {};
frames.idleF = fr('F', [L('hairF'), L('legsF'), L('skirtF'), L('tassetF', 0, 0, true), L('flapF'), L('torsoF'), L('ridgeF'), L('beltF', 0, 0, true), L('collarF'), L('headF'), L('hornF', 0, 0, true),
  L('armLF', 0, 0, true), L('armRF', 0, 0, true), L('padLF', 0, 0, true), L('padRF', 0, 0, true), L('handLF'), L('handRF')], { talk: true });
frames.idleQ = fr('Q', [L('hairQ'), L('armLQ'), L('handLQ'), L('padLQ'), L('legsQ'), L('skirtQ'), L('tassetQ', 0, 0, true), L('flapQ'), L('torsoQ'), L('ridgeQ'), L('beltQ', 0, 0, true), L('collarQ'), L('headQ'),
  L('hornQ', 0, 0, true), L('armRQ', 0, 0, true), L('padRQ', 0, 0, true), L('handRQ')], { talk: true });
const sideBody = (legs = ['legS_f', 'legS_n']) => [L(legs[0]), L(legs[1]), L('skirtS'), L('tassetS', 0, 0, true), L('torsoS'), L('beltS', 0, 0, true), L('collarS')];
frames.idleS = fr('S', [L('hairS'), ...sideBody(), L('headS'), L('hornS', 0, 0, true), L('armS', 0, 0, true), L('padS', 0, 0, true), L('handS')], { talk: true });
frames.roarS0 = { view: 'S', faces: false, layers: [L('roarFar0'), L('roarFarH0'), L('hairS', 1, 1), ...sideBody(), L('headRoar0'), L('roarArm0', 0, 0, true), L('padS', 0, 0, true), L('roarHand0')] };
frames.roarS1 = { view: 'S', faces: false, w: 64, layers: [L('roarFar1'), L('roarFarH1'), L('hairS', 2, 1), ...sideBody(), L('headRoar1'), L('roarArm1', 0, 0, true), L('padS', 0, 0, true), L('roarHand1')] };
const WIDE = { w: 72, ox: 16, foot: [44, 106] };
frames.clawS0 = fr('S', [L('clawFar'), L('hairS', 1, 0), ...sideBody(), L('headS'), L('hornS', 0, 0, true), L('clawArm0', 0, 0, true), L('padS', 0, 0, true), L('clawHand0')], { exprs: ['angry', 'smirk'] });
frames.clawS1 = fr('S', [L('clawFar'), L('hairS', 3, 0), ...sideBody(['lunge_f', 'lunge_n']), L('headS', -1, 1), L('hornS', -1, 1, true), L('clawArm1', 0, 0, true), L('padS', 0, 0, true), L('clawHand1')],
  Object.assign({ exprs: ['angry', 'smirk'], faceDx: -1, faceDy: 1 }, WIDE));
frames.clawS2 = fr('S', [L('clawFar'), L('hairS', 3, 0), ...sideBody(['lunge_f', 'lunge_n']), L('headS', -1, 1), L('hornS', -1, 1, true), L('clawArm2', 0, 0, true), L('padS', 0, 0, true), L('clawHand2')],
  Object.assign({ exprs: ['angry', 'smirk'], faceDx: -1, faceDy: 1 }, WIDE));
const LABELS = { idleF: '站·正', idleQ: '站·斜', idleS: '站·侧', roarS0: '仰头', roarS1: '怒吼', clawS0: '爪·蓄', clawS1: '爪·扫', clawS2: '爪·收' };
const ACTS = {
  idle: { seq: [[1, 'idle*']] },
  roar: { seq: [[0.3, 'roarS0'], [1, 'roarS1']] },
  claw: { seq: [[0.3, 'clawS0'], [0.65, 'clawS1'], [1, 'clawS2']] },
};
const ANCHORS = { head: [13, 0, 30, 30] };
module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE: 'K', parts, frames, ACTS, FACES, LABELS, ANCHORS };
