/* 没有药老 · 像素背景库 B（场景作者只读）
   像素格 5×（世界 1920×1080 = 384×216 格），有序抖动（Bayer 4×4）过渡，光统一从左上来。
   用法：B.draw(ctx, name, lt, o)   在场景 draw 里第一行调用；会顺便设置本帧场景光（人物自动染色）。
   name：plaza_dusk  plaza_day  cliff  hall  library  ladder（世界 1920×2160）  night  fog
         forest  yunlan  bloodpit  tower  academy_ice  ruins  void  dragon_isle（《禁止越级》新增）
   每个背景的站位/道具坐标在 B.info[name]（世界像素）。静态部分只画一次（缓存），动的部分（云、星、烛火、尘、雾）每帧按 lt 画。 */
(function () {
  "use strict";
  const K = window.K, M = window.M, PX = M.PX;
  const B = (window.B = { defs: {}, info: {} });
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  B.bay = bay;
  const hx = {};
  const col3 = (c) => hx[c] || (hx[c] = [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
  const h2 = (x, y) => M.hash(x * 7 + 13, y * 11 + 5);

  /* ---------- Raster：格子级画布（ImageData），只在构建静态层时用 ---------- */
  function Raster(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  Raster.prototype.px = function (x, y, c, a) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4, d = this.d, v = col3(c);
    if (a === undefined || a >= 1) { d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2]; d[i + 3] = 255; return; }
    if (a <= 0) return;
    d[i] = d[i] + (v[0] - d[i]) * a; d[i + 1] = d[i + 1] + (v[1] - d[i + 1]) * a; d[i + 2] = d[i + 2] + (v[2] - d[i + 2]) * a; d[i + 3] = Math.max(d[i + 3], 255 * a);
  };
  Raster.prototype.get = function (x, y) { const i = (y * this.w + x) * 4; return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]]; };
  Raster.prototype.rect = function (x, y, w, h, c, a) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, c, a); };
  // 竖向渐变：cols 从上到下，档间用 Bayer 抖动
  Raster.prototype.vgrad = function (x, y, w, h, cols) {
    const n = cols.length - 1;
    for (let j = 0; j < h; j++) {
      const f = (j / Math.max(1, h - 1)) * n, k = Math.min(n - 1, Math.floor(f)), fr = f - k;
      for (let i = 0; i < w; i++) this.px(x + i, y + j, fr > bay(x + i, y + j) ? cols[k + 1] : cols[k]);
    }
  };
  // 抖动填充：level 0..1 的比例用 c2，其余 c1（c1 为 null 时只画 c2）
  Raster.prototype.dith = function (x, y, w, h, c1, c2, level) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      if (level > bay(i, j)) this.px(i, j, c2); else if (c1) this.px(i, j, c1);
    }
  };
  Raster.prototype.disc = function (cx, cy, r, c, a) {
    for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); for (let x = -w; x <= w; x++) this.px(cx + x, cy + y, c, a); }
  };
  // 多边形扫描线填充（奇偶规则）
  Raster.prototype.poly = function (pts, c, a) {
    let y0 = Infinity, y1 = -Infinity;
    pts.forEach((p) => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yc = y + 0.5;
      for (let i = 0; i < pts.length; i++) {
        const a1 = pts[i], b1 = pts[(i + 1) % pts.length];
        if ((a1[1] <= yc && b1[1] > yc) || (b1[1] <= yc && a1[1] > yc)) xs.push(a1[0] + ((yc - a1[1]) / (b1[1] - a1[1])) * (b1[0] - a1[0]));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) this.px(x, y, c, a);
    }
  };
  // 半透明光区：在多边形里按 Bayer 抖动叠一层亮色（光束）
  Raster.prototype.polyDith = function (pts, c, level, fade) {
    let y0 = Infinity, y1 = -Infinity;
    pts.forEach((p) => { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], yc = y + 0.5;
      for (let i = 0; i < pts.length; i++) {
        const a1 = pts[i], b1 = pts[(i + 1) % pts.length];
        if ((a1[1] <= yc && b1[1] > yc) || (b1[1] <= yc && a1[1] > yc)) xs.push(a1[0] + ((yc - a1[1]) / (b1[1] - a1[1])) * (b1[0] - a1[0]));
      }
      xs.sort((p, q) => p - q);
      const lv = fade ? level * (1 - (y - y0) / Math.max(1, y1 - y0) * fade) : level;
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.round(xs[k]); x < Math.round(xs[k + 1]); x++) if (lv > bay(x, y)) this.px(x, y, c, 0.4);
    }
  };
  Raster.prototype.speck = function (x, y, w, h, c, p, seed) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (M.hash(i * 3 + (seed || 0), j * 5 + 1) < p) this.px(i, j, c);
  };
  Raster.prototype.canvas = function () {
    const c = M.mk(this.w, this.h), g = c.getContext("2d"), img = g.createImageData(this.w, this.h);
    img.data.set(this.d); g.putImageData(img, 0, 0); return c;
  };
  B.Raster = Raster;

  /* 动态层：格子级草稿画布（每帧清空），画完 ×5 贴到 ctx */
  const scratch = {};
  B.lo = function (gw, gh) {
    const key = gw + "x" + gh; let c = scratch[key];
    if (!c) { c = scratch[key] = M.mk(gw, gh); }
    const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, gw, gh); return g;
  };
  B.blit = function (ctx, src, x, y) {
    ctx.save(); ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src.canvas || src, x || 0, y || 0, (src.canvas || src).width * PX, (src.canvas || src).height * PX);
    ctx.restore();
  };
  const P = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h); };
  B.P = P;

  const cache = {};
  /* B.draw(ctx, name, lt, o)：画背景（静态缓存 + 动态层 + 高清附件）。o 是各背景自己的参数（见每个 def 的注释） */
  B.draw = function (ctx, name, lt, o) {
    const d = B.defs[name];
    if (!d) { console.error("B.draw: 没有背景 " + name); return; }
    o = o || {};
    if (!cache[name]) { const R = new Raster(d.world[0] / PX, d.world[1] / PX); d.build(R); cache[name] = R.canvas(); }
    B.blit(ctx, cache[name]);
    if (d.anim) { const g = B.lo(d.world[0] / PX, d.world[1] / PX); d.anim(g, lt || 0, o); B.blit(ctx, g); }
    if (d.hd) { ctx.save(); d.hd(ctx, lt || 0, o); ctx.restore(); }
    M.F.light = o.light !== undefined ? o.light : d.light;
  };
  B.list = () => Object.keys(B.defs);
  B.def = function (name, def) { B.defs[name] = def; B.info[name] = def.info || {}; B.info[name].world = def.world; };
  B.cols = col3;
  B.h2 = h2;

  /* ================= 萧家广场（plaza_dusk 黄昏 / plaza_day 白天） =================
     info：ground 地面线 y=750；stand 人物脚底常用 y=930；stele 魔石碑矩形 {x,y,w,h}（世界像素）；steleFace 碑面刻字区。
     o：{ text: '斗之力,三段'（逗号分列，竖排）, glow 0..1 碑字亮度, flare 0..1 闪亮, col 字光色 } */
  const PLZ = { ground: 150, stele: { x: 292, y: 62, w: 34, h: 124 } };
  const PAL = {
    dusk: {
      sky: ["#2a2446", "#3b2f55", "#563a5e", "#764463", "#9a5166", "#bf6466", "#dc7e62", "#eea068", "#f2b06e"],
      sun: [70, 92, [[22, "#f6b874"], [17, "#f9c985"], [12, "#fde0a0"], [8, "#fff0c4"]]],
      far1: ["#5a3a58", "#7a4c62", "#4a2e4c", "#6a4458", "#58384c", "#4c3046"],
      far2: ["#55385a", "#764a64", "#462c4c", "#664258", "#54364c", "#482e44"],
      near: ["#4a3048", "#86586a", "#3a2440", "#a0705c", "#7a5048", "#6a2a2c"],
      wallTop: "#3a2a40", wallLit: "#6c4c5e", wall: "#8a6058", wallD: "#5a3c48", brick: "#7a5250",
      floor: ["#a07a68", "#a88070", "#b08878", "#b48c7a", "#b0887a", "#a88274", "#9c786c", "#8e6e64"],
      seam: "#6c4e4e", seamLit: "#c09a84", vseam: "#76565a", spD: "#8c6a62", spL: "#c8a28e", beam: "#d6a888",
      shadow: "#7a5a56", eaveSh: "#24182c", tree: "#3e2840", treeL: "#5a3a54",
      cloud: ["#6a3f62", "#d27a64"], light: { col: "#ffb070", a: 0.08 }, lantern: true,
    },
    day: {
      sky: ["#3f6fb8", "#4f80c4", "#6292cf", "#77a5d9", "#8db7e1", "#a5c8e8", "#bcd7ec", "#d2e3ee", "#e2ebee"],
      sun: [44, 24, [[13, "#fdf3cf"], [9, "#fff9e4"], [6, "#ffffff"]]],
      far1: ["#56627e", "#7884a0", "#465270", "#a8a2a0", "#8a8688", "#6e5a58"],
      far2: ["#5a6682", "#7c88a4", "#4a5672", "#aea8a4", "#908c8c", "#725e5a"],
      near: ["#3a4462", "#6a7898", "#2c3450", "#d4c0a0", "#a8946e", "#8a3a30"],
      wallTop: "#46506a", wallLit: "#8a94aa", wall: "#c8b498", wallD: "#9a8870", brick: "#b8a488",
      floor: ["#b6aea4", "#bcb4aa", "#c4bcb0", "#c8c0b4", "#c4bcb0", "#bab2a8", "#aea69c", "#a29a90"],
      seam: "#857c74", seamLit: "#ddd6cc", vseam: "#938a80", spD: "#a0988e", spL: "#dcd6cc", beam: "#e8e2d6",
      shadow: "#968e86", eaveSh: "#2a2a3a", tree: "#3e5a44", treeL: "#5e7e5a",
      cloud: ["#f4f6f8", "#b8c4d4"], light: { col: "#fff4d8", a: 0.04 }, lantern: false,
    },
  };
  function hall(R, x, w, ridgeY, eaveY, c, ground, eaveSh) {
    const [roof, roofL, roofD, wall, wallD, post] = c, over = 8;
    for (let y = ridgeY; y <= eaveY; y++) {
      const u = (y - ridgeY) / (eaveY - ridgeY), ext = Math.round(u * u * over), x0 = x - ext, x1 = x + w + ext;
      R.rect(x0, y, x1 - x0, 1, roof);
      for (let k = x0 + 2; k < x1 - 1; k += 4) R.px(k, y, roofD);
      if (y === ridgeY + 1) R.rect(x0, y, Math.round((x1 - x0) * 0.6), 1, roofL);      // 左上受光
      R.px(x0, y, roofL);
    }
    R.rect(x - 2, ridgeY - 2, w + 4, 2, roofD); R.rect(x - 2, ridgeY - 2, Math.round(w * 0.5), 1, roofL);
    R.rect(x - 4, ridgeY - 4, 3, 2, roofD); R.rect(x + w + 1, ridgeY - 4, 3, 2, roofD);
    const e0 = x - over, e1 = x + w + over;
    R.rect(e0 - 3, eaveY - 3, 2, 1, roof); R.rect(e0 - 2, eaveY - 2, 3, 1, roof); R.rect(e0 - 1, eaveY - 1, 3, 1, roof);
    R.rect(e1 + 1, eaveY - 3, 2, 1, roof); R.rect(e1 - 1, eaveY - 2, 3, 1, roof); R.rect(e1 - 2, eaveY - 1, 3, 1, roof);
    R.rect(e0, eaveY + 1, e1 - e0, 1, roofL);
    R.rect(x - 2, eaveY + 2, w + 4, 3, eaveSh);
    R.rect(x, eaveY + 5, w, ground - eaveY - 5, wall);
    R.rect(x + w - 6, eaveY + 5, 6, ground - eaveY - 5, wallD);
    R.dith(x, eaveY + 5, w, 4, null, eaveSh, 0.5);
    for (let k = x + 4; k < x + w - 2; k += 14) { R.rect(k, eaveY + 5, 3, ground - eaveY - 5, post); R.rect(k + 3, eaveY + 5, 1, ground - eaveY - 5, wallD); R.rect(k, eaveY + 5, 1, ground - eaveY - 5, roofL); }
  }
  function pine(R, x, base, h, c, cl) {
    for (let k = 0; k < 4; k++) {
      const top = base - h + k * (h / 4.5), wd = 3 + k * 3;
      for (let y = 0; y < h / 3; y++) { const ww = Math.round((y / (h / 3)) * wd); R.rect(x - ww, Math.round(top + y), ww * 2 + 1, 1, c); R.rect(x - ww, Math.round(top + y), 1, 1, cl); }
    }
    R.rect(x, base - 3, 1, 3, c);
  }
  function buildPlaza(R, p) {
    const LW = R.w, LH = R.h, G = PLZ.ground;
    R.vgrad(0, 0, LW, G, p.sky);
    const [sx, sy, rings] = p.sun;
    rings.forEach(([r, c], i) => { if (i === 0) for (let y = -r - 4; y <= r + 4; y++) for (let x = -r - 4; x <= r + 4; x++) { const d = Math.hypot(x, y); if (d > r && d < r + 4 && bay(sx + x, sy + y) < 0.5 * (1 - (d - r) / 4)) R.px(sx + x, sy + y, c); } R.disc(sx, sy, r, c); });
    // 远树 + 远屋
    for (const [tx, th] of [[104, 30], [186, 26], [262, 34], [350, 28], [372, 22]]) pine(R, tx, 122, th, p.tree, p.treeL);
    hall(R, 118, 60, 96, 106, p.far1, G, p.eaveSh);
    hall(R, 196, 52, 100, 110, p.far2, G, p.eaveSh);
    // 院墙
    R.rect(0, 124, LW, 3, p.wallTop); R.rect(0, 123, LW, 1, p.wallLit);
    for (let x = 0; x < LW; x += 4) R.rect(x, 124, 1, 2, p.eaveSh);
    R.rect(0, 127, LW, G - 127, p.wall); R.rect(0, 127, LW, 1, p.wallD);
    for (let x = 6; x < LW; x += 22) { R.rect(x, 129, 12, 8, p.brick); R.rect(x, 129, 12, 1, p.wallLit); }
    R.dith(0, 127, LW, 3, null, p.wallD, 0.4);
    // 近处主厅 + 匾 + 灯笼
    hall(R, -20, 96, 58, 82, p.near, G, p.eaveSh);
    R.rect(18, 92, 26, 9, "#3a2030"); R.rect(19, 93, 24, 7, "#6a3a2a"); R.rect(20, 94, 22, 1, "#d8a050"); R.rect(19, 93, 1, 7, "#8a5a3a");
    for (const lx of [2, 62]) { R.rect(lx + 2, 88, 1, 3, "#2a1a20"); R.rect(lx, 91, 5, 7, p.lantern ? "#c8402e" : "#9a3a30"); R.rect(lx, 91, 2, 7, p.lantern ? "#e8684a" : "#b85040"); R.rect(lx + 4, 91, 1, 7, "#6a1e22"); R.rect(lx + 1, 98, 3, 1, "#d8a050"); R.rect(lx + 1, 90, 3, 1, "#d8a050"); }
    // 石板地：越近越大，竖缝朝消失点 (200,120)
    const rowsY = [G, 155, 161, 168, 176, 185, 195, 206, LH];
    for (let r = 0; r < rowsY.length - 1; r++) {
      const y0 = rowsY[r], y1 = rowsY[r + 1];
      R.rect(0, y0, LW, y1 - y0, p.floor[r]);
      R.rect(0, y0, LW, 1, p.seam); R.rect(0, y0 + 1, LW, 1, p.seamLit);
      for (let i = -14; i <= 14; i++) {
        const bx = 200 + (i + (r % 2) * 0.5) * 34;
        for (let y = y0 + 1; y < y1; y++) { const x = Math.round(200 + ((bx - 200) * (y - 120)) / (LH - 120)); R.px(x, y, p.vseam); R.px(x + 1, y, p.seamLit, 0.35); }
      }
    }
    for (let y = G + 2; y < LH; y++) for (let x = 0; x < LW; x++) { const h = h2(x, y); if (h < 0.025) R.px(x, y, p.spD); else if (h > 0.985) R.px(x, y, p.spL); }
    for (let y = G + 2; y < 175; y++) for (let x = 40; x < 150; x++) if ((x + y) % 3 === 0 && h2(x + 3, y) < (175 - y) / 40) R.px(x, y, p.beam);
    // 魔石碑
    const { x, y, w, h } = PLZ.stele;
    R.rect(x - 8, y + h - 2, w + 16, 6, "#3a2e3c"); R.rect(x - 8, y + h - 2, w + 16, 1, "#6a5866"); R.rect(x - 8, y + h + 4, w + 16, 1, "#1c141e");
    R.rect(x - 4, y + h - 8, w + 8, 6, "#463848"); R.rect(x - 4, y + h - 8, w + 8, 1, "#7a6676"); R.rect(x + w, y + h - 8, 4, 6, "#2c2232");
    R.rect(x, y + 6, w, h - 14, "#2c2438"); R.rect(x, y + 6, 2, h - 14, "#5c4e70"); R.rect(x + 2, y + 6, 2, h - 14, "#403652"); R.rect(x + w - 4, y + 6, 4, h - 14, "#1c1626");
    R.rect(x + 3, y, w - 6, 6, "#2c2438"); R.rect(x + 1, y + 2, w - 2, 4, "#2c2438"); R.rect(x + 3, y, w - 6, 1, "#6a5c80"); R.rect(x + 1, y + 2, 2, 1, "#6a5c80"); R.rect(x + w - 4, y + 1, 3, 5, "#1c1626");
    R.rect(x + 6, y + 12, w - 12, 1, "#1a1422"); R.rect(x + 6, y + 13, w - 12, 1, "#4a3e5e"); R.rect(x + 6, y + h - 16, w - 12, 1, "#1a1422");
    R.rect(x + 6, y + 12, 1, h - 28, "#1a1422"); R.rect(x + w - 7, y + 12, 1, h - 28, "#4a3e5e");
    R.speck(x + 4, y + 8, w - 8, h - 18, "#3a3048", 0.04, 9);
    R.dith(x + w - 8, y + 8, 4, h - 18, null, "#221a2e", 0.5);
    for (let k = 0; k < 22; k++) R.dith(x + w + 8 + k, y + h + 1 - Math.floor(k / 6), 1, 3, null, p.shadow, 0.6);
  }
  function plazaAnim(p) {
    return function (g, lt, o) {
      const drift = (bx, sp, w) => ((((bx + lt * sp) % (384 + w)) + 384 + w) % (384 + w)) - w;
      const cloud = (x, y, w) => { P(g, x, y, w, 2, p.cloud[0]); P(g, x + 3, y - 1, w - 8, 1, p.cloud[0]); P(g, x + 2, y + 2, w - 4, 1, p.cloud[1]); };
      cloud(drift(140, 1.2, 60), 30, 60); cloud(drift(200, 0.8, 38), 22, 38); cloud(drift(20, 1.5, 44), 46, 44); cloud(drift(250, 1.0, 70), 52, 70); cloud(drift(110, 0.6, 30), 64, 30);
      if (p.lantern) for (const [lx, ph] of [[2, 0], [62, 1.7]]) {
        const fl = 0.55 + 0.25 * Math.sin(lt * 7 + ph) + 0.15 * Math.sin(lt * 13 + ph * 2);
        g.globalAlpha = 0.35 * fl; P(g, lx - 2, 89, 9, 11, "#ffb060"); g.globalAlpha = 0.6 * fl; P(g, lx + 1, 92, 2, 4, "#fff0b0"); g.globalAlpha = 1;
      }
    };
  }
  B.steleText = function (ctx, text, a, flare, o) {   // 碑上竖排发光字（高清）。text 用逗号分列，如 "斗之力,三段"
    if (a <= 0) return; o = o || {}; flare = flare || 0;
    const s = PLZ.stele, cx = (s.x + s.w / 2) * PX, y0 = (s.y + 26) * PX, col = o.col || [120, 230, 255];
    const cols = String(text).split(","), glyphs = [];
    cols.forEach((c, i) => { if (i) glyphs.push(""); Array.from(c).forEach((ch) => glyphs.push(ch)); });
    const step = Math.min(72, (88 * PX) / Math.max(1, glyphs.length)), size = Math.min(64, step * 0.9);
    ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "900 " + size + "px " + K.SERIF;
    const gr = ctx.createLinearGradient(0, y0 - 60, 0, y0 + 460);
    gr.addColorStop(0, "rgba(" + col + "," + 0.12 * a + ")"); gr.addColorStop(1, "rgba(" + col + ",0)");
    ctx.fillStyle = gr; ctx.fillRect((s.x + 6) * PX, y0 - 60, (s.w - 12) * PX, 520);
    glyphs.forEach((ch, i) => {
      if (!ch) return; const yy = y0 + i * step;
      ctx.shadowColor = "rgba(" + col + "," + Math.min(1, 0.9 * a + flare) + ")"; ctx.shadowBlur = 26 + 30 * flare;
      ctx.fillStyle = "rgba(210,250,255," + K.clamp(a + flare, 0, 1) + ")"; ctx.fillText(ch, cx, yy);
      ctx.shadowBlur = 0; ctx.fillStyle = "rgba(255,255,255," + 0.55 * a + ")"; ctx.fillText(ch, cx - 1, yy - 1);
    });
    ctx.restore();
  };
  ["dusk", "day"].forEach((v) => {
    const p = PAL[v];
    B.def("plaza_" + v, {
      world: [1920, 1080], light: p.light,
      info: { ground: PLZ.ground * PX, stand: 930, stele: { x: PLZ.stele.x * PX, y: PLZ.stele.y * PX, w: PLZ.stele.w * PX, h: PLZ.stele.h * PX }, sun: [p.sun[0] * PX, p.sun[1] * PX] },
      build: (R) => buildPlaza(R, p),
      anim: plazaAnim(p),
      hd(ctx, lt, o) {
        if (p.lantern) for (const lx of [2, 62]) window.FX.glow(ctx, (lx + 2.5) * PX, 94 * PX, 70, "#ffa050", 0.35 + 0.1 * Math.sin(lt * 7 + lx));
        if (o.text) B.steleText(ctx, o.text, o.glow === undefined ? 1 : o.glow, o.flare || 0, o);
      },
    });
  });

  /* ================= 萧家后山悬崖（第 8 章，夜） =================
     info：edge 崖边 x=1250（再往右就掉下去）；stand 崖顶脚底 y=850；moon 月亮中心；tree 松树根部。 o：无 */
  function ridge(R, y0, amp, freq, seed, c, cl, cd) {
    const ys = [];
    for (let x = 0; x < R.w; x++) ys.push(Math.round(y0 - amp * (0.6 * K.n1(x * freq + seed) + 0.4 * K.n1(x * freq * 2.7 + seed * 3)) - amp * 0.4));
    for (let x = 0; x < R.w; x++) {
      R.rect(x, ys[x], 1, R.h - ys[x], c);
      if (x > 0 && ys[x] < ys[x - 1]) R.rect(x, ys[x], 1, Math.min(3, ys[x - 1] - ys[x] + 1), cl);   // 朝左上的坡受月光
      else R.px(x, ys[x], cl);
      if (cd && x < R.w - 1 && ys[x + 1] > ys[x]) R.dith(x, ys[x] + 1, 1, 6, null, cd, 0.5);
    }
    return ys;
  }
  B.def("cliff", {
    world: [1920, 1080], light: { col: "#8aa0ff", a: 0.14 },
    info: { edge: 1250, stand: 850, moon: [64 * PX, 40 * PX], tree: [40 * PX, 850] },
    build(R) {
      const LW = R.w, LH = R.h;
      R.vgrad(0, 0, LW, 150, ["#070a1e", "#0c1028", "#121834", "#1a2242", "#232d52", "#2e3a62", "#3c4a72"]);
      for (let i = 0; i < 160; i++) { const x = Math.floor(M.hash(i, 1) * LW), y = Math.floor(M.hash(i, 2) * 120); R.px(x, y, M.hash(i, 3) > 0.8 ? "#e8ecff" : "#8a94c0"); }
      // 月亮 + 晕
      const mx = 64, my = 40;
      for (let y = -30; y <= 30; y++) for (let x = -30; x <= 30; x++) { const d = Math.hypot(x, y); if (d > 13 && d < 30 && bay(mx + x, my + y) < 0.42 * Math.pow(1 - (d - 13) / 17, 1.6)) R.px(mx + x, my + y, "#5a6894"); }
      R.disc(mx, my, 13, "#dfe4f4"); R.disc(mx + 2, my + 1, 11, "#eef2fc"); R.disc(mx - 3, my - 3, 6, "#ffffff");
      R.disc(mx + 4, my + 4, 2, "#c4cae0"); R.disc(mx - 4, my + 5, 1, "#c8cee4"); R.disc(mx + 6, my - 3, 1, "#cdd2e6");
      R.rect(mx + 9, my - 6, 2, 12, "#c4cae0");
      // 远山三层
      ridge(R, 128, 22, 0.018, 3.1, "#2a3458", "#46527c");
      ridge(R, 146, 18, 0.03, 7.7, "#1e2644", "#3a4670", "#141a30");
      // 谷底雾带（静态底）
      for (let y = 150; y < 176; y++) for (let x = 0; x < LW; x++) if (bay(x, y) < 0.5 * (1 - Math.abs(y - 162) / 14)) R.px(x, y, "#4a5680");
      ridge(R, 182, 10, 0.05, 11.3, "#121628", "#2a3254");
      // 悬崖：左边台地，右边断崖
      const top = 170, edge = 250;
      const lip = []; for (let x = 0; x <= edge + 6; x++) lip.push(top + Math.round(1.5 * K.n1(x * 0.21 + 2)));
      for (let x = 0; x <= edge; x++) R.rect(x, lip[x], 1, LH - lip[x], "#2a2430");
      for (let y = top; y < LH; y++) { const cut = edge + Math.round(6 * K.n1(y * 0.13 + 5) + (y - top) * 0.22); for (let x = edge; x < cut; x++) R.px(x, y, (x > cut - 3) ? "#16121c" : "#221c28"); }
      for (let x = 0; x <= edge; x++) { R.px(x, lip[x], "#8a94b8"); R.px(x, lip[x] + 1, "#5a6080"); if (h2(x, 1) < 0.5) R.px(x, lip[x] + 2, "#3e3a52"); }
      // 岩面层理、裂缝、草
      for (let k = 0; k < 9; k++) { const yy = top + 8 + k * 5 + Math.floor(M.hash(k, 4) * 3); for (let x = 0; x < edge - 4; x++) if (K.n1(x * 0.08 + k * 3) > 0.15) R.px(x, yy, "#1e1a26"); else if (K.n1(x * 0.08 + k * 3) > -0.1) R.px(x, yy - 1, "#36304a"); }
      for (let k = 0; k < 10; k++) { const cx = Math.floor(M.hash(k, 6) * (edge - 20)) + 10; let x = cx; for (let y = top + 4; y < top + 4 + 10 + M.hash(k, 7) * 14; y++) { x += M.hash(k, y) < 0.3 ? 1 : 0; R.px(x, y, "#141018"); } }
      for (let x = 2; x < edge - 2; x += 1) if (h2(x, 9) < 0.35) { const hh = 1 + Math.floor(h2(x, 10) * 3); R.rect(x, lip[x] - hh, 1, hh, h2(x, 11) < 0.5 ? "#3a5a52" : "#4e7a68"); }
      // 碎石
      for (const [rx, rw] of [[120, 7], [180, 5], [226, 9]]) { R.rect(rx, top - 3, rw, 3, "#3a3448"); R.rect(rx, top - 3, rw - 2, 1, "#7a82a4"); R.rect(rx + rw - 1, top - 2, 1, 2, "#1a1622"); }
      // 松树（根在 x=40）
      const tx = 40, tb = top;
      R.rect(tx - 1, tb - 50, 3, 50, "#2a1e24"); R.rect(tx - 1, tb - 50, 1, 50, "#5a4a5a");
      R.rect(tx + 2, tb - 40, 10, 1, "#2a1e24"); R.rect(tx - 12, tb - 30, 11, 1, "#2a1e24");
      const tier = (cx, cy, w) => { for (let y = 0; y < 6; y++) { const ww = Math.round(w * (0.4 + y / 10)); R.rect(cx - ww, cy + y, ww * 2, 1, "#16262a"); R.rect(cx - ww, cy + y, Math.max(1, Math.round(ww * 0.7)), 1, y < 2 ? "#3e5a62" : "#22363c"); } };
      tier(tx + 1, tb - 62, 14); tier(tx + 10, tb - 46, 12); tier(tx - 10, tb - 36, 12); tier(tx + 1, tb - 52, 16);
    },
    anim(g, lt) {
      for (let i = 0; i < 26; i++) {   // 星星闪
        const x = Math.floor(M.hash(i, 31) * 384), y = Math.floor(M.hash(i, 32) * 110), tw = 0.5 + 0.5 * Math.sin(lt * (2 + M.hash(i, 33) * 3) + i);
        if (tw > 0.6) { P(g, x, y, 1, 1, "#ffffff"); if (tw > 0.92) { g.globalAlpha = 0.6; P(g, x - 1, y, 3, 1, "#c8d4ff"); P(g, x, y - 1, 1, 3, "#c8d4ff"); g.globalAlpha = 1; } }
      }
      for (let k = 0; k < 3; k++) {    // 谷底雾慢慢飘
        const y = 154 + k * 7, off = (lt * (2 + k)) % 64;
        for (let x = -64; x < 384; x += 2) { const v = K.n1((x + off) * 0.05 + k * 9); if (v > 0.2) { g.globalAlpha = 0.25 + 0.15 * v; P(g, x + Math.floor(off), y + Math.round(v * 3), 2, 1, "#8a96c4"); } }
        g.globalAlpha = 1;
      }
    },
  });

  /* ================= 萧家大厅（退婚场） =================
     info：stand 脚底 y=960；door 门口（画面左，进出场用）x=-200；seat 主座中心；carpet 红毯中线 x=960。 o：无 */
  B.def("hall", {
    world: [1920, 1080], light: { col: "#ffcc88", a: 0.07 },
    info: { stand: 960, seat: [192 * PX, 128 * PX], carpetX: 960, door: -200 },
    build(R) {
      const LW = R.w, LH = R.h, FL = 150;
      // 后墙：暖色抹灰 + 木框
      R.vgrad(0, 0, LW, FL, ["#3a2420", "#5a3a2e", "#6e4a38", "#7a5440", "#6e4a38"]);
      for (let x = 0; x < LW; x += 48) { R.rect(x, 24, 4, FL - 24, "#3a2218"); R.rect(x, 24, 1, FL - 24, "#7a5034"); }
      R.rect(0, 60, LW, 2, "#3a2218"); R.rect(0, 60, LW, 1, "#8a5e40");
      R.speck(0, 26, LW, FL - 26, "#62402e", 0.05, 3);
      // 顶梁 + 斗拱彩画
      R.rect(0, 0, LW, 22, "#24140e"); R.rect(0, 18, LW, 6, "#4a2a1a"); R.rect(0, 18, LW, 1, "#a8703c");
      for (let x = 4; x < LW; x += 24) { R.rect(x, 8, 16, 8, "#2e5a5a"); R.rect(x + 2, 10, 12, 4, "#3e7a6e"); R.rect(x + 2, 10, 12, 1, "#d8b060"); R.rect(x + 7, 11, 2, 2, "#c8402e"); }
      // 左墙格窗（光源）
      for (const wx of [14, 70]) {
        R.rect(wx, 40, 40, 62, "#2a1810"); R.rect(wx + 3, 43, 34, 56, "#f8e2b0");
        R.dith(wx + 3, 43, 34, 56, "#f8e2b0", "#fff6dc", 0.5);
        for (let k = wx + 3; k < wx + 37; k += 6) R.rect(k, 43, 1, 56, "#5a3420");
        for (let k = 43; k < 99; k += 7) R.rect(wx + 3, k, 34, 1, "#5a3420");
        R.rect(wx, 40, 40, 1, "#a8703c"); R.rect(wx + 39, 40, 1, 62, "#1a0e08");
      }
      // 主座台阶 + 太师椅 + 匾
      R.rect(146, 136, 92, 5, "#4a2c1e"); R.rect(146, 136, 92, 1, "#a8784e"); R.rect(140, 141, 104, 9, "#3e2418"); R.rect(140, 141, 104, 1, "#9a6a44");
      R.rect(170, 98, 44, 38, "#3a1e14"); R.rect(172, 100, 40, 20, "#6a2e22"); R.rect(172, 100, 40, 1, "#c8804a"); R.rect(172, 100, 1, 20, "#c8804a");
      R.rect(166, 112, 6, 24, "#4a2618"); R.rect(212, 112, 6, 24, "#2a140c"); R.rect(166, 112, 6, 1, "#b8784a");
      R.rect(174, 120, 36, 6, "#5a2a1c"); R.rect(174, 120, 36, 1, "#d0905a");
      R.rect(158, 30, 68, 22, "#2a140c"); R.rect(160, 32, 64, 18, "#4a1e16"); R.rect(160, 32, 64, 1, "#e8b860"); R.rect(160, 49, 64, 1, "#e8b860"); R.rect(160, 32, 1, 18, "#e8b860"); R.rect(223, 32, 1, 18, "#a07838");
      // 中排红柱
      const pillar = (x, w, y0, y1) => { R.rect(x, y0, w, y1 - y0, "#8a2a22"); R.rect(x, y0, 2, y1 - y0, "#c8503a"); R.rect(x + w - 3, y0, 3, y1 - y0, "#4a1214"); R.rect(x - 1, y1 - 4, w + 2, 4, "#2a1810"); R.rect(x - 1, y1 - 4, w + 2, 1, "#8a6a4a"); };
      pillar(118, 10, 22, FL); pillar(256, 10, 22, FL);
      // 两侧客座：椅 + 茶几
      const chair = (x, flip) => { R.rect(x, 124, 14, 3, "#5a2e1e"); R.rect(x, 124, 14, 1, "#b07a4c"); R.rect(flip ? x + 11 : x, 108, 3, 16, "#4a2618"); R.rect(x + 1, 127, 2, 14, "#3a1e12"); R.rect(x + 11, 127, 2, 14, "#2a140c"); };
      for (const x of [88, 134]) chair(x, false); for (const x of [236, 282]) chair(x, true);
      for (const x of [108, 258]) { R.rect(x, 128, 20, 3, "#4a2618"); R.rect(x, 128, 20, 1, "#a87048"); R.rect(x + 2, 131, 2, 10, "#3a1e12"); R.rect(x + 16, 131, 2, 10, "#2a140c"); R.rect(x + 8, 125, 4, 3, "#e8e0d0"); R.rect(x + 8, 125, 1, 3, "#ffffff"); }
      // 地面：石砖透视 + 红毯
      const rows = [FL, 154, 159, 165, 172, 180, 189, 200, LH];
      for (let r = 0; r < rows.length - 1; r++) {
        R.rect(0, rows[r], LW, rows[r + 1] - rows[r], r % 2 ? "#4a3a36" : "#504040"); R.rect(0, rows[r], LW, 1, "#2a2020"); R.rect(0, rows[r] + 1, LW, 1, "#6a5650");
        for (let i = -12; i <= 12; i++) { const bx = 192 + (i + (r % 2) * 0.5) * 30; for (let y = rows[r] + 1; y < rows[r + 1]; y++) R.px(Math.round(192 + ((bx - 192) * (y - 110)) / (LH - 110)), y, "#30262a"); }
      }
      R.poly([[176, FL], [208, FL], [262, LH], [122, LH]], "#8a1e22");
      R.poly([[176, FL], [179, FL], [130, LH], [122, LH]], "#d8a050"); R.poly([[205, FL], [208, FL], [262, LH], [254, LH]], "#8a6a30");
      // 光束：左窗斜照到地上
      R.polyDith([[17, 43], [51, 43], [190, LH], [110, LH]], "#ffe8b8", 0.3, 0.7);
      R.polyDith([[73, 43], [107, 43], [270, LH], [190, LH]], "#ffe8b8", 0.25, 0.7);
      // 近景框柱
      pillar(0, 16, 0, LH); pillar(368, 16, 0, LH);
    },
    anim(g, lt) {
      for (let i = 0; i < 40; i++) {   // 光束里的尘
        const u = M.cyc(lt * 0.06 + M.hash(i, 41), 1), bx = 30 + M.hash(i, 42) * 180, by = 50 + M.hash(i, 43) * 150;
        const x = bx + u * 30 + Math.sin(lt + i) * 3, y = by + Math.sin(lt * 0.7 + i * 2) * 4;
        const a = Math.sin(Math.PI * u); if (a < 0.2) continue;
        g.globalAlpha = 0.7 * a; P(g, x, y, 1, 1, "#fff4d0");
      }
      g.globalAlpha = 1;
    },
    hd(ctx) {   // 匾额「萧」
      K.text(ctx, "萧", 192 * PX, 47 * PX, { size: 76, w: 900, serif: true, align: "center", color: "#E8B860" });
    },
  });

  /* ================= 萧家书库 =================
     info：stand 脚底 y=1000；desk 书桌中心（桌面 y）；scroll 桌上卷轴中心；window 窗。 o：{ candle 0..1 烛光（默认 1） } */
  B.def("library", {
    world: [1920, 1080], light: { col: "#ffd890", a: 0.07 },
    info: { stand: 1000, desk: [195 * PX, 150 * PX], scroll: [195 * PX, 147 * PX], window: [36 * PX, 38 * PX] },
    build(R) {
      const LW = R.w, LH = R.h, FL = 164;
      R.vgrad(0, 0, LW, FL, ["#1e1418", "#2c1e1e", "#3a2824", "#432e28"]);
      // 圆窗（左上）
      const wx = 36, wy = 38;
      R.disc(wx, wy, 24, "#2a1810"); R.disc(wx, wy, 21, "#f4dcaa"); R.dith(wx - 21, wy - 21, 42, 42, null, "#fff4d8", 0.0);
      for (let k = -21; k <= 21; k += 6) for (let y = -21; y <= 21; y++) if (k * k + y * y < 441) R.px(wx + k, wy + y, "#5a3420");
      for (let k = -21; k <= 21; k += 6) for (let x = -21; x <= 21; x++) if (k * k + x * x < 441) R.px(wx + x, wy + k, "#5a3420");
      for (let a = 0; a < 6.28; a += 0.02) R.px(Math.round(wx + Math.cos(a) * 23), Math.round(wy + Math.sin(a) * 23), a > 2.4 && a < 5.5 ? "#a8703c" : "#1a0e08");
      // 书架
      const shelf = (x0, w, seed) => {
        R.rect(x0, 10, w, FL - 10, "#2a1810"); R.rect(x0, 10, 3, FL - 10, "#7a4c30"); R.rect(x0 + w - 3, 10, 3, FL - 10, "#1a0e08");
        R.rect(x0, 8, w, 3, "#5a3420"); R.rect(x0, 8, w, 1, "#a8703c");
        for (let r = 0; r < 5; r++) {
          const y0 = 14 + r * 30, y1 = y0 + 26;
          R.rect(x0 + 3, y1, w - 6, 3, "#5a3420"); R.rect(x0 + 3, y1, w - 6, 1, "#a87048");
          let x = x0 + 4;
          while (x < x0 + w - 6) {
            const hv = M.hash(x * 3 + seed, r * 7 + seed), bw = 2 + Math.floor(hv * 3);
            if (hv < 0.16) {   // 卷轴堆
              for (let k = 0; k < 3; k++) { const yy = y1 - 4 - k * 4, xx = x + (k % 2); R.rect(xx, yy, 10, 4, "#d8c09a"); R.rect(xx, yy, 10, 1, "#fff0d0"); R.rect(xx, yy + 3, 10, 1, "#9a7a52"); R.rect(xx + 9, yy, 2, 4, "#7a5a3a"); R.px(xx + 9, yy + 1, "#c8a878"); R.rect(xx + 4, yy, 1, 4, "#a83a2e"); }
              x += 12; continue;
            }
            const bh = 16 + Math.floor(M.hash(x + seed, r + 3) * 9);
            const pal = [["#7a2a26", "#a84a3a", "#4a1618"], ["#2a4a5a", "#4a7a86", "#162a36"], ["#5a5a2a", "#8a8a46", "#363614"], ["#6a4a2a", "#9a7046", "#3a2614"], ["#3a2a4a", "#5e4a76", "#22162e"]][Math.floor(M.hash(x, seed + r) * 5)];
            R.rect(x, y1 - bh, bw, bh, pal[0]); R.rect(x, y1 - bh, 1, bh, pal[1]); if (bw > 2) R.rect(x + bw - 1, y1 - bh, 1, bh, pal[2]);
            R.rect(x, y1 - bh + 3, bw, 1, "#d8b060");
            x += bw + (M.hash(x, 99) < 0.1 ? 2 : 0);
          }
          R.dith(x0 + 3, y0, w - 6, 3, null, "#120a08", 0.6);
        }
      };
      shelf(72, 92, 1); shelf(172, 90, 7); shelf(270, 100, 13);
      // 梯子
      for (let y = 20; y < FL; y++) { const x = 352 - Math.round((y - 20) * 0.12); R.px(x, y, "#6a4428"); R.px(x + 14, y, "#4a2c18"); if (y % 12 === 0) R.rect(x, y, 15, 1, "#7a5030"); }
      // 地板
      R.rect(0, FL, LW, LH - FL, "#3e2a20");
      for (let y = FL; y < LH; y += 6) { R.rect(0, y, LW, 1, "#2a1a12"); R.rect(0, y + 1, LW, 1, "#5a3e2c"); }
      for (let y = FL; y < LH; y++) for (let k = -20; k < 20; k++) { const bx = 192 + k * 26; const x = Math.round(192 + ((bx - 192) * (y - 120)) / (LH - 120)); if ((Math.floor((y - FL) / 6) + k) % 2 === 0) R.px(x, y, "#2a1a12"); }
      // 书桌 + 摊开的卷轴 + 烛台
      R.rect(150, 150, 90, 5, "#5a3420"); R.rect(150, 150, 90, 1, "#b07a48"); R.rect(154, 155, 4, 26, "#3a2214"); R.rect(232, 155, 4, 26, "#2a160c"); R.rect(150, 155, 90, 2, "#2a160c");
      R.rect(172, 146, 46, 4, "#e8d8b0"); R.rect(172, 146, 46, 1, "#fff4d8"); R.rect(170, 145, 3, 6, "#8a5a30"); R.rect(217, 145, 3, 6, "#6a4020");
      for (let k = 176; k < 214; k += 3) R.px(k, 148, "#6a5a48");
      R.rect(228, 140, 3, 10, "#e8e0d0"); R.rect(226, 149, 7, 2, "#8a6a3a");
      // 光束
      R.polyDith([[24, 28], [52, 26], [250, LH], [150, LH]], "#ffe6b0", 0.3, 0.6);
    },
    anim(g, lt, o) {
      const c = o.candle === undefined ? 1 : o.candle;
      if (c > 0) { const f = Math.sin(lt * 11) * 0.5 + Math.sin(lt * 17) * 0.5; g.globalAlpha = c; P(g, 229, 136 + (f > 0.5 ? 1 : 0), 1, 3, "#ffd060"); P(g, 229, 135, 1, 1, "#fff8d0"); g.globalAlpha = 1; }
      for (let i = 0; i < 50; i++) {
        const u = M.cyc(lt * 0.05 + M.hash(i, 51), 1), bx = 40 + M.hash(i, 52) * 170, by = 40 + M.hash(i, 53) * 160;
        const a = Math.sin(Math.PI * u); if (a < 0.2) continue;
        g.globalAlpha = 0.75 * a; P(g, bx + u * 20, by + Math.sin(lt * 0.8 + i) * 4, 1, 1, "#fff0c8");
      }
      g.globalAlpha = 1;
    },
    hd(ctx, lt, o) {
      const c = o.candle === undefined ? 1 : o.candle;
      if (c > 0) window.FX.glow(ctx, 229.5 * PX, 137 * PX, 120, "#ffb050", 0.5 * c * (0.85 + 0.15 * Math.sin(lt * 9)));
    },
  });

  /* ================= 境界阶梯赛道（世界 1920×2160，场景要写 world:[1920,2160]） =================
     11 阶从左下往右上：斗之气 斗者 斗师 大斗师 斗灵 斗王 斗皇 斗宗 斗尊 斗圣 斗帝，顶端隐入云里。
     B.step(i) → { x 台面中心, y 台面顶, w 台面宽 }（世界像素），人物脚底放在 (x, y) 上；镜头用 cam 往上摇。
     o：{ hi 高亮阶号（金光）, dashed:[阶号]（虚线、够不到）, dim:[阶号], cloud 0..1 顶部云量（默认 1）, labels（默认 true） } */
  const LAD = { x0: 18, dx: 31, top0: 404, dy: 35, w: 44, face: 16 };
  B.step = (i) => ({ x: (LAD.x0 + i * LAD.dx + LAD.w / 2) * PX, y: (LAD.top0 - i * LAD.dy) * PX, w: LAD.w * PX });
  B.def("ladder", {
    world: [1920, 2160], light: { col: "#ffe0b0", a: 0.05 },
    info: { steps: 11, realms: M.D.REALMS },
    build(R) {
      const LW = R.w, LH = R.h;
      R.vgrad(0, 0, LW, LH, ["#e8eefc", "#c8d8f4", "#a8c0ea", "#8eaee0", "#9cb4dc", "#c4b8d0", "#e8c0a8", "#f4cc9c"]);
      // 远山
      for (let x = 0; x < LW; x++) { const y = Math.round(392 - 18 * (0.6 * K.n1(x * 0.02 + 4) + 0.4 * K.n1(x * 0.05))); R.rect(x, y, 1, LH - y, "#8a86a8"); R.px(x, y, "#b4b0cc"); }
      for (let x = 0; x < LW; x++) { const y = Math.round(410 - 10 * K.n1(x * 0.04 + 9)); R.rect(x, y, 1, LH - y, "#6a6488"); R.px(x, y, "#948eb0"); }
      // 中层薄云（静态）
      for (const [cx, cy, w] of [[60, 300, 70], [250, 250, 90], [120, 180, 60], [320, 150, 50]]) {
        for (let y = -6; y <= 6; y++) for (let x = -w / 2; x <= w / 2; x++) { const d = Math.abs(y) / 6 + Math.abs(x) / (w / 2) * 0.6; if (d < 1 && bay(cx + x, cy + y) < 0.7 * (1 - d)) R.px(cx + x, cy + y, y > 2 ? "#d8dcf0" : "#ffffff"); }
      }
      // 台阶：台面（亮）+ 正面（刻名牌）+ 侧面（暗）+ 底下粗糙岩根
      for (let i = 0; i < 11; i++) {
        const x = LAD.x0 + i * LAD.dx, y = LAD.top0 - i * LAD.dy, w = LAD.w, f = LAD.face;
        const tone = i < 5 ? ["#b8aa98", "#e0d4c0", "#8a7c6c", "#5e5248"] : i < 8 ? ["#a8a0b4", "#d4cce4", "#7c7290", "#4e4662"] : ["#c8c0d8", "#f0ecff", "#9a92b4", "#6a6288"];
        R.rect(x, y, w, 4, tone[1]); R.rect(x, y, w, 1, "#ffffff"); R.rect(x + w - 2, y, 2, 4, tone[0]);
        R.rect(x, y + 4, w, f, tone[0]); R.rect(x, y + 4, 2, f, tone[1]); R.rect(x + w - 3, y + 4, 3, f, tone[2]);
        R.rect(x + 5, y + 7, w - 10, f - 6, tone[2]); R.rect(x + 5, y + 7, w - 10, 1, tone[3]); R.rect(x + 5, y + f, w - 10, 1, tone[1]);
        for (let yy = y + 4 + f, k = 0; yy < Math.min(LH, y + 4 + f + 22); yy++, k++) {
          const inset = Math.round(k * 0.9 + 2 * K.n1(yy * 0.3 + i));
          R.rect(x + inset, yy, Math.max(0, w - inset * 2), 1, tone[2]); R.px(x + inset, yy, tone[0]); R.dith(x + w - inset - 4, yy, 4, 1, null, tone[3], 0.6);
        }
        R.speck(x + 2, y + 4, w - 4, f, tone[3], 0.05, i);
        for (let k = 0; k < 2; k++) { const cx = x + 6 + Math.floor(M.hash(i, k + 70) * (w - 12)); for (let yy = y + 1; yy < y + 4 + f; yy++) if (M.hash(cx, yy) < 0.6) R.px(cx + (yy % 3 === 0 ? 1 : 0), yy, tone[3]); }
      }
    },
    anim(g, lt, o) {
      const cl = o.cloud === undefined ? 1 : o.cloud; if (cl <= 0) return;
      for (let k = 0; k < 5; k++) {          // 顶部云海：盖住斗圣、斗帝，斗尊半掩；每列云团中心和厚度随噪声变，不出硬边
        const y0 = 4 + k * 21, sp = 1.5 + k * 0.7;
        for (let x = 0; x < 384; x++) {
          const v = 0.5 + 0.5 * (0.55 * K.n1((x + lt * sp * 4) * 0.035 + k * 5) + 0.45 * K.n1((x - lt * sp * 2) * 0.09 + k * 11));
          const cy = y0 + 10 + 6 * K.n1(x * 0.02 + k * 3 + lt * 0.05), ht = 5 + 10 * v;
          for (let y = Math.floor(cy - ht); y <= cy + ht; y++) {
            const d = (y - cy) / ht, dens = cl * (1 - d * d) * (0.55 + 0.45 * v) * (k === 0 ? 1.1 : 1);
            if (bay(x, y) < dens) P(g, x, y, 1, 1, d > 0.35 ? "#cfd8f0" : d < -0.5 ? "#ffffff" : "#eef2fc");
          }
        }
      }
      if (cl > 0) { g.globalAlpha = cl; P(g, 0, 0, 384, 8, "#eef2fc"); g.globalAlpha = 1; }
    },
    hd(ctx, lt, o) {
      if (o.labels === false) return;
      const R_ = M.D.REALMS, dashed = o.dashed || [], dim = o.dim || [];
      for (let i = 0; i < 11; i++) {
        const s = B.step(i), cx = s.x, cy = s.y + (4 + LAD.face / 2 + 1) * PX, n = Array.from(R_[i]).length;
        const cl = o.cloud === undefined ? 1 : o.cloud, hide = [0, 0, 0, 0, 0, 0, 0, 0, 0.3, 0.6, 0.8][i] * cl;
        const hi = o.hi === i, a = (dim.includes(i) ? 0.35 : 1) * (1 - hide);
        ctx.save(); ctx.globalAlpha = a;
        if (hi) window.FX.glow(ctx, cx, cy, 200, "#FFD76A", 0.6 + 0.2 * Math.sin(lt * 4));
        if (dashed.includes(i)) { ctx.setLineDash([14, 10]); ctx.strokeStyle = "#FFD76A"; ctx.lineWidth = 5; ctx.strokeRect(s.x - s.w / 2 - 10, s.y - 14, s.w + 20, (4 + LAD.face) * PX + 24); ctx.setLineDash([]); }
        ctx.font = "900 " + (n > 2 ? 40 : 46) + "px " + K.SERIF;
        ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
        ctx.lineJoin = "round"; ctx.lineWidth = 7;
        ctx.strokeStyle = hi ? "rgba(64,24,0,0.95)" : "rgba(22,14,30,0.92)";
        ctx.shadowColor = "rgba(10,6,18,0.65)"; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
        ctx.strokeText(R_[i], cx, cy + 15);
        ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        ctx.fillStyle = hi ? "#FFE894" : "#FFF6E6";
        ctx.fillText(R_[i], cx, cy + 15);
        ctx.restore();
      }
    },
  });

  /* ================= 萧家夜景（祠堂，族谱牌位发光） =================
     info：stand 院中脚底 y=960；altar 主牌位中心；door 祠堂门洞矩形。
     o：{ glow 0..1 牌位发光, text 主牌位上的竖排字（如 "萧族"）, col 光色（默认金） } */
  const NT = { door: [128, 90, 128, 64], main: [192, 112] };
  B.def("night", {
    world: [1920, 1080], light: { col: "#7088d8", a: 0.16 },
    info: { stand: 960, altar: [NT.main[0] * PX, NT.main[1] * PX], door: NT.door.map((v) => v * PX) },
    build(R) {
      const LW = R.w, LH = R.h, G = 156;
      R.vgrad(0, 0, LW, G, ["#05071a", "#0a0e26", "#111734", "#1a2140", "#222a4a"]);
      for (let i = 0; i < 120; i++) { const x = Math.floor(M.hash(i, 61) * LW), y = Math.floor(M.hash(i, 62) * 60); R.px(x, y, M.hash(i, 63) > 0.8 ? "#e8ecff" : "#7a84b0"); }
      R.disc(46, 26, 9, "#dfe4f4"); R.disc(48, 27, 7, "#eef2fc"); R.disc(44, 24, 4, "#ffffff");
      for (let y = -18; y <= 18; y++) for (let x = -18; x <= 18; x++) { const d = Math.hypot(x, y); if (d > 9 && d < 18 && bay(46 + x, 26 + y) < 0.35 * (1 - (d - 9) / 9)) R.px(46 + x, 26 + y, "#3a4670"); }
      // 两侧厢房剪影
      hall(R, -10, 70, 70, 84, ["#141a2e", "#3a4670", "#0e1222", "#1e2238", "#161a2c", "#121626"], G, "#080a14");
      hall(R, 324, 70, 70, 84, ["#141a2e", "#3a4670", "#0e1222", "#1e2238", "#161a2c", "#121626"], G, "#080a14");
      // 祠堂主屋
      hall(R, 104, 176, 40, 74, ["#181e34", "#4a5884", "#10142a", "#2a2838", "#1e1c2c", "#3a1a1e"], G, "#080a14");
      R.rect(170, 50, 44, 12, "#1a1018"); R.rect(171, 51, 42, 10, "#3a2418"); R.rect(171, 51, 42, 1, "#a88040");
      // 门洞里：暖光 + 三层供台 + 牌位
      const [dx, dy, dw, dh] = NT.door;
      R.rect(dx, dy, dw, dh, "#2a1612"); R.vgrad(dx + 2, dy + 2, dw - 4, dh - 2, ["#3a1e16", "#5a3020", "#6e3c26", "#4a2818"]);
      for (let k = 0; k < 3; k++) { const y = dy + 30 + k * 10, x0 = dx + 18 - k * 8, w = dw - 36 + k * 16; R.rect(x0, y, w, 4, "#4a2414"); R.rect(x0, y, w, 1, "#c08a50"); R.rect(x0, y + 4, w, 6, "#2a140c"); }
      for (let k = 0; k < 3; k++) { const y = dy + 30 + k * 10, x0 = dx + 22 - k * 8, w = dw - 44 + k * 16; for (let x = x0; x < x0 + w - 4; x += 9) { if (k === 0 && Math.abs(x + 2 - NT.main[0]) < 10) continue; R.rect(x, y - 12, 5, 12, "#1e0e0a"); R.rect(x + 1, y - 11, 3, 10, "#4a1e14"); R.rect(x + 1, y - 11, 1, 10, "#c89a58"); R.rect(x, y - 13, 5, 1, "#d8a860"); } }
      R.rect(NT.main[0] - 7, NT.main[1] - 22, 14, 34, "#1e0e0a"); R.rect(NT.main[0] - 6, NT.main[1] - 21, 12, 32, "#5a2418"); R.rect(NT.main[0] - 6, NT.main[1] - 21, 1, 32, "#e8b860"); R.rect(NT.main[0] - 8, NT.main[1] - 24, 16, 3, "#d8a860");
      R.rect(dx, dy, 3, dh, "#3a1a1e"); R.rect(dx + dw - 3, dy, 3, dh, "#200c10"); R.rect(dx, dy, dw, 2, "#0a0608");
      // 台阶 + 院子石地（月光偏冷）
      R.rect(96, 154, 192, 3, "#2a2e44"); R.rect(96, 154, 192, 1, "#6a7298");
      R.rect(0, G + 1, LW, LH - G - 1, "#1a1e30");
      const rows = [G + 1, 162, 168, 175, 183, 192, 203, LH];
      for (let r = 0; r < rows.length - 1; r++) { R.rect(0, rows[r], LW, 1, "#0e1020"); R.rect(0, rows[r] + 1, LW, 1, "#3a4060"); for (let i = -14; i <= 14; i++) { const bx = 192 + (i + (r % 2) * 0.5) * 32; for (let y = rows[r] + 1; y < rows[r + 1]; y++) R.px(Math.round(192 + ((bx - 192) * (y - 120)) / (LH - 120)), y, "#12142a"); } }
      R.polyDith([[150, 157], [234, 157], [300, LH], [84, LH]], "#6a3a2a", 0.35, 0.8);     // 门里漏出的暖光
      // 门两侧灯笼（暗）
      for (const lx of [118, 262]) { R.rect(lx + 2, 82, 1, 4, "#0a0608"); R.rect(lx, 86, 5, 7, "#6a1e1a"); R.rect(lx, 86, 2, 7, "#8a3020"); R.rect(lx + 1, 93, 3, 1, "#8a6a3a"); }
    },
    anim(g, lt, o) {
      const [dx, dy, dw] = NT.door;
      for (const [x, ph] of [[dx + 10, 0], [dx + dw - 12, 1.3]]) {   // 供桌两盏烛火
        const f = Math.sin(lt * 10 + ph) + Math.sin(lt * 15.7 + ph);
        P(g, x, dy + 22 + (f > 0.8 ? 1 : 0), 1, 3, "#ffc050"); P(g, x, dy + 21, 1, 1, "#fff6d0"); P(g, x - 1, dy + 25, 3, 5, "#e8e0d0");
      }
    },
    hd(ctx, lt, o) {
      const gl = o.glow || 0, col = o.col || "#FFD76A";
      const [dx, dy, dw] = NT.door;
      for (const x of [dx + 10, dx + dw - 12]) window.FX.glow(ctx, (x + 0.5) * PX, (dy + 23) * PX, 70, "#ffa040", 0.45);
      if (gl > 0) {
        const pulse = 0.85 + 0.15 * Math.sin(lt * 3);
        for (let k = 0; k < 3; k++) { const y = dy + 30 + k * 10, x0 = dx + 22 - k * 8, w = dw - 44 + k * 16; for (let x = x0; x < x0 + w - 4; x += 9) window.FX.glow(ctx, (x + 2.5) * PX, (y - 6) * PX, 40, col, gl * 0.35 * pulse); }
        window.FX.glow(ctx, NT.main[0] * PX, NT.main[1] * PX - 20, 320, col, gl * pulse);
        if (o.text) {
          const ch = Array.from(o.text), size = 54;
          ctx.save(); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "900 " + size + "px " + K.SERIF;
          ch.forEach((c, i) => { const yy = (NT.main[1] - 14) * PX + i * (size + 6); ctx.shadowColor = col; ctx.shadowBlur = 30 * gl; ctx.fillStyle = "rgba(255,240,200," + gl + ")"; ctx.fillText(c, NT.main[0] * PX, yy); });
          ctx.restore();
        }
      }
    },
  });

  /* ================= 黑雾 =================
     背景 "fog"：暗紫黑底 + 翻滚黑雾，info.stand 脚底 y=960。
     叠加 B.fog(ctx, lt, { a=1, y0=0, y1=1080, col='#0a0410', seed=1, speed=1 })：任意场景上叠一层像素黑雾（世界坐标，5 格对齐）。 */
  B.fog = function (ctx, lt, o) {
    o = o || {}; const a = o.a === undefined ? 1 : o.a; if (a <= 0) return;
    const ww = ctx.canvas.width / PX | 0, y0 = Math.floor((o.y0 || 0) / PX), y1 = Math.ceil((o.y1 || ctx.canvas.height) / PX);
    const g = B.lo(ww, y1 - y0), sd = o.seed || 1, sp = o.speed || 1, c = o.col || "#0a0410";
    const lv = [c, o.col2 || "#1c0e26", o.col3 || "#2e1a3a"];
    for (let y = 0; y < y1 - y0; y++) for (let x = 0; x < ww; x++) {
      const v = 0.6 * K.n2(x * 0.03 + lt * 0.25 * sp + sd, (y + y0) * 0.05 - lt * 0.05) + 0.4 * K.n2(x * 0.08 - lt * 0.4 * sp, (y + y0) * 0.11 + sd * 3);
      const d = v * 0.5 + 0.5, th = bay(x, y + y0);
      const edge = Math.min(1, (y + 1) / 10) * Math.min(1, (y1 - y0 - y) / 4);
      const k = d * a * edge * (0.7 + 0.45 * (y / Math.max(1, y1 - y0)));   // 越往下越浓：雾从地面翻上来
      if (k > 0.62 + th * 0.18) P(g, x, y, 1, 1, lv[0]);
      else if (k > 0.5 + th * 0.12) P(g, x, y, 1, 1, lv[1]);
      else if (k > 0.42 + th * 0.1 && th < 0.5) P(g, x, y, 1, 1, lv[2]);
    }
    B.blit(ctx, g, 0, y0 * PX);
  };
  B.def("fog", {
    world: [1920, 1080], light: { col: "#6a3a8a", a: 0.18 },
    info: { stand: 960 },
    build(R) {
      R.vgrad(0, 0, R.w, R.h, ["#0e0816", "#160c20", "#1e1028", "#24122e", "#1a0e22", "#0e0814"]);
      R.rect(0, 192, R.w, 24, "#0a0610"); R.rect(0, 192, R.w, 1, "#3a2448");
      R.dith(0, 186, R.w, 6, null, "#2a1636", 0.4);
    },
    anim(g, lt) {
      for (let i = 0; i < 30; i++) {   // 暗紫余烬往上飘
        const u = M.cyc(lt * 0.12 + M.hash(i, 81), 1), x = M.hash(i, 82) * 384 + Math.sin(lt + i) * 4, y = 200 - u * 190;
        g.globalAlpha = 0.6 * Math.sin(Math.PI * u); P(g, x, y, 1, 1, "#8a4ab0");
      }
      g.globalAlpha = 1;
    },
    hd(ctx, lt, o) { B.fog(ctx, lt, { a: o.a === undefined ? 1 : o.a, y0: 0, y1: 1080, seed: 3 }); },
  });

  /* ================================================================
     《禁止越级》新增背景：forest yunlan bloodpit tower academy_ice ruins void dragon_isle
     ================================================================ */
  const mixHex = (a, b, u) => { const A = col3(a), C = col3(b); let s = "#"; for (let i = 0; i < 3; i++) s += Math.round(A[i] + (C[i] - A[i]) * u).toString(16).padStart(2, "0"); return s; };
  const mixLight = (l0, l1, u) => ({ col: mixHex(l0.col, l1.col, u), a: l0.a + (l1.a - l0.a) * u });
  B.mixHex = mixHex;
  function halo(R, cx, cy, r0, r1, c, lv) {
    r1 = Math.round(r1);
    for (let y = -r1; y <= r1; y++) for (let x = -r1; x <= r1; x++) { const d = Math.hypot(x, y); if (d > r0 && d < r1 && bay(cx + x, cy + y) < lv * Math.pow(1 - (d - r0) / (r1 - r0), 1.5)) R.px(cx + x, cy + y, c); }
  }
  function starField(R, n, seed, h, c1, c2) { for (let i = 0; i < n; i++) { const x = Math.floor(M.hash(i, seed) * R.w), y = Math.floor(M.hash(i, seed + 1) * h); R.px(x, y, M.hash(i, seed + 2) > 0.8 ? c1 : c2); } }
  function twinkle(g, lt, n, seed, h, k) {
    k = k === undefined ? 1 : k;
    for (let i = 0; i < n; i++) {
      const x = Math.floor(M.hash(i, seed) * 384), y = Math.floor(M.hash(i, seed + 1) * h), tw = 0.5 + 0.5 * Math.sin(lt * (2 + M.hash(i, seed + 2) * 3) + i);
      if (tw > 0.6) { g.globalAlpha = k; P(g, x, y, 1, 1, "#ffffff"); if (tw > 0.93) { g.globalAlpha = 0.6 * k; P(g, x - 1, y, 3, 1, "#c8d4ff"); P(g, x, y - 1, 1, 3, "#c8d4ff"); } }
    }
    g.globalAlpha = 1;
  }
  function moonDisc(R, mx, my, r, c) {   // c：[晕, 月面, 亮面, 高光, 环形山]
    halo(R, mx, my, r, r * 2.3, c[0], 0.42);
    R.disc(mx, my, r, c[1]); R.disc(mx + 1, my + 1, r - 2, c[2]); R.disc(mx - Math.round(r * 0.3), my - Math.round(r * 0.3), Math.round(r * 0.45), c[3]);
    R.disc(mx + 3, my + 3, 2, c[4]); R.disc(mx - 3, my + 4, 1, c[4]); R.disc(mx + 5, my - 2, 1, c[4]);
  }
  // 动态雾带：噪声随时间往右漂（每帧画）
  function mist(g, lt, y0, n, col, a, x0, x1) {
    x0 = x0 || 0; x1 = x1 || 384;
    for (let k = 0; k < n; k++) {
      const y = y0 + k * 7, sp = 2 + k;
      for (let x = x0; x < x1; x++) {
        const v = K.n1((x - lt * sp) * 0.05 + k * 9 + y0);
        if (v > 0.2 && bay(x, y) < 0.8) { g.globalAlpha = a + 0.15 * v; P(g, x, y + Math.round(v * 3), 1, 1, col); }
      }
    }
    g.globalAlpha = 1;
  }
  // 静态噪声云团：cols [深, 体, 受光边]，左上方是空的就画受光边
  function cloudBand(R, y0, h, cols, sc, seed, dens) {
    const k = (x, y) => { const v = 0.5 + 0.5 * (0.6 * K.n2(x * sc + seed, y * sc * 1.8) + 0.4 * K.n2(x * sc * 2.3 - seed, y * sc * 3.6 + seed)); const u = (y - y0) / h; return v * Math.sin(Math.PI * Math.max(0, Math.min(1, u))) * dens; };
    for (let y = Math.max(0, y0); y < y0 + h; y++) for (let x = 0; x < R.w; x++) {
      const v = k(x, y), th = 0.45 + bay(x, y) * 0.12;
      if (v < th) continue;
      R.px(x, y, k(x - 1, y - 2) < th ? cols[2] : v > th + 0.2 ? cols[0] : cols[1]);
    }
  }
  function crystal(R, x, base, h, w, c) {   // 冰柱：c [体, 左面受光, 右面暗, 高光]
    const sh = Math.round(h * 0.78), wl = Math.round(w * 0.2), wr = Math.round(w * 0.5);
    R.poly([[x - w, base], [x - w, base - sh], [x, base - h], [x + w + 1, base - sh], [x + w + 1, base]], c[0]);
    R.poly([[x - w, base], [x - w, base - sh], [x, base - h], [x - wl, base - sh], [x - wl, base]], c[1]);
    R.poly([[x + wr, base], [x + wr, base - sh + 2], [x + w + 1, base - sh], [x + w + 1, base]], c[2]);
    R.rect(x - w, base - sh, 1, sh, c[3]);
    for (let y = base - sh + 3; y < base - 2; y++) if (M.hash(x * 3, y) < 0.22) R.px(x - Math.round(w * 0.6) + (y % 3), y, c[3]);
    R.dith(x - w, base - 3, 2 * w + 1, 3, null, c[2], 0.5);
  }
  function column(R, x, w, top, bot, broken, c) {   // 石柱：c [体, 受光, 暗, 凹槽]
    let y0 = top;
    if (!broken) { R.rect(x - 2, top - 2, w + 4, 2, c[0]); R.rect(x - 2, top - 2, w + 4, 1, c[1]); R.rect(x - 1, top, w + 2, 3, c[0]); R.rect(x - 1, top, 1, 3, c[1]); R.rect(x + w - 1, top, 2, 3, c[2]); y0 = top + 3; }
    for (let i = 0; i < w; i++) {
      const yy = broken ? top + Math.floor(M.hash(x + i, top) * 4) + (i > w / 2 ? 3 : 0) : y0;
      R.rect(x + i, yy, 1, bot - yy, i < 2 ? c[1] : i >= w - 2 ? c[2] : i % 3 === 0 ? c[3] : c[0]);
      if (broken) R.px(x + i, yy, c[1]);
    }
    R.rect(x - 2, bot - 4, w + 4, 4, c[0]); R.rect(x - 2, bot - 4, w + 4, 1, c[1]); R.rect(x + w, bot - 3, 2, 3, c[2]);
    for (let k = 0; k < 2; k++) { let cx = x + 2 + Math.floor(M.hash(x, k + 7) * (w - 4)); for (let y = top + 8 + k * 20; y < Math.min(bot - 4, top + 20 + k * 20); y++) { cx += M.hash(cx, y) < 0.3 ? 1 : 0; R.px(cx, y, c[2]); } }
  }
  function line(R, x0, y0, x1, y1, c, w) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= n; s++) R.rect(Math.round(x0 + ((x1 - x0) * s) / n), Math.round(y0 + ((y1 - y0) * s) / n), w || 1, 1, c);
  }
  function skull(R, x, y, c) {   // 小骷髅：c [骨, 受光, 暗]
    R.rect(x - 3, y - 3, 7, 5, c[0]); R.rect(x - 2, y - 4, 5, 1, c[0]); R.rect(x - 2, y + 2, 5, 2, c[0]);
    R.rect(x - 2, y - 4, 3, 1, c[1]); R.rect(x - 3, y - 3, 1, 3, c[1]);
    R.rect(x - 2, y - 1, 2, 2, c[2]); R.rect(x + 1, y - 1, 2, 2, c[2]); R.px(x, y + 1, c[2]); R.px(x - 1, y + 3, c[2]); R.px(x + 1, y + 3, c[2]); R.rect(x + 3, y - 2, 1, 4, c[2]);
  }
  function bone(R, x0, y0, x1, y1, c) {
    line(R, x0, y0, x1, y1, c[0], 1); line(R, x0, y0 - 1, x1, y1 - 1, c[1], 1);
    for (const [x, y] of [[x0, y0], [x1, y1]]) { R.rect(x - 1, y - 1, 2, 2, c[0]); R.px(x - 1, y - 1, c[1]); R.px(x + 1, y, c[2]); }
  }

  /* ================= 魔兽山脉林间悬崖（夜，第 123–128 章穆蛇） =================
     左边林间崖顶，右边断崖（往右掉下去），崖下深谷是树冠和雾。前景左侧一棵大树框住画面。
     info：stand 崖顶脚底 y=860；edge 崖边 x=1310；moon 月亮中心。 o：无 */
  const FR = { top: 172, edge: 262 };
  const fly = (i, lt) => [24 + M.hash(i, 141) * 230 + Math.sin(lt * 0.6 + i * 1.7) * 9, 112 + M.hash(i, 142) * 56 + Math.cos(lt * 0.8 + i * 2.3) * 5, Math.max(0, Math.sin(lt * (1.6 + M.hash(i, 143)) + i * 2.1))];
  B.def("forest", {
    world: [1920, 1080], light: { col: "#8ab8b0", a: 0.15 },
    info: { stand: FR.top * PX, edge: FR.edge * PX, moon: [118 * PX, 40 * PX] },
    build(R) {
      const LW = R.w, LH = R.h, top = FR.top, edge = FR.edge;
      R.vgrad(0, 0, LW, 158, ["#050a12", "#08101c", "#0b1724", "#10202c", "#162a34", "#1d363e", "#264248"]);
      starField(R, 130, 101, 104, "#e4f0ee", "#5e7e8a");
      moonDisc(R, 118, 40, 12, ["#2a4852", "#cfe0da", "#e4f0ea", "#ffffff", "#b4c8c2"]);
      ridge(R, 116, 22, 0.017, 2.3, "#15283a", "#2c4858");
      ridge(R, 136, 14, 0.03, 5.1, "#10202e", "#244050", "#0a1620");
      for (let i = 0; i < 48; i++) { const x = Math.floor(i * 8.2 + M.hash(i, 105) * 6), h = 14 + Math.floor(M.hash(i, 106) * 16); pine(R, x, 156 + Math.floor(M.hash(i, 107) * 5), h, "#0b181e", "#1a3036"); }
      R.rect(0, 158, LW, LH - 158, "#0b181e");
      for (let y = 148; y < 178; y++) for (let x = 0; x < LW; x++) if (bay(x, y) < 0.42 * (1 - Math.abs(y - 163) / 15)) R.px(x, y, "#2a464e");
      for (let i = 0; i < 34; i++) { const x = edge - 10 + Math.floor(M.hash(i, 108) * 140), h = 12 + Math.floor(M.hash(i, 109) * 12); pine(R, x, 194 + Math.floor(M.hash(i, 110) * 22), h, "#0e1e26", "#2a4852"); }
      for (let y = 184; y < LH; y++) for (let x = edge - 20; x < LW; x++) if (bay(x, y) < 0.32 * (1 - Math.abs(y - 194) / 18)) R.px(x, y, "#22383f");
      // 崖顶上的中景杉树（在人物身后）
      for (const [x, h] of [[96, 40], [108, 54], [120, 36], [178, 34], [190, 46], [202, 30], [236, 38], [248, 28], [56, 30]]) pine(R, x, top + 1, h, "#0d1c1a", "#2a4a40");
      // 崖体
      const lip = []; for (let x = 0; x <= edge + 8; x++) lip.push(top + Math.round(1.4 * K.n1(x * 0.19 + 7)));
      for (let x = 0; x <= edge; x++) R.rect(x, lip[x], 1, LH - lip[x], "#1f2824");
      for (let y = top; y < LH; y++) { const cut = edge + Math.round(5 * K.n1(y * 0.11 + 3) + (y - top) * 0.26); for (let x = edge; x < cut; x++) R.px(x, y, x > cut - 2 ? "#2e3a34" : (y % 6 === 0 ? "#1c2420" : "#2a3630")); }
      for (let k = 0; k < 8; k++) { const yy = top + 9 + k * 5 + Math.floor(M.hash(k, 111) * 3); for (let x = 0; x < edge - 3; x++) { const v = K.n1(x * 0.07 + k * 3.3); if (v > 0.2) R.px(x, yy, "#151c19"); else if (v > -0.1) R.px(x, yy - 1, "#2e3a34"); } }
      for (let k = 0; k < 12; k++) { let x = Math.floor(M.hash(k, 112) * (edge - 20)) + 10; for (let y = top + 4; y < top + 10 + M.hash(k, 113) * 18; y++) { x += M.hash(k, y) < 0.3 ? 1 : 0; R.px(x, y, "#0e1210"); } }
      // 草皮 + 苔（崖口受月光）
      for (let x = 0; x <= edge; x++) { R.px(x, lip[x], "#86aa94"); R.px(x, lip[x] + 1, "#4e7460"); R.px(x, lip[x] + 2, h2(x, 114) < 0.6 ? "#2e4c3c" : "#25332c"); if (h2(x, 115) < 0.3) R.rect(x, lip[x] + 3, 1, 1 + Math.floor(h2(x, 116) * 4), "#2a4436"); }
      for (let x = 1; x < edge - 1; x++) if (h2(x, 117) < 0.4) { const hh = 1 + Math.floor(h2(x, 118) * 3); R.rect(x, lip[x] - hh, 1, hh, h2(x, 119) < 0.5 ? "#3a644e" : "#5a8c68"); }
      for (let k = 0; k < 5; k++) { let x = edge - 2 + k * 2, y = lip[edge - 2 + k] + 2; for (let s = 0; s < 14 + k * 4; s++) { x += 0.3 + (M.hash(k, s) - 0.5) * 0.8; y += 1; R.px(Math.round(x), y, "#2a221a"); } }
      for (const [rx, rw] of [[150, 8], [214, 6], [244, 10]]) { R.rect(rx, top - 3, rw, 3, "#2e3832"); R.rect(rx + 1, top - 4, rw - 3, 1, "#2e3832"); R.rect(rx + 1, top - 4, rw - 4, 1, "#7a988a"); R.px(rx, top - 3, "#7a988a"); R.rect(rx + rw - 1, top - 3, 1, 3, "#141a16"); }
      // 前景大树（左缘）
      for (let y = 0; y < LH; y++) { const w = 13 + Math.round(2 * K.n1(y * 0.05)) + (y > top ? Math.round((y - top) * 0.25) : 0); R.rect(0, y, w, 1, "#13110d"); R.px(w - 1, y, "#080706"); R.rect(0, y, 2, 1, "#3a3528"); if (h2(5, y) < 0.5) R.px(3 + (y % 5 === 0 ? 1 : 0), y, "#2a261c"); if (h2(9, y) < 0.35) R.px(7, y, "#0a0907"); }
      for (let x = 10; x < 70; x++) { const y = 22 + Math.round((x - 10) * 0.18 + 2 * Math.sin(x * 0.1)); R.rect(x, y, 1, 3, "#13110d"); R.px(x, y, "#3a3528"); }
      const leaf = (cx, cy, r) => { R.disc(cx, cy, r, "#08130f"); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r && x + y < -r * 0.6 && h2(cx + x, cy + y) < 0.7) R.px(cx + x, cy + y, "#1c3a2c"); };
      for (const [cx, cy, r] of [[6, 6, 14], [26, 2, 12], [46, 10, 9], [64, 20, 7], [16, 22, 8], [36, 24, 6], [76, 28, 5]]) leaf(cx, cy, r);
      for (const [vx, vy, len] of [[30, 26, 30], [52, 30, 22], [70, 30, 40]]) for (let s = 0; s < len; s++) { const x = vx + Math.round(1.5 * Math.sin(s * 0.3 + vx)); R.px(x, vy + s, "#14261c"); if (s % 5 === 2) { R.px(x - 1, vy + s, "#2a4a36"); R.px(x + 1, vy + s + 1, "#1a3426"); } }
      // 前景灌木丛（压在画面下缘）
      for (const [cx, cy, r] of [[24, 214, 12], [44, 218, 10], [66, 216, 9], [86, 220, 8], [10, 206, 8], [352, 222, 12], [374, 214, 10]]) {
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
          if (x * x + y * y > r * r || cy + y >= LH) continue;
          const edgeN = h2(cx + x, cy + y);
          if (x * x + y * y > (r - 1) * (r - 1) && edgeN < 0.4) continue;
          R.px(cx + x, cy + y, x + y < -r * 0.7 && edgeN < 0.75 ? "#1e3a2a" : (x + y < -r * 0.2 && edgeN < 0.3 ? "#152a1e" : "#08120c"));
        }
      }
    },
    anim(g, lt) {
      twinkle(g, lt, 24, 131, 100);
      mist(g, lt, 151, 3, "#7a9aa4", 0.22);
      mist(g, lt * 0.7, 188, 3, "#5a7a84", 0.25, FR.edge - 10, 384);
      for (let i = 0; i < 18; i++) { const [x, y, a] = fly(i, lt); if (a < 0.15) continue; g.globalAlpha = 0.35 * a; P(g, x - 1, y - 1, 3, 3, "#a8e070"); g.globalAlpha = a; P(g, x, y, 1, 1, "#f0ffb0"); }
      g.globalAlpha = 1;
    },
    hd(ctx, lt) { for (let i = 0; i < 18; i++) { const [x, y, a] = fly(i, lt); if (a > 0.3) window.FX.glow(ctx, (Math.floor(x) + 0.5) * PX, (Math.floor(y) + 0.5) * PX, 28, "#c8ff80", 0.3 * a); } },
  });

  /* ================= 云岚宗山顶广场（云海、白玉台阶、宗门大殿） =================
     白玉台阶 11 级从左下往右上，接到右边山顶广场；广场后是宗门大殿（匾「云岚宗」）。
     o：{ night 0..1 切到夜色（月、星、灯笼亮；场景光也跟着变冷） }
     info：stand 广场脚底 y=580；stairs 台阶数组 [{x, y}]（每级台面中心，0 最低）；top 台阶顶（广场入口）{x, y}。 */
  const YL = { top: 118, floor: 108, plat: 212, x0: 36, y0: 206, dx: 16, dy: 8, n: 11 };
  const ysx = (i) => YL.x0 + i * YL.dx, ysy = (i) => YL.y0 - i * YL.dy;
  const ySolid = (x, y) => x >= YL.plat ? y >= YL.floor : x >= YL.x0 && y >= ysy(Math.floor((x - YL.x0) / YL.dx));
  const YPAL = {
    day: {
      sky: ["#4a7cc8", "#5e8ed2", "#76a2dc", "#90b6e4", "#acc8ec", "#c6d8f0", "#dce6f4"], peak: ["#8ea4c8", "#dce6f4", "#7088ae"],
      cl: ["#ffffff", "#e8eff8", "#c6d4e8", "#a6b8d4"], jT: "#fdfcf8", j: "#ecebe4", jF: "#d8d6ce", jS: "#aeaba2", jD: "#8c897f",
      rock: ["#5a6478", "#8e98ac", "#3a4254"], pine: ["#24402e", "#3e6446"], trunk: "#3a2a22",
      hall: ["#2c4a6e", "#5e84ac", "#1c3252", "#efe8da", "#bcb2a0", "#8e2a26"], eaveSh: "#1c2638", plaque: "#24305a", gold: "#e8c060", door: "#5a1e1c", lantern: "#b8402e",
      light: { col: "#fff4e0", a: 0.04 },
    },
    night: {
      sky: ["#050818", "#080e24", "#0e1630", "#151f3c", "#1e2a48", "#283654", "#324260"], peak: ["#1e2a46", "#44547c", "#141c34"],
      cl: ["#7a8ab2", "#56668e", "#404e76", "#2e3a5c"], jT: "#c4cce6", j: "#a2aac8", jF: "#8088a8", jS: "#5a6082", jD: "#3c4060",
      rock: ["#1c2234", "#3e4a6c", "#10141f"], pine: ["#0e1a1c", "#22383a"], trunk: "#1a1414",
      hall: ["#141c30", "#3e4e78", "#0c1220", "#5e6280", "#40445e", "#4a1a20"], eaveSh: "#060810", plaque: "#141a34", gold: "#b89a50", door: "#2a0e10", lantern: "#f06a3a",
      light: { col: "#7088d8", a: 0.17 },
    },
  };
  function buildYunlan(R, p, night) {
    const LW = R.w, LH = R.h, T = YL.top, F = YL.floor;
    R.vgrad(0, 0, LW, 150, p.sky);
    if (night) { starField(R, 160, 151, 112, "#eef2ff", "#6a76a0"); moonDisc(R, 50, 28, 11, ["#2a3862", "#d8def0", "#eaeefa", "#ffffff", "#b8c0d8"]); }
    else { halo(R, 50, 28, 12, 34, "#e4ecf6", 0.55); R.disc(50, 28, 12, "#fff6da"); R.disc(50, 28, 9, "#fffcee"); }
    // 远峰（从云海里冒出来）
    for (const [px, py, w] of [[22, 96, 30], [92, 104, 24], [150, 84, 38], [214, 100, 26], [330, 74, 44]]) {
      for (let x = px - w * 2; x <= px + w * 2; x++) {
        const d = Math.abs(x - px) / w, y = Math.round(py + d * d * 22 + d * 14 + 2 * K.n1(x * 0.25 + px));
        if (y > 140 || x < 0 || x >= LW) continue;
        R.rect(x, y, 1, 140 - y, p.peak[0]);
        if (x < px) R.rect(x, y, 1, 2 + Math.round((1 - Math.min(1, d)) * 5), p.peak[1]); else R.px(x, y, p.peak[1]);
        if (x > px) R.dith(x, y + 2, 1, 140 - y - 2, null, p.peak[2], 0.35 * Math.min(1, d + 0.3));
      }
    }
    // 云海
    for (let x = 0; x < LW; x++) {
      const t0 = Math.round(126 + 4 * K.n1(x * 0.045 + 1) + 2 * K.n1(x * 0.13 + 5));
      for (let y = t0; y < LH; y++) {
        const d = y - t0, v = K.n2(x * 0.04, y * 0.09);
        let c = d < 1 ? p.cl[0] : d < 4 ? (bay(x, y) < 0.5 ? p.cl[0] : p.cl[1]) : p.cl[1];
        if (d > 3 && v > 0.15) c = v > 0.45 ? p.cl[3] : bay(x, y) < (v - 0.15) * 3.3 ? p.cl[2] : p.cl[1];
        R.px(x, y, c);
      }
    }
    const puff = (cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const q = (x * x) / (rx * rx) + (y * y) / (ry * ry); if (q > 1) continue; R.px(cx + x, cy + y, x / rx + y / ry < -0.55 ? p.cl[0] : q > 0.65 && y > 0 ? p.cl[2] : p.cl[1]); } };
    for (const [cx, cy, rx, ry] of [[40, 136, 22, 7], [120, 140, 28, 8], [190, 150, 20, 6], [70, 168, 30, 9], [24, 196, 24, 8]]) puff(cx, cy, rx, ry);
    // 左侧石峰 + 迎客松
    R.poly([[0, 178], [4, 150], [10, 140], [17, 137], [24, 141], [30, 156], [33, 178]], p.rock[0]);
    R.poly([[0, 178], [4, 150], [10, 140], [17, 137], [12, 146], [8, 178]], p.rock[1]);
    R.poly([[24, 141], [30, 156], [33, 178], [27, 178], [25, 152]], p.rock[2]);
    for (let s = 0; s < 14; s++) R.rect(17 + Math.round(s * 0.8), 137 - s, 2, 1, p.trunk);
    for (let s = 0; s < 30; s++) R.px(28 + s, 123 - Math.round(Math.sin(s * 0.18) * 2), p.trunk);
    for (const [cx, cy, rx] of [[30, 120, 9], [44, 118, 10], [56, 121, 7], [22, 125, 6], [38, 113, 6]]) for (let dy = -2; dy <= 1; dy++) { const ww = rx - Math.abs(dy) * 2; R.rect(cx - ww, cy + dy, ww * 2, 1, dy === -2 ? p.pine[1] : p.pine[0]); R.px(cx - ww, cy + dy, p.pine[1]); }
    puff(14, 180, 26, 8);
    // 台阶后的栏杆
    for (let i = 0; i < YL.n; i++) { const x = ysx(i) + 3, y = ysy(i); R.rect(x, y - 12, 3, 12, p.jS); R.rect(x, y - 12, 1, 12, p.j); R.rect(x - 1, y - 14, 5, 2, p.j); R.rect(x - 1, y - 14, 5, 1, p.jT); }
    for (let x = ysx(0) + 3; x < YL.plat; x++) { const y = Math.round(YL.y0 - ((x - ysx(0) - 3) / YL.dx) * YL.dy - 10); R.rect(x, y, 1, 2, p.j); R.px(x, y, p.jT); R.px(x, y + 2, p.jS); }
    // 白玉台阶
    for (let i = 0; i < YL.n; i++) {
      const x = ysx(i), y = ysy(i), w = YL.dx;
      R.rect(x, y, w, LH - y, p.jF);
      R.rect(x, y, w, 1, p.jT); R.rect(x, y + 1, w, 1, p.j); R.rect(x, y + 2, w, 1, p.jS);
      R.rect(x, y, 1, YL.dy + 1, p.jT);
      for (let yy = y + YL.dy + 3; yy < LH; yy += 6) R.rect(x, yy, w, 1, p.jS);
      for (let yy = y + YL.dy + 3; yy < LH; yy += 12) R.rect(x + 8, yy, 1, 6, p.jS);
      R.dith(x, y + 3, w, 2, null, p.jS, 0.4);
    }
    // 广场台身：大块白玉砖 + 云纹带
    R.rect(YL.plat, T, LW - YL.plat, LH - T, p.jF);
    R.rect(YL.plat, T, LW - YL.plat, 1, p.jT); R.rect(YL.plat, T + 1, LW - YL.plat, 2, p.j); R.rect(YL.plat, T + 3, LW - YL.plat, 1, p.jS);
    for (let x = YL.plat + 2; x < LW; x++) { const y = T + 7 + Math.round(1.5 * Math.sin(x * 0.4)); R.px(x, y, p.jS); R.px(x, y - 1, p.jT); }
    for (let y = T + 12, r = 0; y < LH; y += 9, r++) { R.rect(YL.plat, y, LW - YL.plat, 1, p.jS); for (let x = YL.plat + (r % 2 ? 9 : 0); x < LW; x += 18) R.rect(x, y + 1, 1, 8, p.jS); }
    for (let y = 150; y < LH; y++) for (let x = YL.x0; x < LW; x++) if (ySolid(x, y - 6) && bay(x, y) < (y - 150) / 110) R.px(x, y, p.jD);
    // 广场地面（窄条透视）
    R.rect(YL.plat, F, LW - YL.plat, T - F, p.j);
    R.rect(YL.plat, F, LW - YL.plat, 1, p.jS); R.rect(YL.plat, F + 4, LW - YL.plat, 1, p.jS); R.rect(YL.plat, F + 5, LW - YL.plat, 1, p.jT);
    for (let x = YL.plat + 6; x < LW; x += 16) { R.px(x, F + 1, p.jS); R.px(x, F + 2, p.jS); R.px(x + 1, F + 3, p.jS); R.px(x + 3, F + 6, p.jS); R.px(x + 3, F + 7, p.jS); R.px(x + 4, F + 8, p.jS); }
    // 宗门大殿
    hall(R, 262, 104, 38, 68, p.hall, F, p.eaveSh);
    R.rect(300, 76, 28, 10, "#1a1410"); R.rect(301, 77, 26, 8, p.plaque); R.rect(301, 77, 26, 1, p.gold); R.rect(301, 84, 26, 1, p.gold); R.rect(301, 77, 1, 8, p.gold); R.rect(326, 77, 1, 8, mixHex(p.gold, "#000000", 0.4));
    R.rect(304, 90, 20, F - 90, p.door); R.rect(304, 90, 20, 1, p.gold); R.rect(313, 91, 1, F - 91, "#120808");
    for (let y = 94; y < F - 2; y += 4) for (const x of [307, 310, 317, 320]) R.px(x, y, p.gold);
    for (let s = 0; s < 3; s++) { R.rect(298 - s * 2, F - 3 + s, 32 + s * 4, 1, p.jT); }
    for (const lx of [268, 356]) { R.rect(lx + 2, 73, 1, 3, "#1a1010"); R.rect(lx, 76, 5, 7, p.lantern); R.rect(lx, 76, 2, 7, mixHex(p.lantern, "#ffffff", 0.25)); R.rect(lx + 4, 76, 1, 7, mixHex(p.lantern, "#000000", 0.5)); R.rect(lx + 1, 75, 3, 1, p.gold); R.rect(lx + 1, 83, 3, 1, p.gold); }
    // 华表
    const hb = 238;
    R.rect(hb, 66, 5, F - 66, p.j); R.rect(hb, 66, 1, F - 66, p.jT); R.rect(hb + 4, 66, 1, F - 66, p.jS);
    R.rect(hb - 3, 63, 11, 3, p.j); R.rect(hb - 3, 63, 11, 1, p.jT); R.rect(hb - 1, 60, 7, 3, p.j); R.rect(hb - 1, 60, 3, 1, p.jT);
    R.rect(hb - 5, 74, 5, 2, p.j); R.rect(hb - 5, 74, 5, 1, p.jT); R.rect(hb + 5, 74, 5, 2, p.jS);
    for (let y = 70; y < F - 4; y += 5) R.px(hb + 2, y, p.jS);
    R.rect(hb - 2, F - 3, 9, 3, p.jS); R.rect(hb - 2, F - 3, 9, 1, p.j);
    // 云从台阶脚下漫过
    puff(28, 212, 34, 6); puff(86, 215, 22, 5);
  }
  let ylNight = null, ylLight = YPAL.day.light;
  B.def("yunlan", {
    world: [1920, 1080],
    get light() { return ylLight; },
    info: { stand: (YL.floor + 8) * PX, stairs: Array.from({ length: YL.n }, (_, i) => ({ x: (ysx(i) + YL.dx / 2) * PX, y: ysy(i) * PX })), top: { x: (YL.plat + 14) * PX, y: (YL.floor + 8) * PX } },
    build: (R) => buildYunlan(R, YPAL.day, false),
    anim(g, lt, o) {
      const n = K.clamp(o.night || 0, 0, 1);
      if (n > 0) {
        if (!ylNight) { const R = new Raster(384, 216); buildYunlan(R, YPAL.night, true); ylNight = R.canvas(); }
        g.globalAlpha = Math.round(n * 12) / 12; g.drawImage(ylNight, 0, 0); g.globalAlpha = 1;
        if (n > 0.4) twinkle(g, lt, 30, 161, 100, (n - 0.4) / 0.6);
      }
      const D = YPAL.day.cl, N = YPAL.night.cl, c0 = mixHex(D[0], N[0], n), c1 = mixHex(D[1], N[1], n), c2 = mixHex(D[2], N[2], n);
      for (let k = 0; k < 7; k++) {      // 云海上漂的长条云（不盖台阶和广场）
        const w = 30 + Math.floor(M.hash(k, 171) * 40), sp = 2 + M.hash(k, 172) * 3, x0 = Math.floor(((M.hash(k, 173) * 500 + lt * sp) % (384 + w * 2)) - w), y = 128 + k * 12 + Math.floor(M.hash(k, 174) * 6);
        for (let yy = -3; yy <= 3; yy++) {
          const ww = Math.round(w * Math.sqrt(1 - (yy / 4) ** 2)), xs = x0 + Math.round((w - ww) / 2) + (yy < 0 ? -yy : 0);
          for (let x = xs; x < xs + ww; x++) if (x >= 0 && x < 384 && !ySolid(x, y + yy)) P(g, x, y + yy, 1, 1, yy < -1 ? c0 : yy > 1 ? c2 : c1);
        }
      }
      ylLight = mixLight(YPAL.day.light, YPAL.night.light, n);
    },
    hd(ctx, lt, o) {
      const n = K.clamp(o.night || 0, 0, 1);
      K.text(ctx, "云岚宗", 314 * PX, 81.5 * PX, { size: 28, w: 900, serif: true, align: "center", color: n > 0.5 ? "#C8B070" : "#F0D080" });
      if (n > 0) for (const lx of [268, 356]) window.FX.glow(ctx, (lx + 2.5) * PX, 79.5 * PX, 90, "#ffa050", n * (0.45 + 0.08 * Math.sin(lt * 7 + lx)));
    },
  });

  /* ================= 黑角域血池（范痨） =================
     暗红洞窟：钟乳石、锁链、远处石柱，地面右侧一池血，池里露出肋骨，满地骨头。
     info：stand 脚底 y=960（左半边站人）；ground 地面线 y=840；pool 血池 {x, y, rx, ry}（椭圆中心和半径，世界像素，范痨从这里升起）。 o：无 */
  const BP = { G: 168, pool: [272, 190, 92, 15] };
  const BONE = ["#b8a890", "#e4d6bc", "#5a4a3e"];
  B.def("bloodpit", {
    world: [1920, 1080], light: { col: "#ff4a3a", a: 0.17 },
    info: { stand: 960, ground: BP.G * PX, pool: { x: BP.pool[0] * PX, y: BP.pool[1] * PX, rx: BP.pool[2] * PX, ry: BP.pool[3] * PX } },
    build(R) {
      const LW = R.w, LH = R.h, G = BP.G, [pcx, pcy, prx, pry] = BP.pool;
      R.vgrad(0, 0, LW, G + 4, ["#070204", "#0e0406", "#16060a", "#20080c", "#2c0c10", "#3a1012", "#4a1416"]);
      for (let y = 0; y < G; y++) for (let x = 0; x < LW; x++) { const v = 0.6 * K.n2(x * 0.11, y * 0.16) + 0.4 * K.n2(x * 0.3 + 4, y * 0.4); if (v > 0.35 && bay(x, y) < 0.5) R.px(x, y, "#160508"); else if (v < -0.4 && bay(x, y) < 0.35) R.px(x, y, "#341012"); }
      halo(R, pcx, pcy - 8, 0, 130, "#4e1012", 0.5); halo(R, pcx, pcy - 6, 0, 80, "#6e1a18", 0.42);
      // 远处石柱（洞里的天然岩柱）
      for (const [cx, w, sd] of [[46, 26, 1], [150, 16, 2], [354, 30, 3]]) for (let y = 0; y < G; y++) {
        const hw = Math.round(w / 2 + 3 * K.n1(y * 0.08 + sd * 7) - (w * 0.08) * Math.sin((Math.PI * y) / G) + (y > G - 20 ? Math.round((y - G + 20) * 0.4) : 0));
        R.rect(cx - hw, y, hw * 2, 1, "#140608"); R.rect(cx - hw, y, 2, 1, cx > pcx ? "#3a1010" : "#5a1c1a"); R.px(cx + hw - 1, y, "#0a0204");
        if (h2(cx, y) < 0.05) R.px(cx - hw + 3, y, "#2a0c0c");
      }
      // 钟乳石
      for (let i = 0; i < 28; i++) { const x = Math.floor(M.hash(i, 201) * LW), len = 6 + Math.floor(M.hash(i, 202) * 24), w = 2 + Math.floor(M.hash(i, 203) * 4); R.poly([[x - w, 0], [x + w, 0], [x, len]], "#2a0c0e"); line(R, x - w, 0, x, len, "#6a2220"); R.px(x, len - 1, "#8a3030"); }
      R.rect(0, 0, LW, 4, "#0a0204"); R.dith(0, 4, LW, 4, null, "#0a0204", 0.5);
      // 锁链
      for (const [cx, len] of [[112, 70], [300, 54], [212, 36]]) { for (let y = 4; y < len; y += 3) { const odd = (y / 3) % 2 | 0; R.rect(cx - (odd ? 0 : 1), y, odd ? 1 : 3, 3, "#2e2222"); R.px(cx - (odd ? 0 : 1), y, "#7a5a52"); } R.rect(cx - 2, len, 5, 2, "#3a2a26"); R.px(cx + 2, len + 2, "#3a2a26"); R.px(cx + 2, len + 3, "#7a5a52"); }
      // 地面
      R.rect(0, G, LW, LH - G, "#24100f");
      const rows = [G, 172, 177, 183, 190, 198, 207, LH];
      for (let r = 0; r < rows.length - 1; r++) {
        R.rect(0, rows[r], LW, rows[r + 1] - rows[r], r % 2 ? "#2a1212" : "#26100f"); R.rect(0, rows[r], LW, 1, "#140606"); R.rect(0, rows[r] + 1, LW, 1, "#4a1c1a");
        for (let i = -12; i <= 12; i++) { const bx = 192 + (i + (r % 2) * 0.5) * 30; for (let y = rows[r] + 1; y < rows[r + 1]; y++) R.px(Math.round(192 + ((bx - 192) * (y - 120)) / (LH - 120)), y, "#160808"); }
      }
      R.rect(0, G - 1, LW, 1, "#6a2420");
      for (let y = G + 2; y < LH; y++) for (let x = 0; x < LW; x++) { const h = h2(x, y); if (h < 0.02) R.px(x, y, "#4a0c0e"); else if (h > 0.99) R.px(x, y, "#5a2a26"); }
      for (let k = 0; k < 9; k++) { const sx = Math.floor(M.hash(k, 204) * 180), sy = G + 6 + Math.floor(M.hash(k, 205) * 40); for (let y = -1; y <= 1; y++) for (let x = -5; x <= 5; x++) if (Math.abs(x) / 5 + Math.abs(y) < 1.1 && h2(sx + x, sy + y) < 0.8) R.px(sx + x, sy + y, "#4a080c"); }
      // 血池：石沿 + 血面
      for (let y = -pry - 2; y <= pry + 2; y++) { const hw = Math.round((prx + 4) * Math.sqrt(Math.max(0, 1 - (y / (pry + 2)) ** 2))); R.rect(pcx - hw, pcy + y, hw * 2, 1, "#2e1614"); }
      for (let a = 0; a < 6.283; a += 0.07) { const x = Math.round(pcx + Math.cos(a) * (prx + 2)), y = Math.round(pcy + Math.sin(a) * (pry + 1)); R.rect(x - 1, y, 3, 2, "#3a1a18"); R.px(x - 1, y, Math.sin(a) < 0 ? "#6a2a26" : "#4a201c"); }
      for (let y = -pry; y <= pry; y++) {
        const hw = Math.round(prx * Math.sqrt(1 - (y / pry) ** 2)), yy = pcy + y;
        R.rect(pcx - hw, yy, hw * 2, 1, "#6a0a10");
        if (y < -pry * 0.4) R.dith(pcx - hw, yy, hw * 2, 1, null, "#8e1418", 0.5);
        if (y > pry * 0.3) R.dith(pcx - hw, yy, hw * 2, 1, null, "#3e0608", 0.4 + (y / pry) * 0.4);
      }
      R.rect(pcx - prx + 6, pcy - pry + 1, prx - 10, 1, "#b02024");
      // 池里露出的巨大肋骨
      for (let k = 0; k < 5; k++) { const rx = 300 + k * 9, h = 22 - k * 3; for (let s = 0; s < h; s++) { const x = rx + Math.round(6 * Math.sin((s / h) * 1.6)), y = pcy - 2 - s; R.rect(x, y, 2, 1, BONE[0]); R.px(x, y, BONE[1]); R.px(x + 2, y, BONE[2]); } }
      // 骨头堆、骷髅、插在地上的骨矛
      for (const [x, y] of [[40, 186], [70, 200], [196, 176], [140, 206], [14, 176]]) skull(R, x, y, BONE);
      for (const [x0, y0, x1, y1] of [[22, 192, 38, 196], [52, 182, 66, 178], [90, 210, 108, 206], [160, 190, 176, 194], [110, 178, 124, 182], [30, 206, 44, 212], [176, 210, 190, 204]]) bone(R, x0, y0, x1, y1, BONE);
      for (const sx of [96, 178]) { R.rect(sx, G - 30, 2, 34, "#3a2620"); R.px(sx, G - 30, "#7a5a4a"); R.rect(sx, G - 30, 1, 34, "#5a3a30"); skull(R, sx + 1, G - 32, BONE); }
    },
    anim(g, lt) {
      const [pcx, pcy, prx, pry] = BP.pool;
      for (let k = 0; k < 30; k++) {    // 血面流光
        const yy = pcy - pry + 2 + Math.floor(M.hash(k, 211) * (pry * 2 - 3)), hw = Math.round(prx * Math.sqrt(Math.max(0, 1 - ((yy - pcy) / pry) ** 2))) - 3;
        if (hw < 6) continue;
        const x = pcx - hw + (((M.hash(k, 212) * 2 * hw + lt * (4 + M.hash(k, 213) * 6)) % (2 * hw)) | 0);
        g.globalAlpha = 0.55; P(g, x, yy, 3 + (k % 3), 1, yy < pcy ? "#c0282c" : "#8a1418");
      }
      g.globalAlpha = 1;
      for (let i = 0; i < 9; i++) {     // 冒泡
        const u = M.cyc(lt * 0.5 + M.hash(i, 214), 1), x = Math.round(pcx + (M.hash(i, 215) * 2 - 1) * prx * 0.7), y = Math.round(pcy + (M.hash(i, 216) * 2 - 1) * pry * 0.5);
        if (u < 0.7) { const r = Math.round(u * 3); P(g, x - r, y - r, r * 2 + 1, 1, "#b02428"); P(g, x - r, y - r, 1, r + 1, "#d04040"); P(g, x - r, y, r * 2 + 1, 1, "#5a0a0e"); }
        else if (u < 0.8) { P(g, x - 3, y - 1, 1, 1, "#e05050"); P(g, x + 3, y - 1, 1, 1, "#e05050"); P(g, x, y - 3, 1, 1, "#e05050"); }
      }
      for (let k = 0; k < 3; k++) {     // 血雾
        const y0 = 130 + k * 16;
        for (let y = y0; y < y0 + 14; y++) for (let x = 0; x < 384; x++) {
          const v = K.n2((x - lt * (3 + k * 2)) * 0.03 + k * 7, y * 0.12 + k);
          if (v > 0.25 && bay(x, y) < (v - 0.25) * 1.4 * Math.sin((Math.PI * (y - y0)) / 14)) { g.globalAlpha = 0.5; P(g, x, y, 1, 1, "#7a1a1c"); }
        }
      }
      for (let i = 0; i < 26; i++) {    // 血色余烬上飘
        const u = M.cyc(lt * 0.15 + M.hash(i, 217), 1), x = pcx + (M.hash(i, 218) * 2 - 1) * prx + Math.sin(lt + i) * 3, y = pcy - u * 150;
        g.globalAlpha = 0.8 * Math.sin(Math.PI * u); P(g, x, y, 1, 1, "#ff6050");
      }
      g.globalAlpha = 1;
    },
    hd(ctx, lt) { window.FX.glow(ctx, BP.pool[0] * PX, (BP.pool[1] - 4) * PX, 620, "#ff2a20", 0.22 + 0.05 * Math.sin(lt * 1.7)); },
  });

  /* ================= 迦南学院天焚炼气塔前（韩枫） =================
     七层塔立在石台上，窗里透火光，塔尖一团火；天空被火映红，两侧学院屋舍剪影，院中两只火盆。
     info：stand 脚底 y=960；tower {x 塔中线, base 塔基 y, top 塔尖 y}；gate 塔门中心 [x, y]；braziers 火盆 [[x, y]]。 o：无 */
  const TW = { cx: 262, base: 146, th: 18, n: 7, G: 160, braz: [[172, 182], [358, 182]] };
  const twTier = (k) => { const w = 72 - k * 7, eave = TW.base - (k + 1) * TW.th + 6; return { x: TW.cx - Math.round(w / 2), w, eave, ridge: eave - 7, ground: TW.base - k * TW.th }; };
  B.def("tower", {
    world: [1920, 1080], light: { col: "#ff9a50", a: 0.12 },
    info: { stand: 960, tower: { x: TW.cx * PX, base: TW.base * PX, top: 6 * PX }, gate: [TW.cx * PX, 142 * PX], braziers: TW.braz.map(([x, y]) => [x * PX, y * PX]) },
    build(R) {
      const LW = R.w, LH = R.h, G = TW.G, cx = TW.cx;
      R.vgrad(0, 0, LW, G, ["#120a18", "#22101e", "#3a1622", "#561e24", "#782a26", "#9a3a28", "#bc522c", "#d8703a"]);
      halo(R, cx, 30, 0, 110, "#a8442a", 0.2);
      cloudBand(R, 2, 52, ["#1a0c12", "#2e161c", "#7a3a2a"], 0.03, 3, 1.25);
      ridge(R, 132, 16, 0.02, 21, "#2a1418", "#5a2a24");
      const far = ["#1e1016", "#6a3226", "#140a0e", "#2e1a1e", "#22121a", "#2a1214"];
      hall(R, 20, 80, 110, 122, far, G, "#0c0608"); hall(R, 130, 44, 118, 128, far, G, "#0c0608"); hall(R, 336, 70, 112, 124, far, G, "#0c0608");
      for (const [wx, wy] of [[34, 134], [62, 134], [86, 134], [142, 136], [350, 134], [380, 134]]) { R.rect(wx, wy, 4, 5, "#e07a3a"); R.rect(wx, wy, 4, 1, "#ffc070"); }
      R.rect(0, 140, LW, 6, "#3a1e20"); R.rect(0, 138, LW, 2, "#24121a"); R.rect(0, 138, LW, 1, "#8a4430"); for (let x = 0; x < LW; x += 4) R.px(x, 139, "#140a0e");
      R.rect(0, 146, LW, G - 146, "#2a1618"); R.rect(0, 146, LW, 1, "#1a0c10");
      // 塔：上层先画
      const pal = ["#2a1c22", "#a0583c", "#1a1016", "#4a3036", "#2e1c22", "#3a1a1a"];
      for (let k = TW.n - 1; k >= 0; k--) {
        const t = twTier(k);
        hall(R, t.x, t.w, t.ridge, t.eave, pal, t.ground, "#120a0e");
        const wy = t.eave + 6, wh = t.ground - wy - 1;
        R.rect(cx - 2, wy, 4, wh, "#e87a30"); R.rect(cx - 1, wy + 1, 2, wh - 2, "#ffe0a0");
        if (t.w > 40) for (const sx of [cx - Math.round(t.w / 3), cx + Math.round(t.w / 3) - 2]) { R.rect(sx, wy + 1, 3, wh - 2, "#c85a28"); R.rect(sx, wy + 1, 3, 1, "#ffb060"); }
      }
      const top = twTier(TW.n - 1).ridge;
      R.rect(cx - 1, 8, 3, top - 8, "#3a2228"); R.rect(cx - 1, 8, 1, top - 8, "#c0704a");
      for (let y = 10; y < top; y += 4) { R.rect(cx - 2, y, 5, 1, "#5a3a30"); R.px(cx - 2, y, "#d0905a"); }
      // 塔门（火光）
      const g0 = twTier(0);
      R.rect(cx - 7, g0.eave + 5, 14, g0.ground - g0.eave - 5, "#ff9030"); R.rect(cx - 5, g0.eave + 6, 10, g0.ground - g0.eave - 6, "#ffd890"); R.rect(cx - 2, g0.eave + 7, 4, g0.ground - g0.eave - 7, "#fff6d8");
      // 石台 + 台阶
      R.rect(cx - 52, 146, 104, 14, "#3a2a2c"); R.rect(cx - 52, 146, 104, 1, "#a8644a"); R.rect(cx - 52, 147, 1, 13, "#7a4a3a"); R.rect(cx + 50, 147, 2, 13, "#1e1214");
      for (let y = 150; y < 160; y += 4) for (let x = cx - 52 + ((y / 4) % 2 ? 6 : 0); x < cx + 50; x += 12) { R.rect(x, y, 1, 4, "#241618"); R.rect(cx - 51, y, 102, 1, "#2a1c1e"); }
      for (let s = 0; s < 4; s++) { const w = 20 + s * 6, y = 147 + s * 3 + 1; R.rect(cx - w / 2, y, w, 3, "#4a3432"); R.rect(cx - w / 2, y, w, 1, "#c88a5a"); }
      // 院子石板地
      const rows = [G, 164, 169, 175, 182, 190, 199, 208, LH], fl = ["#4a2e2a", "#50322c", "#56362e", "#5a3a30", "#56362e", "#50322c", "#4a2e2a", "#42282a"];
      for (let r = 0; r < rows.length - 1; r++) {
        R.rect(0, rows[r], LW, rows[r + 1] - rows[r], fl[r]); R.rect(0, rows[r], LW, 1, "#2a1818"); R.rect(0, rows[r] + 1, LW, 1, "#7a4a3a");
        for (let i = -14; i <= 14; i++) { const bx = cx + (i + (r % 2) * 0.5) * 32; for (let y = rows[r] + 1; y < rows[r + 1]; y++) R.px(Math.round(cx + ((bx - cx) * (y - 110)) / (LH - 110)), y, "#36201e"); }
      }
      for (let y = G + 2; y < LH; y++) for (let x = 0; x < LW; x++) { const h = h2(x, y); if (h < 0.02) R.px(x, y, "#3a2220"); else if (h > 0.985) R.px(x, y, "#7a5040"); }
      R.polyDith([[cx - 8, G], [cx + 8, G], [cx + 70, LH], [cx - 70, LH]], "#ffa050", 0.35, 0.7);
      // 火盆（三足鼎）
      for (const [bx, by] of TW.braz) {
        R.rect(bx - 5, by - 2, 1, 6, "#2a1a14"); R.rect(bx + 4, by - 2, 1, 6, "#1a0e0a"); R.rect(bx, by - 2, 1, 5, "#22140e");
        R.rect(bx - 7, by - 8, 15, 6, "#5a4030"); R.rect(bx - 7, by - 8, 15, 1, "#c09060"); R.rect(bx - 7, by - 8, 2, 6, "#8a6040"); R.rect(bx + 5, by - 7, 3, 5, "#2a1a10");
        R.rect(bx - 6, by - 4, 13, 1, "#3a2a1c"); R.rect(bx - 6, by - 9, 13, 1, "#ff9040");
        for (let k = 0; k < 18; k++) R.dith(bx + 8 + k, by + 3 - Math.floor(k / 6), 1, 2, null, "#24120e", 0.5);
      }
    },
    anim(g, lt) {
      const cx = TW.cx;
      for (let k = 0; k < TW.n; k++) {    // 窗火闪
        const t = twTier(k), wy = t.eave + 6, wh = t.ground - wy - 1, f = 0.5 + 0.5 * Math.sin(lt * (5 + k) + k * 1.3);
        g.globalAlpha = 0.5 * f; P(g, cx - 1, wy + 1, 2, wh - 2, "#ffffff"); g.globalAlpha = 1;
      }
      const flame = (x, y, h, ph) => {
        for (let r = 0; r < h; r++) {
          const u = r / h, w = Math.max(1, Math.round((1 - u) * (h * 0.45) + Math.sin(lt * 13 + r + ph) * 0.8)), dx = Math.round(Math.sin(lt * 7 + r * 0.6 + ph) * u * 2);
          P(g, x - (w >> 1) + dx, y - r, w, 1, u < 0.3 ? "#fff0b0" : u < 0.6 ? "#ffb040" : "#e05a20");
        }
      };
      for (const [bx, by] of TW.braz) flame(bx, by - 9, 10 + Math.round(2 * Math.sin(lt * 9 + bx)), bx);
      flame(cx + 0.5, 8, 8 + Math.round(2 * Math.sin(lt * 6)), 3);
      for (let i = 0; i < 44; i++) {      // 火星
        const src = i % 3, u = M.cyc(lt * (0.25 + M.hash(i, 221) * 0.2) + M.hash(i, 222), 1);
        const [sx, sy] = src === 2 ? [cx, 140] : TW.braz[src];
        const x = sx + (M.hash(i, 223) - 0.5) * 20 + Math.sin(lt * 2 + i) * 4 + u * 20, y = sy - 10 - u * 90;
        g.globalAlpha = 0.9 * Math.sin(Math.PI * u); P(g, x, y, 1, 1, M.hash(i, 224) > 0.5 ? "#ffd070" : "#ff7a30");
      }
      g.globalAlpha = 1;
      for (let y = 30; y < 60; y++) for (let x = 0; x < 384; x++) {   // 塔顶烟
        const v = K.n2((x - lt * 4) * 0.04, y * 0.1 - lt * 0.2);
        if (v > 0.35 && bay(x, y) < (v - 0.35) * 2 * Math.sin((Math.PI * (y - 30)) / 30)) { g.globalAlpha = 0.45; P(g, x, y, 1, 1, "#2a1418"); }
      }
      g.globalAlpha = 1;
    },
    hd(ctx, lt) {
      const FX = window.FX, cx = TW.cx;
      FX.glow(ctx, cx * PX, 142 * PX, 300, "#ff8030", 0.5 + 0.08 * Math.sin(lt * 5));
      FX.glow(ctx, (cx + 0.5) * PX, 4 * PX, 160, "#ff9040", 0.6 + 0.1 * Math.sin(lt * 6));
      for (const [bx, by] of TW.braz) FX.glow(ctx, (bx + 0.5) * PX, (by - 13) * PX, 170, "#ff8a3a", 0.5 + 0.1 * Math.sin(lt * 9 + bx));
    },
  });

  /* ================= 迦南学院冰天雪地（地魔老鬼） =================
     雪山、积雪的学院屋舍和雪松、雪原、冰面，前景冰柱，飘雪。
     o：{ frost 0..1 加重冰色（画面四周结霜、整体泛冰蓝，场景光也变冷） }
     info：stand 脚底 y=940；ground 雪地线 y=750；pond 冰面中心 [x, y]。 */
  const IC = { G: 150, pond: [196, 184, 70, 8] };
  let icLight = { col: "#c8dcff", a: 0.1 };
  function snowPine(R, x, base, h) {
    for (let k = 0; k < 4; k++) {
      const top = base - h + k * (h / 4.5), wd = 2 + k * 3;
      for (let y = 0; y < h / 3; y++) { const ww = Math.round((y / (h / 3)) * wd), yy = Math.round(top + y); R.rect(x - ww, yy, ww * 2 + 1, 1, y < 2 ? "#e8f0f8" : "#2a4458"); R.px(x - ww, yy, y < 2 ? "#ffffff" : "#4a6a80"); if (y >= 2 && y < 3) R.rect(x - ww, yy, ww + 1, 1, "#c8d8e8"); }
    }
    R.rect(x, base - 3, 1, 3, "#2a2226");
  }
  function snowRoof(R, x, w, ridgeY, eaveY) {
    for (let y = ridgeY - 2; y <= eaveY; y++) {
      const u = Math.max(0, (y - ridgeY) / (eaveY - ridgeY)), ext = Math.round(u * u * 8), x0 = x - ext - (y < ridgeY ? -2 : 0), x1 = x + w + ext + (y < ridgeY ? -2 : 0);
      for (let i = x0; i < x1; i++) if (y < ridgeY + 2 || K.n2(i * 0.18, y * 0.45) > u * 1.6 - 0.7) R.px(i, y, i < x0 + (x1 - x0) * 0.55 ? "#f4f8fc" : "#d4e0ec");
    }
    for (let i = x - 8; i < x + w + 8; i += 3) R.rect(i, eaveY + 1, 1, 1 + Math.floor(M.hash(i, eaveY) * 3), "#c8e8f8");
  }
  B.def("academy_ice", {
    world: [1920, 1080],
    get light() { return icLight; },
    info: { stand: 940, ground: IC.G * PX, pond: [IC.pond[0] * PX, IC.pond[1] * PX] },
    build(R) {
      const LW = R.w, LH = R.h, G = IC.G;
      R.vgrad(0, 0, LW, G, ["#4e6e96", "#6282aa", "#7a98bc", "#94aecc", "#aec4da", "#c6d6e6", "#dae4ee"]);
      halo(R, 54, 30, 10, 32, "#c8d8ea", 0.5); R.disc(54, 30, 10, "#eef4fa"); R.disc(54, 30, 7, "#ffffff");
      const ys = ridge(R, 118, 26, 0.015, 9.2, "#8496b4", "#e8f0f8");
      for (let x = 0; x < LW; x++) if (ys[x] < 112) { const dd = 5 + Math.round(4 * K.n1(x * 0.1)) + Math.round((112 - ys[x]) * 0.3); for (let y = ys[x]; y < ys[x] + dd; y++) if (y - ys[x] < dd - 2 || bay(x, y) < 0.5) R.px(x, y, x > 0 && ys[x] <= ys[x - 1] ? "#f4f8fc" : "#d0dcea"); }
      const ys2 = ridge(R, 136, 16, 0.028, 3.7, "#6a80a2", "#c8d8ea", "#566c8e");
      for (let x = 0; x < LW; x++) for (let y = ys2[x]; y < ys2[x] + 3; y++) if (bay(x, y) < 0.7) R.px(x, y, "#e0eaf4");
      for (let y = 128; y < G; y++) for (let x = 0; x < LW; x++) if (bay(x, y) < 0.4 * (1 - Math.abs(y - 140) / 12)) R.px(x, y, "#c4d4e4");
      // 学院屋舍 + 雪松
      const hp = ["#3a4a64", "#6a7e9c", "#28344a", "#d0d4dc", "#9ea4b4", "#6a2a2a"];
      for (let i = 0; i < 30; i++) { const x = Math.floor(M.hash(i, 231) * LW), h = 14 + Math.floor(M.hash(i, 232) * 14); snowPine(R, x, G + 1, h); }
      hall(R, 24, 96, 86, 102, hp, G, "#1c2434"); snowRoof(R, 24, 96, 86, 102);
      hall(R, 262, 104, 80, 98, hp, G, "#1c2434"); snowRoof(R, 262, 104, 80, 98);
      for (const [hx, hy] of [[60, 120], [300, 116], [340, 116]]) { R.rect(hx, hy, 6, 8, "#3a4a64"); R.rect(hx, hy, 6, 1, "#e8eef6"); R.rect(hx + 1, hy + 1, 4, 6, "#f0c880"); }
      // 雪原
      R.vgrad(0, G, LW, LH - G, ["#c8d6e6", "#d6e2ee", "#e4ecf4", "#eef3f8", "#f6f9fc"]);
      R.rect(0, G, LW, 1, "#b0c2d6");
      for (let k = 0; k < 7; k++) { const y = 156 + k * 8; for (let x = 0; x < LW; x++) { const yy = y + Math.round(2 * Math.sin(x * 0.05 + k * 1.7) + K.n1(x * 0.11 + k)); R.px(x, yy, "#ffffff"); if (bay(x, yy + 1) < 0.6) R.px(x, yy + 1, "#c0d0e2"); } }
      for (const [sx, sw] of [[24, 96], [262, 104]]) for (let k = 0; k < 14; k++) R.dith(sx + 8 + k, G + 1, sw, 1, null, "#b4c6da", 0.5 - k * 0.03);
      // 冰面
      const [pcx, pcy, prx, pry] = IC.pond;
      for (let y = -pry; y <= pry; y++) { const hw = Math.round(prx * Math.sqrt(1 - (y / pry) ** 2)); R.rect(pcx - hw, pcy + y, hw * 2, 1, "#a8cfe4"); R.px(pcx - hw, pcy + y, "#88b4d0"); R.px(pcx + hw - 1, pcy + y, "#88b4d0"); }
      for (let k = 0; k < 10; k++) { const x0 = pcx - 50 + k * 11; for (let s = 0; s < 6; s++) R.px(x0 + s, pcy - 4 + Math.round(s * 0.8) + (k % 3), "#e4f6fe"); }
      R.rect(pcx - prx + 8, pcy - pry, prx * 2 - 16, 1, "#d8f0fa");
      // 冰柱
      const ice = ["#9ed4ec", "#e4f8ff", "#5e9cc4", "#ffffff"];
      for (const [x, b, h, w] of [[150, 152, 14, 2], [244, 154, 18, 3], [118, 158, 22, 3], [312, 160, 28, 4], [372, 182, 40, 6], [64, 188, 44, 6], [346, 206, 84, 10], [16, 204, 76, 9]]) crystal(R, x, b, h, w, ice);
      for (const [x, b] of [[30, 208], [6, 210], [334, 210], [360, 212], [76, 192]]) crystal(R, x, b, 8 + (x % 7), 2, ice);
    },
    anim(g, lt, o) {
      const f = K.clamp(o.frost || 0, 0, 1);
      icLight = mixLight({ col: "#c8dcff", a: 0.1 }, { col: "#8ed0ff", a: 0.26 }, f);
      if (f > 0) for (let y = 0; y < 216; y++) for (let x = 0; x < 384; x++) {
        const e = Math.min(x, 383 - x, y * 1.6, (215 - y) * 1.6) / 110, nz = K.n2(x * 0.09, y * 0.09) * 0.5 + K.n2(x * 0.3, y * 0.3) * 0.15;
        const k = f * 0.8 - e * 1.1 + nz * 0.5, th = bay(x, y);
        if (k > 0.2 + th * 0.5) P(g, x, y, 1, 1, k > 0.55 ? "#eaf8ff" : k > 0.38 ? "#c4e8f8" : "#8ec8e8");
        else if (f * 0.28 > th && ((x + y) & 1)) { g.globalAlpha = 0.55; P(g, x, y, 1, 1, "#d8f2ff"); g.globalAlpha = 1; }
      }
      const wrap = (v, m) => ((v % m) + m) % m;
      for (let i = 0; i < 90; i++) {   // 远雪
        const x = wrap(M.hash(i, 241) * 384 + lt * 6 + Math.sin(lt * 0.8 + i) * 3, 384), y = wrap(M.hash(i, 242) * 216 + lt * (10 + M.hash(i, 243) * 6), 216);
        g.globalAlpha = 0.75; P(g, x, y, 1, 1, "#ffffff");
      }
      for (let i = 0; i < 26; i++) {   // 近雪
        const x = wrap(M.hash(i, 244) * 384 + lt * 14 + Math.sin(lt * 1.1 + i * 2) * 6, 384), y = wrap(M.hash(i, 245) * 216 + lt * (26 + M.hash(i, 246) * 10), 216);
        g.globalAlpha = 0.9; P(g, x, y, 2, 2, "#ffffff"); g.globalAlpha = 0.5; P(g, x + 1, y + 1, 1, 1, "#b8d0e8");
      }
      g.globalAlpha = 1;
    },
  });

  /* ================= 远古遗迹（摘星老鬼） =================
     星空 + 斜跨的银河（左上到右下），远处一具巨兽骨架（肋骨拱、脊椎、头骨），近处断柱、倒下的柱段、碎石板地。
     info：stand 脚底 y=950；ground 地面线 y=840；skull 巨骨头骨中心 [x, y]。 o：无 */
  const RU = { G: 168 };
  const RB = ["#8e8aa0", "#cac6da", "#4e4a64", "#2a2840"];
  B.def("ruins", {
    world: [1920, 1080], light: { col: "#9a9ae8", a: 0.15 },
    info: { stand: 950, ground: RU.G * PX, skull: [340 * PX, 124 * PX] },
    build(R) {
      const LW = R.w, LH = R.h, G = RU.G;
      R.vgrad(0, 0, LW, G, ["#03030c", "#06081a", "#0b0e26", "#121434", "#1a1a3e", "#242246", "#30284e"]);
      for (let y = 0; y < G; y++) for (let x = 0; x < LW; x++) {   // 银河
        const d = Math.abs(y - (20 + x * 0.3)) / 1.04, v = 1 - d / 28 + 0.35 * K.n2(x * 0.06, y * 0.1), th = bay(x, y);
        if (v > 0.8 + th * 0.2) R.px(x, y, "#6e66a8"); else if (v > 0.5 + th * 0.25) R.px(x, y, "#3c3674"); else if (v > 0.18 + th * 0.3) R.px(x, y, "#201c4a");
        if (v > 0.55 && K.n2(x * 0.08 + 5, y * 0.16) > 0.5 && bay(x, y) < 0.7) R.px(x, y, "#1a1640");
      }
      starField(R, 260, 181, 165, "#f0f0ff", "#7a7aaa");
      for (let i = 0; i < 120; i++) { const x = Math.floor(M.hash(i, 184) * LW), y = Math.round(20 + x * 0.3 + (M.hash(i, 185) - 0.5) * 40); if (y < G) R.px(x, y, "#e8e8ff"); }
      ridge(R, 150, 12, 0.022, 13.3, "#120f24", "#2a2646");
      // 巨兽骨架：肋骨拱 + 脊椎 + 头骨
      const tops = [];
      for (let k = 0; k < 6; k++) {
        const rx = 160 + k * 24, H = 64 - k * 6;
        for (let t = 0; t <= 1; t += 0.01) { const x = Math.round(rx + 14 * (1 - Math.cos((t * Math.PI) / 2))), y = Math.round(G - 2 - H * Math.sin((t * Math.PI) / 2)); R.rect(x, y, 3, 1, RB[0]); R.px(x, y, RB[1]); R.px(x + 2, y, RB[2]); }
        tops.push([rx + 14, G - 2 - H]);
      }
      for (let k = 0; k < 5; k++) { const [x0, y0] = tops[k], [x1, y1] = tops[k + 1]; for (let x = x0; x <= x1; x++) { const y = Math.round(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)); R.rect(x, y - 1, 1, 4, RB[0]); R.px(x, y - 1, RB[1]); R.px(x, y + 2, RB[2]); if ((x - x0) % 5 === 0) { R.rect(x, y - 5, 2, 4, RB[0]); R.px(x, y - 5, RB[1]); } } }
      line(R, 150, G - 60, tops[0][0], tops[0][1], RB[0], 3); line(R, 150, G - 61, tops[0][0], tops[0][1] - 1, RB[1], 1);
      // 头骨（朝右）
      const sx = 340, sy = 124;
      R.disc(sx, sy, 15, RB[0]); for (let y = -15; y <= 15; y++) for (let x = -15; x <= 15; x++) if (x * x + y * y <= 225 && x + y < -12) R.px(sx + x, sy + y, RB[1]);
      R.poly([[sx + 6, sy - 6], [sx + 40, sy + 2], [sx + 42, sy + 8], [sx + 8, sy + 12]], RB[0]); R.poly([[sx + 6, sy - 6], [sx + 40, sy + 2], [sx + 38, sy + 3], [sx + 8, sy - 3]], RB[1]);
      R.poly([[sx - 4, sy + 14], [sx + 36, sy + 14], [sx + 40, sy + 20], [sx - 2, sy + 22]], RB[2]); R.rect(sx - 4, sy + 14, 40, 1, RB[0]);
      for (let x = sx + 10; x < sx + 38; x += 4) { R.rect(x, sy + 10, 2, 3, RB[1]); R.rect(x + 1, sy + 14, 2, 2, RB[1]); }
      R.disc(sx + 4, sy - 1, 4, RB[3]); R.disc(sx + 3, sy - 2, 2, "#0a0816");
      R.disc(sx + 30, sy + 3, 1, RB[3]);
      for (let s = 0; s < 26; s++) { const x = Math.round(sx - 6 - s * 0.8), y = Math.round(sy - 12 - Math.sin(s * 0.1) * s * 0.9); R.rect(x, y, 3, 2, RB[0]); R.px(x, y, RB[1]); }
      R.dith(sx - 15, sy, 30, 16, null, RB[2], 0.35);
      // 地面：碎石板
      R.rect(0, G, LW, LH - G, "#24223a");
      const rows = [G, 172, 177, 183, 190, 198, 207, LH];
      for (let r = 0; r < rows.length - 1; r++) {
        R.rect(0, rows[r], LW, rows[r + 1] - rows[r], r % 2 ? "#2c2a44" : "#282640"); R.rect(0, rows[r], LW, 1, "#16142a"); R.rect(0, rows[r] + 1, LW, 1, "#4a4868");
        for (let i = -12; i <= 12; i++) {
          const bx = 192 + (i + (r % 2) * 0.5) * 30, xa = Math.round(192 + ((bx - 192) * (rows[r] - 120)) / (LH - 120)), xb = Math.round(192 + ((bx + 30 - 192) * (rows[r] - 120)) / (LH - 120));
          for (let y = rows[r] + 1; y < rows[r + 1]; y++) R.px(Math.round(192 + ((bx - 192) * (y - 120)) / (LH - 120)), y, "#16142a");
          if (M.hash(i + 20, r) < 0.14) R.rect(xa + 2, rows[r] + 2, Math.max(1, xb - xa - 3), rows[r + 1] - rows[r] - 2, "#121022");
        }
      }
      for (let k = 0; k < 14; k++) { let x = Math.floor(M.hash(k, 186) * LW); for (let y = G + 2; y < G + 8 + M.hash(k, 187) * 30 && y < LH; y++) { x += M.hash(k, y) < 0.4 ? 1 : M.hash(k, y) > 0.8 ? -1 : 0; R.px(x, y, "#100e20"); } }
      for (let x = 0; x < LW; x++) if (h2(x, 188) < 0.18) { const y = G + 1 + Math.floor(h2(x, 189) * 44); R.rect(x, y - 2, 1, 2, h2(x, 190) < 0.5 ? "#2a3e3e" : "#3e5a54"); }
      // 柱子
      const cc = ["#4a4862", "#88849e", "#24223a", "#3c3a54"];
      column(R, 26, 11, 54, G + 2, false, cc); column(R, 66, 10, 96, G + 2, true, cc); column(R, 120, 8, 124, G + 4, true, cc); column(R, 290, 9, 110, G + 3, true, cc);
      R.poly([[18, 48], [56, 48], [64, 60], [58, 64], [18, 53]], cc[0]); R.rect(18, 48, 38, 1, cc[1]); R.poly([[18, 53], [58, 64], [56, 64], [18, 55]], cc[2]);
      // 倒下的柱段 + 碎石
      R.rect(196, 176, 38, 10, cc[0]); R.rect(196, 176, 38, 1, cc[1]); R.rect(196, 185, 38, 1, cc[2]); for (let y = 178; y < 185; y += 3) R.rect(197, y, 36, 1, cc[3]);
      R.rect(233, 176, 4, 10, cc[2]); R.rect(234, 177, 2, 8, cc[3]); R.rect(196, 177, 1, 8, cc[1]);
      for (let k = 0; k < 18; k++) R.dith(200 + k, 186, 38, 2, null, "#121022", 0.5);
      for (const [rx, ry, rw] of [[90, 186, 6], [150, 196, 4], [256, 190, 7], [330, 202, 5], [44, 200, 5], [360, 180, 6]]) { R.rect(rx, ry, rw, 3, cc[0]); R.rect(rx, ry, rw - 1, 1, cc[1]); R.rect(rx + rw - 1, ry + 1, 1, 2, cc[2]); }
    },
    anim(g, lt) {
      twinkle(g, lt, 44, 191, 150);
      const Pd = 4.6, ci = Math.floor(lt / Pd), u = (lt - ci * Pd) / Pd;
      if (u < 0.16) {      // 流星
        const p = u / 0.16, sx = 150 + M.hash(ci, 192) * 210, sy = 8 + M.hash(ci, 193) * 46, hx = sx - p * 80, hy = sy + p * 34;
        for (let s = 0; s < 14; s++) { g.globalAlpha = (1 - s / 14) * Math.sin(Math.PI * p); P(g, hx + s * 2.3, hy - s, 1, 1, s < 2 ? "#ffffff" : "#b8c4ff"); }
        g.globalAlpha = 1;
      }
      for (let i = 0; i < 26; i++) {    // 蓝色浮光
        const v = M.cyc(lt * 0.05 + M.hash(i, 194), 1), x = M.hash(i, 195) * 384 + Math.sin(lt * 0.5 + i) * 6, y = 176 - v * 120;
        const a = Math.sin(Math.PI * v); if (a < 0.15) continue;
        g.globalAlpha = 0.3 * a; P(g, x - 1, y - 1, 3, 3, "#6a8ae8"); g.globalAlpha = 0.9 * a; P(g, x, y, 1, 1, "#d8e4ff");
      }
      g.globalAlpha = 1;
    },
  });

  /* ================= 魂殿虚空（魂殿殿主） =================
     紫黑空间、星云、浮空碎岛，几道发光的空间裂缝；人站在一块浮空黑曜石台上（台下还是虚空）。
     info：stand 脚底 y=930；cracks 每道裂缝的中点 [[x, y]]（世界像素，可挂光效）。 o：{ rift 0..2 裂缝亮度倍数（默认 1） } */
  function crackPath(x, y, ang, len, seed) { const pts = []; for (let s = 0; s < len; s++) { const a = ang + (M.hash(seed, s) - 0.5) * 1.2; x += Math.cos(a) * 1.3; y += Math.sin(a) * 1.3; pts.push([Math.round(x), Math.round(y)]); } return pts; }
  const VCR = [crackPath(150, -2, 1.15, 100, 7), crackPath(338, -2, 1.95, 76, 9), crackPath(-2, 44, 0.45, 60, 10), crackPath(236, 118, -0.2, 34, 11)].map((p) => p.filter(([, y]) => y < 172));
  const VD = { top: 174, front: 192 };
  B.def("void", {
    world: [1920, 1080], light: { col: "#a868e8", a: 0.18 },
    info: { stand: 930, cracks: VCR.map((p) => [p[p.length >> 1][0] * PX, p[p.length >> 1][1] * PX]) },
    build(R) {
      const LW = R.w, LH = R.h;
      R.vgrad(0, 0, LW, LH, ["#05020a", "#0a0414", "#11061e", "#180a28", "#1e0c30", "#160822", "#0c0414"]);
      for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {   // 星云
        const v = 0.6 * K.n2(x * 0.018 + Math.sin(y * 0.02) * 1.5, y * 0.03) + 0.4 * K.n2(x * 0.05 + 9, y * 0.06 + 4), th = (bay(x, y) - 0.5) * 0.14;
        if (v + th > 0.58) R.px(x, y, "#7a3496"); else if (v + th > 0.42) R.px(x, y, "#4e1c6a"); else if (v + th > 0.24) R.px(x, y, "#2e1044"); else if (v + th > 0.12 && bay(x, y) < 0.5) R.px(x, y, "#220c36");
      }
      starField(R, 150, 251, 170, "#f4e0ff", "#7a5a9a");
      // 浮空碎岛
      for (const [cx, cy, w] of [[52, 62, 18], [318, 44, 26], [212, 96, 10], [356, 118, 14], [110, 126, 8]]) {
        for (let x = cx - w; x <= cx + w; x++) {
          const dpt = Math.max(3, Math.round((w - Math.abs(x - cx)) * 1.5 + 4 * K.n1(x * 0.3 + cx)));
          R.rect(x, cy + 2, 1, dpt, "#2a1c3a"); if (x > cx) R.dith(x, cy + 2, 1, dpt, null, "#140a20", 0.55); else R.rect(x, cy + 2, 1, Math.max(1, dpt >> 2), "#4a3466"); if (h2(x, cy) < 0.2) R.px(x, cy + 2 + Math.floor(dpt / 2), "#3a2a52");
        }
        R.rect(cx - w, cy - 1, 2 * w + 1, 3, "#3e2a58"); R.rect(cx - w, cy - 1, Math.round(w * 1.2), 1, "#a07ac8"); R.rect(cx - w, cy, 1, 2, "#7a58a0"); R.rect(cx + w - 2, cy, 3, 2, "#24163a");
      }
      // 空间裂缝
      for (const pts of VCR) for (const [x, y] of pts) for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (Math.abs(dx) + Math.abs(dy) <= 3 && bay(x + dx, y + dy) < 0.45) R.px(x + dx, y + dy, "#3a1250");
      for (const pts of VCR) for (const [x, y] of pts) { R.px(x - 1, y, "#a03ac8"); R.px(x + 1, y, "#a03ac8"); R.px(x, y - 1, "#a03ac8"); R.px(x, y + 1, "#a03ac8"); }
      for (const pts of VCR) pts.forEach(([x, y], j) => { const hw = Math.round(2.4 * Math.sin((Math.PI * (j + 1)) / (pts.length + 1))); for (let d = -hw - 1; d <= hw + 1; d++) R.px(x + d, y, Math.abs(d) > hw ? "#c060e8" : d === -hw ? "#ffffff" : "#ffd0ff"); if (hw > 1) R.px(x, y, "#2a0a3a"); });
      // 浮空黑曜石台
      R.rect(0, VD.top, LW, VD.front - VD.top, "#1e1428");
      R.rect(0, VD.top, LW, 1, "#9a6ac8"); R.rect(0, VD.top + 1, LW, 1, "#4a2e66");
      const rows = [VD.top + 1, 177, 181, 186, VD.front];
      for (let r = 0; r < rows.length - 1; r++) { R.rect(0, rows[r], LW, 1, "#2e1e3e"); for (let i = -12; i <= 12; i++) { const bx = 192 + (i + (r % 2) * 0.5) * 34; for (let y = rows[r] + 1; y < rows[r + 1]; y++) R.px(Math.round(192 + ((bx - 192) * (y - 150)) / (VD.front - 150)), y, "#2a1a3a"); } }
      for (let a = 0; a < 6.283; a += 0.01) { const x = Math.round(192 + Math.cos(a) * 92), y = Math.round(184 + Math.sin(a) * 6); R.px(x, y, "#6a2a8a"); if (bay(x, y + 1) < 0.5) R.px(x, y + 1, "#4a1e66"); }
      for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283, x = Math.round(192 + Math.cos(a) * 80), y = Math.round(184 + Math.sin(a) * 5); R.rect(x - 1, y, 3, 1, "#8a3aa8"); }
      R.rect(0, VD.front, LW, 1, "#6a4a8a"); R.rect(0, VD.front + 1, LW, 7, "#120a1a"); R.dith(0, VD.front + 1, LW, 3, null, "#2a1a3a", 0.4);
      for (let x = 0; x < LW; x++) { const b = VD.front + 8 + Math.round(6 * Math.abs(K.n1(x * 0.12)) + 6 * Math.abs(K.n1(x * 0.37 + 3))); R.rect(x, VD.front + 8, 1, b - VD.front - 8, "#0c0612"); if (h2(x, 252) < 0.1) R.px(x, b - 1, "#3a1e52"); }
    },
    anim(g, lt, o) {
      const k = o.rift === undefined ? 1 : o.rift;
      VCR.forEach((pts, ci) => pts.forEach(([x, y], j) => {      // 裂缝里的光沿着走
        const br = 0.5 + 0.5 * Math.sin(lt * 3 - j * 0.18 + ci * 1.7);
        if (br > 0.7) { g.globalAlpha = Math.min(1, (br - 0.7) * 3 * k); P(g, x, y, 1, 1, "#ffffff"); g.globalAlpha = Math.min(1, (br - 0.7) * 1.5 * k); P(g, x - 1, y, 3, 1, "#e070ff"); P(g, x, y - 1, 1, 3, "#e070ff"); }
      }));
      for (let i = 0; i < 40; i++) {     // 被吸进裂缝的碎光
        const pts = VCR[i % VCR.length], c = pts[Math.floor(M.hash(i, 253) * pts.length)], u = M.cyc(lt * 0.3 + M.hash(i, 254), 1), a = M.hash(i, 255) * 6.283, r = 26 * (1 - u);
        g.globalAlpha = 0.8 * Math.sin(Math.PI * u); P(g, c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, 1, 1, "#d8a0ff");
      }
      for (let i = 0; i < 20; i++) {     // 台边往上飘的紫烬
        const u = M.cyc(lt * 0.1 + M.hash(i, 256), 1), x = M.hash(i, 257) * 384 + Math.sin(lt + i) * 3, y = VD.top - u * 60;
        g.globalAlpha = 0.6 * Math.sin(Math.PI * u); P(g, x, y, 1, 1, "#a060d8");
      }
      g.globalAlpha = 1;
    },
    hd(ctx, lt, o) {
      const k = o.rift === undefined ? 1 : o.rift;
      VCR.forEach((pts, ci) => { for (let j = 0; j < pts.length; j += 10) window.FX.glow(ctx, (pts[j][0] + 0.5) * PX, (pts[j][1] + 0.5) * PX, 80, "#c050ff", 0.12 * k * (0.7 + 0.3 * Math.sin(lt * 3 - j * 0.18 + ci * 1.7))); });
    },
  });

  /* ================= 龙岛（北龙王） =================
     乌云压顶、海面、远处一座「龙骨山」（山脊是龙脊椎骨刺、侧面肋骨、山顶龙头骨），近处礁石岸；自动闪电（约每 3.7 s 一次）。
     o：{ bolt 0..1 手动闪电强度（给了就不再自动闪，配合音效卡点）, boltSeed 换闪电形状（整数） }
     info：stand 礁岸脚底 y=910；sea 海平线 y=730；mountain 山顶 [x, y]；skull 龙头骨中心 [x, y]。 */
  const DI = { P: 3.7, sea: 146, G: 178 };
  const diProf = (x) => Math.round(148 - 104 * Math.exp(-(((x - 292) / 56) ** 2)) - 14 * Math.exp(-(((x - 210) / 24) ** 2)) + 3 * K.n1(x * 0.15));
  function boltPts(ci) {
    const pts = []; let x = 140 + M.hash(ci, 261) * 200, y = 0;
    const tx = x + (M.hash(ci, 262) - 0.5) * 80, ty = 96 + M.hash(ci, 263) * 44;
    for (let s = 0; y < ty && s < 80; s++) { y += 2 + M.hash(ci, s + 300) * 3; x += (tx - x) * 0.08 + (M.hash(ci, s + 500) - 0.5) * 7; pts.push([Math.round(x), Math.round(y)]); }
    return pts;
  }
  const diFlash = (lt, o) => {
    if (o.bolt !== undefined) return [K.clamp(o.bolt, 0, 1), o.boltSeed || 0];
    const ci = Math.floor(lt / DI.P), u = lt - ci * DI.P;
    return [u < 0.08 ? 1 : u < 0.14 ? 0.3 : u < 0.22 ? 0.85 : u < 0.4 ? Math.max(0, 0.85 - (u - 0.22) * 4.7) : 0, ci];
  };
  let diLight = { col: "#8aa2c0", a: 0.15 };
  B.def("dragon_isle", {
    world: [1920, 1080],
    get light() { return diLight; },
    info: { stand: 910, sea: DI.sea * PX, mountain: [292 * PX, diProf(292) * PX], skull: [280 * PX, 48 * PX] },
    build(R) {
      const LW = R.w, LH = R.h, G = DI.G, S = DI.sea;
      R.vgrad(0, 0, LW, S, ["#07090e", "#0c1118", "#121a22", "#18222c", "#1e2a34", "#26343e", "#2e3e48"]);
      cloudBand(R, -6, 76, ["#090c11", "#151b23", "#3e4a56"], 0.025, 5, 1.3);
      cloudBand(R, 46, 48, ["#10151c", "#1e2630", "#4a5662"], 0.04, 11, 1.0);
      for (let y = 128; y < S; y++) for (let x = 0; x < LW; x++) if (bay(x, y) < 0.5 * ((y - 128) / 18)) R.px(x, y, "#3a4a54");
      // 海
      R.vgrad(0, S, LW, LH - S, ["#2a3e46", "#1e3038", "#16262e", "#101e26", "#0c1820"]);
      R.rect(0, S, LW, 1, "#5a7078");
      for (let y = S + 2; y < LH; y += 3) for (let i = 0; i < 14; i++) { const x = Math.floor(M.hash(i, y) * LW), len = 2 + Math.floor((y - S) / 10); R.rect(x, y, len, 1, "#3a565e"); }
      // 海中石柱
      R.poly([[34, S + 2], [40, 118], [48, 108], [56, 112], [64, 130], [70, S + 2]], "#141a1e"); R.poly([[34, S + 2], [40, 118], [48, 108], [44, 120], [40, S + 2]], "#3a464e");
      R.poly([[94, S + 2], [100, 134], [106, 130], [112, S + 2]], "#121618"); line(R, 100, 134, 106, 130, "#3a464e");
      // 龙骨山
      let prev = 150;
      for (let x = 150; x < LW; x++) { const y = diProf(x); R.rect(x, y, 1, S + 1 - y, "#14181c"); if (y < prev) R.rect(x, y, 1, 3, "#3e464e"); else R.px(x, y, "#2a3036"); if (x > 292) R.dith(x, y + 2, 1, S - y - 2, null, "#0c1014", 0.35); prev = y; }
      for (let k = 0; k < 10; k++) { const yy = 70 + k * 8; for (let x = 160; x < LW; x++) if (diProf(x) < yy - 2) { const v = K.n1(x * 0.09 + k * 2); if (v > 0.3) R.px(x, yy, "#0c1014"); else if (v < -0.4 && x < 292) R.px(x, yy - 1, "#262c32"); } }
      for (let y = 40; y < S; y++) for (let x = 160; x < LW; x++) if (y > diProf(x) + 2 && h2(x, y) < 0.03) R.px(x, y, x < 292 ? "#2e353c" : "#0a0d10");
      const BN = ["#a8a292", "#dcd6c4", "#5e5a4e", "#34322c"];
      for (let k = 0; k < 6; k++) {          // 肋骨（左侧山坡）
        const xr = 226 + k * 11, yr = diProf(xr);
        for (let t = 0; t <= 1; t += 0.03) { const x = Math.round(xr - 16 * Math.sin((t * Math.PI) / 2) - k), y = Math.round(yr + 2 + 34 * t); if (y > S) break; R.rect(x, y, 2, 1, BN[0]); R.px(x, y, BN[1]); R.px(x + 2, y, BN[2]); }
      }
      for (let x = 196; x < 372; x += 5) {   // 脊椎骨刺
        if (x > 270 && x < 306) continue;
        const y = diProf(x), h = 4 + Math.round(5 * Math.sin(((x - 196) / 176) * Math.PI));
        R.rect(x - 1, y - 2, 3, 3, BN[0]); R.px(x - 1, y - 2, BN[1]);
        for (let s = 0; s < h; s++) { R.px(x + Math.floor(s / 3), y - 3 - s, BN[0]); if (s < h - 1) R.px(x + Math.floor(s / 3) - 1, y - 3 - s, BN[1]); }
      }
      // 山顶龙头骨（朝左）
      const kx = 296, ky = diProf(292) + 4;
      R.disc(kx, ky, 9, BN[0]); for (let y = -9; y <= 9; y++) for (let x = -9; x <= 9; x++) if (x * x + y * y <= 81 && x + y < -7) R.px(kx + x, ky + y, BN[1]);
      R.poly([[kx - 6, ky - 5], [kx - 34, ky + 2], [kx - 36, ky + 7], [kx - 4, ky + 7]], BN[0]); R.poly([[kx - 6, ky - 5], [kx - 34, ky + 2], [kx - 32, ky + 3], [kx - 6, ky - 2]], BN[1]);
      R.poly([[kx - 34, ky + 9], [kx - 4, ky + 9], [kx, ky + 13], [kx - 30, ky + 12]], BN[2]);
      for (let x = kx - 32; x < kx - 6; x += 3) { R.px(x, ky + 8, BN[1]); R.px(x + 1, ky + 9, BN[1]); }
      R.disc(kx - 2, ky - 1, 2, "#0a0606"); R.px(kx - 2, ky - 1, "#c02a2a");
      R.dith(kx - 9, ky, 18, 10, null, BN[2], 0.35);
      for (const [hx, hy, len, dy] of [[kx + 2, ky - 8, 22, 0.75], [kx + 6, ky - 6, 26, 0.4]]) for (let s = 0; s < len; s++) { const x = hx + s, y = Math.round(hy - s * dy + s * s * 0.012); R.rect(x, y, 2, 2 - (s > len * 0.6 ? 1 : 0), BN[0]); R.px(x, y, BN[1]); }
      R.rect(150, S - 1, LW - 150, 1, "#7a9aa0");
      // 近处礁岸
      const lip = []; for (let x = 0; x < LW; x++) lip.push(G + Math.round(2 * K.n1(x * 0.1 + 4)) - (x > 330 ? Math.round((x - 330) * 0.3) : 0));
      for (let x = 0; x < LW; x++) { R.rect(x, lip[x], 1, LH - lip[x], "#1a2024"); R.px(x, lip[x], "#7a8a90"); R.px(x, lip[x] + 1, "#4a5a60"); if (h2(x, 264) < 0.5) R.px(x, lip[x] + 2, "#2e383e"); }
      for (let k = 0; k < 6; k++) { const yy = G + 8 + k * 6; for (let x = 0; x < LW; x++) { const v = K.n1(x * 0.07 + k * 3.1); if (v > 0.25) R.px(x, yy, "#11161a"); else if (v > 0) R.px(x, yy - 1, "#2a3238"); } }
      for (const [px, py, rx] of [[90, 192, 16], [200, 200, 22], [300, 194, 12]]) for (let y = -2; y <= 2; y++) { const hw = Math.round(rx * Math.sqrt(1 - (y / 3) ** 2)); R.rect(px - hw, py + y, hw * 2, 1, y < 0 ? "#3a5a62" : "#2a4048"); if (y === -2) R.rect(px - hw, py + y, hw, 1, "#6a8a90"); }
      for (const [rx, rw] of [[40, 9], [160, 6], [250, 11]]) { R.rect(rx, G - 4, rw, 4, "#2a3238"); R.rect(rx + 1, G - 5, rw - 3, 1, "#2a3238"); R.rect(rx + 1, G - 5, rw - 4, 1, "#8a9aa0"); R.rect(rx + rw - 1, G - 4, 1, 4, "#0e1214"); }
    },
    anim(g, lt, o) {
      const [k, ci] = diFlash(lt, o), S = DI.sea;
      diLight = mixLight({ col: "#8aa2c0", a: 0.15 }, { col: "#e0e8ff", a: 0.32 }, k);
      for (let y = 0; y < 44; y++) for (let x = 0; x < 384; x++) {   // 低云漂
        const v = K.n2((x - lt * 5) * 0.03, y * 0.08 + 3);
        if (v > 0.2 && bay(x, y) < (v - 0.2) * 1.6 * (1 - y / 44)) { g.globalAlpha = 0.6; P(g, x, y, 1, 1, "#0a0e14"); }
      }
      g.globalAlpha = 1;
      for (let y = S + 2; y < DI.G + 4; y += 2) for (let i = 0; i < 8; i++) {   // 浪
        const x = (((M.hash(i, y + 900) * 384 + lt * (4 + (y - S) * 0.3)) % 384) + 384) % 384;
        P(g, x, y, 2 + ((y - S) >> 3), 1, "#4a6a72");
      }
      for (let x = 0; x < 384; x++) { const v = K.n1((x + lt * 12) * 0.08); if (v > 0.3) { g.globalAlpha = 0.7; P(g, x, DI.G - 1 - (x > 330 ? Math.round((x - 330) * 0.3) : 0) + Math.round(Math.sin(lt * 3 + x * 0.2)), 1, 1, "#c8d8dc"); } }
      for (let i = 0; i < 6; i++) {      // 右侧礁石溅浪
        const u = M.cyc(lt * 0.6 + i / 6, 1), x = 344 + i * 7 + u * 4, y = 162 - Math.sin(Math.PI * u) * 14;
        g.globalAlpha = 0.8 * (1 - u); P(g, x, y, 2, 2, "#dce8ec");
      }
      for (let i = 0; i < 110; i++) {    // 斜雨
        const y = (((M.hash(i, 271) * 230 + lt * 170) % 230) + 230) % 230 - 10, x = (((M.hash(i, 272) * 440 - y * 0.35) % 440) + 440) % 440 - 30;
        g.globalAlpha = 0.3; P(g, x, y, 1, 3, "#7a8a98");
      }
      g.globalAlpha = 1;
      if (k > 0.25) {                    // 闪电
        const pts = boltPts(ci);
        g.globalAlpha = k;
        for (let s = 1; s < pts.length; s++) { const [x0, y0] = pts[s - 1], [x1, y1] = pts[s], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let q = 0; q <= n; q++) { const x = Math.round(x0 + ((x1 - x0) * q) / n), y = Math.round(y0 + ((y1 - y0) * q) / n); P(g, x - 1, y, 3, 1, "#8aa8ff"); P(g, x, y, 1, 1, "#ffffff"); } }
        const b0 = pts[pts.length >> 2] || [0, 0]; let bx = b0[0], by = b0[1];
        for (let s = 0; s < 14; s++) { bx += 1 + (M.hash(ci, s + 700) - 0.3) * 3; by += 2; P(g, bx, by, 1, 1, "#c8d8ff"); }
        g.globalAlpha = 1;
      }
    },
    hd(ctx, lt, o) {
      const [k, ci] = diFlash(lt, o);
      if (k <= 0) return;
      ctx.fillStyle = "rgba(200,215,255," + 0.16 * k + ")"; ctx.fillRect(0, 0, 1920, 1080);
      if (k > 0.25) { const pts = boltPts(ci), e = pts[pts.length - 1] || [0, 0]; window.FX.glow(ctx, e[0] * PX, e[1] * PX, 260, "#a8c0ff", 0.6 * k); window.FX.glow(ctx, pts[0][0] * PX, 20, 340, "#a8c0ff", 0.4 * k); }
    },
  });
})();
