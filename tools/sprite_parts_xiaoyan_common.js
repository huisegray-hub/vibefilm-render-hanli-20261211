// 萧炎三个版本（少年 xiaoyan、儿童 xiaoyanKid、斗王 xiaoyanKing）共用的部件工具。不是 kind，sprite_build 不直接读它。
// 都是对手画部件做的整格变换：明暗重排、褶线、整块旋转、关节折线。像素还是画在部件里，这里不撒随机点。
'use strict';
const { rep } = require('./sprite_lib.js');

// 部件 ⇄ 像素表（key "x,y"）。'_' 挖空在表里记成 '_'，叠到帧上时照样挖空。
function toMap(part) {
  const m = new Map();
  for (const line of part) {
    const mt = /^(-?\d+):(.*)$/.exec(line); const y = +mt[1];
    for (const seg of mt[2].split('|')) {
      const mm = /^\s*(-?\d+)\s(.*)$/.exec(seg), x0 = +mm[1];
      for (let i = 0; i < mm[2].length; i++) { const ch = mm[2][i]; if (ch === '.' || ch === ' ') continue; m.set(`${x0 + i},${y}`, ch); }
    }
  }
  return m;
}
function fromMap(m) {
  const rows = new Map();
  for (const [k, ch] of m) { const [x, y] = k.split(',').map(Number); if (!rows.has(y)) rows.set(y, []); rows.get(y).push([x, ch]); }
  const out = [];
  for (const y of [...rows.keys()].sort((a, b) => a - b)) {
    const px = rows.get(y).sort((a, b) => a[0] - b[0]); const segs = [];
    let x0 = null, s = '', last = null;
    for (const [x, ch] of px) {
      if (last !== null && x === last + 1) s += ch; else { if (s) segs.push(`${x0} ${s}`); x0 = x; s = ch; }
      last = x;
    }
    if (s) segs.push(`${x0} ${s}`);
    out.push(`${y}:${segs.join('|')}`);
  }
  return out;
}
const merge = (...parts) => { const m = new Map(); for (const p of parts) for (const [k, v] of toMap(p)) m.set(k, v); return fromMap(m); };

// ── 明暗重排：按每行左右边界，把袍子材质（ramp 里的字符）重新分成 亮面 / 中间 / 暗面 / 背光边 ──
// 光从左上来：左边一大块亮面，右边暗面，最右 1 格最暗。肩顶几行再亮一档（hi）。
// o.lit 亮面占比；o.dark 暗面占比；o.shift 整体暗几档（背光侧的胳膊 +1）；o.hi [[y0,y1,u]]：这些行 u 以内用最亮档
// o.row(y) 返回该行额外加暗几档（腰带下、袍下摆的阴影）
const transpose = (part) => { const m = new Map(); for (const [k, ch] of toMap(part)) { const [x, y] = k.split(','); m.set(`${y},${x}`, ch); } return fromMap(m); };
function relight(part, ramp, o = {}) {
  // axis 'y'：横着的胳膊按列分档（上沿亮、下沿暗）
  if (o.axis === 'y') return transpose(relight(transpose(part), ramp, Object.assign({}, o, { axis: null, hi: null, row: null })));
  const lit = o.lit ?? 0.34, dark = o.dark ?? 0.24, top = ramp.length - 1;
  const m = toMap(part), ext = new Map();
  for (const k of m.keys()) { const [x, y] = k.split(',').map(Number); const e = ext.get(y) || [1e9, -1e9]; ext.set(y, [Math.min(e[0], x), Math.max(e[1], x)]); }
  for (const [k, ch] of m) {
    if (!ramp.includes(ch)) continue;
    const [x, y] = k.split(',').map(Number), [x0, x1] = ext.get(y), w = x1 - x0 + 1, u = w > 1 ? (x - x0) / (w - 1) : 0.5;
    let i = u < lit ? 1 : u <= 1 - dark ? 2 : 3;
    if (x === x1 && w >= 5) i = 4;
    for (const [y0, y1, uu] of o.hi || []) if (y >= y0 && y <= y1 && u <= uu) i = 0;
    i += (o.shift || 0) + (o.row ? o.row(y, u) : 0);
    m.set(k, ramp[Math.max(0, Math.min(top, i))]);
  }
  return fromMap(m);
}
// 上沿受光：上面是空的那一格亮一档（手画的弯胳膊不重排，只补这条亮边）
function rim(part, ramp) {
  const m = toMap(part), out = new Map(m);
  for (const [k, ch] of m) {
    const [x, y] = k.split(',').map(Number), i = ramp.indexOf(ch);
    if (i > 0 && !m.has(`${x},${y - 1}`)) out.set(k, ramp[i - 1]);
  }
  return fromMap(out);
}
// ── 褶线：相对改色。'-' 暗一档，'=' 暗两档，'+' 亮一档，'*' 亮两档。只改 ramp 里的像素，落在部件外的不画 ──
function marks(part, ramp, lines) {
  const m = toMap(part), d = toMap(lines), D = { '-': 1, '=': 2, '+': -1, '*': -2 }, top = ramp.length - 1;
  for (const [k, c] of d) {
    const ch = m.get(k); if (!ch) continue; const i = ramp.indexOf(ch); if (i < 0) continue;
    m.set(k, ramp[Math.max(0, Math.min(top, i + (D[c] || 0)))]);
  }
  return fromMap(m);
}
// 一条褶：从 (x0,y0) 到 (x1,y1) 的直线压暗（'-' 或 '='），受光的那一侧（hl：'L' 左、'U' 上、'R' 右）亮一档
function crease(x0, y0, x1, y1, hl = 'L', deep = '-') {
  const out = new Map(), n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / Math.max(1, n)), y = Math.round(y0 + (y1 - y0) * i / Math.max(1, n));
    out.set(`${x},${y}`, deep);
    if (!hl) continue;
    const [hx, hy] = hl === 'L' ? [x - 1, y] : hl === 'U' ? [x, y - 1] : [x + 1, y];
    if (!out.has(`${hx},${hy}`)) out.set(`${hx},${hy}`, '+');
  }
  return fromMap(out);
}
const creases = (...list) => list.flatMap((c) => crease(...c));

// ── 整块旋转（反向取样、最近邻，不会有洞）：绕 (cx,cy) 转 deg 度（正 = 顶部往画面右倒），再平移 (tx,ty) ──
function rotate(part, cx, cy, deg, tx = 0, ty = 0) {
  const m = toMap(part); if (!m.size) return [];
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9;
  for (const k of m.keys()) {
    const [x, y] = k.split(',').map(Number), rx = x - cx, ry = y - cy;
    const X = cx + rx * c - ry * s + tx, Y = cy + rx * s + ry * c + ty;
    X0 = Math.min(X0, X); X1 = Math.max(X1, X); Y0 = Math.min(Y0, Y); Y1 = Math.max(Y1, Y);
  }
  const out = new Map();
  for (let Y = Math.floor(Y0) - 1; Y <= Math.ceil(Y1) + 1; Y++) for (let X = Math.floor(X0) - 1; X <= Math.ceil(X1) + 1; X++) {
    const rx = X - tx - cx, ry = Y - ty - cy;
    const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
    const ch = m.get(`${sx},${sy}`); if (ch) out.set(`${X},${Y}`, ch);
  }
  return fromMap(out);
}
// 小部件（拳、掌、头）不转，只跟着转动后的位置平移：取部件中心在旋转下的位移
function follow(part, cx, cy, deg, tx = 0, ty = 0) {
  const m = toMap(part); let sx = 0, sy = 0;
  for (const k of m.keys()) { const [x, y] = k.split(',').map(Number); sx += x; sy += y; }
  const px = sx / m.size, py = sy / m.size, a = deg * Math.PI / 180, rx = px - cx, ry = py - cy;
  const dx = Math.round(cx + rx * Math.cos(a) - ry * Math.sin(a) + tx - px), dy = Math.round(cy + rx * Math.sin(a) + ry * Math.cos(a) + ty - py);
  return part.map((l) => {
    const mt = /^(-?\d+):(.*)$/.exec(l);
    return `${+mt[1] + dy}:` + mt[2].split('|').map((seg) => seg.replace(/^\s*(-?\d+)/, (q, x) => String(+x + dx))).join('|');
  });
}
// 顺时针 90°（无损）：倒地用。源 (x,y) → (ox + srcBottom - y, oy + x - srcLeft)
function rotCW(partsList, srcBottom, srcLeft, ox, oy, Wd, Hd) {
  const px = new Map();
  for (const part of partsList) for (const [k, ch] of toMap(part)) {
    const [x, y] = k.split(',').map(Number), nx = ox + (srcBottom - y), ny = oy + (x - srcLeft);
    if (nx < 0 || ny < 0 || nx >= Wd || ny >= Hd) continue;
    if (ch === '_') px.delete(`${nx},${ny}`); else px.set(`${nx},${ny}`, ch);
  }
  return fromMap(px);
}
// 去掉孤立像素（四邻都空）：旋转后边上偶尔落单的一格
function clean(part) {
  const m = toMap(part);
  for (const k of [...m.keys()]) {
    const [x, y] = k.split(',').map(Number);
    if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => m.has(`${x + a},${y + b}`))) m.delete(k);
  }
  return fromMap(m);
}

// ── 关节折线：沿 pts 逐行取横坐标，每行同一条截面串（亮 → 暗），腿用 ──
function limb(pts, sec) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    for (let y = y0; y < y1 || (i === pts.length - 2 && y === y1); y++) {
      const x = Math.round(x0 + (x1 - x0) * (y - y0) / Math.max(1, y1 - y0));
      out.push(`${y}:${x} ${typeof sec === 'function' ? sec(y) : sec}`);
    }
  }
  return out;
}
// ── 圆柱袖 / 胳膊：沿折线画半径 r 的粗线，按法线朝光（左上）分档 ramp[0..3] ──
// 横着、斜着都能画（limb 只能画竖向）。端头是圆的；袖口、手另画盖上。
function tube(pts, r, ramp, o = {}) {
  const lx = -0.6, ly = -0.8, out = new Map();
  const segs = []; for (let i = 0; i < pts.length - 1; i++) segs.push([pts[i], pts[i + 1]]);
  const R = Array.isArray(r) ? r : pts.map(() => r);
  let X0 = 1e9, X1 = -1e9, Y0 = 1e9, Y1 = -1e9;
  for (const [x, y] of pts) { X0 = Math.min(X0, x); X1 = Math.max(X1, x); Y0 = Math.min(Y0, y); Y1 = Math.max(Y1, y); }
  const rm = Math.max(...R);
  for (let y = Math.floor(Y0 - rm) - 1; y <= Math.ceil(Y1 + rm) + 1; y++) for (let x = Math.floor(X0 - rm) - 1; x <= Math.ceil(X1 + rm) + 1; x++) {
    let best = null;
    segs.forEach(([[ax, ay], [bx, by]], i) => {
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L2));
      const qx = ax + dx * t, qy = ay + dy * t, d = Math.hypot(x - qx, y - qy), rr = R[i] + (R[i + 1] - R[i]) * t;
      if (d <= rr + 0.15 && (!best || d / rr < best.k)) best = { k: d / Math.max(0.5, rr), nx: (x - qx) / Math.max(0.5, rr), ny: (y - qy) / Math.max(0.5, rr) };
    });
    if (!best) continue;
    const v = best.nx * lx + best.ny * ly;   // 朝光 1 → 背光 -1
    const i = v > (o.t0 ?? 0.35) ? 0 : v > (o.t1 ?? -0.15) ? 1 : v > (o.t2 ?? -0.6) ? 2 : 3;
    out.set(`${x},${y}`, ramp[Math.min(ramp.length - 1, i + (o.shift || 0))]);
  }
  return fromMap(out);
}
// 一行行给出 [左, 右] 的实心块（躯干、袍摆）：spec = [[y0, y1, xl, xr], ...]，ch 填色，之后用 relight 分档
const block = (spec, ch) => spec.flatMap(([y0, y1, xl, xr]) => rep(y0, y1, `${xl} ${ch.repeat(xr - xl + 1)}`));

module.exports = { toMap, fromMap, merge, relight, rim, transpose, marks, crease, creases, rotate, follow, rotCW, clean, limb, tube, block };
