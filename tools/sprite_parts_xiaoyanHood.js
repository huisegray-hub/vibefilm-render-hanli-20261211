// 萧炎（少年黑袍兜帽版）手画像素部件。基于 xiaoyan，换黑袍、加兜帽。
// 用于 S6、S10：换黑袍后穿过云岚宗、走进阴影。
// 尺寸、脚底点和 xiaoyan 一致：48×96，foot [24,94]，场景默认 s:5。
'use strict';
const { G, rep, mirror, shift, recolor, rows } = require('./sprite_lib.js');
const C = require('./sprite_parts_xiaoyan_common.js');
const BASE = require('./sprite_parts_xiaoyan.js');

const W = 48, H = 96, FOOT = [24, 94];

// 黑袍配色：冷紫灰明暗分档，光从左上来
// K 最深黑  B/b 深黑/黑  U/V 袍受光/中间
// 保留原 xiaoyan 的皮肤、裤子、靴子、发、眼
const PAL = {
  K: '#1a1020',
  // 黑袍：冷紫灰四档
  U: '#7a6e88',  // 受光面最亮
  V: '#4f4660',  // 中亮
  B: '#25203a',  // 暗面
  b: '#120e1c',  // 最暗/背光边
  // 袖口暗边（深灰蓝紫）
  Z: '#3c3448',
  z: '#221c2e',
  // 兜帽边缘加深
  J: '#1c1828',
  // 保留皮肤、发、眼（从 xiaoyan）
  H: '#ffe2c6', S: '#f0b993', s: '#c88463', m: '#8a4638',
  a: '#6a6488', h: '#433d5c',
  e: '#ffffff', p: '#cfc6da', x: '#5a1626',
  // 保留裤子和靴子（从 xiaoyan）
  P: '#4f4860', N: '#363044', n: '#221c2e',
  T: '#7a5a48', D: '#523a32', d: '#33231f',
  w: '#d6cfc6', v: '#8f8596',
};
const RAMPS = ['UVBb', 'HSs', 'mm', 'ahB', 'epp'];
const OUTLINE = 'K';

const parts = {};

// ════════════ 兜帽部件 ════════════
// 兜帽照魂殿黑袍人但缩小20%：尖顶压低，宽度收窄，帽檐前探少1格。
// 开口里深阴影，不露肤色下巴嘴（最下沿1行很暗肤色暗示轮廓）。和袍子连成一体。
parts.hoodF = G(16, 5, `
  .......UVb.......
  ......UVVBb......
  .....UUVVBBb.....
  ....UUVVVVBBb....
  ...UUVVVVVVBBb...
  ..UUVVVVVVVVBBb..
  .UUVVVBBBBVVVBBb.
  .UVVVBbJJbBVVVBb.
  UUVVBbJJJJbBVVBBb
  UVVVBJJJJJJBVVVBb
  UVVBJJJJJJJJBVVBb
  UVVBJJJJJJJJBVVBb
  UVVBJJJJJJJJBVVBb
  UVVBbJJJJJJbBVVBb
  UVVVBbJJJbBVVVVBb
  .UVVVBbJbBVVVVBb.
  .UVVVVBbBVVVVVBb.
  ..UVVVVbVVVVVBb..
  ..UVVVVbVVVVBBb..
  ...UVVbmsbVBBb...
  ...UVbbssbbBb....
  ....UUbbbbUU.....
  ....UUUUUUUU.....
  ...UUVVVVVVUU....
  ...UVVVVVVVVUU...
  ..UVVVVVVVVVVUU..
  ..VVVVVVVVVVVVUU.
  .VVVVVVVVVVVVVVUb
  UZZZZZZZZZZZZZZzb
`);
parts.faceHoodF = [];

// Q 视图兜帽（朝画面左）：缩小版
parts.hoodQ = G(16, 5, `
  ......UVb........
  .....UVVBb.......
  ....UUVVBBb......
  ...UUVVVVBBb.....
  ..UUVVVVVVBBb....
  .UUVVVVVVVVBBb...
  .UVVVBBBBVVVBBb..
  UUVVBbJJbBVVVBBb.
  UVVVBJJJJbBVVVVBb
  UVVBbJJJJJbBVVVBb
  UVVBJJJJJJJBVVVBb
  UVVBJJJJJJJBVVVBb
  UVVBJJJJJJJBVVVBb
  UVVBbJJJJJbBVVVBb
  UVVVBbJJJbBVVVVBb
  .UVVVBbJbBVVVVBb.
  .UVVVVBbBVVVVVBb.
  ..UVVVVbVVVVVBb..
  ..UVVVbVVVVVBBb..
  ...UVbmsbVVBBb...
  ...UVbsssbbBb....
  ....UUbbbbUU.....
  ....UUUUUUUU.....
  ...UUVVVVVVUU....
  ...UVVVVVVVVUU...
  ..UVVVVVVVVVVUU..
  ..VVVVVVVVVVVVUU.
  .VVVVVVVVVVVVVVUb
  UZZZZZZZZZZZZZZzb
`);
parts.faceHoodQ = [];

// S 视图兜帽：缩小版，帽檐前探少1格，保持侧面头宽度（至少和少年版一样宽）
parts.hoodS = G(14, 5, `
  ........UVb.....
  .......UVVBb....
  ......UUVVBBb...
  .....UUVVVVBBb..
  ....UUVVVVVVBBb.
  ...UUVVVVVVVVBb.
  ..UUVVVVVVVVVVBb
  .UUVVVVVVVVVVVBb
  UUVVVVVVVVVVVVBb
  UVVBBVVVVVVVVVBb
  UVBbJbBVVVVVVVBb
  UVBJJJJBVVVVVVBb
  UBJJJJJJBVVVVVBb
  UBJJJJJJBVVVVVBb
  UBJJJJJJBVVVVVBb
  UBbJJJJBVVVVVVBb
  UVBbJJBVVVVVVVBb
  UVVBbBVVVVVVVVBb
  .UVVBVVVVVVVVVBb
  .UVVVVVVVVVVVBb.
  ..UVVbVVVVVVBBb.
  ..UVbmsbVVVBBb..
  ...UbsssbVBBb...
  ...UbsssbBBb....
  ....UbbbbUb.....
  ....UUUUUUU.....
  ...UUVVVVVUU....
  ...UVVVVVVVUU...
  ..UVVVVVVVVVUU..
  ..VVVVVVVVVVVUU.
  .VVVVVVVVVVVVVUb
  UZZZZZZZZZZZZZzb
`);
parts.faceHoodS = [];

// B 视图兜帽：缩小版
parts.hoodB = G(15, 5, `
  ......Bb.......
  ....UVbBBb.....
  ...UVVbbbBb....
  ..UUVVbbbbBb...
  .UUVVVVBBBBb...
  UUVVVVVVVVBBb..
  UVVVVVVVVVVBb..
  UVVVVVVVVVVVBb.
  UVVVVVVVVVVVBb.
  UBVVVVVVVVVBBb.
  .BBVVVVVVVBBb..
  ..BBBVVVBBBb...
  ...BBBBBBBb....
  ....BBBBBb.....
  .....BBBb......
  ......Bb.......
  .....UUU.......
  ....UUUUU......
  ...UUVVVUU.....
  ..UUVVVVVUU....
  ..UVVVVVVVUU...
  .UVVVVVVVVVUU..
  .VVVVVVVVVVVUU.
  VVVVVVVVVVVVVUb
  UZZZZZZZZZZZZzb
`);

// ════════════ 黑袍身体（从 xiaoyan 袍子改色）════════════
// 把原 xiaoyan 的袍子材质（L/M/G/g）换成黑袍（U/V/B/b），用 recolor
// 保留皮肤、裤子、靴子的原色；白领、腰带暗红边也换成黑袍色
const ROBE_MAP = {
  l: 'U', L: 'U', M: 'V', G: 'B', g: 'b',   // 袍子主体
  O: 'Z', R: 'Z', r: 'z', q: 'z',           // 腰带和领边（暗红 → 深灰蓝紫）
  W: 'V', w: 'B', v: 'b',                   // 白内领 → 黑袍中暗色
  // 保留不变的：皮肤 H/S/s/m、裤 P/N/n、靴 T/D/d、发 a/h/B/b
};
// 正面身体：基于 xiaoyan 的 bodyF，换袍色
parts.bodyF = recolor(BASE.parts.bodyF, ROBE_MAP);
parts.knotF = recolor(BASE.parts.knotF, ROBE_MAP);
parts.slitF = recolor(BASE.parts.slitF, ROBE_MAP);
parts.legsF = BASE.parts.legsF;  // 裤子和靴子不变

// Q 视图
parts.bodyQ = recolor(BASE.parts.bodyQ, ROBE_MAP);
parts.knotQ = recolor(BASE.parts.knotQ, ROBE_MAP);
parts.slitQ = recolor(BASE.parts.slitQ, ROBE_MAP);

// S 视图
parts.bodyS = recolor(BASE.parts.bodyS, ROBE_MAP);
parts.knotS = recolor(BASE.parts.knotS, ROBE_MAP);
parts.slitS = recolor(BASE.parts.slitS, ROBE_MAP);
parts.legsS = BASE.parts.legsS;

// B 视图
parts.bodyB = recolor(BASE.parts.bodyB, ROBE_MAP);

// 手臂：换袖色
parts.armRF = recolor(BASE.parts.armRF, ROBE_MAP);
parts.handRF = BASE.parts.handRF;
parts.armLF = recolor(BASE.parts.armLF, ROBE_MAP);
parts.handLF = BASE.parts.handLF;

parts.armRQ = recolor(BASE.parts.armRQ, ROBE_MAP);
parts.handRQ = BASE.parts.handRQ;
parts.armLQ = recolor(BASE.parts.armLQ, ROBE_MAP);
parts.handLQ = BASE.parts.handLQ;

parts.armS = recolor(BASE.parts.armS, ROBE_MAP);
parts.handS = BASE.parts.handS;

// 侧面行走腿部部件（近侧、远侧）
for (let k = 0; k < 6; k++) {
  parts['legS' + k] = BASE.parts['legS' + k];
  parts['legSfar' + k] = BASE.parts['legSfar' + k];
}
// 侧面袍摆
for (const k of ['mid', 'wide', 'pass']) {
  parts['skirtS_' + k] = recolor(BASE.parts['skirtS_' + k], ROBE_MAP);
  parts['liningS_' + k] = BASE.parts['liningS_' + k];
}
parts.upperS = recolor(BASE.parts.upperS, ROBE_MAP);

// ════════════ hoodup 动作部件 ════════════
// 右臂抬到胸前
parts.armRF_up0 = [
  '27:12 UUVVB', '28:12 UUVVB', '29:12 UUVVB', '30:12 UUVVB', '31:12 UUVVB', '32:12 UUVVB',
  '33:11 UUVVB', '34:10 UUVVBVB', '35:9 UUVVBBVVB', '36:9 UUVBBVVVB', '37:9 UVVBVVVVB',
  '38:10 VVBVVVB', '39:11 VBVVVb', '40:12 Bbb',
];
parts.handRF_up0 = ['35:13 HSS', '36:12 HSSs', '37:11 HSSs', '38:11 SmSs', '39:12 Sms', '40:13 ss'];

// 右臂拉兜帽到头顶
parts.armRF_up1 = [
  '27:11 UUVVB', '28:11 UUVVB', '29:11 UUVVB', '30:10 UUVVB', '31:9 UUVVB', '32:8 UUVVB',
  '33:8 UUVVBBZ', '34:8 UUVBBBZ', '35:8 UVVBBZz', '36:9 VBBZz', '37:10 BBz', '38:11 bz',
];
parts.handRF_up1 = ['30:14 HS', '31:13 HSs', '32:12 HSSs', '33:11 SmSZZ', '34:10 SmsZZ', '35:10 ssZZ', '36:11 Z'];

// 兜帽部分盖下来（中间帧）：缩小版
parts.hoodPartial = G(16, 7, `
  ...UVb...
  ..UVVBb..
  .UUVVBBb.
  UUVVVVBb.
  UVVVVVBb.
  UVVBBBBb.
  UVBbJbBb.
  UVBJJJBb.
  UBJJJJBb.
  UBbJJbBb.
  UVBbJBb..
  .UVBbBb..
  .UVVbVb..
  ..UVbbb..
  ..UVbmb..
  ...Ubsb..
  ...Ubb...
  ...UUU...
  ..UUVUU..
  ..UVVVUU.
  .UVVVVVUb
  .VVVVVVUb
  UZZZZZZzb
`);

// ════════════ 帧定义 ════════════
const frames = {};

// idleF：站立正面，兜帽戴上
frames.idleF = {
  view: 'F',
  layers: [
    { p: 'bodyF', dy: 0 },
    { p: 'knotF', dy: 0 },
    { p: 'slitF', dy: 0 },
    { p: 'armRF', dy: 0 },
    { p: 'handRF', dy: 0 },
    { p: 'armLF', dy: 0 },
    { p: 'handLF', dy: 0 },
    { p: 'hoodF', dy: 0 },
  ],
  faces: true,
  exprs: ['neutral', 'serious', 'smirk'],
  faceView: 'F',
  faceDx: 0, faceDy: 0,
};

// idleQ：3/4 面站立
frames.idleQ = {
  view: 'Q',
  layers: [
    { p: 'bodyQ', dy: 0 },
    { p: 'knotQ', dy: 0 },
    { p: 'slitQ', dy: 0 },
    { p: 'armRQ', dy: 0 },
    { p: 'handRQ', dy: 0 },
    { p: 'armLQ', dy: 0 },
    { p: 'handLQ', dy: 0 },
    { p: 'hoodQ', dy: 0 },
  ],
  faces: true,
  exprs: ['neutral', 'serious', 'smirk'],
  faceView: 'Q',
  faceDx: 0, faceDy: 0,
};

// idleS：侧面站立
frames.idleS = {
  view: 'S',
  layers: [
    { p: 'upperS', dy: 0 },
    { p: 'skirtS_mid', dy: 0 },
    { p: 'liningS_mid', dy: 0 },
    { p: 'legS2', dy: 0 },
    { p: 'legSfar2', dy: 0, dx: 1 },
    { p: 'armS', dy: 0 },
    { p: 'handS', dy: 0 },
    { p: 'hoodS', dy: 0 },
  ],
  faces: true,
  exprs: ['neutral', 'serious', 'smirk'],
  faceView: 'S',
  faceDx: 0, faceDy: 0,
};

// idleB：背面站立
frames.idleB = {
  view: 'B',
  layers: [
    { p: 'bodyB', dy: 0 },
    { p: 'hoodB', dy: 0 },
  ],
  faces: false,
};

// walkS0–5：侧面行走 6 帧循环（复用 xiaoyan 的腿部动作，换袍色）
for (let k = 0; k < 6; k++) {
  frames['walkS' + k] = {
    view: 'S',
    layers: [
      { p: 'upperS', dy: 0 },
      { p: k < 3 ? 'skirtS_pass' : 'skirtS_mid', dy: 0 },
      { p: k < 3 ? 'liningS_pass' : 'liningS_mid', dy: 0 },
      { p: 'legS' + k, dy: 0 },
      { p: 'legSfar' + k, dy: 0, dx: 1 },
      { p: 'armS', dy: 0 },
      { p: 'handS', dy: 0 },
      { p: 'hoodS', dy: 0 },
    ],
    faces: true,
    exprs: ['neutral'],
    faceView: 'S',
    faceDx: 0, faceDy: 0,
  };
}

// hoodup0：手抬到胸前（右手，画面左）
frames.hoodup0 = {
  view: 'F',
  layers: [
    { p: 'bodyF', dy: 0 },
    { p: 'knotF', dy: 0 },
    { p: 'slitF', dy: 0 },
    { p: 'armLF', dy: 0 },
    { p: 'handLF', dy: 0 },
    { p: 'armRF_up0', dy: 0 },
    { p: 'handRF_up0', dy: 0 },
  ],
  faces: true,
  exprs: ['neutral'],
  faceView: 'F',
  faceDx: 0, faceDy: 0,
};

// hoodup1：手抓住兜帽边沿，拉到头顶
frames.hoodup1 = {
  view: 'F',
  layers: [
    { p: 'bodyF', dy: 0 },
    { p: 'knotF', dy: 0 },
    { p: 'slitF', dy: 0 },
    { p: 'armLF', dy: 0 },
    { p: 'handLF', dy: 0 },
    { p: 'armRF_up1', dy: 0 },
    { p: 'handRF_up1', dy: 0 },
    { p: 'hoodPartial', dy: 0 },
  ],
  faces: true,
  exprs: ['neutral'],
  faceView: 'F',
  faceDx: 0, faceDy: 0,
};

// hoodup2：兜帽完全盖住，手放下，脸在阴影里
frames.hoodup2 = {
  view: 'F',
  layers: [
    { p: 'bodyF', dy: 0 },
    { p: 'knotF', dy: 0 },
    { p: 'slitF', dy: 0 },
    { p: 'armRF', dy: 0 },
    { p: 'handRF', dy: 0 },
    { p: 'armLF', dy: 0 },
    { p: 'handLF', dy: 0 },
    { p: 'hoodF', dy: 0 },
  ],
  post: [
    { p: 'faceHoodF', dy: 0 },
  ],
  faces: false,
};

// ════════════ 动作表 ════════════
const ACTS = {
  idle: { seq: [[0, 'idle*']] },
  walk: { seq: [[0, 'walkS0'], [0.1, 'walkS1'], [0.2, 'walkS2'], [0.3, 'walkS3'], [0.4, 'walkS4'], [0.5, 'walkS5']] },
  hoodup: { seq: [[0, 'hoodup0'], [0.4, 'hoodup1'], [0.7, 'hoodup2']] },
};

const LABELS = {
  idle: '站立',
  walk: '行走',
  hoodup: '拉兜帽',
};

// ════════════ 表情（用于兜帽已戴上时的三个标准表情）════════════
const FF = {
  neutral: parts.faceHoodF,
  serious: parts.faceHoodF,
  smirk: parts.faceHoodF,
};
const FQ = {
  neutral: parts.faceHoodQ,
  serious: parts.faceHoodQ,
  smirk: parts.faceHoodQ,
};
const FS = {
  neutral: parts.faceHoodS,
  serious: parts.faceHoodS,
  smirk: parts.faceHoodS,
};
const FACES = { F: { set: FF, talk: {} }, Q: { set: FQ, talk: {} }, S: { set: FS, talk: {} } };

// ════════════ 导出 ════════════
module.exports = { W, H, FOOT, PAL, RAMPS, OUTLINE, parts, frames, ACTS, LABELS, FACES };
