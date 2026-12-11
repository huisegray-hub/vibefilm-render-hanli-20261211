// 范痨（血宗宗主，四星斗皇）。底子借云山（48×104）的身形、脸和动作帧，整体换色：
// 枯白头发胡须、暗红血袍、黑红镶边、苍白皮肤、血红眼珠。旧手画版本备份在 out/backup_sprites/。
'use strict';
const B = require('./sprite_parts_yunshan.js');

const PAL = Object.assign({}, B.PAL, {
  K: '#14060a',
  l: '#d0404c', L: '#a82a38', M: '#84202c', G: '#5e1620', g: '#3a0c14',   // 暗红血袍
  O: '#ff7a6a', R: '#2a1014', r: '#1c0a0e', q: '#100508',                 // 黑红镶边
  A: '#f4f0ec', E: '#d6d0cc', F: '#a8a0a0', X: '#6e6668',                 // 枯白发须
  H: '#e6d2c6', S: '#c8aea2', s: '#967a70', m: '#5e4440',                 // 苍白皮肤
  b: '#ff1e1e', B: '#a01010',                                             // 血红眼
  N: '#2a1418', n: '#1a0c0e', d: '#0e0608',                               // 黑靴
  J: '#ff3a3a', j: '#8a0a10',                                             // 血玉
});

module.exports = Object.assign({}, B, { PAL });
