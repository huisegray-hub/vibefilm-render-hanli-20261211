// 穆蛇（狼头佣兵团团长，二星风属性斗师，原著第123–128章）手画像素部件。
// 底子借族人男 v1（短发）的身形和动作帧，整体换色：黑褐皮甲袍 + 暗红镶边 + 晒黑的皮肤；
// 再叠手画的后期图层：左脸（近侧）耳前刀疤、下巴胡茬、左肩狼皮护肩、胸口狼头纹。F、Q、S 三个朝向各按自己的位置手画。
// 新动作 windpalm（3/4，3 帧）：远手平推出一掌、手掌立起，袍摆一帧比一帧往身后飘。
'use strict';
const C = require('./sprite_parts_crowdM.js');
const { G, recolor } = require('./sprite_lib.js');
const { toMap, fromMap } = require('./sprite_parts_xiaoyan_common.js');
const { ramp4 } = C.lib;

const PAL = Object.assign({}, C.PAL);
const set4 = (chs, mid) => { const r = ramp4(mid); chs.split('').forEach((c, i) => { PAL[c] = r[i]; }); };
set4('ΑΒΓΔ', '#3b302c');   // v1 袍色字符 → 黑褐皮甲
set4('ΕΖΗΘ', '#8e2a33');   // v1 镶边字符 → 暗红
Object.assign(PAL, { H: '#f0c49e', S: '#d9a07a', s: '#b0704f', m: '#7a3a2c' });   // 风吹日晒的皮肤
PAL['ϟ'] = '#9a6e5a';   // 胡茬：比暗部皮肤再深一点的褐，不用发色，免得脸上一片黑点
PAL['ϡ'] = '#e8b896';   // 刀疤旁的亮边

const parts = Object.assign({}, C.parts);
// ── 后期图层 · Q（3/4 朝左，近侧是左脸）；头上的跟着 HEAD 偏移走 ──
parts.scarQ = [   // 耳前脸颊一道短斜疤（避开眼睛），3 格暗红 + 下沿一格亮边
  '17:26 x', '18:25 x', '19:24 x', '19:25 ϡ', '20:25 ϡ',
];
parts.stubbleQ = ['22:19 ϟ.ϟ.ϟ', '23:20 ϟϟ'];   // 下巴一圈淡胡茬
parts.furQ = G(25, 25, `
  ...αααβ.....
  .αααααββγ...
  ααβαααββγγ..
  βααββαββγγδ.
  βγβγβγβγγδδ.
  .γ.γδγ.δ.δ..`);
parts.wolfQ = G(19, 31, `
  α...α
  ααααα
  αxαxα
  .ααα.
  ..α..`);
// ── 后期图层 · F（正面：左脸在画面右边）──
// 刀疤在画面右颊外沿、眼角下方两格（shock 的大眼白到 x28，疤从 x29 起不挨着）；胡茬绕开嘴（x22..25）
parts.scarF = ['18:31 x', '19:30 x', '20:29 x', '20:30 ϡ', '21:30 ϡ'];
parts.stubbleF = ['22:19 ϟ.ϟ......ϟ.ϟ', '23:21 ϟ.ϟϟ.ϟ'];
parts.furF = G(26, 25, `
  ...αααβ.....
  .αααααββγ...
  ααβαααββγγ..
  βααββαββγγδ.
  βγβγβγβγγδδ.
  .γ.γδγ.δ.δ..`);
parts.wolfF = G(26, 30, `
  α...α
  ααααα
  αxαxα
  .ααα.
  ..α..`);
// ── 后期图层 · S（侧面朝左：看到的是左脸）──
// 疤在耳朵（x24..25）前面，眼睛在 x18..19，疤从 x21 起
parts.scarS = ['18:24 x', '19:23 x', '20:22 x', '20:23 ϡ', '21:23 ϡ'];   // 紧贴耳前、比眼睛低一行起笔
parts.stubbleS = ['22:20 ϟ.ϟ', '23:19 ϟ.ϟ'];
parts.furS = G(17, 25, `
  ...αααβ...
  .αααααββγ.
  ααβαααββγγ
  βααββαββγδ
  βγβγβγβγγδ
  .γ.γδγ.δ..`);
parts.wolfS = G(16, 31, `
  α..α
  αααα
  αxαα
  .αα.`);

const POST = {
  Q: { head: ['scarQ', 'stubbleQ'], body: ['furQ', 'wolfQ'] },
  F: { head: ['scarF', 'stubbleF'], body: ['furF', 'wolfF'] },
  S: { head: ['scarS', 'stubbleS'], body: ['furS', 'wolfS'] },
};
const postOf = (f, name = '') => {
  const P = POST[f.view]; if (!P) return undefined;
  const head = P.head.map((p) => ({ p, dx: f.faceDx || 0, dy: f.faceDy || 0 }));
  // 鞠躬：上身往前压，护肩和狼头纹跟着头的偏移走，不留在原地飘着
  // （狼头纹在胸口，被拱在身前的双手挡住，不画）
  if (/^bowQ/.test(name)) return [...head, { p: 'furQ', dx: f.faceDx || 0, dy: f.faceDy || 0 }];
  // 正面震惊：抬起的手挡在胸前，狼头纹被胳膊盖住不画；护肩画完再把近手盖回去
  if (/^shockF/.test(name)) {
    const hands = f.layers.filter((l) => /^handLF_open/.test(l.p)).map((l) => ({ p: l.p, dx: l.dx || 0, dy: l.dy || 0 }));
    return [...head, { p: 'furF' }, ...hands];
  }
  return [...head, ...P.body.map((p) => ({ p }))];
};

const frames = {}, ACTS = {}, LABELS = {};
for (const [n, f] of Object.entries(C.frames)) {
  if (!n.endsWith('_v1')) continue;
  const b = n.slice(0, -3), nf = Object.assign({}, f);
  const post = postOf(f, b); if (post) nf.post = post;
  frames[b] = nf;
  if (C.LABELS[b]) LABELS[b] = C.LABELS[b];
}
for (const [a, v] of Object.entries(C.ACTS)) {
  if (!a.endsWith('_v1')) continue;
  ACTS[a.slice(0, -3)] = Object.assign({}, v, { seq: v.seq.map(([t, n]) => [t, n.replace(/_v1$/, '')]) });
}

// ════════════ 风掌 windpalm（3/4，3 帧）════════════
// v1 换色表：从族人男 bodyQ 和 bodyQ~1 逐格对出来（模板色 → v1 色字符）
const V1 = {};
{
  const a = toMap(C.parts.bodyQ), b = toMap(C.parts['bodyQ~1']);
  for (const [k, ch] of a) { const c2 = b.get(k); if (c2 && c2 !== ch) V1[ch] = c2; }
}
const v1 = (p) => recolor(p, V1);
// 袍摆往身后（画面右）飘：y0 以下每 k 行多右移 1 格，最下两行再多 1 格（下摆翻起）
const flow = (part, y0, k, tip = 0) => part.map((l) => {
  const m = /^(\d+):(.*)$/.exec(l), y = +m[1];
  const d = y < y0 ? 0 : Math.floor((y - y0) / k) + (y >= 67 ? tip : 0);
  return `${y}:` + m[2].split('|').map((seg) => seg.replace(/^\s*(-?\d+)/, (q, x) => String(+x + d))).join('|');
});
// 下摆后缘被风扯出的两条布角
const TAIL = (x, y) => G(x, y, `
  .ΖΖ.
  ΖΗΗΘ
  ..ΗΘ`);
// 立掌（掌心朝左前方，四指朝上，拇指在下前方），手腕接在右边
const PALM_Q = (x, y) => G(x, y, `
  .S.S..
  HSmSm.
  HSSSSs
  HSSSSSs
  .SSSSss
  ..SSs..`);
parts.wpSkirt0 = v1(flow(C.parts.skirtQ, 50, 7));
parts.wpSkirt1 = v1(flow(C.parts.skirtQ, 48, 5, 1));
parts.wpSkirt2 = v1(flow(C.parts.skirtQ, 46, 4, 1));
parts.wpTail1 = TAIL(34, 64);
parts.wpTail2 = TAIL(36, 62);
parts.wpTorso = v1(C.parts.torsoQ);
parts.wpLegs = v1(C.parts.legsQ);
parts.wpKnot = v1(C.parts.knotQ);
parts.wpKnot2 = v1(flow(C.parts.knotQ, 42, 2));   // 腰带垂带也被风带向后
parts.wpHead = v1(C.parts.headQ_B);
parts.wpArmR0 = v1(C.parts.armRQ_point0);
parts.wpArmR1 = v1(C.parts.armRQ_point1);
parts.wpPalm0 = PALM_Q(4, 28);
parts.wpPalm1 = PALM_Q(0, 25);
parts.wpArmL = v1(C.parts.armLQ);
parts.wpHandL = v1(C.parts.handLQ);
// 近手收在腰后（推掌时另一只手往后拉，身子拧着发力）
parts.wpArmLback = v1([
  '26:30 MG', '27:30 MMGG', '28:30 MMGGg', ...Array.from({ length: 7 }, (_, i) => `${29 + i}:31 MMMGGg`),
  ...Array.from({ length: 4 }, (_, i) => `${36 + i}:32 MMMGGg`), '40:33 MMGGg', '41:33 RRrrq', '42:33 rrqq',
]);
parts.wpHandLback = ['43:33 SSSs', '44:33 SmSs', '45:34 ss'];
const L = (p, dx = 0, dy = 0, cast = false) => ({ p, dx, dy, cast });
const WP = [
  { arm: 'wpArmR0', palm: 'wpPalm0', skirt: 'wpSkirt0', knot: 'wpKnot', tail: null, back: false },
  { arm: 'wpArmR1', palm: 'wpPalm1', skirt: 'wpSkirt1', knot: 'wpKnot2', tail: 'wpTail1', back: true },
  { arm: 'wpArmR1', palm: 'wpPalm1', skirt: 'wpSkirt2', knot: 'wpKnot2', tail: 'wpTail2', back: true, dx: -1 },
];
WP.forEach((w, i) => {
  const lay = [L(w.arm, w.dx || 0), L(w.palm, w.dx || 0), L('wpLegs'), L(w.skirt), ...(w.tail ? [L(w.tail)] : []), L('wpTorso'), L(w.knot, 0, 0, true), L('wpHead'),
    ...(w.back ? [L('wpArmLback', 0, 0, true), L('wpHandLback')] : [L('wpArmL', 0, 0, true), L('wpHandL')])];
  // 宽帧：掌推到帧外，左边多留 4 格（post 图层不吃 ox，自己加上）
  const OX = 4;
  const f = { view: 'Q', layers: lay, faces: true, exprs: ['smirk', 'neutral', 'laugh'], faceDx: 0, faceDy: 0, w: C.W + OX, ox: OX, foot: [C.FOOT[0] + OX, C.FOOT[1]] };
  f.post = postOf(f).map((q) => Object.assign({}, q, { dx: (q.dx || 0) + OX }));
  frames['windpalmQ' + i] = f;
  LABELS['windpalmQ' + i] = ['风掌·蓄势', '风掌·推出', '风掌·定格'][i];
});
ACTS.windpalm = { seq: [[0.3, 'windpalmQ0'], [0.55, 'windpalmQ1'], [1, 'windpalmQ2']] };

module.exports = {
  W: C.W, H: C.H, FOOT: C.FOOT, PAL, RAMPS: C.RAMPS, OUTLINE: 'K', parts, frames, ACTS, FACES: C.FACES, LABELS,
  ANCHORS: { head: C.ANCHORS.head },
};
