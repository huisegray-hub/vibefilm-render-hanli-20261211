// 画师共用的小工具（tools/sprite_parts_<kind>.js 里 require('./sprite_lib.js')）。只是少打字，像素还是手写的。
'use strict';
// 网格写法：G(x0, y0, `多行像素`)。每行去掉首尾空白，第 i 行落在 y0+i，第 1 列落在 x0。'.' 透明，'_' 挖空。
// 这样部件在源码里就是一张能看的小图。
const G = (x0, y0, text) => text.split('\n').map((s) => s.trim()).filter((s) => s.length)
  .map((row, i) => `${y0 + i}:${x0} ${row}`);
// 同一串像素重复到 y0..y1 每一行："x 像素串"
const rep = (y0, y1, s) => Array.from({ length: y1 - y0 + 1 }, (_, i) => `${y0 + i}:${s}`);
// 左右镜像部件（帧宽 W）。map 可把颜色换掉，例如 { L: 'G' }
const mirror = (part, W, map = {}) => part.map((l) => {
  const m = /^(\d+):(.*)$/.exec(l);
  return `${m[1]}:` + m[2].split('|').map((seg) => {
    const mm = /^\s*(-?\d+)\s(.*)$/.exec(seg), x0 = +mm[1], s = mm[2];
    return `${W - x0 - s.length} ` + s.split('').reverse().map((ch) => map[ch] || ch).join('');
  }).join('|');
});
// 平移（dx 列、dy 行）
const shift = (part, dx, dy = 0) => part.map((l) => {
  const m = /^(\d+):(.*)$/.exec(l);
  return `${+m[1] + dy}:` + m[2].split('|').map((seg) => seg.replace(/^\s*(-?\d+)/, (a, x) => String(+x + dx))).join('|');
});
// 换色（例如远侧的腿整体暗一档）
const recolor = (part, map) => part.map((l) => {
  const m = /^(\d+):(.*)$/.exec(l);
  return `${m[1]}:` + m[2].split('|').map((seg) => {
    const mm = /^\s*(-?\d+)\s(.*)$/.exec(seg);
    return `${mm[1]} ` + mm[2].split('').map((c) => (map[c] !== undefined ? map[c] : c)).join('');
  }).join('|');
});
// 只留 y 在 [y0, y1] 的行
const rows = (part, y0, y1) => part.filter((l) => { const y = +l.split(':')[0]; return y >= y0 && y <= y1; });
module.exports = { G, rep, mirror, shift, recolor, rows };
