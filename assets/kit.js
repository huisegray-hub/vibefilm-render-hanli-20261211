/* 异火榜 · 共享基础工具 K —— 所有画面都是时间 t 的纯函数，禁用 Math.random / Date */
(function () {
  "use strict";
  const K = {};
  const C = (K.C = { ground: "#07060C", bone: "#E6E0F0", note: "#A9A2BC", dim: "#6A6480" });
  K.SANS = '"Noto Sans SC", sans-serif';
  K.SERIF = '"Noto Serif SC", serif';

  const clamp = (K.clamp = (v, a, b) => (v < a ? a : v > b ? b : v));
  const lerp = (K.lerp = (a, b, k) => a + (b - a) * k);
  K.seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  K.eOut = (k) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k));
  K.e3out = (k) => 1 - Math.pow(1 - k, 3);
  K.e3in = (k) => k * k * k;
  K.eIO = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  K.smooth = (k) => k * k * (3 - 2 * k);
  K.frac = (x) => x - Math.floor(x);
  // 带种子的伪随机（mulberry32）：每帧用同一个种子重建，得到同样的序列
  K.prng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a += 0x6d2b79f5;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  const hash = (K.hash = (n) => {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  });
  const n1 = (K.n1 = (x) => {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    return lerp(hash(i), hash(i + 1), u) * 2 - 1;
  });
  K.n2 = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const h = (a, b) => hash(a * 57.0 + b * 113.0);
    return lerp(lerp(h(ix, iy), h(ix + 1, iy), ux), lerp(h(ix, iy + 1), h(ix + 1, iy + 1), ux), uy) * 2 - 1;
  };
  K.rgba = (hex, a) => {
    const v = parseInt(hex.slice(1), 16);
    return "rgba(" + (v >> 16) + "," + ((v >> 8) & 255) + "," + (v & 255) + "," + a + ")";
  };

  K.ground = function (ctx, w, h, col) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.fillStyle = col || C.ground;
    ctx.fillRect(0, 0, w, h);
  };
  // 离屏画布缓存（静态背景层用）
  const offs = {};
  K.off = function (key, w, h) {
    let c = offs[key];
    if (!c) { c = document.createElement("canvas"); c.width = w; c.height = h; offs[key] = c; c.fresh = true; }
    return c;
  };

  K.text = function (ctx, s, x, y, o) {
    o = o || {};
    ctx.save();
    ctx.globalAlpha *= o.a === undefined ? 1 : o.a;
    ctx.font = (o.w || 500) + " " + (o.size || 30) + "px " + (o.serif ? K.SERIF : K.SANS);
    ctx.fillStyle = o.color || C.bone;
    ctx.textAlign = o.align || "left";
    ctx.textBaseline = o.base || "alphabetic";
    if (o.track) ctx.letterSpacing = o.track + "px";
    ctx.fillText(s, x, y);
    ctx.restore();
  };

  /* 注释：圆点 + 折线引线 + 文字。o:{x,y,tx,ty,zh,en,p,color,tcolor,size,alpha} */
  K.label = function (ctx, o) {
    const p = clamp(o.p === undefined ? 1 : o.p, 0, 1);
    if (p <= 0) return;
    const col = o.color || C.bone;
    const ex = o.ex === undefined ? o.tx : o.ex;
    const lp = clamp(p * 1.8, 0, 1);
    ctx.save();
    ctx.globalAlpha *= o.alpha === undefined ? 1 : o.alpha;
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(o.x, o.y, 5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(o.x, o.y, 1.8, 0, Math.PI * 2); ctx.fill();
    const pts = [[o.x, o.y], [ex, o.ty], [o.tx, o.ty]];
    const segs = [Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]), Math.abs(pts[2][0] - pts[1][0])];
    let rem = (segs[0] + segs[1]) * lp;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < 2; i++) {
      const k = Math.min(1, rem / Math.max(1, segs[i]));
      ctx.lineTo(lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k));
      rem -= segs[i];
      if (rem <= 0) break;
    }
    ctx.stroke();
    const ta = clamp((p - 0.45) / 0.4, 0, 1);
    if (ta > 0) {
      ctx.globalAlpha *= ta;
      const right = o.tx >= ex;
      ctx.textAlign = right ? "left" : "right";
      const gx = o.tx + (right ? 12 : -12);
      ctx.font = "500 " + (o.size || 30) + "px " + K.SANS;
      ctx.fillStyle = o.tcolor || C.bone;
      ctx.fillText(o.zh, gx, o.ty - 8);
      if (o.en) {
        ctx.font = "400 " + ((o.size || 30) * 0.7).toFixed(0) + "px " + K.SANS;
        ctx.fillStyle = C.note;
        ctx.fillText(o.en, gx, o.ty + 24);
      }
    }
    ctx.restore();
  };

  window.K = K;
})();

