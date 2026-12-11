/* 没有药老 · 高清光效 FX（场景作者只读）。全部是 t 的纯函数，粒子用确定性 hash。
   坐标都是 ctx 当前坐标（场景 draw 里是世界坐标，ui 里是屏幕坐标）。 */
(function () {
  "use strict";
  const K = window.K, M = window.M, W = M.W, H = M.H;
  const FX = (window.FX = {});
  const rgb = (hex) => { const v = parseInt(hex.slice(1), 16); return [v >> 16, (v >> 8) & 255, v & 255]; };
  const rgba = (hex, a) => { const c = rgb(hex); return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + Math.max(0, a) + ")"; };
  FX.rgba = rgba;

  /* FX.glow(ctx, x, y, r, col='#8FF0FF', a=1)  圆形辉光（叠加） */
  FX.glow = function (ctx, x, y, r, col, a) {
    a = a === undefined ? 1 : a; if (a <= 0 || r <= 0) return;
    col = col || "#8FF0FF";
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba("#FFFFFF", 0.9 * a)); g.addColorStop(0.18, rgba(col, 0.7 * a));
    g.addColorStop(0.5, rgba(col, 0.22 * a)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    ctx.restore();
  };

  // 手画感火舌：沿一条中线，两侧边缘带噪声抖动，尖端收细
  function tongue(ctx, x, y, len, wid, ang, t, seed) {
    const n = 14, L = [], R = [];
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const bend = Math.sin(u * 3.1 + t * 7 + seed) * len * 0.08 * u;
      const cx = x + ca * len * u - sa * bend, cy = y + sa * len * u + ca * bend;
      const w = wid * (0.35 + 0.65 * Math.sin(Math.PI * Math.pow(u, 0.55))) * (1 - u) * 1.25 * (0.8 + 0.2 * Math.sin(u * 9 + t * 11 + seed * 3));   // 根部有底、腰部最胖、尖端收细
      const j = 1 + 0.18 * K.n1(seed * 7 + u * 6 + t * 5);
      L.push([cx - sa * w * j, cy + ca * w * j]); R.push([cx + sa * w / j, cy - ca * w / j]);
    }
    ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < L.length; i++) ctx.lineTo(L[i][0], L[i][1]);
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath(); ctx.fill();
  }
  FX.tongue = tongue;

  /* FX.qi(ctx, x, y, s, t, { dir=1, col='#8FF0FF', n=5 })  掌心斗气：光核 + 往 dir 方向飘的火舌。s 0..1 强度 */
  FX.qi = function (ctx, x, y, s, t, o) {
    if (s <= 0) return; o = o || {};
    const dir = o.dir === undefined ? 1 : o.dir, col = o.col || "#8FF0FF", n = o.n || 5;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    FX.glow(ctx, x, y, 130 * s, col, s);
    for (let i = 0; i < n; i++) {
      const ang = (dir > 0 ? 0 : Math.PI) + (i - (n - 1) / 2) * 0.3 + 0.08 * Math.sin(t * 9 + i * 1.7);
      const len = (110 + 40 * Math.sin(t * 13 + i * 2.3)) * s, wid = (24 - Math.abs(i - (n - 1) / 2) * 5) * s;
      ctx.fillStyle = rgba(col, 0.45 * s); tongue(ctx, x, y, len, wid, ang, t, i * 1.3);
      ctx.fillStyle = rgba("#FFFFFF", 0.5 * s); tongue(ctx, x, y, len * 0.55, wid * 0.45, ang, t, i * 1.3 + 0.5);
    }
    ctx.restore();
  };

  /* FX.aura(ctx, cx, footY, h, t, { s=1, col, w })  全身斗气光焰：沿身体椭圆往上窜的火舌。h 人物高度（像素） */
  FX.aura = function (ctx, cx, footY, h, t, o) {
    o = o || {}; const s = o.s === undefined ? 1 : o.s; if (s <= 0) return;
    const col = o.col || "#8FF0FF", w = o.w || h * 0.34, cy = footY - h * 0.48;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(cx, cy, h * 0.1, cx, cy, h * 0.75);
    g.addColorStop(0, rgba(col, 0.28 * s)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.fillRect(cx - h, cy - h, 2 * h, 2 * h);
    const N = 20;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2 + 0.2;
      const bx = cx + Math.cos(a) * w * 0.95, by = cy + Math.sin(a) * h * 0.46;
      const up = -Math.PI / 2 + Math.cos(a) * 0.35;
      const fl = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * (6 + (i % 3)) + i * 2.1));
      const len = h * (0.22 + 0.18 * (by < cy ? 1 : 0.4)) * fl * s;
      ctx.fillStyle = rgba(col, 0.32 * s); tongue(ctx, bx, by, len, h * 0.07 * s, up, t, i * 1.7);
      ctx.fillStyle = rgba("#E8FFFF", 0.3 * s); tongue(ctx, bx, by, len * 0.55, h * 0.03 * s, up, t, i * 1.7 + 0.4);
    }
    ctx.restore();
  };

  /* FX.rings(ctx, x, y, t, { s=1, col, period=1.2, n=3, rx=180, ry=50 })  打坐时一圈圈外扩的光环 */
  FX.rings = function (ctx, x, y, t, o) {
    o = o || {}; const s = o.s === undefined ? 1 : o.s; if (s <= 0) return;
    const col = o.col || "#8FF0FF", per = o.period || 1.2, n = o.n || 3, rx = o.rx || 180, ry = o.ry || 50;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (let k = 0; k < n; k++) {
      const u = M.cyc(t + (k * per) / n, per);
      ctx.strokeStyle = rgba(col, 0.75 * s * (1 - u)); ctx.lineWidth = (10 * (1 - u) + 2) * s;
      ctx.beginPath(); ctx.ellipse(x, y, rx * (0.3 + u), ry * (0.3 + u), 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  };

  /* FX.shockwave(ctx, x, y, u, { col, r=320, dir=0, squash=0.45 })  冲击波：u 0..1 进度；dir≠0 时往该方向偏移 */
  FX.shockwave = function (ctx, x, y, u, o) {
    if (u <= 0 || u >= 1) return; o = o || {};
    const col = o.col || "#AEEFFF", r = o.r || 320, dir = o.dir || 0, sq = o.squash || 0.45;
    const e = K.e3out(u);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = rgba(col, 0.85 * (1 - u)); ctx.lineWidth = 18 * (1 - u) + 2;
    ctx.beginPath(); ctx.ellipse(x + dir * r * 0.6 * e, y, r * e * (dir ? sq : 1), r * e * (dir ? 1 : sq), 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = rgba("#FFFFFF", 0.6 * (1 - u)); ctx.lineWidth = 4;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.3, r0 = r * e * 0.6, r1 = r * e * (0.85 + 0.3 * M.hash(i, 7));
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.7); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.7); ctx.stroke();
    }
    ctx.restore();
  };

  /* FX.burst(ctx, x, y, u, { col, r=200, n=10 })  命中闪光：白色星芒 + 短线 */
  FX.burst = function (ctx, x, y, u, o) {
    if (u <= 0 || u >= 1) return; o = o || {};
    const col = o.col || "#FFF1C0", r = (o.r || 200) * (0.4 + 0.6 * K.e3out(u)), n = o.n || 10, a = 1 - u;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    FX.glow(ctx, x, y, r * 0.8, col, a);
    ctx.fillStyle = rgba("#FFFFFF", a);
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + M.hash(i, 3) * 0.4, len = r * (0.6 + 0.6 * M.hash(i, 5));
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(ang + 0.06) * len * 0.2, y + Math.sin(ang + 0.06) * len * 0.2);
      ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
      ctx.lineTo(x + Math.cos(ang - 0.06) * len * 0.2, y + Math.sin(ang - 0.06) * len * 0.2);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  };

  /* FX.shake(amp, hz=24)  屏幕震动：在场景 draw/ui 里调用，本帧生效（引擎合成时平移镜头，自动补一点放大防露边） */
  FX.shake = function (amp, hz) {
    if (!amp) return;
    const f = Math.floor(M.F.t * (hz || 24));
    M.F.shake[0] += (M.hash(f, 11) * 2 - 1) * amp;
    M.F.shake[1] += (M.hash(f, 23) * 2 - 1) * amp * 0.7;
  };
  FX.decay = (lt, t0, dur, amp) => (lt < t0 || lt > t0 + dur ? 0 : amp * Math.pow(1 - (lt - t0) / dur, 2));   // 震动包络

  /* FX.particles(ctx, t, { seed=1, n=40, x, y, w, h, vx=0, vy=-60, life=2.5, size=5, col, a=1, pixel=true, glow=false })
     确定性粒子：第 i 颗的出生相位、位置都由 hash(seed, i) 决定。pixel=true 时方块对齐 5 格（像素尘埃/火星）。 */
  FX.particles = function (ctx, t, o) {
    o = o || {};
    const seed = o.seed || 1, n = o.n || 40, x0 = o.x || 0, y0 = o.y || 0, w = o.w || W, h = o.h || H;
    const vx = o.vx || 0, vy = o.vy === undefined ? -60 : o.vy, life = o.life || 2.5, sz = o.size || 5;
    const col = o.col || "#FFE7A8", A = o.a === undefined ? 1 : o.a, px = o.pixel !== false;
    ctx.save();
    if (o.glow) ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < n; i++) {
      const ph = M.hash(seed, i * 3 + 1), u = K.frac(t / life + ph), k = Math.floor(t / life + ph);
      const bx = x0 + M.hash(seed + k * 17, i * 3 + 2) * w, by = y0 + M.hash(seed + k * 31, i * 3 + 3) * h;
      let x = bx + vx * u * life + Math.sin(t * 2 + i) * 6, y = by + vy * u * life;
      const a = A * Math.sin(Math.PI * u);
      if (a <= 0.01) continue;
      ctx.globalAlpha = a; ctx.fillStyle = col;
      if (px) { x = Math.round(x / 5) * 5; y = Math.round(y / 5) * 5; ctx.fillRect(x, y, sz, sz); }
      else { ctx.beginPath(); ctx.arc(x, y, sz / 2, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  };

  /* FX.speedLines(ctx, a, { cx, cy, col, n=36 })  集中线（屏幕坐标） */
  FX.speedLines = function (ctx, a, o) {
    if (a <= 0.02) return; o = o || {};
    const cx = o.cx === undefined ? W / 2 : o.cx, cy = o.cy === undefined ? H / 2 : o.cy, n = o.n || 36;
    ctx.save(); ctx.globalAlpha = Math.min(1, a) * 0.5; ctx.strokeStyle = o.col || "#FFF6E0";
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + M.hash(i, 9) * 0.15, r0 = (o.r0 || 330) + M.hash(i, 4) * (o.r0 ? o.r0 * 0.7 : 240);
      ctx.lineWidth = 2 + M.hash(i, 8) * 4;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); ctx.lineTo(cx + Math.cos(ang) * 1400, cy + Math.sin(ang) * 1400); ctx.stroke();
    }
    ctx.restore();
  };

  /* FX.scan(ctx, a, t)  倒带扫描线：细横线 + 一条往上滚的亮噪声带（屏幕坐标） */
  let scanPat = null;
  FX.scan = function (ctx, a, t) {
    if (a <= 0) return;
    if (!scanPat) {
      const c = M.mk(8, 6), g = c.getContext("2d");
      g.fillStyle = "rgba(0,0,0,0.38)"; g.fillRect(0, 0, 8, 2);
      g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(0, 3, 8, 1);
      scanPat = ctx.createPattern(c, "repeat");
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = a * 0.6; ctx.fillStyle = scanPat; ctx.fillRect(0, 0, W, H);
    const f = Math.floor(t * 30), by = H - ((t * 900) % (H + 200));
    ctx.globalAlpha = a;
    for (let yy = 0; yy < 70; yy += 5) for (let xx = 0; xx < W; xx += 10) {
      const hv = M.hash(xx * 7 + f, yy + by | 0);
      if (hv > 0.55) { ctx.fillStyle = "rgba(255,255,255," + (0.12 + 0.35 * (hv - 0.55)) + ")"; ctx.fillRect(xx, by + yy, 10, 3); }
    }
    ctx.restore();
  };

  /* FX.glitch(ctx, k, t, { rewind })  故障：横切错位 + RGB 分离 + 去饱和 + 扫描线；rewind=true 时左上角闪 ◀◀。
     在屏幕层（整帧合成之后）使用。引擎的 rewind 转场自动调用。 */
  let gA = null, gB = null;
  FX.glitch = function (ctx, k, t, o) {
    if (k <= 0) return; o = o || {};
    gA = gA || M.mk(W, H); gB = gB || M.mk(W, H);
    const a = gA.getContext("2d"), b = gB.getContext("2d"), f = Math.floor(t * 30);
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = "copy"; a.drawImage(ctx.canvas, 0, 0); a.globalCompositeOperation = "source-over";
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    // RGB 分离：红通道往左挪
    const dx = Math.round(6 + 18 * k);
    b.globalCompositeOperation = "copy"; b.drawImage(gA, 0, 0); b.globalCompositeOperation = "multiply"; b.fillStyle = "#FF0000"; b.fillRect(0, 0, W, H);
    b.globalCompositeOperation = "destination-in"; b.drawImage(gA, 0, 0); b.globalCompositeOperation = "source-over";
    ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "#00FFFF"; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter"; ctx.drawImage(gB, -dx, 0);
    ctx.globalCompositeOperation = "source-over";
    // 横切错位
    const nb = Math.round(5 + 12 * k);
    for (let j = 0; j < nb; j++) {
      const y = Math.floor(M.hash(f, j * 2) * H), hh = 6 + Math.floor(M.hash(f, j * 2 + 1) * 70);
      const sx = Math.round((M.hash(f + 3, j) - 0.5) * 200 * k);
      ctx.drawImage(gA, 0, y, W, hh, sx, y, W, hh);
    }
    // 去饱和 + 偏青
    ctx.globalAlpha = 0.55 * k; ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.12 * k; ctx.globalCompositeOperation = "screen"; ctx.fillStyle = "#3A7FA8"; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    ctx.restore();
    FX.scan(ctx, k, t);
    if (o.rewind && Math.floor(t * 4) % 2 === 0) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 8;
      for (const x0 of [80, 128]) { ctx.beginPath(); ctx.moveTo(x0 + 44, 70); ctx.lineTo(x0, 100); ctx.lineTo(x0 + 44, 130); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
  };

  /* FX.flash(ctx, a, col='#FFF8EC')  整屏闪（屏幕坐标） */
  FX.flash = function (ctx, a, col) {
    if (a <= 0) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = col || "#FFF8EC"; ctx.fillRect(0, 0, W, H); ctx.restore();
  };
})();
