/* 异火榜 · 半写实角色 v2（场景作者只读，不许改；完整接口见 build/fix_chars_report.md）
   M.char.xiaoyan(ctx, o)  萧炎 outfit: "youth" 少年灰红 | "black" 黑袍银肩甲 | "gold" 金边黑袍（斗帝）
   M.char.yaolao(ctx, o)   药老（灵魂体：边缘发光、下半身渐隐、飘浮）
   o: { x, y, s, flip, t, a, shadow, outfit, look(-1..1), expr:"neutral|smirk|serious|shock|calm",
        light:{dir:-1|1 世界坐标里光从左/右来, col:[r,g,b], k:0..1},
        pose:"idle|raise|point|present", pp:0..1 动作进度, side:"R"|"L" 做动作的手,
        walk: 步态相位（1 = 一个完整步周期）, walkK:0..1 步幅, breath:0..1 呼吸幅度,
        armL/armR:[a1,a2] 直接给角度（覆盖 pose）, fistL/fistR:0..1, gripL/gripR:"relax|open|cup|point|fist" }
   返回 { head, handL, handR, wristL, wristR, top }（世界坐标）
   局部坐标：原点=脚底中心，+y 向下，身高约 720，头心 (0,-652)。纯函数：只依赖 o.t，禁 Math.random / Date。 */
(function () {
  "use strict";
  const K = window.K, M = window.M;
  const C = (M.char = M.char || {});
  const TAU = Math.PI * 2, PI = Math.PI;
  const clamp = K.clamp, lerp = K.lerp;
  const f3 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v).toFixed(3);
  const rgb = (c, a) => "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + (a === undefined ? 1 : f3(a)) + ")";
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const nrm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const P = (p, n, k) => [p[0] + n[0] * k, p[1] + n[1] * k];
  const lp = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
  const box = (p, q, pad) => [Math.min(p[0], q[0]) - pad, Math.min(p[1], q[1]) - pad, Math.abs(p[0] - q[0]) + 2 * pad, Math.abs(p[1] - q[1]) + 2 * pad];

  const HS = 0.8, HY = -652;   // 头部缩放（约 6.3 头身）、头心 y
  const YW = -345, YH = -12;   // 腰线、下摆

  const OUTFIT = {
    youth: { robe: [74, 70, 80], trim: "#9b2f31", lining: [118, 34, 38], inner: "#cfcbd2", inner2: "#f1eef2", belt: [122, 38, 41], knot: [142, 46, 48], pad: null, apron: null, gold: false, boot: [44, 34, 28] },
    black: { robe: [33, 35, 45], trim: "#a3aabb", lining: [52, 56, 70], inner: "#3a3e4c", inner2: "#d0d3dc", belt: [46, 49, 58], knot: [64, 68, 80], pad: ["#9aa1b4", "#2e323d", "#e4e9f4"], apron: [22, 23, 30], gold: false, boot: [20, 20, 25] },
    lab: { robe: [226, 229, 234], trim: "#8FA6BE", lining: [184, 194, 206], inner: "#3B4B5E", inner2: "#E8EEF4", belt: [206, 211, 218], knot: [176, 184, 196], pad: null, apron: null, gold: false, boot: [32, 32, 38] }, // 真丹药：穿越者白大褂
    gold: { robe: [28, 27, 34], trim: "#E0B04A", lining: [106, 28, 34], inner: "#6a1c22", inner2: "#ecd9a8", belt: [201, 154, 60], knot: [138, 31, 38], pad: ["#e8c060", "#6e4a14", "#fff2c0"], apron: [18, 17, 22], gold: true, boot: [24, 19, 14] },
  };
  const YAO = { robe: [180, 189, 210], trim: "#8090b8", lining: [120, 132, 166], inner: "#eef1f8", inner2: "#ffffff", belt: [93, 108, 148], knot: [110, 125, 166], pad: null, apron: null, gold: false };
  const SKIN_X = { hi: [247, 220, 198], mid: [230, 188, 158], lo: [170, 114, 92], line: [92, 44, 32], lip: [176, 90, 80] };
  const SKIN_Y = { hi: [238, 228, 220], mid: [210, 194, 182], lo: [140, 124, 120], line: [86, 68, 64], lip: [156, 108, 102] };

  /* 光：dir 按世界坐标；转成角色局部（flip 时取反），略带从上往下的分量 */
  function lightOf(lt, fl) {
    const d = lt && lt.dir ? (lt.dir > 0 ? 1 : -1) : 1;
    const k = lt ? (lt.k === undefined ? 0.5 : lt.k) : 0.3;
    return { x: d * fl * 0.86, y: -0.5, k: clamp(k, 0, 1.5), col: lt && lt.col ? lt.col : [255, 205, 160] };
  }

  /* 圆柱明暗：n = 横穿该部件的法线，hw = 半宽。暗面压黑（带明暗分界线），亮面 screen 叠光色 + 亮边。调用前先 clip。 */
  function shade(ctx, cx, cy, nx, ny, hw, L, k0, bx) {
    let dot = nx * L.x + ny * L.y;
    if (dot < 0) { nx = -nx; ny = -ny; dot = -dot; }
    const k = L.k * (k0 === undefined ? 1 : k0);
    const x0 = cx - nx * hw, y0 = cy - ny * hw, x1 = cx + nx * hw, y1 = cy + ny * hw;
    const tm = 0.52 - 0.12 * Math.min(1, dot), sd = 0.26 + 0.3 * Math.min(1, k);
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "rgba(0,0,0," + f3(sd * 0.72) + ")");
    g.addColorStop(0.14, "rgba(0,0,0," + f3(sd) + ")");
    g.addColorStop(tm - 0.1, "rgba(0,0,0," + f3(sd * 0.62) + ")");
    g.addColorStop(tm + 0.05, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(bx[0], bx[1], bx[2], bx[3]);
    if (k > 0.02) {
      const g2 = ctx.createLinearGradient(x0, y0, x1, y1);
      g2.addColorStop(tm + 0.05, rgb(L.col, 0));
      g2.addColorStop(tm + 0.25, rgb(L.col, 0.14 * k));
      g2.addColorStop(0.9, rgb(L.col, 0.32 * k));
      g2.addColorStop(1, rgb(L.col, 0.62 * k));
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = g2; ctx.fillRect(bx[0], bx[1], bx[2], bx[3]);
      ctx.globalCompositeOperation = "source-over";
    }
  }

  /* 锥形一缕（头发、胡须、衣带）：根宽 w，尖端 0，bend 为中段侧弯 */
  function strand(ctx, x0, y0, x1, y1, bend, w) {
    const n = nrm(-(y1 - y0), x1 - x0);
    const mx = (x0 + x1) / 2 + n[0] * bend, my = (y0 + y1) / 2 + n[1] * bend;
    ctx.moveTo(x0 + n[0] * w / 2, y0 + n[1] * w / 2);
    ctx.quadraticCurveTo(mx + n[0] * w * 0.32, my + n[1] * w * 0.32, x1, y1);
    ctx.quadraticCurveTo(mx - n[0] * w * 0.32, my - n[1] * w * 0.32, x0 - n[0] * w / 2, y0 - n[1] * w / 2);
    ctx.arc(x0, y0, w / 2, Math.atan2(-n[1], -n[0]), Math.atan2(n[1], n[0]), true); // 圆根，避免平头
    ctx.closePath();
    return [mx, my];
  }
  const qpt = (a, m, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * m[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * m[1] + u * u * b[1]];

  /* 一组发缕：渐变填充 + 分缕暗线 + 光泽高光 */
  function locks(ctx, list, t, sway, c0, c1, hl, hk, ph, sep) {
    const L2 = [];
    list.forEach((q, i) => {
      const len = Math.hypot(q[2] - q[0], q[3] - q[1]);
      const x1 = q[2] + K.n1(t * 0.8 + i * 1.7 + ph) * sway * (len / 150) + (q[6] || 0);
      ctx.beginPath();
      const m = strand(ctx, q[0], q[1], x1, q[3], q[4], q[5]);
      const g = ctx.createLinearGradient(q[0], q[1], x1, q[3]);
      g.addColorStop(0, c0); g.addColorStop(1, c1);
      ctx.fillStyle = g; ctx.fill();
      if (sep) { ctx.strokeStyle = sep; ctx.lineWidth = 1; ctx.stroke(); }
      L2.push([[q[0], q[1]], m, [x1, q[3]], q[5]]);
    });
    if (hk > 0.01) {
      ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.lineCap = "round";
      ctx.strokeStyle = rgb(hl, hk);
      L2.forEach((s) => {
        const a = qpt(s[0], s[1], s[2], 0.22), b = qpt(s[0], s[1], s[2], 0.34), c = qpt(s[0], s[1], s[2], 0.48);
        ctx.lineWidth = Math.max(1, s[3] * 0.09);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(b[0] * 2 - (a[0] + c[0]) / 2, b[1] * 2 - (a[1] + c[1]) / 2, c[0], c[1]); ctx.stroke();
      });
      ctx.restore();
    }
  }

  /* 小火焰纹（金色额印、金袍纹样） */
  function flameMark(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y - 12 * s);
    ctx.bezierCurveTo(x + 7 * s, y - 4 * s, x + 6 * s, y + 4 * s, x, y + 8 * s);
    ctx.bezierCurveTo(x - 6 * s, y + 4 * s, x - 7 * s, y - 2 * s, x - 2 * s, y - 6 * s);
    ctx.quadraticCurveTo(x - 1 * s, y - 1 * s, x + 1 * s, y + 1 * s);
    ctx.quadraticCurveTo(x + 2 * s, y - 6 * s, x, y - 12 * s);
    ctx.closePath();
  }

  /* ---------- 头：脸形 ---------- */
  function facePath(ctx, yk) {
    ctx.beginPath();
    ctx.moveTo(0, -82);
    ctx.bezierCurveTo(26, -82, 45, -66, 46, -36);
    ctx.bezierCurveTo(47, -14, 46, 4, 42, 18 * yk);
    ctx.bezierCurveTo(38, 34 * yk, 28, 50 * yk, 14, 60 * yk);
    ctx.quadraticCurveTo(0, 67 * yk, -14, 60 * yk);
    ctx.bezierCurveTo(-28, 50 * yk, -38, 34 * yk, -42, 18 * yk);
    ctx.bezierCurveTo(-46, 4, -47, -14, -46, -36);
    ctx.bezierCurveTo(-45, -66, -26, -82, 0, -82);
    ctx.closePath();
  }

  function radial(ctx, x, y, rx, ry, rot, col, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, rgb(col, a)); g.addColorStop(1, rgb(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* 眨眼：blink 未设或 true = 自动（每 3.7 s 眨一次，与原来一致）；false = 不眨（睁眼）；0..1 = 眼皮闭合量 */
  function blinkOf(hp, t, ya) {
    const b = hp.blink;
    if (b === false) return 1;
    if (typeof b === "number") return 1 - clamp(b, 0, 1) * 0.88;
    return K.frac(t / 3.7 + (ya ? 0.37 : 0)) > 0.965 ? 0.12 : 1;
  }

  /* 眼：sd=-1 左 / 1 右；局部 +x 朝外（耳朵方向） */
  function eye(ctx, cx, cy, sd, hp, eh0, blink, tilt) {
    const ew = 11.5, eh = eh0 * blink, look = hp.look;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sd, 1); ctx.rotate(tilt);
    const almond = () => {
      ctx.beginPath();
      ctx.moveTo(-ew, 1.5);
      ctx.bezierCurveTo(-ew * 0.5, -eh * 1.45, ew * 0.45, -eh * 1.5, ew, -eh * 0.3);
      ctx.bezierCurveTo(ew * 0.5, eh * 0.9, -ew * 0.5, eh * 0.95, -ew, 1.5);
      ctx.closePath();
    };
    if (eh > 1.2) {
      almond();
      let g = ctx.createLinearGradient(0, -eh * 1.2, 0, eh);
      g.addColorStop(0, "#b4a9a7"); g.addColorStop(0.45, "#efe9e4"); g.addColorStop(1, "#d8cec8");
      ctx.fillStyle = g; ctx.fill();
      ctx.save(); almond(); ctx.clip();
      const ix = look * 3.6 * sd, iy = 0.2, ir = 6.4;
      g = ctx.createRadialGradient(ix, iy + 1.8, 0.5, ix, iy, ir);
      g.addColorStop(0, hp.iris[0]); g.addColorStop(0.7, hp.iris[1]); g.addColorStop(1, hp.iris[2]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.fillStyle = "#050405"; ctx.beginPath(); ctx.arc(ix, iy, 2.7, 0, TAU); ctx.fill();
      g = ctx.createLinearGradient(0, -eh * 1.4, 0, 0.5);
      g.addColorStop(0, "rgba(40,18,14,.6)"); g.addColorStop(1, "rgba(40,18,14,0)");
      ctx.fillStyle = g; ctx.fillRect(-ew - 2, -eh * 1.7, ew * 2 + 4, eh * 1.7 + 0.5);
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.beginPath(); ctx.arc(ix - 2.2 * sd, iy - 2.4, 1.7, 0, TAU); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.5)";
      ctx.beginPath(); ctx.arc(ix + 2 * sd, iy + 2.2, 0.85, 0, TAU); ctx.fill();
      ctx.restore();
      ctx.fillStyle = "rgba(200,110,100,.55)"; ctx.beginPath(); ctx.ellipse(-ew + 1.8, 1.2, 1.6, 1.1, 0, 0, TAU); ctx.fill();
    }
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = hp.lash; ctx.lineWidth = 2.7;
    ctx.beginPath(); ctx.moveTo(-ew - 0.5, 1.2);
    ctx.bezierCurveTo(-ew * 0.5, -eh * 1.5 - 0.6, ew * 0.45, -eh * 1.55 - 0.6, ew + 0.8, -eh * 0.3 - 0.4);
    ctx.lineTo(ew + 3.4, -eh * 0.3 - 2.4);
    ctx.stroke();
    ctx.strokeStyle = rgb(hp.sk.line, 0.4); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-ew * 0.55, -eh * 1.35 - 3.5);
    ctx.quadraticCurveTo(ew * 0.1, -eh * 1.8 - 5, ew * 0.95, -eh * 0.6 - 3.2); ctx.stroke();
    ctx.strokeStyle = rgb(hp.sk.line, 0.3); ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(-ew * 0.7, 2.6);
    ctx.bezierCurveTo(-ew * 0.2, eh * 1.05 + 1.5, ew * 0.5, eh * 0.95 + 1, ew * 0.95, -eh * 0.1); ctx.stroke();
    ctx.restore();
  }

  /* 眉：ang<0 外端抬高（凶）；lift 整体上移 */
  function brow(ctx, cx, cy, sd, hp, ang, lift) {
    ctx.save(); ctx.translate(cx, cy - lift); ctx.scale(sd, 1); ctx.rotate(ang);
    ctx.fillStyle = hp.brow;
    ctx.beginPath(); ctx.moveTo(-13, 3);
    ctx.quadraticCurveTo(-3, -4.5, 15, -2);
    ctx.lineTo(16.5, -0.8);
    ctx.quadraticCurveTo(0, 0.4, -12.5, 7); ctx.closePath(); ctx.fill();
    if (hp.ya) { ctx.beginPath(); strand(ctx, 12, -1, 27, 15, -3, 6.5); ctx.fill(); }
    ctx.strokeStyle = hp.ya ? "rgba(150,158,178,.5)" : "rgba(120,120,140,.28)"; ctx.lineWidth = 0.8;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10 + i * 3, 4 - i); ctx.quadraticCurveTo(0, -2 - i * 0.5, 12, -1.2); ctx.stroke(); }
    ctx.restore();
  }

  function nose(ctx, nx, hp, L) {
    const ld = L.x >= 0 ? 1 : -1, sk = hp.sk;
    ctx.fillStyle = rgb(sk.line, 0.2);
    ctx.beginPath(); ctx.moveTo(nx - ld * 2, -18);
    ctx.quadraticCurveTo(nx - ld * 9, 4, nx - ld * 8.5, 21);
    ctx.lineTo(nx - ld * 2, 24);
    ctx.quadraticCurveTo(nx - ld * 3.5, 4, nx - ld * 0.5, -18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,238,220," + f3(0.25 + 0.2 * L.k) + ")";
    ctx.beginPath(); ctx.ellipse(nx + ld * 2.2, 2, 1.6, 10, 0, 0, TAU); ctx.fill();
    radial(ctx, nx + ld * 1.5, 19, 6, 5, 0, [255, 235, 215], 0.22);
    ctx.fillStyle = rgb(sk.line, 0.3); ctx.beginPath(); ctx.ellipse(nx, 29, 9, 2.4, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = rgb(sk.line, 0.45); ctx.lineWidth = 1.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(nx - 7, 22, 4.2, 0.6 * PI, 1.35 * PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(nx + 7, 22, 4.2, -0.35 * PI, 0.4 * PI); ctx.stroke();
    ctx.fillStyle = rgb(sk.line, 0.55);
    ctx.beginPath(); ctx.ellipse(nx - 4.3, 25.5, 2.5, 1.3, 0.2, 0, TAU); ctx.ellipse(nx + 4.3, 25.5, 2.5, 1.3, -0.2, 0, TAU); ctx.fill();
  }

  function mouth(ctx, mx, my, expr, sk, op) {
    radial(ctx, mx, my + 11, 9, 3.5, 0, sk.line, 0.14);
    ctx.fillStyle = rgb(sk.line, 0.08); ctx.beginPath(); ctx.ellipse(mx, my - 8, 3, 4.5, 0, 0, TAU); ctx.fill();
    radial(ctx, mx, my + 4.2, 10, 3.6, 0, sk.lip, 0.4);
    ctx.fillStyle = "rgba(255,235,225,.22)"; ctx.beginPath(); ctx.ellipse(mx + 1, my + 3.6, 3.6, 1, 0, 0, TAU); ctx.fill();
    if (op > 0.02) { ctx.fillStyle = "#3a1414"; ctx.beginPath(); ctx.ellipse(mx, my + 3, 5.5, 1 + op * 7, 0, 0, TAU); ctx.fill(); return; } // 说话张口
    ctx.strokeStyle = rgb(sk.line, 0.85); ctx.lineWidth = 2.2; ctx.lineCap = "round";
    ctx.beginPath();
    if (expr === "smirk") { ctx.moveTo(mx - 12, my + 1.5); ctx.quadraticCurveTo(mx + 1, my + 2.8, mx + 14, my - 3.5); }
    else if (expr === "shock") {
      ctx.ellipse(mx, my + 3, 6.5, 8.5, 0, 0, TAU);
      ctx.fillStyle = "#3a1414"; ctx.fill();
      ctx.fillStyle = "rgba(240,232,226,.85)"; ctx.fillRect(mx - 4.5, my - 4.2, 9, 2.6);
    } else if (expr === "serious") { ctx.moveTo(mx - 12, my + 1.5); ctx.quadraticCurveTo(mx, my - 1, mx + 12, my + 1.5); }
    else if (expr === "calm") { ctx.moveTo(mx - 11, my); ctx.quadraticCurveTo(mx, my + 3.2, mx + 11, my); }
    else { ctx.moveTo(mx - 12, my + 0.5); ctx.bezierCurveTo(mx - 4, my + 2.2, mx + 4, my + 2.2, mx + 12, my + 0.5); }
    ctx.stroke();
  }

  /* ---------- 头发、胡须数据：[根x, 根y, 尖x, 尖y, 侧弯, 根宽] ---------- */
  const XY_BACK = [[-40, -70, -80, 150, -10, 34], [-26, -92, -60, 186, -8, 36], [-8, -104, -26, 200, -4, 36], [10, -104, 22, 198, 4, 36], [28, -92, 58, 184, 8, 36], [42, -70, 78, 148, 10, 32]];
  const XY_SPIKE = [[-24, -106, -44, -124, -6, 24], [2, -112, 4, -132, 4, 26], [28, -104, 48, -118, 6, 22]];
  const XY_BANG = [[-46, -62, -54, 24, -8, 20], [-34, -94, -46, -20, -10, 30], [-14, -106, -22, -34, -9, 32], [6, -108, 12, -24, 7, 32], [26, -102, 40, -30, 10, 30], [46, -64, 54, 20, 8, 18]];
  const YL_BACK = [[-42, -60, -74, 140, -8, 34], [-24, -90, -46, 170, -6, 34], [-6, -100, -12, 182, -2, 34], [12, -100, 22, 180, 3, 34], [30, -90, 52, 168, 6, 34], [44, -60, 76, 138, 8, 32]];
  const YL_SIDE = [[-46, -40, -57, 66, -6, 15], [46, -40, 57, 66, 6, 15]];
  const YL_BEARD = [[-32, 30, -46, 120, -6, 8], [32, 30, 46, 118, 6, 8], [-26, 42, -38, 190, -6, 18], [26, 42, 40, 186, 6, 18], [-13, 52, -20, 226, -4, 20], [13, 52, 22, 222, 4, 20], [0, 56, 2, 240, 0, 22]];
  const YL_MUST = [[-2, 30, -30, 62, 6, 9], [2, 30, 30, 62, -6, 9], [-26, 54, -24, 96, 3, 5], [26, 54, 24, 96, -3, 5]];

  function hairHL(hp) { return mix(hp.ya ? [255, 255, 255] : [120, 135, 172], hp.L.col, 0.45 * Math.min(1, hp.L.k)); }

  /* 脑后长发（在身体之后画） */
  function hairBack(ctx, hp) {
    const t = hp.t, sw = hp.sway;
    ctx.save(); ctx.translate(0, HY); ctx.scale(HS, HS); ctx.translate(-hp.sh * 0.3, 0);
    if (hp.ya) {
      ctx.fillStyle = "#c9d0de"; ctx.beginPath(); ctx.ellipse(0, -28, 54, 70, 0, 0, TAU); ctx.fill();
      locks(ctx, YL_BACK.map((q) => q.concat([sw])), t, 7, "#e6eaf2", "rgba(190,200,222,.35)", hairHL(hp), 0.3, 2.1, "rgba(120,130,155,.35)");
    } else if (hp.adult) { // 真丹药：成年穿越者，短发，后面不披长发
      ctx.fillStyle = "#0e0f14"; ctx.beginPath(); ctx.ellipse(0, -36, 52, 58, 0, 0, TAU); ctx.fill();
    } else {
      ctx.fillStyle = "#0b0c11"; ctx.beginPath(); ctx.ellipse(0, -30, 54, 72, 0, 0, TAU); ctx.fill();
      locks(ctx, XY_BACK.map((q) => q.concat([sw])), t, 6, "#161821", "#06070a", hairHL(hp), 0.12 + 0.2 * hp.L.k, 0.4, "rgba(0,0,0,.5)");
    }
    ctx.restore();
  }

  function hairFrontXY(ctx, hp) {
    const t = hp.t, sh = hp.sh, L = hp.L;
    ctx.save(); ctx.translate(sh * 0.35, 0);
    // 先画发尖和刘海（发根藏在发顶下），再盖发顶
    locks(ctx, XY_SPIKE, t, 3, "#1a1c26", "#08090d", hairHL(hp), 0.1 + 0.2 * L.k, 5.1, "rgba(0,0,0,.5)");
    locks(ctx, XY_BANG.map((q) => q.concat([sh * 0.3])), t, 3, "#1b1d28", "#07080b", hairHL(hp), 0.12 + 0.22 * L.k, 9.3, "rgba(0,0,0,.6)");
    const cap = () => {
      ctx.beginPath();
      ctx.moveTo(-50, -14);
      ctx.bezierCurveTo(-62, -70, -38, -116, 4, -116);
      ctx.bezierCurveTo(46, -116, 66, -72, 52, -14);
      ctx.lineTo(47, -26);
      ctx.quadraticCurveTo(42, -62, 20, -70);
      ctx.quadraticCurveTo(0, -75, -20, -70);
      ctx.quadraticCurveTo(-42, -62, -46, -26);
      ctx.closePath();
    };
    cap();
    let g = ctx.createLinearGradient(0, -116, 0, -20);
    g.addColorStop(0, "#1d2030"); g.addColorStop(1, "#08090d");
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); cap(); ctx.clip();
    shade(ctx, 0, -70, 1, 0, 60, L, 0.3, [-70, -120, 140, 110]);
    ctx.globalCompositeOperation = "screen"; ctx.strokeStyle = rgb(hairHL(hp), 0.12 + 0.16 * L.k); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(L.x * 6, -84, 44, 18, 0, PI * 1.08, PI * 1.92); ctx.stroke();
    // 发顶分缕暗线
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.lineWidth = 1.2;
    [-30, -12, 8, 28].forEach((x) => { ctx.beginPath(); ctx.moveTo(x * 0.3, -112); ctx.quadraticCurveTo(x * 0.9, -96, x * 1.15, -74); ctx.stroke(); });
    ctx.restore();
    ctx.restore();
  }

  /* 真丹药：成年穿越者的短发（侧分，鬓角短），代替萧炎的刺发和长刘海 */
  function hairFrontAdult(ctx, hp) {
    const sh = hp.sh, L = hp.L;
    ctx.save(); ctx.translate(sh * 0.35, 0);
    const cap = () => {
      ctx.beginPath();
      ctx.moveTo(-50, -4);                                  // 左鬓角下端
      ctx.bezierCurveTo(-60, -60, -40, -108, 2, -110);
      ctx.bezierCurveTo(44, -110, 64, -70, 52, -6);         // 右鬓角下端
      ctx.lineTo(47, -30);
      ctx.quadraticCurveTo(40, -56, 18, -60);                // 发际线：右边高，左边被侧分刘海压低
      ctx.quadraticCurveTo(-6, -64, -22, -54);
      ctx.quadraticCurveTo(-38, -46, -45, -24);
      ctx.closePath();
    };
    cap();
    const g = ctx.createLinearGradient(0, -110, 0, -20);
    g.addColorStop(0, "#22252f"); g.addColorStop(1, "#0a0b10");
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); cap(); ctx.clip();
    shade(ctx, 0, -70, 1, 0, 60, L, 0.3, [-70, -120, 140, 120]);
    ctx.globalCompositeOperation = "screen"; ctx.strokeStyle = rgb(hairHL(hp), 0.1 + 0.16 * L.k); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(L.x * 6 - 6, -86, 40, 16, -0.15, PI * 1.05, PI * 1.9); ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.lineWidth = 1.3;                 // 侧分线 + 梳理纹
    ctx.beginPath(); ctx.moveTo(14, -108); ctx.quadraticCurveTo(12, -90, 16, -70); ctx.stroke();
    [-34, -20, -6].forEach((x) => { ctx.beginPath(); ctx.moveTo(10, -104 + (x + 34) * 0.2); ctx.quadraticCurveTo(x * 0.5, -90, x, -62 + (x + 34) * 0.3); ctx.stroke(); });
    [26, 38].forEach((x) => { ctx.beginPath(); ctx.moveTo(18, -104); ctx.quadraticCurveTo(x, -92, x + 6, -66); ctx.stroke(); });
    ctx.restore();
    ctx.restore();
  }

  /* 真丹药：成年脸的细节：胡茬、法令纹、眼下细纹 */
  function adultFace(ctx, hp) {
    const sh = hp.sh, sk = hp.sk;
    ctx.save();
    ctx.save(); facePath(ctx, 1); ctx.clip();
    radial(ctx, sh, 50, 34, 22, 0, [40, 32, 30], 0.34);                     // 下巴、上唇胡茬
    radial(ctx, sh, 33, 22, 6, 0, [40, 32, 30], 0.3);
    [-1, 1].forEach((sd) => radial(ctx, sd * 34 + sh * 0.6, 38, 12, 24, sd * 0.3, [40, 32, 30], 0.22));
    ctx.fillStyle = "rgba(30,24,22,.35)";
    for (let i = 0; i < 46; i++) {
      const a = K.hash(i * 3.7) * PI, rr = 18 + K.hash(i * 5.1) * 20;
      ctx.fillRect(sh + Math.cos(a) * rr * 1.3 - 1, 44 + Math.sin(a) * rr * 0.55 - 1, 1.6, 1.6);
    }
    ctx.restore();
    ctx.strokeStyle = rgb(sk.line, 0.3); ctx.lineWidth = 1.3; ctx.lineCap = "round";
    [-1, 1].forEach((sd) => {
      ctx.beginPath(); ctx.moveTo(sh * 1.25 + sd * 10, 22); ctx.quadraticCurveTo(sh + sd * 18, 32, sh + sd * 15, 44); ctx.stroke();   // 法令纹
      const ex = sd * 19 + sh;
      ctx.beginPath(); ctx.moveTo(ex - sd * 7, 6); ctx.quadraticCurveTo(ex, 9, ex + sd * 8, 5); ctx.stroke();                         // 眼下细纹
    });
    ctx.restore();
  }

  function hairFrontYao(ctx, hp) {
    const t = hp.t, sh = hp.sh, L = hp.L;
    ctx.save(); ctx.translate(sh * 0.35, 0);
    const cap = () => {
      ctx.beginPath();
      ctx.moveTo(-50, -12);
      ctx.bezierCurveTo(-60, -70, -36, -112, 2, -112);
      ctx.bezierCurveTo(42, -112, 62, -72, 52, -12);
      ctx.lineTo(46, -24);
      ctx.quadraticCurveTo(40, -64, 20, -76);
      ctx.quadraticCurveTo(0, -82, -20, -76);
      ctx.quadraticCurveTo(-40, -64, -46, -24);
      ctx.closePath();
    };
    cap();
    const g = ctx.createLinearGradient(0, -112, 0, -20);
    g.addColorStop(0, "#f6f8fc"); g.addColorStop(1, "#b8c1d4");
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); cap(); ctx.clip();
    shade(ctx, 0, -70, 1, 0, 60, L, 0.6, [-70, -120, 140, 110]);
    ctx.strokeStyle = "rgba(130,140,165,.55)"; ctx.lineWidth = 1.2;
    for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 10, -74 + Math.abs(i) * 3); ctx.quadraticCurveTo(i * 9, -100, i * 4, -114); ctx.stroke(); }
    ctx.restore();
    // 发髻 + 玉簪
    const bg = ctx.createRadialGradient(-4, -124, 2, 0, -118, 22);
    bg.addColorStop(0, "#ffffff"); bg.addColorStop(1, "#aab3c8");
    ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(0, -118, 21, 14, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = "rgba(120,130,155,.6)"; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, -118, 16 - i * 5, 10 - i * 3, 0, PI * 0.9, PI * 2.1); ctx.stroke(); }
    ctx.lineCap = "round"; ctx.strokeStyle = "#5fae92"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-32, -108); ctx.lineTo(32, -130); ctx.stroke();
    ctx.strokeStyle = "rgba(220,255,240,.7)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(-30, -109.5); ctx.lineTo(30, -131.5); ctx.stroke();
    ctx.restore();
  }

  function beardYao(ctx, hp) {
    const t = hp.t, sh = hp.sh;
    ctx.save(); ctx.translate(sh * 0.8, 0);
    const bl = YL_BEARD.map((q, i) => q.concat([Math.sin(t * 1.1 + i * 0.6) * 5 * (q[3] / 200)]));
    locks(ctx, bl, t, 5, "#f4f6fb", "rgba(215,224,240,.2)", [255, 255, 255], 0.35, 3.3, "rgba(130,140,165,.4)");
    ctx.strokeStyle = "rgba(140,150,175,.45)"; ctx.lineWidth = 1;
    bl.forEach((q) => { for (let k = -1; k <= 1; k += 2) { ctx.beginPath(); ctx.moveTo(q[0] + k * q[5] * 0.18, q[1] + 6); ctx.quadraticCurveTo((q[0] + q[2]) / 2 + q[4] + k * 3, (q[1] + q[3]) / 2, q[2] + q[6] + k * 2, q[3] - 18); ctx.stroke(); } });
    locks(ctx, YL_MUST, t, 2, "#ffffff", "rgba(220,228,242,.6)", [255, 255, 255], 0.3, 7.7, "rgba(130,140,165,.45)");
    ctx.restore();
  }

  /* ---------- 头 ---------- */
  function head(ctx, hp) {
    const sk = hp.sk, L = hp.L, t = hp.t, sh = hp.sh, expr = hp.expr, ya = hp.ya;
    const yk = ya ? 1.05 : 1;
    ctx.save(); ctx.translate(0, HY); ctx.scale(HS, HS);
    // 耳
    [-1, 1].forEach((sd) => {
      ctx.save(); ctx.translate(sd * 45 - sh * 0.6, 4); ctx.scale(sd, 1);
      ctx.beginPath(); ctx.moveTo(-2, -16); ctx.bezierCurveTo(8, -22, 12, -8, 9, 4); ctx.bezierCurveTo(7, 14, 3, 20, -2, 20); ctx.closePath();
      ctx.fillStyle = rgb(sk.mid); ctx.fill();
      if (sd * L.x < 0) { ctx.fillStyle = "rgba(40,15,10,.28)"; ctx.fill(); }
      ctx.strokeStyle = rgb(sk.line, 0.45); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(1, -12); ctx.quadraticCurveTo(8, -8, 5, 6); ctx.stroke();
      ctx.restore();
    });
    // 脸：底色 + 圆柱明暗 + 颧骨 / 下颌阴影 + 亮边
    facePath(ctx, yk);
    let g = ctx.createLinearGradient(0, -82, 0, 66);
    g.addColorStop(0, rgb(sk.hi)); g.addColorStop(0.55, rgb(sk.mid)); g.addColorStop(1, rgb(mix(sk.mid, sk.lo, 0.35)));
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); facePath(ctx, yk); ctx.clip();
    g = ctx.createLinearGradient(0, -82, 0, -38);
    g.addColorStop(0, "rgba(40,20,15," + (ya ? 0.18 : 0.5) + ")"); g.addColorStop(1, "rgba(40,20,15,0)");
    ctx.fillStyle = g; ctx.fillRect(-50, -84, 100, 48);
    shade(ctx, sh * 0.3, -10, 1, 0, 50, L, 1, [-60, -90, 120, 165]);
    [-1, 1].forEach((sd) => {
      const dk = (sd * L.x < 0 ? 0.32 : 0.13) + (ya ? 0.08 : 0);
      radial(ctx, sd * 31 + sh * 0.5, 26, 13, 25, sd * 0.35, sk.lo, dk);
      radial(ctx, sd * 19 + sh, -9, 17, 12, 0, sk.line, 0.16);
      if (!ya) radial(ctx, sd * 27 + sh * 0.6, 18, 12, 9, 0, [230, 120, 110], 0.1);
    });
    g = ctx.createRadialGradient(sh * 0.3, -14, 40, sh * 0.3, -14, 80);
    g.addColorStop(0, rgb(sk.line, 0)); g.addColorStop(0.72, rgb(sk.line, 0)); g.addColorStop(1, rgb(sk.line, 0.38));
    ctx.fillStyle = g; ctx.fillRect(-50, -84, 100, 156);
    ctx.globalCompositeOperation = "screen";
    radial(ctx, sh * 0.4 + L.x * 10, -52, 26, 16, 0, [255, 240, 225], 0.12);
    radial(ctx, (L.x >= 0 ? 1 : -1) * 28 + sh * 0.5, 6, 12, 9, 0, mix([255, 235, 215], L.col, 0.5), 0.12 + 0.15 * L.k);
    radial(ctx, sh, 58, 9, 6, 0, [255, 235, 215], 0.12);
    g = ctx.createLinearGradient(-48, 0, 48, 0);
    const lc = L.x >= 0 ? [0, 1] : [1, 0];
    g.addColorStop(lc[0], rgb(L.col, 0)); g.addColorStop(0.6, rgb(L.col, 0)); g.addColorStop(lc[1], rgb(L.col, 0.75 * L.k));
    if (L.x < 0) { g = ctx.createLinearGradient(48, 0, -48, 0); g.addColorStop(0, rgb(L.col, 0)); g.addColorStop(0.6, rgb(L.col, 0)); g.addColorStop(1, rgb(L.col, 0.75 * L.k)); }
    ctx.strokeStyle = g; ctx.lineWidth = 6; facePath(ctx, yk); ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();
    ctx.strokeStyle = rgb(sk.line, 0.35); ctx.lineWidth = 1.3; facePath(ctx, yk); ctx.stroke();
    // 五官
    const blink = blinkOf(hp, t, ya);
    const eh = expr === "shock" ? 8.5 : expr === "smirk" || expr === "serious" ? 5.4 : expr === "calm" ? 4.6 : 6.6;
    const tilt = expr === "serious" ? -0.08 : expr === "smirk" ? -0.04 : 0;
    eye(ctx, -19 + sh, -6, -1, hp, eh, blink, tilt);
    eye(ctx, 19 + sh, -6, 1, hp, eh, blink, tilt);
    const bA = expr === "serious" ? -0.2 : expr === "smirk" ? -0.16 : expr === "shock" ? 0.12 : expr === "calm" ? 0.04 : -0.06;
    const bL = expr === "shock" ? 5 : 0;
    brow(ctx, -20 + sh, -24, -1, hp, bA, bL);
    brow(ctx, 20 + sh, -24, 1, hp, expr === "smirk" ? -0.04 : bA, bL + (expr === "smirk" ? 2.5 : 0));
    nose(ctx, sh * 1.25, hp, L);
    mouth(ctx, sh, 42, expr, sk, hp.talk * (0.5 + 0.5 * Math.sin(t * TAU * 5.5)));
    if (ya) { // 皱纹
      ctx.strokeStyle = rgb(sk.line, 0.32); ctx.lineWidth = 1.2; ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-26 + sh * 0.5, -50 + i * 7); ctx.quadraticCurveTo(sh * 0.5, -55 + i * 7, 26 + sh * 0.5, -50 + i * 7); ctx.stroke(); }
      [-1, 1].forEach((sd) => {
        const ex = sd * 19 + sh;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(ex + sd * 14, -8 + i * 4); ctx.lineTo(ex + sd * 21, -11 + i * 6); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(ex - sd * 8, 5); ctx.quadraticCurveTo(ex, 10, ex + sd * 9, 5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sh * 1.25 + sd * 11, 20); ctx.quadraticCurveTo(sh + sd * 20, 34, sh + sd * 16, 50); ctx.stroke();
      });
    }
    if (hp.adult) adultFace(ctx, hp);
    if (ya) { hairFrontYao(ctx, hp); beardYao(ctx, hp); } else if (hp.adult) hairFrontAdult(ctx, hp); else hairFrontXY(ctx, hp);
    if (hp.brand) { // 金色额印
      radial(ctx, sh * 0.8, -50, 16, 16, 0, [255, 210, 110], 0.5);
      flameMark(ctx, sh * 0.8, -50, 0.75); ctx.fillStyle = hp.brand; ctx.fill();
      ctx.strokeStyle = "rgba(120,70,10,.7)"; ctx.lineWidth = 0.8; ctx.stroke();
    }
    if (hp.soot > 0) { // 脸上黑灰（炸炉后）
      const a = hp.soot;
      radial(ctx, -22, -40, 22, 16, 0.3, [30, 26, 24], 0.7 * a);
      radial(ctx, 24, -24, 18, 14, -0.2, [30, 26, 24], 0.6 * a);
      radial(ctx, 4, -62, 26, 10, 0, [34, 30, 28], 0.5 * a);
      radial(ctx, -30, 8, 12, 10, 0, [30, 26, 24], 0.5 * a);
    }
    ctx.restore();
  }

  /* ---------- 手：c=四指弯曲（食指→小指），th=拇指内收，sp=张开，wb=腕屈(+)/伸(-) ---------- */
  const GRIP = {
    relax: { c: [0.32, 0.38, 0.42, 0.48], th: 0.3, sp: 0.05, wb: 0.12 },
    open: { c: [0.08, 0.06, 0.08, 0.12], th: 0.05, sp: 0.32, wb: -0.25 },
    cup: { c: [0.42, 0.4, 0.42, 0.5], th: 0.35, sp: 0.22, wb: -0.45 },
    point: { c: [0, 1.05, 1.1, 1.1], th: 0.8, sp: 0, wb: 0 },
    fist: { c: [1.05, 1.1, 1.1, 1.1], th: 0.9, sp: 0, wb: 0.05 },
    thumbs: { c: [1.05, 1.1, 1.1, 1.1], th: 0, sp: 0, wb: 0.05 },   // 握拳竖拇指：拇指向外伸
  };
  const lerpGrip = (a, b, k) => ({ c: a.c.map((v, i) => lerp(v, b.c[i], k)), th: lerp(a.th, b.th, k), sp: lerp(a.sp, b.sp, k), wb: lerp(a.wb, b.wb, k) });
  // [指根x, 指根y, 三节长, 宽, 基础角]
  const FING = [[-12.5, 37, 17, 11, 9, 8.4, -0.05], [-4.2, 40, 19, 12, 9.5, 8.8, 0], [4, 39, 18, 11.5, 9, 8.2, 0.06], [11.5, 35, 14, 9, 7.5, 7.2, 0.14]];

  function hand(ctx, W, u, d, gp, sk, L) {
    ctx.save();
    ctx.translate(W[0], W[1]);
    ctx.rotate(Math.atan2(u[1], u[0]) - PI / 2);
    ctx.scale(d, 1);
    ctx.rotate(gp.wb);
    const Lh = { x: d * (L.x * u[1] - L.y * u[0]), y: L.x * u[0] + L.y * u[1], k: L.k, col: L.col };
    const mid = rgb(sk.mid), lo = rgb(mix(sk.lo, sk.line, 0.3));
    ctx.lineCap = "round";
    const F = FING.map((f, i) => {
      const c = gp.c[i];
      let a = f[6] + (i - 1.5) * gp.sp * 0.35, x = f[0], y = f[1];
      const pts = [[x, y]], fs = 1 - 0.18 * Math.min(1, c), bends = [1.0, 1.25, 0.85];
      for (let j = 0; j < 3; j++) { a += c * bends[j]; const l = f[2 + j] * fs; x += -Math.sin(a) * l; y += Math.cos(a) * l; pts.push([x, y]); }
      return pts;
    });
    const seg = (p, q, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
    for (let i = 3; i >= 0; i--) for (let j = 0; j < 3; j++) seg(F[i][j], F[i][j + 1], FING[i][5] * (1 - j * 0.09) + 1.8, lo);
    const palm = () => { ctx.beginPath(); ctx.moveTo(-11, -3); ctx.bezierCurveTo(-15, 12, -17, 26, -15.5, 37); ctx.quadraticCurveTo(-2, 44, 14.5, 36); ctx.bezierCurveTo(16, 24, 14, 10, 10, -3); ctx.closePath(); };
    palm(); ctx.fillStyle = mid; ctx.fill(); ctx.strokeStyle = lo; ctx.lineWidth = 1; ctx.stroke();
    ctx.save(); palm(); ctx.clip(); shade(ctx, 0, 18, 1, 0, 17, Lh, 0.9, [-20, -5, 40, 52]);
    ctx.strokeStyle = rgb(sk.line, 0.16); ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-6 + i * 4, 8); ctx.lineTo(FING[i][0] * 0.9, FING[i][1] - 4); ctx.stroke(); }
    ctx.restore();
    for (let i = 3; i >= 0; i--) {
      const pts = F[i], f = FING[i];
      for (let j = 0; j < 3; j++) {
        const w = f[5] * (1 - j * 0.09);
        if (j) seg(pts[j], pts[j + 1], w + 1.2, rgb(sk.lo, 0.8));
        seg(pts[j], pts[j + 1], w, mid);
      }
      ctx.save(); ctx.globalCompositeOperation = "screen";
      const o = nrm(Lh.x, Lh.y);
      ctx.strokeStyle = rgb(mix([255, 230, 210], L.col, 0.5), 0.18 + 0.3 * L.k); ctx.lineWidth = 1.6; ctx.beginPath();
      pts.forEach((p, j) => { const q2 = P(p, o, f[5] * 0.25); if (j) ctx.lineTo(q2[0], q2[1]); else ctx.moveTo(q2[0], q2[1]); });
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = rgb(sk.line, 0.35); ctx.lineWidth = 1;
      for (let j = 1; j < 3; j++) { const p = pts[j], q = nrm(pts[j + 1][0] - p[0], pts[j + 1][1] - p[1]); ctx.beginPath(); ctx.moveTo(p[0] - q[1] * 3, p[1] + q[0] * 3); ctx.lineTo(p[0] + q[1] * 3, p[1] - q[0] * 3); ctx.stroke(); }
      const p2 = pts[2], p3 = pts[3], q = nrm(p3[0] - p2[0], p3[1] - p2[1]);
      ctx.save(); ctx.translate(p3[0] - q[0] * 2.6, p3[1] - q[1] * 2.6); ctx.rotate(Math.atan2(q[1], q[0]) - PI / 2);
      ctx.fillStyle = "rgba(255,228,218,.5)"; ctx.beginPath(); ctx.ellipse(0, 0, 2.4, 3.1, 0, 0, TAU); ctx.fill(); ctx.restore();
      if (gp.c[i] > 0.6) radial(ctx, pts[1][0], pts[1][1], 4, 4, 0, [255, 240, 228], 0.25);
    }
    // 拇指（在最前）
    let a = 0.8 - gp.th * 1.45, x = -10, y = 8;
    const tp = [[x, y]];
    [[16, 0], [13, 0.25 - gp.th * 0.7]].forEach((s) => { a += s[1]; x += -Math.sin(a) * s[0]; y += Math.cos(a) * s[0]; tp.push([x, y]); });
    radial(ctx, -8.5, 14, 8, 12, 0.25, sk.mid, 1);
    seg(tp[0], tp[1], 11.6, lo); seg(tp[1], tp[2], 10, lo);
    seg(tp[0], tp[1], 10, mid); seg(tp[1], tp[2], 8.5, mid);
    ctx.fillStyle = "rgba(255,228,218,.45)"; ctx.beginPath(); ctx.arc(tp[2][0], tp[2][1], 2.4, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* 一段裸露的手腕 / 前臂 */
  function skinLimb(ctx, p, q, w0, w1, sk, L) {
    const u = nrm(q[0] - p[0], q[1] - p[1]), n = [-u[1], u[0]];
    const path = () => { ctx.beginPath(); const a = P(p, n, w0 / 2), b = P(q, n, w1 / 2), c = P(q, n, -w1 / 2), e = P(p, n, -w0 / 2); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(e[0], e[1]); ctx.closePath(); };
    path(); ctx.fillStyle = rgb(sk.mid); ctx.fill();
    ctx.save(); path(); ctx.clip(); const m = lp(p, q, 0.5); shade(ctx, m[0], m[1], n[0], n[1], w0 / 2, L, 1, box(p, q, w0)); ctx.restore();
    ctx.strokeStyle = rgb(sk.lo, 0.7); ctx.lineWidth = 1; path(); ctx.stroke();
  }

  /* ---------- 手臂：锥形袖子（重力下垂、肘内褶），袖口接手腕，手有指节 ---------- */
  function arm(ctx, d, A, st, sk, L, t, ya) {
    const a1 = A.ang[0], a12 = A.ang[0] + A.ang[1];
    const S = [d * 90, -548];
    const E = [S[0] + Math.sin(a1) * d * 150, S[1] + Math.cos(a1) * 150];
    const W = [E[0] + Math.sin(a12) * d * 135, E[1] + Math.cos(a12) * 135];
    const u1 = nrm(E[0] - S[0], E[1] - S[1]), u2 = nrm(W[0] - E[0], W[1] - E[1]);
    const n1 = [-u1[1], u1[0]], n2 = [-u2[1], u2[0]];
    const nE = nrm(n1[0] + n2[0], n1[1] + n2[1]), ua = nrm(u1[0] + u2[0], u1[1] + u2[1]);
    const mit = 1 / Math.max(0.6, nE[0] * n1[0] + nE[1] * n1[1]);
    const up = clamp(-u2[1], 0, 1);
    const Cf = P(W, u2, -(6 + up * 44));
    const hs = 31, he = 24 * mit, hc = (ya ? 36 : 33) - up * 7;
    const sag2 = (20 * Math.abs(u2[0]) + 6) * (1 - up * 0.6) + K.n1(t * 0.9 + d * 3.1) * 3;
    const sag1 = 8 * Math.abs(u1[0]);
    const g1 = n1[1] >= 0 ? 1 : -1, g2 = n2[1] >= 0 ? 1 : -1;
    const Sa = P(S, n1, hs), Sb = P(S, n1, -hs), Ea = P(E, nE, he), Eb = P(E, nE, -he);
    const Ca = P(Cf, n2, hc + (g2 > 0 ? sag2 * 0.45 : 0)), Cb = P(Cf, n2, -(hc + (g2 < 0 ? sag2 * 0.45 : 0)));
    const sleeve = () => {
      ctx.beginPath(); ctx.moveTo(Sa[0], Sa[1]);
      let m = P(lp(Sa, Ea, 0.5), n1, 2 + (g1 > 0 ? sag1 : 0)); ctx.quadraticCurveTo(m[0], m[1], Ea[0], Ea[1]);
      let c1 = P(lp(Ea, Ca, 0.35), n2, 2 + (g2 > 0 ? sag2 * 0.6 : 0)), c2 = P(lp(Ea, Ca, 0.8), n2, 1 + (g2 > 0 ? sag2 : 0));
      ctx.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], Ca[0], Ca[1]);
      const cm = P(Cf, u2, 6); ctx.quadraticCurveTo(cm[0], cm[1], Cb[0], Cb[1]);
      c2 = P(lp(Eb, Cb, 0.8), n2, -(1 + (g2 < 0 ? sag2 : 0))); c1 = P(lp(Eb, Cb, 0.35), n2, -(2 + (g2 < 0 ? sag2 * 0.6 : 0)));
      ctx.bezierCurveTo(c2[0], c2[1], c1[0], c1[1], Eb[0], Eb[1]);
      m = P(lp(Sb, Eb, 0.5), n1, -(2 + (g1 < 0 ? sag1 : 0))); ctx.quadraticCurveTo(m[0], m[1], Sb[0], Sb[1]);
      const sc = P(S, u1, -hs * 0.55); ctx.quadraticCurveTo(sc[0], sc[1], Sa[0], Sa[1]);
      ctx.closePath();
    };
    sleeve(); ctx.fillStyle = rgb(st.robe); ctx.fill();
    ctx.save(); sleeve(); ctx.clip();
    const half = (sg) => { const A0 = P(E, nE, 600), B0 = P(E, nE, -600); ctx.beginPath(); ctx.moveTo(A0[0], A0[1]); ctx.lineTo(B0[0], B0[1]); ctx.lineTo(B0[0] + ua[0] * 600 * sg, B0[1] + ua[1] * 600 * sg); ctx.lineTo(A0[0] + ua[0] * 600 * sg, A0[1] + ua[1] * 600 * sg); ctx.closePath(); };
    ctx.save(); half(-1); ctx.clip(); const m1 = lp(S, E, 0.5); shade(ctx, m1[0], m1[1], n1[0], n1[1], hs + 4, L, 0.95, box(S, E, 70)); ctx.restore();
    ctx.save(); half(1); ctx.clip(); const m2 = lp(E, Cf, 0.5); shade(ctx, m2[0], m2[1], n2[0], n2[1], hc + sag2 * 0.5, L, 0.95, box(E, Cf, 90)); ctx.restore();
    ctx.lineCap = "round";
    const inner = nrm(u2[0] - u1[0], u2[1] - u1[1]);
    const si = nE[0] * inner[0] + nE[1] * inner[1] >= 0 ? 1 : -1;
    const wa = clamp(0.15 + Math.abs(A.ang[1]) * 0.35, 0, 0.55);
    for (let k = 0; k < 3; k++) {
      const off = (k - 1) * 9, p0 = P(P(E, nE, si * he * 0.95), ua, off), p1 = P(P(E, nE, si * he * 0.1), ua, off * 0.6 + 4), pc = P(lp(p0, p1, 0.5), ua, 5);
      ctx.strokeStyle = "rgba(0,0,0," + f3(wa) + ")"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(pc[0], pc[1], p1[0], p1[1]); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255," + f3(wa * 0.25) + ")"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(p0[0] + ua[0] * 3, p0[1] + ua[1] * 3); ctx.quadraticCurveTo(pc[0] + ua[0] * 3, pc[1] + ua[1] * 3, p1[0] + ua[0] * 3, p1[1] + ua[1] * 3); ctx.stroke();
    }
    for (let k = 0; k < 2; k++) {
      const p0 = P(lp(E, Cf, 0.2 + k * 0.15), n2, g2 * (he * 0.2 + k * 7)), p1 = P(Cf, n2, g2 * (hc * 0.35 + k * 10 + sag2 * 0.3)), pc = P(lp(p0, p1, 0.6), n2, g2 * sag2 * 0.6);
      ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.quadraticCurveTo(pc[0], pc[1], p1[0], p1[1]); ctx.stroke();
    }
    { const p0 = P(lp(S, E, 0.18), n1, -g1 * hs * 0.35), p1 = P(lp(S, E, 0.88), n1, -g1 * he * 0.4);
      ctx.strokeStyle = "rgba(0,0,0,.2)"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 1.4; sleeve(); ctx.stroke();
    // 肩头：从颈侧顺到袖子外沿的圆弧，盖住袖子和躯干的接缝
    const no = n1[0] * d > 0 ? n1 : [-n1[0], -n1[1]];
    const O = P(P(S, no, hs), u1, 26), Q = P(P(S, no, hs + 4), u1, -6), I = P(P(S, no, -6), u1, 30);
    const capP = () => { ctx.beginPath(); ctx.moveTo(d * 44, -579); ctx.quadraticCurveTo(Q[0], Q[1], O[0], O[1]); ctx.lineTo(I[0], I[1]); ctx.lineTo(d * 40, -540); ctx.closePath(); };
    capP(); ctx.fillStyle = rgb(st.robe); ctx.fill();
    ctx.save(); capP(); ctx.clip(); shade(ctx, 0, -460, 1, 0, 100 + Math.max(0, Math.abs(O[0]) - 100), L, 0.95, [-160, -620, 320, 140]);
    const tg = ctx.createLinearGradient(0, -585, 0, -560);
    tg.addColorStop(0, "rgba(255,255,255,.07)"); tg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = tg; ctx.fillRect(d * 30 - 60, -590, 120, 40);
    ctx.restore();
    ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(d * 44, -579); ctx.quadraticCurveTo(Q[0], Q[1], O[0], O[1]); ctx.stroke();
    // 袖口：暗色开口 + 镶边
    const cc = P(Cf, u2, 2.5);
    ctx.save(); ctx.translate(cc[0], cc[1]); ctx.rotate(Math.atan2(n2[1], n2[0]));
    ctx.fillStyle = "rgba(6,5,9,.92)"; ctx.beginPath(); ctx.ellipse(0, 0, hc * 0.84, 6.5, 0, 0, TAU); ctx.fill();
    ctx.restore();
    const ia = P(Ca, u2, -4), ib = P(Cb, u2, -4), im = P(Cf, u2, 2);
    ctx.strokeStyle = st.trim; ctx.lineWidth = 8; ctx.lineCap = "butt";
    ctx.beginPath(); ctx.moveTo(ia[0], ia[1]); ctx.quadraticCurveTo(im[0], im[1], ib[0], ib[1]); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(ia[0] - u2[0] * 3, ia[1] - u2[1] * 3); ctx.quadraticCurveTo(im[0] - u2[0] * 3, im[1] - u2[1] * 3, ib[0] - u2[0] * 3, ib[1] - u2[1] * 3); ctx.stroke();
    // 手腕从袖口伸出，接手
    skinLimb(ctx, P(Cf, u2, -2), W, ya ? 20 : 23, ya ? 17 : 20, sk, L);
    let gp = A.gp;
    if (!A.ex) gp = lerpGrip(gp, GRIP.cup, K.smooth(clamp((up - 0.4) / 0.4, 0, 1)));
    hand(ctx, W, u2, d, gp, sk, L);
    return { tip: P(W, u2, 62), wrist: W };
  }

  /* ---------- 脖子 ---------- */
  function neck(ctx, sk, L) {
    const path = () => { ctx.beginPath(); ctx.moveTo(-15, -622); ctx.lineTo(15, -622); ctx.quadraticCurveTo(16, -598, 21, -580); ctx.lineTo(-21, -580); ctx.quadraticCurveTo(-16, -598, -15, -622); ctx.closePath(); };
    path(); ctx.fillStyle = rgb(sk.mid); ctx.fill();
    ctx.save(); path(); ctx.clip();
    shade(ctx, 0, -600, 1, 0, 21, L, 1, [-24, -624, 48, 46]);
    const g = ctx.createLinearGradient(0, -612, 0, -588);
    g.addColorStop(0, rgb(sk.line, 0.6)); g.addColorStop(1, rgb(sk.line, 0));
    ctx.fillStyle = g; ctx.fillRect(-24, -624, 48, 36);
    ctx.restore();
  }

  /* ---------- 上身：交领（中衣、内衫、外袍三层）+ 斜向拉褶 ---------- */
  function torso(ctx, st, L, t, ya) {
    const tp = () => {
      ctx.beginPath(); ctx.moveTo(-68, -338);
      ctx.bezierCurveTo(-72, -410, -90, -470, -98, -528);
      ctx.bezierCurveTo(-100, -552, -86, -566, -62, -572);
      ctx.bezierCurveTo(-44, -578, -30, -584, -22, -590);
      ctx.quadraticCurveTo(0, -584, 22, -590);
      ctx.bezierCurveTo(30, -584, 44, -578, 62, -572);
      ctx.bezierCurveTo(86, -566, 100, -552, 98, -528);
      ctx.bezierCurveTo(90, -470, 72, -410, 68, -338);
      ctx.closePath();
    };
    tp();
    let g = ctx.createLinearGradient(0, -592, 0, -338);
    g.addColorStop(0, rgb(mix(st.robe, [255, 255, 255], 0.07))); g.addColorStop(1, rgb(st.robe));
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); tp(); ctx.clip();
    ctx.lineCap = "round";
    [-1, 1].forEach((sd) => {
      const fold = (a, b, c, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0] * sd, a[1]); ctx.quadraticCurveTo(b[0] * sd, b[1], c[0] * sd, c[1]); ctx.stroke(); };
      fold([84, -520], [60, -430], [30, -356], 11, "rgba(0,0,0,.16)");
      fold([84, -520], [60, -430], [30, -356], 3, "rgba(0,0,0,.26)");
      fold([70, -540], [54, -470], [46, -362], 3, "rgba(0,0,0,.2)");
      fold([78, -505], [56, -420], [22, -360], 3, "rgba(255,255,255,.06)");
    });
    shade(ctx, 0, -460, 1, 0, 100, L, 0.95, [-110, -600, 220, 270]);
    // 交领：V 区内衫 + 中衣白边 + 外袍两片镶边
    ctx.fillStyle = st.inner; ctx.beginPath(); ctx.moveTo(-26, -588); ctx.lineTo(26, -588); ctx.lineTo(-4, -468); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = st.inner2; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-17, -588); ctx.lineTo(-4, -505); ctx.lineTo(15, -588); ctx.stroke();
    const lapB = () => { ctx.beginPath(); ctx.moveTo(30, -592); ctx.quadraticCurveTo(22, -560, 14, -530); ctx.lineTo(-4, -470); };
    const lapA = () => { ctx.beginPath(); ctx.moveTo(-30, -592); ctx.quadraticCurveTo(-22, -560, -12, -528); ctx.lineTo(18, -338); };
    ctx.strokeStyle = st.trim; ctx.lineWidth = 12; lapB(); ctx.stroke();
    ctx.save(); ctx.translate(7, 0); ctx.strokeStyle = "rgba(0,0,0,.38)"; ctx.lineWidth = 9; lapA(); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = st.trim; ctx.lineWidth = 13; lapA(); ctx.stroke();
    ctx.save(); ctx.translate(-4, 0); ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 1.5; lapA(); ctx.stroke(); ctx.restore();
    if (st.gold) {
      ctx.strokeStyle = "rgba(224,176,74,.75)"; ctx.lineWidth = 2;
      [-1, 1].forEach((sd) => { flameMark(ctx, sd * 54, -462, 1.6); ctx.stroke(); flameMark(ctx, sd * 62, -420, 1.1); ctx.stroke(); });
    }
    const sg = ctx.createLinearGradient(0, -338, 0, -380);
    sg.addColorStop(0, "rgba(0,0,0,.35)"); sg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = sg; ctx.fillRect(-100, -380, 200, 44);
    ctx.restore();
    ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 1.5; tp(); ctx.stroke();
  }

  /* ---------- 腰带 + 结 + 两条垂带 ---------- */
  function belt(ctx, st, L, t, sk, ya) {
    const bp = () => { ctx.beginPath(); ctx.moveTo(-72, -364); ctx.quadraticCurveTo(0, -354, 72, -364); ctx.lineTo(70, -328); ctx.quadraticCurveTo(0, -318, -70, -328); ctx.closePath(); };
    bp(); ctx.fillStyle = rgb(st.belt); ctx.fill();
    ctx.save(); bp(); ctx.clip();
    if (st.gold) {
      const g = ctx.createLinearGradient(0, -362, 0, -322);
      g.addColorStop(0, "rgba(255,240,180,.55)"); g.addColorStop(0.35, "rgba(255,255,255,0)"); g.addColorStop(0.7, "rgba(80,50,10,.3)"); g.addColorStop(1, "rgba(255,220,140,.3)");
      ctx.fillStyle = g; ctx.fillRect(-80, -370, 160, 50);
    }
    shade(ctx, 0, -345, 1, 0, 72, L, 0.9, [-80, -370, 160, 50]);
    ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-70, -360); ctx.quadraticCurveTo(0, -350, 70, -360); ctx.stroke();
    ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.moveTo(-70, -331); ctx.quadraticCurveTo(0, -321, 70, -331); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 1.2; bp(); ctx.stroke();
    if (st.gold) {
      const jg = ctx.createRadialGradient(-3, -346, 1, 0, -342, 13);
      jg.addColorStop(0, "#e8fff2"); jg.addColorStop(0.5, "#5fae92"); jg.addColorStop(1, "#1f5a46");
      ctx.fillStyle = jg; ctx.beginPath(); ctx.arc(0, -342, 12, 0, TAU); ctx.fill();
      ctx.strokeStyle = "#ffe08a"; ctx.lineWidth = 2.5; ctx.stroke();
    }
    const kx = st.gold ? -40 : 22, kc = st.knot;
    const tail = (x0, x1, y1, w, ph) => {
      const sw = K.n1(t * 0.7 + ph) * 7;
      ctx.beginPath(); strand(ctx, x0, -338, x1 + sw, y1, 3, w);
      ctx.fillStyle = rgb(kc); ctx.fill();
      ctx.save(); ctx.clip(); shade(ctx, x0, (y1 - 338) / 2, 1, 0, w, L, 0.8, [x0 - 30, -340, 70, y1 + 345]); ctx.restore();
      ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 1; ctx.stroke();
    };
    tail(kx - 4, kx - 12, -190, 15, 1.3); tail(kx + 6, kx + 16, -212, 14, 2.9);
    [-1, 1].forEach((sd) => {
      ctx.save(); ctx.translate(kx + sd * 12, -345); ctx.rotate(sd * 0.5);
      ctx.fillStyle = rgb(kc); ctx.beginPath(); ctx.ellipse(0, 0, 13, 7.5, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.beginPath(); ctx.ellipse(sd * 2, 0, 6, 2.6, 0, 0, TAU); ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = rgb(mix(kc, [0, 0, 0], 0.15)); ctx.beginPath(); ctx.ellipse(kx, -343, 8, 9.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.beginPath(); ctx.ellipse(kx - 2, -347, 3, 3.5, 0, 0, TAU); ctx.fill();
  }

  /* ---------- 下摆：衬里 + 外袍（褶皱、噪声摆动、前襟开衩） ---------- */
  function skirt(ctx, st, L, t, wk, ph, ya) {
    const N = 10, hw1 = ya ? 112 : 124, sk = 10 * Math.sin(ph) * wk;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const e = K.n2(u * 3.1 + 7.3, t * 0.55) * 6 + K.n1(t * 1.3 + u * 4.1) * 2.5;
      const lift = -7 * wk * (Math.max(0, Math.sin(ph)) * K.smooth(u) + Math.max(0, -Math.sin(ph)) * K.smooth(1 - u));
      pts.push([lerp(-hw1, hw1, u) + e + sk, YH + (i % 2 ? -4.5 : 3) + K.n2(u * 4.3, t * 0.7 + 3) * 2 + lift]);
    }
    const path = (xs, dy) => {
      const q = pts.map((p) => [p[0] * xs, p[1] + dy]);
      ctx.beginPath(); ctx.moveTo(-70, YW);
      ctx.bezierCurveTo(-84, YW + 60, q[0][0] + 10, -150, q[0][0], q[0][1]);
      for (let i = 1; i < N; i++) { const m = lp(q[i], q[i + 1], 0.5); ctx.quadraticCurveTo(q[i][0], q[i][1], m[0], m[1]); }
      ctx.lineTo(q[N][0], q[N][1]);
      ctx.bezierCurveTo(q[N][0] - 10, -150, 84, YW + 60, 70, YW);
      ctx.quadraticCurveTo(0, YW - 4, -70, YW); ctx.closePath();
      return q;
    };
    path(1.05, 5); ctx.fillStyle = rgb(st.lining); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 1.2; ctx.stroke();
    const q = path(1, 0); ctx.fillStyle = rgb(st.robe); ctx.fill();
    ctx.save(); path(1, 0); ctx.clip();
    ctx.lineCap = "round";
    const fg = ctx.createLinearGradient(0, YW, 0, -130);
    fg.addColorStop(0, "rgba(0,0,0,0)"); fg.addColorStop(1, "rgba(0,0,0,.3)");
    const hg = ctx.createLinearGradient(0, YW, 0, -130);
    hg.addColorStop(0, "rgba(255,255,255,0)"); hg.addColorStop(1, rgb(mix([255, 255, 255], L.col, 0.5), 0.05 + 0.07 * L.k));
    for (let i = 1; i < N; i++) {
      const u = i / N, p = q[i], x0 = lerp(-52, 52, u), cx = lerp(-92, 92, u) + sk * 0.4;
      const fl = () => { ctx.beginPath(); ctx.moveTo(x0, YW + 18); ctx.quadraticCurveTo(cx, -170, p[0], p[1] + 4); };
      if (i % 2) { ctx.strokeStyle = fg; ctx.lineWidth = 14; fl(); ctx.stroke(); ctx.lineWidth = 3.5; fl(); ctx.stroke(); }
      else { ctx.strokeStyle = hg; ctx.lineWidth = 6; fl(); ctx.stroke(); }
    }
    shade(ctx, sk * 0.5, -180, 1, 0, 128, L, 0.95, [-150, YW - 6, 300, 360]);
    const wg = ctx.createLinearGradient(0, YW, 0, YW + 60);
    wg.addColorStop(0, "rgba(0,0,0,.45)"); wg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = wg; ctx.fillRect(-100, YW - 4, 200, 66);
    // 下摆镶边
    const hem = (dy, w, col) => {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      const m0 = lp(q[0], q[1], 0.5); ctx.moveTo(q[0][0], q[0][1] + dy);
      for (let i = 1; i < N; i++) { const m = lp(q[i], q[i + 1], 0.5); ctx.quadraticCurveTo(q[i][0], q[i][1] + dy, m[0], m[1] + dy); }
      ctx.lineTo(q[N][0], q[N][1] + dy); ctx.stroke(); return m0;
    };
    hem(-3, 8, st.trim);
    if (st.gold) {
      hem(-16, 2, "rgba(224,176,74,.7)");
      ctx.strokeStyle = "rgba(224,176,74,.7)"; ctx.lineWidth = 1.8;
      for (let i = 1; i < N; i += 2) { flameMark(ctx, q[i][0], q[i][1] - 32, 1.3); ctx.stroke(); }
    }
    // 前襟开衩（走路时张开露出衬里）
    const gw = 18 * wk * Math.abs(Math.sin(ph)), hx = 30 + sk * 1.6;
    if (gw > 0.5) { ctx.fillStyle = rgb(st.lining); ctx.beginPath(); ctx.moveTo(20, -200); ctx.lineTo(hx - gw / 2, YH + 6); ctx.lineTo(hx + gw / 2, YH + 6); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = "rgba(0,0,0,.32)"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(12, YW + 10); ctx.quadraticCurveTo(18 + sk * 0.5, -180, hx - gw / 2 - 5, YH + 4); ctx.stroke();
    ctx.strokeStyle = st.trim; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(17, YW + 10); ctx.quadraticCurveTo(24 + sk * 0.5, -180, hx + gw / 2, YH + 4); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 1.4; path(1, 0); ctx.stroke();
  }

  /* ---------- 蔽膝（黑袍、金袍的前垂片） ---------- */
  function apron(ctx, st, L, t, wk, ph) {
    const sw = K.n1(t * 0.6 + 4.2) * 5 + 8 * Math.sin(ph) * wk;
    const ap = () => { ctx.beginPath(); ctx.moveTo(-32, -330); ctx.lineTo(32, -330); ctx.quadraticCurveTo(36 + sw * 0.4, -240, 38 + sw, -150); ctx.quadraticCurveTo(sw, -138, -38 + sw, -150); ctx.quadraticCurveTo(-36 + sw * 0.4, -240, -32, -330); ctx.closePath(); };
    ap(); ctx.fillStyle = rgb(st.apron); ctx.fill();
    ctx.save(); ap(); ctx.clip();
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 3;
    [-14, 12].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, -320); ctx.quadraticCurveTo(x + sw * 0.4, -230, x * 1.2 + sw, -146); ctx.stroke(); });
    shade(ctx, sw * 0.4, -240, 1, 0, 40, L, 0.9, [-50, -335, 100, 200]);
    ctx.strokeStyle = st.trim; ctx.lineWidth = 8; ap(); ctx.stroke();
    if (st.gold) { flameMark(ctx, sw * 0.6, -222, 2.2); ctx.fillStyle = "rgba(224,176,74,.85)"; ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.lineWidth = 1.2; ap(); ctx.stroke();
  }

  /* ---------- 靴尖（下摆下露出） ---------- */
  function boots(ctx, st, wk, ph) {
    const sp = Math.sin(ph) * wk;
    [[-32 + 24 * sp, 8 * wk * Math.max(0, Math.cos(ph))], [32 - 24 * sp, 8 * wk * Math.max(0, -Math.cos(ph))]].forEach((f) => {
      const x = f[0], y = -6 - f[1];
      const g = ctx.createLinearGradient(0, y - 10, 0, y + 8);
      g.addColorStop(0, rgb(mix(st.boot, [255, 255, 255], 0.18))); g.addColorStop(1, rgb(st.boot));
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 19, 10, 0, PI, TAU); ctx.lineTo(x + 19, y + 5); ctx.lineTo(x - 19, y + 5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(x - 19, y + 3, 38, 3);
      ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x - 3, y - 2, 11, 5, 0, PI * 1.1, PI * 1.7); ctx.stroke();
    });
  }

  /* ---------- 肩甲：三片甲叶，随上臂抬起转动 ---------- */
  function pads(ctx, st, L, A) {
    [-1, 1].forEach((d) => {
      const a1 = A[d > 0 ? "R" : "L"].ang[0];
      ctx.save(); ctx.translate(d * 88, -552); ctx.scale(d, 1); ctx.rotate(-clamp(a1 - 0.14, -0.3, 1.6) * 0.45);
      const lit = d * L.x > 0;
      for (let j = 2; j >= 0; j--) {
        const oy = j * 15, ox = j * 5;
        ctx.beginPath(); ctx.moveTo(-34, -22 + oy);
        ctx.quadraticCurveTo(12 + ox, -44 + oy, 50 + ox, -6 + oy);
        ctx.quadraticCurveTo(46 + ox, 4 + oy, 36 + ox, 6 + oy);
        ctx.quadraticCurveTo(4, -14 + oy, -30, -6 + oy); ctx.closePath();
        const g = ctx.createLinearGradient(0, -40 + oy, 10, 8 + oy);
        g.addColorStop(0, st.pad[2]); g.addColorStop(0.35, st.pad[0]); g.addColorStop(1, st.pad[1]);
        ctx.fillStyle = g; ctx.fill();
        if (!lit) { ctx.fillStyle = "rgba(0,0,0," + f3(0.2 + 0.25 * L.k) + ")"; ctx.fill(); }
        else if (L.k > 0.05) { ctx.save(); ctx.globalCompositeOperation = "screen"; ctx.fillStyle = rgb(L.col, 0.25 * L.k); ctx.fill(); ctx.restore(); }
        ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = lit ? rgb(mix([255, 255, 255], L.col, 0.5), 0.6 + 0.3 * L.k) : "rgba(255,255,255,.35)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-30, -21 + oy); ctx.quadraticCurveTo(12 + ox, -42 + oy, 48 + ox, -7 + oy); ctx.stroke();
        ctx.fillStyle = st.gold ? "#fff2c0" : "#e4e9f4"; ctx.beginPath(); ctx.arc(-18 + ox, -22 + oy + j, 1.8, 0, TAU); ctx.fill();
      }
      ctx.restore();
    });
  }

  /* ---------- 预设动作：act = 做动作那只手的 [a1,a2]，oth = 另一只手 ---------- */
  const POSE = {
    idle: { act: [0.14, 0.12], oth: [0.14, 0.12], g: "relax", og: "relax" },
    raise: { act: [1.25, 1.75], oth: [0.22, 0.1], g: "cup", og: "relax" },     // 抬手引火：前臂竖直、掌心朝上
    point: { act: [1.36, 0.22], oth: [0.18, 0.1], g: "point", og: "relax" },   // 指向：手臂平伸、食指伸直
    present: { act: [0.62, 1.05], oth: [0.16, 0.1], g: "open", og: "relax" },  // 摊手讲解：前臂平、掌心向上
    // 以下为表演层新增。角度约定同上：a1 从竖直向下算、正值向外；a12 = a1 + a2 为前臂绝对角。
    facepalm: { act: [2.7, 2.32], oth: [0.14, 0.12], g: "relax", og: "relax" },   // 捂脸：右手贴额，肘向外张
    shrug: { act: [0.7, 0.9], oth: [0.7, 0.9], g: "open", og: "open" },            // 摊手耸肩：双臂外摊、掌心朝上
    cheer: { act: [2.75, 0.25], oth: [2.75, 0.25], g: "open", og: "open" },        // 双手举起欢呼
    cross: { act: [0.15, -1.95], oth: [0.15, -1.95], g: "relax", og: "relax" },    // 抱臂：双手在胸前交叠
    wipe: { act: [2.56, 1.95], oth: [0.14, 0.12], g: "relax", og: "relax" },       // 擦汗：右前臂横过额头
    cover: { act: [2.45, 2.05], oth: [2.45, 2.05], g: "relax", og: "relax" },      // 抱头护脸：双手在头侧上方
    bow: { act: [-0.3, -2.2], oth: [-0.3, -2.2], g: "cup", og: "cup" },            // 拱手：双手在胸前相握
    scratch: { act: [2.78, 1.69], oth: [0.14, 0.12], g: "cup", og: "relax" },      // 挠头：右手抓头顶
    thumb: { act: [1.25, 1.75], oth: [0.14, 0.12], g: "thumbs", og: "relax" },     // 竖拇指：右臂上举、拇指伸出
  };

  function resolveArms(o, ph, wk) {
    const pz = POSE[o.pose] || POSE.idle, I = POSE.idle;
    const pf = POSE[o.from] || null, mx = o.mix === undefined ? 1 : clamp(o.mix, 0, 1); // 交叉过渡：from 为切换前的姿势，mix 0→1
    const k = o.pose && o.pose !== "idle" ? K.eIO(clamp(o.pp === undefined ? 1 : o.pp, 0, 1)) : 0;
    const actR = (o.side || "R") !== "L";
    const R = { actR };
    [["R", 1], ["L", -1]].forEach((e) => {
      const n = e[0], d = e[1], act = (n === "R") === actR;
      const sw = Math.sin(ph + (d > 0 ? 0 : PI)) * wk;
      const fx = pf && mx < 1;
      let tg = act ? pz.act : pz.oth;
      if (fx) { const f0 = act ? pf.act : pf.oth; tg = [lerp(f0[0], tg[0], mx), lerp(f0[1], tg[1], mx)]; }
      let ang = [lerp(I.act[0] + 0.17 * sw, tg[0], k), lerp(I.act[1] + 0.12 * Math.max(0, sw), tg[1], k)];
      if (o["arm" + n]) ang = o["arm" + n];
      const gn = GRIP[act ? pz.g : pz.og];
      let gp = lerpGrip(GRIP.relax, fx ? lerpGrip(GRIP[act ? pf.g : pf.og], gn, mx) : gn, k);
      if (o["grip" + n] && GRIP[o["grip" + n]]) gp = GRIP[o["grip" + n]];
      const f = o["fist" + n];
      if (f !== undefined) gp = lerpGrip(gp, GRIP.fist, clamp(f, 0, 1));
      R[n] = { ang, gp, ex: !!o["grip" + n] || f !== undefined || k > 0 };
    });
    return R;
  }

  /* ---------- 整个人（局部坐标） ---------- */
  function figure(ctx, o, ya, L, t, wk, ph) {
    const st = ya ? YAO : OUTFIT[o.outfit] || OUTFIT.black;
    const sk = ya ? SKIN_Y : SKIN_X;
    const A = resolveArms(o, ph, wk);
    const hp = {
      ya, t, L, sk, st, expr: o.expr || (ya ? "calm" : "neutral"),
      look: clamp(o.look || 0, -1, 1), sh: clamp(o.look || 0, -1, 1) * 9, sway: 10 * Math.sin(ph) * wk * -0.4,
      iris: ya ? ["#9cc0e0", "#4c6e94", "#1c2c44"] : st.gold ? ["#fff2a8", "#e0a63a", "#6a4410"] : ["#8a6040", "#4a2c1a", "#1a0e08"],
      lash: ya ? "#5a5a66" : "#120a0a", brow: ya ? "#e4e8f0" : "#100c10", brand: !ya && st.gold ? "#FFD76A" : null,
      talk: clamp(o.talk || 0, 0, 1), blink: o.blink, soot: clamp(o.soot || 0, 0, 1),
      adult: !ya && !!o.adult,   // 真丹药：o.adult = true 画成年短发 + 胡茬
    };
    if (!ya) boots(ctx, st, wk, ph);
    skirt(ctx, st, L, t, wk, ph, ya);
    if (st.apron) apron(ctx, st, L, t, wk, ph);
    const b = (o.breath === undefined ? 1 : o.breath) * Math.sin(t * TAU / 3.8 + (ya ? 1.3 : 0));
    const bx = 0.01 * b, by = 0.007 * b, rise = -1.4 * b;
    ctx.save();
    ctx.translate(0, YW + rise); ctx.scale(1 + bx, 1 + by); ctx.translate(0, -YW);
    if (o.lean) { ctx.translate(0, YW); ctx.rotate(o.lean); ctx.translate(0, -YW); } // 上身绕腰线前后倾
    hairBack(ctx, hp);
    neck(ctx, sk, L);
    torso(ctx, st, L, t, ya);
    belt(ctx, st, L, t, sk, ya);
    const out = {};
    (A.actR ? ["L", "R"] : ["R", "L"]).forEach((n) => { out[n] = arm(ctx, n === "R" ? 1 : -1, A[n], st, sk, L, t, ya); });
    if (st.pad) pads(ctx, st, L, A);
    ctx.save(); if (o.tilt) { ctx.translate(0, -600); ctx.rotate(o.tilt); ctx.translate(0, 600); } // 歪头：绕颈部
    head(ctx, hp);
    ctx.restore();
    if (o.sweat > 0) sweatDrops(ctx, o.sweat, t);
    if (o.dizzy > 0) dizzyStars(ctx, o.dizzy, t, -770);
    ctx.restore();
    const rot = (p, pv, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - pv[0], y = p[1] - pv[1]; return [pv[0] + x * c - y * s, pv[1] + x * s + y * c]; };
    const up = (p) => { const q = o.lean ? rot(p, [0, YW], o.lean) : p; return [q[0] * (1 + bx), YW + rise + (q[1] - YW) * (1 + by)]; };
    const hd = o.tilt ? rot([hp.sh * HS * 0.3, HY], [0, -600], o.tilt) : [hp.sh * HS * 0.3, HY];
    return { head: up(hd), R: { tip: up(out.R.tip), wrist: up(out.R.wrist) }, L: { tip: up(out.L.tip), wrist: up(out.L.wrist) } };
  }

  /* 全身参数 -> 变换。bob：周期 0.6 s 的弹跳（只往上，幅度 px）；jump：跳起高度 px（状态值，M.act 可插值）；
     squash：落地压扁 0..1（绕脚底）；shake：发抖幅度 px。都为 0 时 on=false，调用方不做任何变换。 */
  function kin(o, t) {
    const bo = o.bob ? o.bob * (0.5 - 0.5 * Math.cos(t * TAU / 0.6)) : 0;
    const dy = -((o.jump || 0) + bo);
    const q = clamp(o.squash || 0, 0, 1) * 0.12;
    const dx = o.shake ? o.shake * (Math.sin(t * 47) * 0.6 + Math.sin(t * 31 + 1) * 0.4) : 0;
    return { dx, dy, sx: 1 + q, sy: 1 - q, on: dx !== 0 || dy !== 0 || q !== 0 };
  }

  /* 汗滴：头侧两滴，循环下落。a 为透明度 0..1 */
  function sweatDrops(ctx, a, t) {
    ctx.save(); ctx.fillStyle = "rgba(190,225,255," + f3(a * 0.9) + ")";
    for (let i = 0; i < 2; i++) {
      const y = -700 + K.frac(t * 0.9 + i * 0.5) * 46;
      ctx.beginPath(); ctx.ellipse(52 + i * 8, y, 3.2, 4.4, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  /* 头顶三颗转圈的星。yTop 为头顶 y（局部坐标），a 透明度 */
  function star(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, an = -PI / 2 + i * PI / 5; ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
    ctx.closePath();
  }
  function dizzyStars(ctx, a, t, yTop) {
    ctx.save(); ctx.fillStyle = "rgba(255,226,120," + f3(a) + ")"; ctx.strokeStyle = "rgba(120,80,0," + f3(a * 0.7) + ")"; ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const an = t * TAU * 0.9 + i * TAU / 3;
      star(ctx, Math.cos(an) * 46, yTop - 12 + Math.sin(an) * 12, 7); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function groundShadow(ctx, wk) {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 150);
    g.addColorStop(0, "rgba(0,0,0,.5)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.save(); ctx.translate(0, 4); ctx.scale(1 + 0.08 * wk, 0.16); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.fill(); ctx.restore();
  }

  /* 灵魂体下摆的雾尾 */
  function wisps(ctx, t) {
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 4; i++) {
      const s = Math.sin(t * 0.9 + i * 1.7), x0 = -60 + i * 40, x1 = x0 * 0.4 + s * 30;
      ctx.beginPath(); strand(ctx, x0, -300, x1, -40 - i * 18, 26 * Math.sin(t * 0.7 + i), 44 - i * 6);
      const g = ctx.createLinearGradient(0, -300, 0, -40);
      g.addColorStop(0, "rgba(150,190,255,.0)"); g.addColorStop(0.35, "rgba(150,190,255,.16)"); g.addColorStop(1, "rgba(150,190,255,0)");
      ctx.fillStyle = g; ctx.fill();
    }
    ctx.restore();
  }

  function build(ctx, o, who) {
    const ya = who === "yaolao";
    const fadeK = ya && o.fade ? 1 - 0.5 * clamp(o.fade, 0, 1) * (0.5 + 0.5 * Math.sin((o.t || 0) * TAU * 1.7)) : 1; // 灵魂体半透明闪烁（修：原来在 t 声明前就用了 t）
    const a = (o.a === undefined ? 1 : o.a) * fadeK, s = o.s || 1, fl = o.flip ? -1 : 1, t = o.t || 0;
    const ox = o.x || 0, oy = o.y || 0;
    const K2 = kin(o, t);
    const bob = ya ? Math.sin(t * 1.6) * 8 * (o.float === undefined ? 1 : o.float) : 0; // o.float 缩放原有漂浮幅度（默认 1 = 8 px）
    const wk = ya || o.walk === undefined ? 0 : clamp(o.walkK === undefined ? 1 : o.walkK, 0, 1);
    const ph = wk ? (o.walk || 0) * TAU : 0;
    const wr = -(1 - Math.abs(Math.sin(ph))) * 6 * wk;
    const L = lightOf(o.light, fl);
    let res = null;
    if (!ya) {
      ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = "source-over";
      ctx.translate(ox, oy); ctx.scale(s * fl, s);
      if (o.shadow !== false) groundShadow(ctx, wk);
      ctx.translate(0, wr);
      if (K2.on) { ctx.translate(K2.dx, K2.dy); ctx.scale(K2.sx, K2.sy); }
      res = figure(ctx, o, false, L, t, wk, ph);
      ctx.restore();
    } else {
      // 灵魂体：先画到离屏，抹掉下半身，再用 1/10 缩小图做蓝色边缘辉光
      // shortcut: 离屏只覆盖画布范围，镜头缩小（scale<1）时画布外的部分会缺；需要时改成按包围盒建离屏
      const cw = ctx.canvas.width, ch = ctx.canvas.height;
      const oc = K.off("char_ghost_" + cw + "x" + ch, cw, ch), g = oc.getContext("2d");
      const x0 = Math.max(0, Math.floor(ox - 460 * s)), y0 = Math.max(0, Math.floor(oy + bob - 900 * s));
      const x1 = Math.min(cw, Math.ceil(ox + 460 * s)), y1 = Math.min(ch, Math.ceil(oy + bob + 60 * s));
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
      if (x1 > x0 && y1 > y0) g.clearRect(x0, y0, x1 - x0, y1 - y0);
      g.save(); g.translate(ox, oy + bob); g.scale(s * fl, s);
      if (K2.on) { g.translate(K2.dx, K2.dy); g.scale(K2.sx, K2.sy); }
      res = figure(g, o, true, L, t, 0, 0);
      g.globalCompositeOperation = "destination-out";
      const fg = g.createLinearGradient(0, -400, 0, -110);
      fg.addColorStop(0, "rgba(0,0,0,0)"); fg.addColorStop(0.5, "rgba(0,0,0,.45)"); fg.addColorStop(1, "rgba(0,0,0,1)");
      g.fillStyle = fg; g.fillRect(-500, -400, 1000, 500);
      g.restore();
      if (x1 > x0 && y1 > y0) {
        const SC = 10, sw = Math.ceil((x1 - x0) / SC), sh = Math.ceil((y1 - y0) / SC);
        const sm = K.off("char_ghost_sm", 260, 160), sg = sm.getContext("2d");
        sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalAlpha = 1; sg.imageSmoothingQuality = "high";
        sg.globalCompositeOperation = "copy"; sg.drawImage(oc, x0, y0, x1 - x0, y1 - y0, 0, 0, sw, sh);
        sg.globalCompositeOperation = "source-in"; sg.fillStyle = "rgb(140,190,255)"; sg.fillRect(0, 0, sw, sh);
        // 在小图上再糊一次（便宜），去掉放大后的台阶边
        const sm2 = K.off("char_ghost_sm2", 260, 160), s2 = sm2.getContext("2d");
        s2.setTransform(1, 0, 0, 1, 0, 0); s2.globalAlpha = 1; s2.globalCompositeOperation = "copy"; s2.filter = "blur(1.6px)";
        s2.drawImage(sm, 0, 0); s2.filter = "none";
        ctx.save(); ctx.globalAlpha *= a;
        const base = ctx.globalAlpha;
        ctx.save(); ctx.translate(ox, oy + bob); ctx.scale(s * fl, s);
        const ag = ctx.createRadialGradient(0, -420, 20, 0, -420, 380);
        ag.addColorStop(0, "rgba(150,190,255,.2)"); ag.addColorStop(1, "rgba(150,190,255,0)");
        ctx.fillStyle = ag; ctx.fillRect(-380, -800, 760, 760);
        ctx.restore();
        const pad = 22 * s;
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = base * 0.8;
        ctx.drawImage(sm2, 0, 0, sw, sh, x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad);
        ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = base * 0.88;
        ctx.drawImage(oc, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = base * 0.2;
        ctx.drawImage(sm2, 0, 0, sw, sh, x0, y0, x1 - x0, y1 - y0);
        ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = base;
        ctx.translate(ox, oy + bob); ctx.scale(s * fl, s);
        wisps(ctx, t);
        ctx.restore();
      }
    }
    const W = (p) => [ox + fl * s * (K2.dx + K2.sx * p[0]), oy + bob + s * (wr + K2.dy + K2.sy * p[1])];
    return { head: W(res.head), handR: W(res.R.tip), handL: W(res.L.tip), wristR: W(res.R.wrist), wristL: W(res.L.wrist), top: W([res.head[0], -760]) };
  }

  /* 关键帧：keys = [[t, {pose, pp, expr, lean, ...}], ...]，t 为场内秒，升序。返回 lt 时刻的 o 参数（可直接展开进 M.char 的 o）。
     数值参数在相邻两关键帧间 smoothstep 插值（缺的一边按 0；只在一边出现则保持）。
     pose：从上一个不同的姿势交叉过渡 0.25 s（from/mix）；上一姿势是 idle 时改为 pp 从 0 缓到 1。
     expr：在关键帧时刻整点切换（脸形是离散的，不做交叉）。 */
  M.act = function (lt, keys) {
    let i = 0;
    while (i + 1 < keys.length && keys[i + 1][0] <= lt) i++;
    const cur = keys[i][1], ta = keys[i][0], nx = keys[i + 1];
    const out = {};
    const u = nx ? K.smooth(clamp((lt - ta) / (nx[0] - ta), 0, 1)) : 0;
    const names = Object.keys(cur).concat(nx ? Object.keys(nx[1]) : []);
    names.forEach((k) => {
      if (k === "pose" || k === "expr") return;
      const a = typeof cur[k] === "number" ? cur[k] : 0;
      const b = nx && typeof nx[1][k] === "number" ? nx[1][k] : a;
      if (typeof cur[k] === "number" || (nx && typeof nx[1][k] === "number")) out[k] = lerp(a, b, u);
    });
    const last = (name) => { for (let j = i; j >= 0; j--) if (keys[j][1][name] !== undefined) return j; return -1; };
    const jp = last("pose"), je = last("expr");
    if (je >= 0) out.expr = keys[je][1].expr;
    if (jp >= 0) {
      out.pose = keys[jp][1].pose;
      let pj = -1;
      for (let j = jp - 1; j >= 0; j--) if (keys[j][1].pose !== undefined) { pj = j; break; }
      const fromP = pj >= 0 ? keys[pj][1].pose : "idle", ds = clamp((lt - keys[jp][0]) / 0.25, 0, 1);
      if (out.pp === undefined) out.pp = fromP === "idle" ? K.smooth(ds) : 1;
      if (fromP !== "idle" && fromP !== out.pose && ds < 1) { out.from = fromP; out.mix = K.smooth(ds); }
    }
    return out;
  };
  /* 字幕时段包络：a 前淡入、b 前淡出，0..1。用法：o.talk = M.beatOn(lt, sub[0], sub[1]) */
  M.beatOn = function (lt, a, b, ramp) {
    const r = ramp || 0.18;
    return K.smooth(clamp((lt - a) / r, 0, 1)) * K.smooth(clamp((b - lt) / r, 0, 1));
  };
  C._kin = kin; C._dizzy = dizzyStars;

  C.xiaoyan = (ctx, o) => build(ctx, o || {}, "xiaoyan");
  C.yaolao = (ctx, o) => build(ctx, o || {}, "yaolao");
  C.OUTFITS = Object.keys(OUTFIT);
  C.POSES = Object.keys(POSE);
  C.GRIPS = Object.keys(GRIP);
})();

/* 炼药作坊查封：简版配角（纳兰桀 / 法官 / 执法人员 / 邻居）。局部坐标同 M.char：原点脚底中心，身高约 720·s。
   M.char.npc(ctx, {x, y, s, flip, a, role})  role: "naranjie" | "judge" | "officer" | "neighbor"
   只画轮廓和色块，没有表情动作。需要细节的场景自己加。 */
(function () {
  "use strict";
  const M = window.M, TAU = Math.PI * 2;
  const ROLES = {
    naranjie: { robe: "#4B2D6B", hair: "#1E1A24", hat: null },
    judge: { robe: "#2A2A30", hair: "#2A2420", hat: "#0E0E12" },
    officer: { robe: "#5A2424", hair: "#1E1A18", hat: "#1A1010" },
    neighbor: { robe: "#6B5A3A", hair: "#5A5048", hat: null },
  };
  /* 表演层：传了下列任一参数才走这里；都没传时仍走下面的原画法，画面不变。
     不支持 sweat / soot / 自动眨眼（只对萧炎、药老生效）。 */
  const K = window.K, lerp = K.lerp, clamp = K.clamp;
  const NPC_KEYS = ["pose", "armL", "armR", "nod", "no", "expr", "talk", "tilt", "lean", "bob", "jump", "squash", "shake", "dizzy", "blink"];
  const NPC_POSE = {
    idle: { act: [0.5, 0], oth: [0.5, 0] },            // 与原画法手臂的走向一致
    point: { act: [1.45, 0.05], oth: [0.5, 0] },        // 指：手臂平伸
    raise: { act: [1.3, 1.8], oth: [0.5, 0] },          // 举手：前臂朝上
    shrug: { act: [0.7, 0.9], oth: [0.7, 0.9] },        // 摊手耸肩：双臂外摊
    cross: { act: [0.15, -1.95], oth: [0.15, -1.95] },  // 抱臂：双手交叠在胸前
    hammer: { act: [0.7, -0.5], oth: [0.5, 0] },        // 落槌：主手向下挥
  };
  function npcAct(ctx, o) {
    const R = ROLES[o.role] || ROLES.neighbor, s = o.s || 1, f = o.flip ? -1 : 1, t = o.t || 0;
    const pz = NPC_POSE[o.pose] || NPC_POSE.idle, kk = K.eIO(clamp(o.pp === undefined ? 1 : o.pp, 0, 1));
    const actR = (o.side || "R") !== "L", ks = M.char._kin(o, t), nod = o.nod || 0, no = o.no || 0;
    ctx.save();
    ctx.translate(o.x, o.y); ctx.scale(f * s, s);
    ctx.globalAlpha = o.a === undefined ? 1 : o.a;
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(0, 0, 110, 22, 0, 0, TAU); ctx.fill();
    if (ks.on) { ctx.translate(ks.dx, ks.dy); ctx.scale(ks.sx, ks.sy); }
    if (o.lean) { ctx.translate(0, -300); ctx.rotate(o.lean); ctx.translate(0, 300); }
    ctx.fillStyle = R.robe; ctx.beginPath(); ctx.moveTo(-95, 0); ctx.lineTo(95, 0); ctx.lineTo(55, -420); ctx.lineTo(-55, -420); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = R.robe; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 34;
    ["R", "L"].forEach((n) => {
      const d = n === "R" ? 1 : -1, tg = (n === "R") === actR ? pz.act : pz.oth;
      const A = o["arm" + n] || [lerp(NPC_POSE.idle.act[0], tg[0], kk), lerp(NPC_POSE.idle.act[1], tg[1], kk)];
      const S = [d * 55, -390], E = [S[0] + Math.sin(A[0]) * d * 72, S[1] + Math.cos(A[0]) * 72];
      const W = [E[0] + Math.sin(A[0] + A[1]) * d * 72, E[1] + Math.cos(A[0] + A[1]) * 72];
      ctx.beginPath(); ctx.moveTo(S[0], S[1]); ctx.lineTo(E[0], E[1]); ctx.lineTo(W[0], W[1]); ctx.stroke();
      ctx.fillStyle = "#E3C7A6"; ctx.beginPath(); ctx.arc(W[0], W[1], 12, 0, TAU); ctx.fill();
    });
    // 头：绕颈部点头（nod）、摇头（no，近似为横向平移加压缩）、歪头（tilt）
    ctx.save();
    ctx.translate(0, -440); ctx.translate(no * 10, nod * 12); ctx.rotate(o.tilt || 0);
    ctx.scale(1 - 0.1 * Math.abs(no), 1 - 0.08 * Math.abs(nod)); ctx.translate(0, 440);
    ctx.fillStyle = "#E3C7A6"; ctx.beginPath(); ctx.arc(0, -500, 62, 0, TAU); ctx.fill();
    ctx.fillStyle = R.hair; ctx.beginPath(); ctx.arc(0, -515, 64, Math.PI, 0); ctx.fill();
    if (R.hat) { ctx.fillStyle = R.hat; ctx.fillRect(-90, -565, 180, 26); ctx.fillRect(-52, -640, 104, 80); }
    const ex = o.expr || "neutral", ink = "#222";
    ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 3; ctx.lineCap = "round";
    if (ex === "shock") {
      [-22, 22].forEach((x) => {
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x, -498, 9, 11, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(x, -497, 3.5, 0, TAU); ctx.fill();
      });
      ctx.beginPath(); ctx.moveTo(-34, -530); ctx.lineTo(-10, -538); ctx.moveTo(34, -530); ctx.lineTo(10, -538); ctx.stroke();
    } else if (ex === "sleepy") {
      ctx.beginPath(); ctx.moveTo(-30, -498); ctx.lineTo(-14, -498); ctx.moveTo(14, -498); ctx.lineTo(30, -498); ctx.stroke();
    } else {
      [-22, 22].forEach((x) => { ctx.beginPath(); ctx.arc(x, -498, 6, 0, TAU); ctx.fill(); });
      if (ex === "angry") { ctx.beginPath(); ctx.moveTo(-34, -522); ctx.lineTo(-10, -512); ctx.moveTo(34, -522); ctx.lineTo(10, -512); ctx.stroke(); }
      if (ex === "smug") { ctx.beginPath(); ctx.moveTo(-30, -506); ctx.lineTo(-14, -506); ctx.moveTo(14, -506); ctx.lineTo(30, -506); ctx.stroke(); }
    }
    const op = o.talk ? o.talk * (0.5 + 0.5 * Math.sin(t * TAU * 5)) : 0; // 说话张口
    ctx.beginPath();
    if (op > 0.02) { ctx.fillStyle = "#3a1414"; ctx.beginPath(); ctx.ellipse(0, -478, 7, 1 + op * 8, 0, 0, TAU); ctx.fill(); }
    else if (ex === "shock") { ctx.fillStyle = "#3a1414"; ctx.beginPath(); ctx.ellipse(0, -478, 6, 8, 0, 0, TAU); ctx.fill(); }
    else if (ex === "angry") { ctx.moveTo(-10, -474); ctx.lineTo(10, -474); ctx.stroke(); }
    else if (ex === "smug") { ctx.moveTo(-10, -478); ctx.quadraticCurveTo(2, -474, 12, -484); ctx.stroke(); }
    else if (ex === "sleepy") { ctx.ellipse(0, -476, 4, 2, 0, 0, TAU); ctx.stroke(); }
    else { ctx.moveTo(-9, -478); ctx.quadraticCurveTo(0, -472, 9, -478); ctx.stroke(); }
    ctx.restore();
    if (o.dizzy > 0) M.char._dizzy(ctx, o.dizzy, t, -610);
    ctx.restore();
    return true;
  }
  M.char.npc = function (ctx, o) {
    if (NPC_KEYS.some((k) => o[k] !== undefined)) return npcAct(ctx, o);
    const R = ROLES[o.role] || ROLES.neighbor, s = o.s || 1, f = o.flip ? -1 : 1;
    ctx.save();
    ctx.translate(o.x, o.y); ctx.scale(f * s, s);
    ctx.globalAlpha = o.a === undefined ? 1 : o.a;
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(0, 0, 110, 22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = R.robe; ctx.beginPath(); ctx.moveTo(-95, 0); ctx.lineTo(95, 0); ctx.lineTo(55, -420); ctx.lineTo(-55, -420); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = R.robe; ctx.lineCap = "round"; ctx.lineWidth = 34;
    ctx.beginPath(); ctx.moveTo(-55, -390); ctx.lineTo(-120, -270); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(55, -390); ctx.lineTo(120, -270); ctx.stroke();
    ctx.fillStyle = "#E3C7A6"; ctx.beginPath(); ctx.arc(0, -500, 62, 0, TAU); ctx.fill();
    ctx.fillStyle = R.hair; ctx.beginPath(); ctx.arc(0, -515, 64, Math.PI, 0); ctx.fill();
    if (R.hat) { ctx.fillStyle = R.hat; ctx.fillRect(-90, -565, 180, 26); ctx.fillRect(-52, -640, 104, 80); }
    ctx.fillStyle = "#222"; ctx.beginPath(); ctx.arc(-22, -498, 6, 0, TAU); ctx.arc(22, -498, 6, 0, TAU); ctx.fill();
    ctx.restore();
  };
})();
