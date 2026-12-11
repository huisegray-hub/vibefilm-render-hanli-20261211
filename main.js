/* 没有药老 · 引擎主层（场景作者只读，不要改）
   每一帧都是全局时间 t 的纯函数：禁用 Math.random / Date。
   合成顺序：场景 draw（世界坐标，像素层+高清层混画）→ 镜头裁切/缩放/震动 → 转场 → 场景 ui（屏幕坐标）→ 字幕 → 暗角。
   接口说明见 SPEC.md。 */
(function () {
  "use strict";
  const K = window.K, D = window.DATA;
  const W = D.W, H = D.H, FPS = D.FPS, PX = D.PX;
  const M = (window.M = { W, H, FPS, PX, D, K });
  let CUTS = D.CUTS.slice();
  M.CUTS = CUTS;
  M.TOTAL = CUTS[CUTS.length - 1];
  const SC = (window.SC = []);
  M.SC = SC;
  M.R = Math.PI / 2;    // yaw：侧面朝右（-M.R 朝左）
  M.Q = Math.PI / 4;    // yaw：3/4 朝右（-M.Q 朝左）
  M.COL = { ink: "#120C18", bone: "#FFF6E6", note: "#CFC6B8", gold: "#FFD76A", red: "#FF4A4A", cyan: "#7FE6FF", qi: "#8FF0FF" };

  /* ---------- 小工具 ---------- */
  M.seg = K.seg; M.lerp = K.lerp; M.clamp = K.clamp; M.ease = K.eIO; M.eOut = K.e3out; M.eIn = K.e3in;
  M.cyc = (lt, dur) => (((lt % dur) + dur) % dur) / dur;          // 循环动作进度 0..1
  M.frame = (t) => Math.round(t * FPS);
  M.hash = (a, b) => { let h = ((a | 0) * 374761393 + (b | 0) * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  M.snap = (v, s) => Math.round(v / (s || PX)) * (s || PX);        // 对齐像素格
  M.mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

  /* ---------- 注册场景 ----------
     M.scene(i, { draw(ctx, lt, t), ui?(ctx, lt, t), cam?, world?, subs?, sfx?, exit? })   i 从 0 起 */
  M.scene = function (i, obj) {
    obj = obj || {};
    obj.subs = obj.subs || [];
    obj.sfx = obj.sfx || [];
    SC[i] = obj;
    return obj;
  };
  M.NAMES = D.NAMES;
  M.shellScene = function (i) {
    return {
      shell: true, subs: [], sfx: [], exit: "cut",
      draw(ctx, lt, t) {
        K.ground(ctx, W, H, "#141020");
        K.text(ctx, "S" + (i + 1) + "  " + D.NAMES[i] + "（空壳）", W / 2, 520, { size: 84, w: 900, serif: true, align: "center", color: M.COL.bone });
        K.text(ctx, "lt " + lt.toFixed(2) + " s / " + (CUTS[i + 1] - CUTS[i]).toFixed(1) + " s    t " + t.toFixed(2) + " s",
          W / 2, 600, { size: 34, align: "center", color: M.COL.note });
      },
    };
  };

  /* ---------- 镜头：推拉摇 ----------
     cam 对象 { x, y, z, rot }：x,y 是世界坐标里画面中心，z ≥ 1 放大（推），rot 弧度（小角度斜构图）。
     M.camTrack(lt, [[lt0, {x,y,z,rot}], [lt1, {z:1.2, ease:'io'|'in'|'out'|'linear'|'cut'}], ...]) 关键帧插值，缺的分量沿用上一帧。
     快捷：M.push(lt, a, b, z0, z1, x, y) 推 / M.pan(lt, a, b, x0, x1, y, z) 横摇。 */
  M.camTrack = function (lt, keys) {
    let cur = { x: W / 2, y: H / 2, z: 1, rot: 0 };
    const list = keys.map(([tk, o]) => {
      cur = { x: o.x ?? cur.x, y: o.y ?? cur.y, z: o.z ?? cur.z, rot: o.rot ?? cur.rot, ease: o.ease || "io" };
      return [tk, cur];
    });
    if (!list.length) return { x: W / 2, y: H / 2, z: 1, rot: 0 };
    if (lt <= list[0][0]) return list[0][1];
    for (let i = 0; i < list.length - 1; i++) {
      const [t0, a] = list[i], [t1, b] = list[i + 1];
      if (lt < t1) {
        if (b.ease === "cut") return a;
        const u = K.seg(lt, t0, t1);
        const e = b.ease === "in" ? K.e3in(u) : b.ease === "out" ? K.e3out(u) : b.ease === "linear" ? u : K.eIO(u);
        return { x: K.lerp(a.x, b.x, e), y: K.lerp(a.y, b.y, e), z: K.lerp(a.z, b.z, e), rot: K.lerp(a.rot, b.rot, e) };
      }
    }
    return list[list.length - 1][1];
  };
  M.push = (lt, a, b, z0, z1, x, y) => ({ x: x ?? W / 2, y: y ?? H / 2, z: K.lerp(z0, z1, K.eIO(K.seg(lt, a, b))), rot: 0 });
  M.pan = (lt, a, b, x0, x1, y, z) => ({ x: K.lerp(x0, x1, K.eIO(K.seg(lt, a, b))), y: y ?? H / 2, z: z ?? 1, rot: 0 });

  /* ---------- 人物：一行调用 ----------
     M.actor(ctx, kind, x, y, { s, act, p, yaw, face, talk, flip, light, alpha, shadow })
     M.actor(ctx, kind, M.track(lt, PLAN))      // 也可直接传 track 的结果（含 x, y）
       x,y  脚底点，世界坐标（像素会对齐到 s 格）；s 每个精灵像素占几个屏幕像素（默认 5）
       act/p/yaw/face/talk/flip 同 SpritePlayer；light 缺省用当前背景的场景光
     返回 { key, x, y, s, box:[x0,y0,x1,y1], pt(name) }，pt('palm'|'head'|'center'|'feet') 给出世界坐标，便于挂光效。
     精灵文件缺失、kind 未注册、帧缺失时画占位剪影，不抛错。 */
  const shadowOf = (ctx, x, y, s, wpx) => {
    ctx.save();
    ctx.fillStyle = "rgba(20,8,24,0.32)";
    const n = Math.max(3, Math.round(wpx / s / 2));
    for (let k = -1; k <= 1; k++) {
      const w = n - Math.abs(k) * 3;
      ctx.fillRect(x - w * s + 3 * s, y + k * s - s, w * 2 * s, s);
    }
    ctx.restore();
  };
  function placeholder(ctx, kind, x, y, s, o) {
    const u = s, x0 = x - 24 * u, y0 = y - 94 * u;
    ctx.save();
    ctx.globalAlpha *= o.alpha ?? 1;
    const body = "#2a2238", lit = "#4c4266";
    const R = (gx, gy, gw, gh, c) => { ctx.fillStyle = c; ctx.fillRect(x0 + gx * u, y0 + gy * u, gw * u, gh * u); };
    R(17, 2, 14, 16, body); R(19, 0, 10, 2, body); R(17, 2, 2, 14, lit);          // 头
    R(21, 18, 6, 4, body);                                                        // 颈
    R(12, 22, 24, 34, body); R(12, 22, 3, 32, lit);                                // 身
    R(8, 24, 4, 26, body); R(36, 24, 4, 26, body); R(8, 24, 1, 24, lit);           // 臂
    R(14, 56, 20, 22, body); R(16, 78, 7, 16, body); R(25, 78, 7, 16, body);       // 下摆、腿
    ctx.font = "600 " + Math.max(14, 4 * u) + "px " + K.SANS; ctx.textAlign = "center";
    ctx.fillStyle = "rgba(255,240,220,0.85)";
    ctx.fillText(kind + "?", x, y0 - 3 * u);
    ctx.restore();
    return { key: null, placeholder: true, w: 48, h: 96, foot: [24, 94], mirror: false };
  }
  function frontPoint(data, key, mirror) {   // 掌心：上半身里最靠前的不透明像素
    const f = data.frames[key], w = f.w || data.w, h = f.h || data.h;
    let best = null;
    for (let yy = Math.floor(h * 0.22); yy < Math.floor(h * 0.62); yy++) {
      const row = f.rows[yy];
      if (!row) continue;
      for (let xx = 0; xx < w; xx++) {   // 原画 Q/S 朝左：最靠左 = 最靠前；镜像在调用处换算
        if (row[xx] && row[xx] !== ".") { if (!best || xx < best[0]) best = [xx, yy]; break; }
      }
    }
    return best;
  }
  function topPoint(data, key) {
    const f = data.frames[key], w = f.w || data.w;
    for (let yy = 0; yy < f.rows.length; yy++) { const xx = f.rows[yy].search(/[^.]/); if (xx >= 0 && xx < w) return [xx, yy]; }
    return [w / 2, 0];
  }
  M.actor = function (ctx, kind, x, y, o) {
    if (typeof x === "object" && x) { o = x; x = o.x; y = o.y; }
    o = o || {};
    const s = o.s || PX;
    x = M.snap(x || 0, s); y = M.snap(y || 0, s);
    const SP = window.SpritePlayer, data = window.SPR_DATA && window.SPR_DATA[kind];
    let r = null;
    try { r = SP && data ? SP.resolve(kind, o) : null; } catch (e) { r = null; }
    if (o.shadow !== false && !o.noShadow) shadowOf(ctx, x, y, s, r ? 30 * s : 30 * s);
    let info;
    if (!r) info = placeholder(ctx, kind, x, y, s, o);
    else {
      ctx.save();
      ctx.globalAlpha *= o.alpha ?? 1;
      try {
        SP.drawSprite(ctx, kind, { x, y, s, act: o.act, p: o.p, yaw: o.yaw, flip: o.flip, face: o.face, talk: o.talk, light: o.light === undefined ? M.F.light : o.light });
      } catch (e) { ctx.restore(); return M.actor(ctx, "__missing_" + kind, x, y, Object.assign({}, o, { shadow: false })); }
      ctx.restore();
      info = r;
    }
    const w = info.w, h = info.h, foot = info.foot;
    const fx = info.mirror ? w - 1 - foot[0] : foot[0];
    const ox = x - fx * s, oy = y - foot[1] * s;
    const res = { kind, key: info.key, x, y, s, box: [ox, oy, ox + w * s, oy + h * s], placeholder: !!info.placeholder };
    res.pt = function (name) {
      if (name === "feet") return [x, y];
      if (name === "center") return [ox + (w * s) / 2, oy + (h * s) * 0.45];
      if (info.placeholder) return name === "head" ? [x, oy + 8 * s] : [x + 18 * s * (o.yaw > 0 ? 1 : -1), oy + 40 * s];
      if (name === "head") { const p = topPoint(info.data, info.key); const px = info.mirror ? w - 1 - p[0] : p[0]; return [ox + px * s, oy + (p[1] + 10) * s]; }
      const fp = frontPoint(info.data, info.key, info.mirror);
      if (!fp) return [x, oy + 40 * s];
      const px = info.mirror ? w - 1 - fp[0] : fp[0];
      return [ox + (px + 0.5) * s, oy + (fp[1] + 0.5) * s];
    };
    return res;
  };

  /* M.track(lt, PLAN) —— 人物分段时间线，返回 { act, p, x, y, yaw, face, talk, ... }
     PLAN = [[lt0, lt1, { act, loop?, x?, y?, yaw?, face?, talk?, ease?, p? }], ...]
       x/y/任意数值字段可写 [起, 止] 在本段内插值（ease 'io'|'linear'|'in'|'out'，默认 io）；
       loop: 秒 → 循环动作（walk/run/sit）的 p = M.cyc；否则 p 在本段内 0→1；
       talk: true → 自动 8 Hz 开合嘴；没写的字段沿用上一段的结束值。 */
  M.track = function (lt, plan) {
    let cur = { act: "idle", x: 0, y: 0, yaw: 0, face: "neutral", talk: false };
    let seg = null, ends = [];
    for (const sg of plan) {
      const st = Object.assign({}, cur);
      for (const k in sg[2]) { const v = sg[2][k]; st[k] = Array.isArray(v) ? v[0] : v; }
      const en = Object.assign({}, st);
      for (const k in sg[2]) { const v = sg[2][k]; if (Array.isArray(v)) en[k] = v[1]; }
      ends.push([sg, st, en]);
      cur = en;
    }
    if (!ends.length) return cur;
    seg = ends.find(([sg]) => lt < sg[1]) || ends[ends.length - 1];
    if (lt < ends[0][0][0]) seg = ends[0];
    const [sg, st, en] = seg, o = sg[2];
    const u = K.seg(lt, sg[0], sg[1]);
    const e = o.ease === "linear" ? u : o.ease === "in" ? K.e3in(u) : o.ease === "out" ? K.e3out(u) : K.eIO(u);
    const r = {};
    for (const k in st) r[k] = typeof st[k] === "number" && typeof en[k] === "number" ? K.lerp(st[k], en[k], e) : en[k];
    if (o.x && Array.isArray(o.x) && o.loop) r.x = K.lerp(st.x, en.x, o.ease ? e : u);   // 走路：默认匀速
    r.p = o.p !== undefined ? (Array.isArray(o.p) ? K.lerp(o.p[0], o.p[1], u) : o.p) : o.loop ? M.cyc(lt - sg[0], o.loop) : u;
    r.talk = !!o.talk && Math.floor((lt - sg[0]) * 8) % 2 === 0;
    delete r.loop; delete r.ease;
    return r;
  };

  /* ---------- 音效登记：场景对象 sfx: [[t(全局秒), "名", 增益(默认 1)], ...] ---------- */
  M.sfxCues = function () {
    const out = [];
    SC.forEach((sc, i) => {
      if (!sc) return;
      (sc.sfx || []).forEach((c) => out.push({ t: +c[0], name: c[1], gain: c[2] ?? 1, scene: i + 1 }));
      if (sc.exit === "rewind" && i < CUTS.length - 2) out.push({ t: CUTS[i + 1] - M.RW, name: "rewind", gain: 0.9, scene: i + 1, auto: true });
    });
    return out.sort((a, b) => a.t - b.t);
  };
  /* render.py 用：全片结构 */
  M.inspect = function () {
    return {
      cuts: CUTS, total: M.TOTAL, sfxNames: D.SFX, kinds: D.KINDS, bgm: D.BGM,
      loadedKinds: Object.keys(window.SPR_DATA || {}),
      scenes: CUTS.slice(0, -1).map((c, i) => {
        const sc = SC[i];
        return { i, has: !!sc, shell: !sc || !!sc.shell, subs: (sc && sc.subs) || [], sfx: (sc && sc.sfx) || [], exit: (sc && sc.exit) || "cut", world: (sc && sc.world) || [W, H] };
      }),
      cues: M.sfxCues(),
    };
  };

  /* ---------- 帧状态 ---------- */
  M.F = { t: 0, lt: 0, i: 0, light: null, shake: [0, 0] };

  /* ---------- 转场（写在场景对象 exit 上；下一场的入场由上一场的 exit 决定） ----------
     "cut"    直切（默认）
     "fade"   出 0.35 s 淡到黑，入 0.35 s 从黑淡入
     "flash"  出 0.25 s 白闪，入 0.3 s 白褪
     "wipe"   像素块擦除：出 0.45 s 方块从左往右盖黑，入 0.45 s 继续往右揭开
     "rewind" 倒带故障：本场最后 M.RW 秒画面倒着播（M.RWX 倍速）+ 扫描线/错位/色偏/◀◀，下一场前 0.45 s 故障衰减；自动登记 rewind 音效
     场内也可直接调 FX.glitch / FX.scan / M.wipeBlocks 做局部效果。 */
  M.RW = 0.8; M.RWX = 4.0;
  const TRD = { fade: [0.22, 0.22], flash: [0.18, 0.22], wipe: [0.32, 0.32], rewind: [M.RW, 0.35], cut: [0, 0] };
  M.TRD = TRD;
  M.wipeBlocks = function (ctx, k, enter) {   // k 0..1；enter=false 盖上，true 揭开
    if (enter ? k >= 1 : k <= 0) return;
    const bs = 80, nx = W / bs, ny = Math.ceil(H / bs);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = M.COL.ink;
    for (let gy = 0; gy < ny; gy++) for (let gx = 0; gx < nx; gx++) {
      const th = (gx / nx) * 0.75 + M.hash(gx, gy) * 0.25;   // 左边的块先动
      if (enter ? k < th : k > th) ctx.fillRect(gx * bs, gy * bs, bs, bs);
    }
    ctx.restore();
  };

  /* ---------- 字幕（引擎画，场景只登记） ----------
     subs: [[a, b, "中文"]]，a/b 全局秒。底部居中，54px 粗体，深色描边，淡入 0.2 s、淡出 0.2 s，同一时刻只画一条。
     每条 ≤ 22 字（不含标记），只用中文；可用 [[金字]] {{红字}} 标记重点。规范由 render.py check 检查。 */
  M.SUB = { size: 54, y: 1006, max: 22, fade: 0.2 };
  const MARK = /\[\[(.+?)\]\]|\{\{(.+?)\}\}/g;
  M.stripMark = (s) => s.replace(/\[\[|\]\]|\{\{|\}\}/g, "");
  function richLine(ctx, s, x, y, base) {
    const parts = []; let last = 0, m; MARK.lastIndex = 0;
    while ((m = MARK.exec(s))) {
      if (m.index > last) parts.push([s.slice(last, m.index), base]);
      parts.push([m[1] || m[2], m[1] ? M.COL.gold : "#FF6A5A"]);
      last = MARK.lastIndex;
    }
    if (last < s.length) parts.push([s.slice(last), base]);
    const tot = parts.reduce((a, p) => a + ctx.measureText(p[0]).width, 0);
    let cx = x - tot / 2;
    ctx.textAlign = "left";
    ctx.lineJoin = "round"; ctx.lineWidth = 11; ctx.strokeStyle = "rgba(16,8,22,0.94)";
    parts.forEach((p) => { ctx.strokeText(p[0], cx, y); cx += ctx.measureText(p[0]).width; });
    cx = x - tot / 2; ctx.shadowColor = "transparent";
    parts.forEach((p) => { ctx.fillStyle = p[1]; ctx.fillText(p[0], cx, y); cx += ctx.measureText(p[0]).width; });
  }
  M.subLine = function (ctx, s, y) {   // 样张用：按字幕样式画一行
    ctx.save(); ctx.font = "700 " + M.SUB.size + "px " + K.SANS; ctx.letterSpacing = "2px"; ctx.textBaseline = "alphabetic";
    ctx.shadowColor = "rgba(0,0,0,.7)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3;
    richLine(ctx, s, W / 2, y || M.SUB.y, M.COL.bone); ctx.restore();
  };
  M.allSubs = function () { const out = []; SC.forEach((s) => s && s.subs && s.subs.forEach((x) => out.push(x))); return out.sort((a, b) => a[0] - b[0]); };
  function drawSubs(ctx, t) {
    const subs = M.allSubs();
    let cur = null, band = 0;
    for (const s of subs) {
      if (t >= s[0] && t < s[1]) cur = s;
      band = Math.max(band, K.smooth(K.seg(t, s[0] - 0.3, s[0])) * (1 - K.smooth(K.seg(t, s[1], s[1] + 0.3))));
    }
    if (band > 0) {
      const g = ctx.createLinearGradient(0, 860, 0, H);
      g.addColorStop(0, "rgba(10,6,14,0)"); g.addColorStop(0.5, "rgba(10,6,14,.38)"); g.addColorStop(1, "rgba(10,6,14,.6)");
      ctx.save(); ctx.globalAlpha = band; ctx.fillStyle = g; ctx.fillRect(0, 860, W, H - 860); ctx.restore();
    }
    if (!cur) return;
    const kin = K.seg(t, cur[0], cur[0] + M.SUB.fade), kout = K.seg(t, cur[1] - M.SUB.fade, cur[1]);
    const a = K.smooth(kin) * (1 - K.smooth(kout));
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = "700 " + M.SUB.size + "px " + K.SANS; ctx.letterSpacing = "2px"; ctx.textBaseline = "alphabetic";
    ctx.shadowColor = "rgba(0,0,0,.7)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3;
    richLine(ctx, cur[2], W / 2, M.SUB.y + (1 - K.e3out(kin)) * 10, M.COL.bone);
    ctx.restore();
  }

  /* ---------- 合成 ---------- */
  const out = document.getElementById("c"), octx = out.getContext("2d");
  const layer = M.mk(W, H), lctx = layer.getContext("2d");
  const tmp = M.mk(W, H), tctx = tmp.getContext("2d");
  M.layer = layer; M.out = out;
  function sceneAt(t) { for (let i = 0; i < CUTS.length - 1; i++) if (t < CUTS[i + 1]) return i; return CUTS.length - 2; }
  M.sceneAt = sceneAt;
  function resetCtx(c) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    c.filter = "none"; c.shadowColor = "transparent"; c.shadowBlur = 0; c.imageSmoothingEnabled = true;
    c.letterSpacing = "0px";
  }
  function camOf(sc, lt, t) {
    if (!sc.cam) return { x: W / 2, y: H / 2, z: 1, rot: 0 };
    if (typeof sc.cam === "function") return Object.assign({ x: W / 2, y: H / 2, z: 1, rot: 0 }, sc.cam(lt, t));
    return M.camTrack(lt, sc.cam);
  }
  function composite(cam, ww, wh) {
    const rot = cam.rot || 0, ca = Math.abs(Math.cos(rot)), sa = Math.abs(Math.sin(rot));
    const sh = M.F.shake;
    let z = Math.max(cam.z || 1, (W * ca + H * sa) / ww, (W * sa + H * ca) / wh);
    if (sh[0] || sh[1]) z *= 1 + 2 * Math.max(Math.abs(sh[0]) / W, Math.abs(sh[1]) / H) + 0.002;
    const hw = (W * ca + H * sa) / (2 * z), hh = (W * sa + H * ca) / (2 * z);
    const x = K.clamp(cam.x, hw, ww - hw), y = K.clamp(cam.y, hh, wh - hh);
    resetCtx(octx);
    octx.fillStyle = M.COL.ink; octx.fillRect(0, 0, W, H);
    const nearInt = !rot && Math.abs(z - Math.round(z)) < 0.004;
    octx.imageSmoothingEnabled = !nearInt; octx.imageSmoothingQuality = "high";
    octx.translate(W / 2 + sh[0], H / 2 + sh[1]);
    if (rot) octx.rotate(rot);
    octx.scale(z, z);
    octx.translate(-x, -y);
    octx.drawImage(layer, 0, 0);
    resetCtx(octx);
    M.F.cam = { x, y, z, rot };
  }
  M.toScreen = (wx, wy) => { const c = M.F.cam || { x: W / 2, y: H / 2, z: 1 }; return [(wx - c.x) * c.z + W / 2, (wy - c.y) * c.z + H / 2]; };

  function vignette(ctx) {
    const v = ctx.createRadialGradient(W / 2, H * 0.48, H * 0.45, W / 2, H * 0.48, H * 1.05);
    v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(10,4,16,.38)");
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  window.renderFrame = function (t) {
    t = K.clamp(+t || 0, 0, M.TOTAL - 1e-4);
    const i = sceneAt(t), a = CUTS[i], b = CUTS[i + 1], Dd = b - a, lt = t - a;
    const sc = SC[i] || M.shellScene(i), prev = i > 0 ? SC[i - 1] || null : null;
    const last = i >= CUTS.length - 2;
    const ex = last ? "cut" : sc.exit || "cut", en = prev ? prev.exit || "cut" : "cut";
    // 倒带：本场最后 RW 秒反着播
    let ltd = lt, glitch = 0;
    if (ex === "rewind" && lt > Dd - M.RW) {
      const u = (lt - (Dd - M.RW)) / M.RW;
      ltd = Math.max(0, Dd - M.RW - u * M.RW * M.RWX);
      glitch = 0.35 + 0.65 * u;
    }
    if (en === "rewind" && lt < TRD.rewind[1]) glitch = Math.max(glitch, 1 - lt / TRD.rewind[1]);
    M.F = { t, lt: ltd, i, light: null, shake: [0, 0], glitch };
    const world = sc.world || [W, H];
    if (layer.width !== world[0] || layer.height !== world[1]) { layer.width = world[0]; layer.height = world[1]; }
    resetCtx(lctx);
    lctx.fillStyle = M.COL.ink; lctx.fillRect(0, 0, layer.width, layer.height);
    try { sc.draw(lctx, ltd, a + ltd); }
    catch (e) {
      console.error("scene S" + (i + 1) + " draw error @" + t.toFixed(2) + ": " + (e && e.stack || e));
      resetCtx(lctx); K.text(lctx, "S" + (i + 1) + " 报错：" + e, 40, 80, { size: 36, color: "#FF5050" });
    }
    let cam;
    try { cam = camOf(sc, ltd, a + ltd); } catch (e) { console.error("scene S" + (i + 1) + " cam error: " + e); cam = { x: W / 2, y: H / 2, z: 1 }; }
    composite(cam, world[0], world[1]);
    if (sc.ui) {
      octx.save();
      try { sc.ui(octx, ltd, a + ltd); } catch (e) { console.error("scene S" + (i + 1) + " ui error @" + t.toFixed(2) + ": " + (e && e.stack || e)); }
      octx.restore(); resetCtx(octx);
    }
    // 出场转场
    const [eoD] = TRD[ex] || [0], [, eiD] = TRD[en] || [0, 0];
    const eo = eoD ? K.seg(lt, Dd - eoD, Dd) : 0, ei = eiD ? 1 - K.seg(lt, 0, eiD) : 0;
    const over = (col, al) => { if (al > 0) { octx.save(); octx.globalAlpha = Math.min(1, al); octx.fillStyle = col; octx.fillRect(0, 0, W, H); octx.restore(); } };
    if (ex === "fade") over(M.COL.ink, eo);
    if (ex === "flash") over("#FFF8EC", K.e3in(eo) * 0.96);
    if (ex === "wipe") M.wipeBlocks(octx, eo, false);
    if (en === "fade") over(M.COL.ink, ei);
    if (en === "flash") over("#FFF8EC", K.e3in(ei) * 0.96);
    if (en === "wipe" && ei > 0) M.wipeBlocks(octx, 1 - ei, true);
    if (glitch > 0 && window.FX) FX.glitch(octx, glitch, t, { rewind: ex === "rewind" && lt > Dd - M.RW });
    drawSubs(octx, t);
    if (t > M.TOTAL - 0.6) over("#000", K.seg(t, M.TOTAL - 0.6, M.TOTAL));
    vignette(octx);
    return { i, lt: +ltd.toFixed(3) };
  };

  /* ---------- 调试：引擎演示 / 背景预览（render.py engine 用） ---------- */
  M.useDemo = function (obj, dur) {
    CUTS.length = 0; CUTS.push(0, dur);
    M.TOTAL = dur; SC.length = 0; SC[0] = obj;
  };
  M.debugWorld = function (fn, ww, wh) {   // 把 fn(ctx) 画进 ww×wh 画布，返回 dataURL
    const c = M.mk(ww || W, wh || H), g = c.getContext("2d");
    M.F = { t: 0, lt: 0, i: 0, light: null, shake: [0, 0], glitch: 0 };
    g.fillStyle = M.COL.ink; g.fillRect(0, 0, c.width, c.height);
    fn(g, c);
    return c.toDataURL("image/png");
  };

  const fontLoads = [
    document.fonts.load('700 54px "Noto Sans SC"', "斗之力三段如果戒指里没有那个老头呢"),
    document.fonts.load('900 80px "Noto Serif SC"', "斗之力三段斗者斗王斗帝"),
    document.fonts.load('500 28px "Noto Sans SC"', "原著第章"),
  ];
  // render.py 在页面 load 之后调用 whenReady()（此时精灵、演示脚本都已执行）
  window.whenReady = () => Promise.all(fontLoads.concat([window.__spritesReady || Promise.resolve()]))
    .then(() => document.fonts.ready).then(() => { window.renderFrame(0); return true; }, (e) => { console.error("ready: " + e); return false; });
})();
