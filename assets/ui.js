/* 没有药老 · 高清 UI 组件（场景作者只读）。通常在场景 ui(ctx, lt, t)（屏幕坐标）里调用；也可在 draw 里跟着镜头走。
   所有动画参数都是进度 u 或局部时间 lt，纯函数。 */
(function () {
  "use strict";
  const K = window.K, M = window.M, W = M.W, H = M.H;
  const UI = (window.UI = {});
  const rgba = (h, a) => window.FX.rgba(h, a);
  const pop = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.70158 * Math.pow(k - 1, 3) + 1.70158 * Math.pow(k - 1, 2));   // 回弹

  /* UI.text(ctx, s, x, y, { size=40, w=700, col, align='center', serif, stroke=8, glow, a }) 带描边的高清字 */
  UI.text = function (ctx, s, x, y, o) {
    o = o || {}; const a = o.a === undefined ? 1 : o.a; if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.font = (o.w || 700) + " " + (o.size || 40) + "px " + (o.serif ? K.SERIF : K.SANS);
    ctx.textAlign = o.align || "center"; ctx.textBaseline = o.base || "alphabetic";
    if (o.track) ctx.letterSpacing = o.track + "px";
    if (o.stroke !== 0) { ctx.lineJoin = "round"; ctx.lineWidth = o.stroke || 8; ctx.strokeStyle = o.strokeCol || "rgba(16,8,22,.92)"; ctx.strokeText(s, x, y); }
    if (o.glow) { ctx.shadowColor = o.glow; ctx.shadowBlur = (o.size || 40) * 0.5; }
    ctx.fillStyle = o.col || M.COL.bone; ctx.fillText(s, x, y);
    ctx.restore();
  };

  /* UI.title(ctx, lt, s, { y=200, t0=0, out, size=88 })  片名逐字弹出，lt≥out 起 0.4 s 退场 */
  UI.title = function (ctx, lt, s, o) {
    o = o || {}; const chars = Array.from(s), size = o.size || 88, y = o.y || 200, t0 = o.t0 || 0;
    const outA = o.out === undefined ? 1 : 1 - K.seg(lt, o.out, o.out + 0.4);
    if (outA <= 0) return;
    ctx.save(); ctx.font = "900 " + size + "px " + K.SERIF;
    const ws = chars.map((c) => ctx.measureText(c).width), tot = ws.reduce((p, q) => p + q, 0);
    let x = W / 2 - tot / 2;
    chars.forEach((c, i) => {
      const k = K.seg(lt, t0 + i * 0.03, t0 + i * 0.03 + 0.25);
      if (k > 0) {
        const sc = pop(k);
        ctx.save(); ctx.globalAlpha = Math.min(1, k * 3) * outA;
        ctx.translate(x + ws[i] / 2, y - size * 0.35); ctx.scale(sc, sc); ctx.translate(-(x + ws[i] / 2), -(y - size * 0.35));
        ctx.lineJoin = "round"; ctx.lineWidth = 12; ctx.strokeStyle = "rgba(16,8,22,.95)"; ctx.strokeText(c, x, y);
        ctx.shadowColor = "#FFB040"; ctx.shadowBlur = 30; ctx.fillStyle = M.COL.bone; ctx.fillText(c, x, y);
        ctx.restore();
      }
      x += ws[i];
    });
    ctx.restore();
  };

  function panel(ctx, x, y, w, h, o) {   // 像素风面板：深色描边、切角彩边、上亮下暗的底、内细线、四角小方钉
    o = o || {}; const b = o.border || M.COL.gold, c = 8;   // c = 切角大小
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    const notch = (x0, y0, w0, h0, k) => {   // 切角矩形（像素台阶）
      ctx.fillRect(x0 + k, y0, w0 - 2 * k, h0); ctx.fillRect(x0, y0 + k, w0, h0 - 2 * k);
      ctx.fillRect(x0 + k / 2, y0 + k / 2, w0 - k, h0 - k);
    };
    ctx.fillStyle = "#0B0610"; notch(x - 3, y - 3, w + 6, h + 6, c + 2);              // 外描边
    ctx.fillStyle = b; notch(x, y, w, h, c);                                          // 彩边
    ctx.fillStyle = rgba("#000000", 0.35); ctx.fillRect(x + c, y + h - 4, w - 2 * c, 4); ctx.fillRect(x + w - 4, y + c, 4, h - 2 * c);
    ctx.fillStyle = rgba("#FFFFFF", 0.35); ctx.fillRect(x + c, y, w - 2 * c, 2); ctx.fillRect(x, y + c, 2, h - 2 * c);
    const g = ctx.createLinearGradient(0, y + 6, 0, y + h - 6);
    const fill = o.fill || "rgba(24,14,32,.95)";
    g.addColorStop(0, fill); g.addColorStop(1, "rgba(10,6,16,.97)");
    ctx.fillStyle = g; notch(x + 6, y + 6, w - 12, h - 12, c - 2);                    // 底
    ctx.fillStyle = rgba(b, 0.10); ctx.fillRect(x + 6 + c, y + 6, w - 12 - 2 * c, Math.min(46, h * 0.22));   // 顶部一层彩色微光
    ctx.strokeStyle = rgba(b, 0.45); ctx.lineWidth = 2; ctx.strokeRect(x + 13, y + 13, w - 26, h - 26);     // 内细线
    ctx.fillStyle = b; [[x + 10, y + 10], [x + w - 16, y + 10], [x + 10, y + h - 16], [x + w - 16, y + h - 16]].forEach(([px, py]) => ctx.fillRect(px, py, 6, 6));
  }
  UI.panel = panel;

  /* UI.numCard(ctx, lt, t0, { big, unit, top, bottom, x=W/2, y=430, dur=2, col })
     数字卡：t0 起弹出，停留 dur 秒（上限 2 s，超了按 2 s），最后 0.25 s 缩回。自动适配字号，避免上下文字重叠。 */
  UI.numCard = function (ctx, lt, t0, o) {
    o = o || {}; const dur = Math.min(2, o.dur || 2);
    if (lt < t0 || lt > t0 + dur) return;
    const kin = K.seg(lt, t0, t0 + 0.22), kout = K.seg(lt, t0 + dur - 0.25, t0 + dur);
    const s = pop(kin) * (1 - K.e3in(kout)), a = Math.min(1, kin * 3) * (1 - kout);
    const x = o.x === undefined ? W / 2 : o.x, y = o.y === undefined ? 430 : o.y, w = o.w || 620, h = o.h || 340;
    const col = o.col || M.COL.gold;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    panel(ctx, -w / 2, -h / 2, w, h, { border: col });
    if (o.top) UI.text(ctx, o.top, 0, -h / 2 + 64, { size: 36, w: 700, stroke: 0 });
    let bigSz = Math.min(122, Math.round(h * 0.37));
    let unitSz = Math.round(bigSz * 0.44);
    const measurePair = () => {
      ctx.font = "900 " + bigSz + "px " + K.SERIF;
      const bw0 = ctx.measureText(o.big || "").width;
      ctx.font = "800 " + unitSz + "px " + K.SANS;
      const uw0 = o.unit ? ctx.measureText(o.unit).width + 14 : 0;
      return [bw0, uw0];
    };
    let [bw, uw] = measurePair();
    if (bw + uw > w - 84) {
      const sc = (w - 84) / (bw + uw);
      bigSz = Math.max(64, Math.floor(bigSz * sc));
      unitSz = Math.max(30, Math.floor(unitSz * sc));
      [bw, uw] = measurePair();
    }
    const midY = 34;
    UI.text(ctx, o.big || "", -uw / 2, midY, { size: bigSz, w: 900, serif: true, col, glow: rgba(col, 0.7), stroke: 8 });
    if (o.unit) UI.text(ctx, o.unit, bw / 2 - uw / 2 + 14, midY, { size: unitSz, w: 800, align: "left", stroke: 5 });
    if (o.bottom) {
      let botSz = 26;
      ctx.font = "500 " + botSz + "px " + K.SANS;
      const btw = ctx.measureText(o.bottom).width;
      if (btw > w - 64) botSz = Math.max(19, Math.floor(botSz * (w - 64) / btw));
      UI.text(ctx, o.bottom, 0, h / 2 - 34, { size: botSz, w: 500, col: M.COL.note, stroke: 0 });
    }
    ctx.restore();
  };

  /* UI.card(ctx, x, y, { title, sub, w=250, h=330, col, icon(ctx,w,h), a, rot, s })  卡片（中心点 x,y）
     icon 可选：在卡片上半部画图标（坐标原点是卡片中心）。 */
  UI.card = function (ctx, x, y, o) {
    o = o || {}; const w = o.w || 250, h = o.h || 330, col = o.col || M.COL.gold;
    const a = o.a === undefined ? 1 : o.a; if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.s) ctx.scale(o.s, o.s);
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(-w / 2 + 12, -h / 2 + 14, w, h);       // 投影朝右下
    panel(ctx, -w / 2, -h / 2, w, h, { border: col, fill: "rgba(38,24,46,.96)" });
    const g = ctx.createRadialGradient(0, -h * 0.12, 10, 0, -h * 0.12, w * 0.6);
    g.addColorStop(0, rgba(col, 0.22)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.fillRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28);
    // 内容整体在卡里上下居中：图标 → 标题 → 分隔线 → 副标题
    const pad = 26, inW = w - 2 * pad, n = Math.max(1, Array.from(o.title || "").length);
    const ts = Math.max(20, Math.min(46, inW / n, (h - 2 * pad) * 0.32));
    let ss = 0;
    if (o.sub) {
      ctx.save(); ctx.font = "600 24px " + K.SANS; const sw = ctx.measureText(o.sub).width; ctx.restore();
      ss = Math.max(16, Math.min(24, ts * 0.56, 24 * inW / Math.max(1, sw)));
    }
    const iconH = o.icon ? Math.min(52, h * 0.24) : 0, gapI = o.icon ? 14 : 0, divH = o.sub ? 20 : 0;
    const total = iconH + gapI + (o.title ? ts : 0) + divH + ss;
    let yy = -total / 2;
    if (o.icon) { ctx.save(); ctx.translate(0, yy + iconH / 2); o.icon(ctx, w, h); ctx.restore(); yy += iconH + gapI; }
    if (o.title) { UI.text(ctx, o.title, 0, yy + ts * 0.86, { size: ts, w: 900, serif: true, col: M.COL.bone, stroke: 6 }); yy += ts; }
    if (o.sub) {
      const dy = Math.round(yy + divH / 2), dw = Math.min(inW * 0.7, ts * n * 0.8);
      ctx.fillStyle = rgba(col, 0.75); ctx.fillRect(-dw / 2, dy, dw / 2 - 7, 2); ctx.fillRect(7, dy, dw / 2 - 7, 2);
      ctx.save(); ctx.translate(0, dy + 1); ctx.rotate(Math.PI / 4); ctx.fillRect(-4, -4, 8, 8); ctx.restore();
      yy += divH;
      UI.text(ctx, o.sub, 0, yy + ss * 0.88, { size: ss, w: 600, col: M.COL.note, stroke: 0, track: 2 });
    }
    ctx.restore();
  };

  /* UI.cardFly(ctx, x, y, u, o)  卡片飞走：u 0..1。先抖一下（0–0.15），再旋转着往 o.to（默认右上）飞出并缩小淡出，带残影。
     配音：在飞起时刻登记 "whoosh"。o 同 UI.card，另有 to:[dx,dy] */
  UI.cardFly = function (ctx, x, y, u, o) {
    o = o || {};
    if (u <= 0) { UI.card(ctx, x, y, o); return; }
    if (u >= 1) return;
    const to = o.to || [1400, -900];
    const shake = u < 0.15 ? Math.sin(u * 160) * 6 * (1 - u / 0.15) : 0;
    const k = K.e3in(K.seg(u, 0.15, 1));
    for (let j = 3; j >= 0; j--) {     // 残影
      const kk = Math.max(0, k - j * 0.05);
      if (j && kk <= 0) continue;
      UI.card(ctx, x + shake + to[0] * kk, y + to[1] * kk, Object.assign({}, o, {
        rot: (o.rot || 0) + kk * 2.4, s: 1 - kk * 0.55, a: (o.a === undefined ? 1 : o.a) * (j ? 0.18 : 1) * (1 - K.seg(kk, 0.7, 1)),
      }));
    }
  };

  /* UI.redX(ctx, x, y, w, h, u, { col, lw=34 })  红叉划掉：u 0..1，前半画第一笔，后半画第二笔（毛笔感，端头收细）
     配音：登记 "redx"。 */
  function brush(ctx, x0, y0, x1, y1, k, lw, col, seed) {
    if (k <= 0) return;
    const n = 18, ang = Math.atan2(y1 - y0, x1 - x0), nx = -Math.sin(ang), ny = Math.cos(ang);
    const L = [], R = [];
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * k, cx = K.lerp(x0, x1, u), cy = K.lerp(y0, y1, u);
      const w = lw * (0.35 + 0.65 * Math.sin(Math.min(1, u / Math.max(k, 0.01)) * Math.PI * 0.92 + 0.12)) * (0.9 + 0.1 * K.n1(seed + i * 0.7));
      L.push([cx + nx * w / 2, cy + ny * w / 2]); R.push([cx - nx * w / 2, cy - ny * w / 2]);
    }
    ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
    L.forEach((p) => ctx.lineTo(p[0], p[1]));
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  UI.brush = brush;
  UI.redX = function (ctx, x, y, w, h, u, o) {
    if (u <= 0) return; o = o || {};
    const col = o.col || "#E8262E", lw = o.lw || 34;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 10; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 6;
    brush(ctx, x - w / 2, y - h / 2, x + w / 2, y + h / 2, K.e3out(K.seg(u, 0, 0.45)), lw, col, 1);
    brush(ctx, x + w / 2, y - h / 2, x - w / 2, y + h / 2, K.e3out(K.seg(u, 0.5, 0.95)), lw, col, 5);
    ctx.restore();
  };
  /* UI.strike(ctx, x0, y0, x1, y1, u, { col, lw })  一笔划掉（删除线） */
  UI.strike = function (ctx, x0, y0, x1, y1, u, o) {
    o = o || {}; ctx.save(); brush(ctx, x0, y0, x1, y1, K.e3out(K.clamp(u, 0, 1)), o.lw || 18, o.col || "#E8262E", 3); ctx.restore();
  };

  /* UI.bar(ctx, x, y, w, h, v, { label='斗气', col, seg=10, ghost, a, showVal })  斗气光条：v 0..1；
     ghost = 掉落前的值（画成淡色残条，表现「被吸走」）；seg 分段刻度（斗之气 10 段）。 */
  UI.bar = function (ctx, x, y, w, h, v, o) {
    o = o || {}; const col = o.col || M.COL.qi, a = o.a === undefined ? 1 : o.a; if (a <= 0) return;
    v = K.clamp(v, 0, 1);
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = "rgba(14,8,20,.88)"; ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
    ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(x, y, w, h);
    if (o.ghost !== undefined && o.ghost > v) { ctx.fillStyle = "rgba(255,120,120,.45)"; ctx.fillRect(x, y, w * K.clamp(o.ghost, 0, 1), h); }
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.35, col); g.addColorStop(1, rgba(col, 0.6));
    ctx.fillStyle = g; ctx.fillRect(x, y, w * v, h);
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.shadowColor = col; ctx.shadowBlur = 24;
    ctx.fillStyle = rgba(col, 0.5); ctx.fillRect(x, y, w * v, h); ctx.restore();
    if (v > 0.01) window.FX.glow(ctx, x + w * v, y + h / 2, h * 2.2, col, 0.8);
    const n = o.seg || 10;
    ctx.fillStyle = "rgba(14,8,20,.9)";
    for (let i = 1; i < n; i++) ctx.fillRect(x + (w * i) / n - 2, y, 4, h);
    ctx.strokeStyle = rgba(col, 0.8); ctx.lineWidth = 2; ctx.strokeRect(x - 6.5, y - 6.5, w + 13, h + 13);
    if (o.label !== null) UI.text(ctx, o.label || "斗气", x - 20, y + h * 0.78, { size: Math.max(26, h * 0.9), w: 800, align: "right", stroke: 6 });
    if (o.showVal) UI.text(ctx, o.showVal, x + w + 22, y + h * 0.78, { size: Math.max(26, h * 0.9), w: 800, align: "left", col, stroke: 6 });
    ctx.restore();
  };

  /* UI.timeline(ctx, x, y, w, marks, p, { col, a })  时间轴：marks = [[pos 0..1, '4岁', '练气'], ...]，p 0..1 填充进度。
     走过的刻度点亮并弹一下，头部有光点。 */
  UI.timeline = function (ctx, x, y, w, marks, p, o) {
    o = o || {}; const col = o.col || M.COL.gold, a = o.a === undefined ? 1 : o.a; if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = "rgba(14,8,20,.8)"; ctx.fillRect(x - 4, y - 7, w + 8, 14);
    ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(x, y - 3, w, 6);
    ctx.fillStyle = col; ctx.fillRect(x, y - 3, w * K.clamp(p, 0, 1), 6);
    window.FX.glow(ctx, x + w * K.clamp(p, 0, 1), y, 46, col, 0.9);
    marks.forEach((m, i) => {
      const mx = x + w * m[0], on = p >= m[0] - 1e-6;
      const k = on ? pop(K.seg(p, m[0], m[0] + 0.06)) : 0;
      const r = on ? 13 * (0.6 + 0.4 * k) : 8;
      ctx.fillStyle = on ? col : "rgba(200,190,210,.5)";
      ctx.beginPath(); ctx.arc(mx, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(14,8,20,.9)"; ctx.lineWidth = 3; ctx.stroke();
      UI.text(ctx, m[1], mx, y - 30, { size: 40, w: 800, col: on ? M.COL.bone : "rgba(220,210,230,.5)", stroke: 7 });
      if (m[2]) UI.text(ctx, m[2], mx, y + 56, { size: 30, w: 600, col: on ? col : "rgba(220,210,230,.45)", stroke: 6 });
    });
    ctx.restore();
  };

  /* UI.realm(ctx, x, y, name, { s=1, a, col, dashed, stars, glow, who })  境界标签：竖条牌匾（中心点）。
     who 存在时在境界牌左侧拼出角色名签；dashed=true 画成虚线框半透明（「够不到」）；stars 数字在下方画星（支持 .5 半星）。 */
  UI.realm = function (ctx, x, y, name, o) {
    o = o || {}; const a = o.a === undefined ? 1 : o.a; if (a <= 0) return;
    const s = o.s || 1, col = o.col || M.COL.gold, n = Array.from(name).length;
    const w = (66 + n * 46) * s, h = 76 * s;
    ctx.save(); ctx.translate(x, y);
    if (o.who) {
      ctx.save(); ctx.globalAlpha *= a;
      ctx.font = "800 " + (34 * s) + "px " + K.SANS; ctx.letterSpacing = (2 * s) + "px";
      const tw = ctx.measureText(o.who).width;
      const nw = Math.max(88 * s, Math.ceil(tw + 34 * s));
      const nx = -w / 2 - nw;
      ctx.fillStyle = "rgba(14,8,22,.94)"; ctx.fillRect(nx, -h / 2, nw, h);
      ctx.fillStyle = col; ctx.fillRect(nx, -h / 2, 6 * s, h);
      ctx.fillRect(nx, -h / 2, nw, 4 * s);
      ctx.fillStyle = rgba("#000000", 0.55); ctx.fillRect(nx, h / 2 - 4 * s, nw, 4 * s);
      ctx.strokeStyle = rgba(col, 0.55); ctx.lineWidth = 2 * s;
      ctx.strokeRect(nx + 7 * s, -h / 2 + 7 * s, nw - 11 * s, h - 14 * s);
      UI.text(ctx, o.who, nx + nw / 2 + 2 * s, 12 * s, { size: 34 * s, w: 800, col: M.COL.bone, stroke: 4 * s, track: 2 * s });
      ctx.restore();
    }
    ctx.globalAlpha *= a * (o.dashed ? 0.68 : 1);
    if (o.glow) window.FX.glow(ctx, 0, 0, w * 0.8, col, o.glow);
    if (o.dashed) {
      ctx.setLineDash([12 * s, 9 * s]); ctx.strokeStyle = col; ctx.lineWidth = 4 * s; ctx.strokeRect(-w / 2, -h / 2, w, h);
      ctx.setLineDash([]); ctx.fillStyle = "rgba(20,12,28,.4)"; ctx.fillRect(-w / 2, -h / 2, w, h);
    } else panel(ctx, -w / 2, -h / 2, w, h, { border: col, fill: "rgba(28,16,34,.94)" });
    UI.text(ctx, name, 0, 17 * s, { size: 46 * s, w: 900, serif: true, col: o.dashed ? col : M.COL.bone, stroke: o.dashed ? 0 : 6, track: 4 * s });
    if (o.stars) {
      const full = Math.floor(o.stars), half = o.stars - full >= 0.25 ? 1 : 0, cnt = full + half;
      for (let i = 0; i < cnt; i++) {
        const sx = (i - (cnt - 1) / 2) * 26 * s, sy = h / 2 + 22 * s;
        ctx.save(); ctx.beginPath();
        for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 * s : 12 * s, an = -Math.PI / 2 + (k * Math.PI) / 5; ctx.lineTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r); }
        ctx.closePath();
        if (half && i === full) {
          ctx.strokeStyle = col; ctx.lineWidth = 2 * s; ctx.stroke();
          ctx.clip(); ctx.fillStyle = col; ctx.fillRect(sx - 14 * s, sy - 14 * s, 14 * s, 28 * s);
        } else { ctx.fillStyle = col; ctx.fill(); }
        ctx.restore();
      }
    }
    ctx.restore();
  };

  /* UI.note(ctx, x, y, text, { a, align='left', col, size=26, line:[x1,y1] })  小字注释（如「原著第8章」）：
     半透明底签 + 可选引线指向 line 点。 */
  UI.note = function (ctx, x, y, text, o) {
    o = o || {}; const a = o.a === undefined ? 1 : o.a; if (a <= 0) return;
    const size = o.size || 26;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.font = "600 " + size + "px " + K.SANS;
    const tw = ctx.measureText(text).width, pad = 12, al = o.align || "left";
    const bx = al === "left" ? x : al === "right" ? x - tw - pad * 2 : x - tw / 2 - pad;
    if (o.line) {
      ctx.strokeStyle = rgba("#FFFFFF", 0.7); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(o.line[0], o.line[1]); ctx.lineTo(bx + (al === "right" ? tw + pad * 2 : 0), y - size * 0.35); ctx.stroke();
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.arc(o.line[0], o.line[1], 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(14,8,20,.72)"; ctx.fillRect(bx, y - size - 4, tw + pad * 2, size + 16);
    ctx.fillStyle = o.col || M.COL.gold; ctx.fillRect(bx, y - size - 4, 4, size + 16);
    ctx.fillStyle = M.COL.note; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText(text, bx + pad, y + 2);
    ctx.restore();
  };

  /* UI.fadeIO(lt, a, b, f=0.2)  在 [a,b] 内淡入淡出的透明度，给任意组件当 a 用 */
  UI.fadeIO = (lt, a, b, f) => { f = f || 0.2; return K.smooth(K.seg(lt, a, a + f)) * (1 - K.smooth(K.seg(lt, b - f, b))); };
  UI.pop = pop;
})();
