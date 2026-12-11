// 韩枫（黑盟盟主，半步斗宗，海心焰）。底子借云棱（48×104）的身形、脸和动作帧，整体换色：
// 黑发黑须（中年）、深蓝长袍、冷青镶边、黑鞋、蓝玉佩。旧手画版本备份在 out/backup_sprites/。
'use strict';
const B = require('./sprite_parts_yunleng.js');

const PAL = Object.assign({}, B.PAL, {
  K: '#0a0c18',
  l: '#6f8fd0', L: '#4d6db2', M: '#36528e', G: '#263c6c', g: '#18264a',   // 深蓝袍
  O: '#9ef0ff', R: '#3ec0e8', r: '#1f84b0', q: '#124a6c',                 // 冷青镶边（海心焰色）
  A: '#4a4654', E: '#2e2b36', F: '#1e1c26', X: '#121018',                 // 黑发黑须
  H: '#f8dcc2', S: '#e2b391', s: '#b67f64', m: '#7e4c44',                 // 中年皮肤
  N: '#24222c', n: '#16141c', d: '#0c0a10',                               // 黑靴
  J: '#8ad8ff', j: '#3a7ac0',                                             // 蓝玉
});

module.exports = Object.assign({}, B, { PAL });
