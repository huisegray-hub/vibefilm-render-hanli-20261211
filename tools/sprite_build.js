// 用法：node tools/sprite_build.js <kind>
// 读 tools/sprite_parts_<kind>.js（手画部件），拼成整帧：图层叠放 → 表情 → 投影线（cast 图层）→ 外描边 → 后期图层（post）。
// 写出 src/sprite/<kind>.js，注册为 window.SPR_DATA[<kind>]。播放器 src/sprite/player.js 只读这个文件。
// 预览图（sheet / zoom / 对比 / demo 截图）由 python tools/sprite_capture.py 在浏览器里画，带中文标签。
// 检查项：调色板外字符、孤立像素（描边前查）、动作表里找不到的帧。
'use strict';
const fs = require('fs'), path = require('path');
const kind = process.argv[2];
if (!kind || !/^[A-Za-z0-9]+$/.test(kind)) { console.error('usage: node tools/sprite_build.js <kind>'); process.exit(2); }
const ROOT = path.join(__dirname, '..');
const P = require(path.join(__dirname, `sprite_parts_${kind}.js`));
const PAL = P.PAL, RAMPS = P.RAMPS || [];
const OUTLINE = P.OUTLINE || 'K';
const DARK = {}, LIT = {};
for (const r of RAMPS) for (let i = 0; i < r.length; i++) { DARK[r[i]] = r[Math.min(i + 1, r.length - 1)]; LIT[r[i]] = r[r.length - 1]; }
const warnings = [];
const warn = (s) => { warnings.push(s); console.log('[warn] ' + s); };

// 部件行："y:x 串|x 串"；'.' 或空格透明，'_' 挖空，其余字符必须在 PAL 里
function stamp(g, W, H, part, name, dx = 0, dy = 0, opt = {}) {
  const own = opt.cast ? Array.from({ length: H }, () => Array(W).fill(false)) : null;
  for (const line of part) {
    const m = /^(\d+):(.*)$/.exec(line); if (!m) throw new Error(`${name}: bad line "${line}"`);
    const y = +m[1] + dy;
    for (const seg of m[2].split('|')) {
      const mm = /^\s*(-?\d+)\s(.*)$/.exec(seg); if (!mm) throw new Error(`${name}: bad segment "${line}"`);
      const x0 = +mm[1] + dx, s = mm[2];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i], x = x0 + i; if (ch === '.' || ch === ' ') continue;
        if (y < 0 || y >= H || x < 0 || x >= W) { warn(`${name}: pixel outside frame (${x},${y})`); continue; }
        if (ch === '_') { g[y][x] = '.'; continue; }
        if (!PAL[ch]) throw new Error(`${name}: char "${ch}" not in PAL (line "${line}")`);
        g[y][x] = ch; if (own) own[y][x] = true;
      }
    }
  }
  if (opt.cast) {   // 光从左上：本层右边、下边紧挨的底层像素暗一档
    const hit = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (own[y][x] || g[y][x] === '.') continue;
      if ((x > 0 && own[y][x - 1]) || (y > 0 && own[y - 1][x])) hit.push([x, y]);
    }
    for (const [x, y] of hit) g[y][x] = DARK[g[y][x]] || g[y][x];
  }
}
function outline(g, W, H) {
  const out = [], op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && g[y][x] !== '.';
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x] !== '.') continue;
    const R = op(x + 1, y), D = op(x, y + 1), L = op(x - 1, y), U = op(x, y - 1);
    if (!(R || D || L || U)) continue;
    let ch = OUTLINE;
    // 左上受光侧外描边用材质最暗色（选择性描边）；右下背光侧用 OUTLINE
    if ((R || D) && !(L || U)) { const src = R ? g[y][x + 1] : g[y + 1][x]; ch = LIT[src] || OUTLINE; }
    out.push([x, y, ch]);
  }
  for (const [x, y, ch] of out) g[y][x] = ch;
}
function strays(g, W, H) {
  const n = []; const at = (x, y) => (y < 0 || y >= H || x < 0 || x >= W ? '.' : g[y][x]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (g[y][x] === '.') continue;
    if ([at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)].every((v) => v === '.')) n.push(`${x},${y}`);
  }
  return n;
}

// ── 拼帧 ──
const frames = {};
const FACE = P.FACES || {};
function layerPart(name) { const p = P.parts[name]; if (!p) throw new Error(`no part "${name}"`); return p; }
for (const [name, def] of Object.entries(P.frames)) {
  const view = def.view; if (!'FQSB'.includes(view || '?')) throw new Error(`frame ${name}: view must be F/Q/S/B`);
  const W = def.w || P.W, H = def.h || P.H, foot = def.foot || P.FOOT;
  const build = (expr, talk, check) => {
    const g = Array.from({ length: H }, () => Array(W).fill('.'));
    const ox = def.ox || 0;
    for (const L of def.layers) stamp(g, W, H, layerPart(L.p), `${name}/${L.p}`, (L.dx || 0) + ox, L.dy || 0, L);
    const f = FACE[def.faceView || view];
    if (expr && f) {
      const fdx = (def.faceDx || 0) + ox, fdy = def.faceDy || 0;
      if (!f.set[expr]) throw new Error(`${name}: no face "${expr}" for view ${view}`);
      stamp(g, W, H, f.set[expr], `${name}/face:${expr}`, fdx, fdy, {});
      if (talk && f.talk && f.talk[expr]) stamp(g, W, H, f.talk[expr], `${name}/talk:${expr}`, fdx, fdy, {});
    }
    if (check) { const s = strays(g, W, H); if (s.length) warn(`stray ${name}${expr ? '@' + expr : ''}: ${s.slice(0, 10).join(' ')}${s.length > 10 ? ' …' : ''}`); }
    if (def.outline !== false) outline(g, W, H);
    for (const L of def.post || []) stamp(g, W, H, layerPart(L.p), `${name}/post:${L.p}`, L.dx || 0, L.dy || 0, {});
    return g.map((r) => r.join(''));
  };
  const extra = (rows) => Object.assign({ view, rows }, def.w ? { w: W } : {}, def.h ? { h: H } : {}, def.foot ? { foot } : {});
  if (def.faces && FACE[def.faceView || view]) {
    const exprs = def.exprs || Object.keys(FACE[def.faceView || view].set);
    for (const expr of exprs) {
      frames[`${name}@${expr}`] = extra(build(expr, false, true));
      if (def.talk) frames[`${name}@${expr}@talk`] = extra(build(expr, true, false));
    }
  } else {
    frames[name] = extra(build(def.face, false, true));
  }
}

// ── 动作表检查 ──
for (const [act, a] of Object.entries(P.ACTS || {})) for (const seg of a.seq) {
  const n = seg[1];
  const hasKey = (b) => Object.keys(frames).some((k) => k === b || k.startsWith(b + '@'));
  const found = n.includes('*') ? 'FQSB'.split('').some((v) => hasKey(n.replace('*', v))) : hasKey(n);
  if (!found) warn(`acts ${act}: frame "${n}" not found`);
}
if (!P.ACTS || !P.ACTS.idle) warn('ACTS.idle missing');

const exprs = Object.keys((FACE.F && FACE.F.set) || {});
const lines = [];
lines.push(`'use strict';`);
lines.push(`// ${kind} 手绘像素精灵数据。由 tools/sprite_build.js 从 tools/sprite_parts_${kind}.js 生成，不要手改。`);
lines.push(`window.SPR_DATA = window.SPR_DATA || {};`);
lines.push(`window.SPR_DATA[${JSON.stringify(kind)}] = {`);
lines.push(`  kind: ${JSON.stringify(kind)}, w: ${P.W}, h: ${P.H}, foot: ${JSON.stringify(P.FOOT)}, expressions: ${JSON.stringify(exprs)},`);
lines.push(`  pal: ${JSON.stringify(PAL)},`);
lines.push(`  acts: ${JSON.stringify(P.ACTS)},`);
lines.push(`  order: ${JSON.stringify(Object.keys(P.frames))},`);
lines.push(`  labels: ${JSON.stringify(P.LABELS || {})},`);
lines.push(`  anchors: ${JSON.stringify(P.ANCHORS || {})},`);
lines.push(`  frames: {`);
for (const [k, f] of Object.entries(frames)) {
  const ext = (f.w ? `, w: ${f.w}` : '') + (f.h ? `, h: ${f.h}` : '') + (f.foot ? `, foot: ${JSON.stringify(f.foot)}` : '');
  lines.push(`    ${JSON.stringify(k)}: { view: ${JSON.stringify(f.view)}${ext}, rows: [\n      ${f.rows.map((r) => JSON.stringify(r)).join(',\n      ')}\n    ]},`);
}
lines.push(`  }`);
lines.push(`};`);
const outFile = path.join(ROOT, 'src', 'sprite', `${kind}.js`);
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, lines.join('\n') + '\n');
const base = Object.keys(P.frames).length;
console.log(`${kind}: ${base} base frames, ${Object.keys(frames).length} variants -> src/sprite/${kind}.js  (warnings ${warnings.length})`);
