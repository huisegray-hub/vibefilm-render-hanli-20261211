/* 韩立风萧炎 · 本片共用组件 HL（引擎负责人维护；场景作者只读）。
   全片统一的「原著回放 → 倒带 → 韩立式推演」三段式，都用这里的函数，保证每场观感一致。
   所有函数都是时间的纯函数，禁用 Math.random / Date。 */
(function () {
  "use strict";
  const K = window.K, M = window.M, UI = window.UI, FX = window.FX, W = M.W, H = M.H;
  const HL = (window.HL = {});
  const rgba = (h, a) => K.rgba(h, a);

  /* HL.retro(ctx, k, t, { tag })  原著回放滤镜（屏幕层）。必须在 ui() 的第一行调用（它会把已经合成好的画面
     整屏去饱和、染成棕褐色，压暗四角，加胶片噪点、划痕、轻微闪烁）。k 0..1，用 UI.fadeIO 做淡入淡出。
     tag 给了就在左上角画「原著」签（等于顺手调 HL.tag(ctx, "yuan", tag, k)）。 */
  HL.retro = function (ctx, k, t, o) {
    if (k <= 0) return; o = o || {};
    const f = Math.floor(t * 12);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 0.9 * k; ctx.globalCompositeOperation = "saturation"; ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.78 * k; ctx.globalCompositeOperation = "color"; ctx.fillStyle = "#9C7548"; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.22 * k; ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = "#E2BC8A"; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "source-over";
    // 暗角
    ctx.globalAlpha = k;
    const v = ctx.createRadialGradient(W / 2, H * 0.5, H * 0.32, W / 2, H * 0.5, H * 1.0);
    v.addColorStop(0, "rgba(46,26,10,0)"); v.addColorStop(1, "rgba(46,26,10,.62)");
    ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    // 闪烁
    ctx.globalAlpha = k * (0.03 + 0.04 * M.hash(f, 3)); ctx.fillStyle = "#FFF2D8"; ctx.fillRect(0, 0, W, H);
    // 噪点（亮暗小方块）
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(M.hash(f, i * 3) * W), y = Math.floor(M.hash(f + 5, i * 3 + 1) * H), s = 2 + Math.floor(M.hash(f, i * 3 + 2) * 4);
      ctx.globalAlpha = k * (0.18 + 0.3 * M.hash(i, f));
      ctx.fillStyle = i % 3 ? "#2A1A0C" : "#FFF0D0"; ctx.fillRect(x, y, s, s);
    }
    // 竖划痕
    for (let j = 0; j < 3; j++) {
      if (M.hash(f, 40 + j) < 0.55) continue;
      const x = Math.floor(M.hash(f, 50 + j) * W);
      ctx.globalAlpha = k * 0.16; ctx.fillStyle = j ? "#2A1A0C" : "#FFF0D0"; ctx.fillRect(x, 0, 2, H);
    }
    ctx.restore();
    if (o.tag) HL.tag(ctx, "yuan", o.tag, k);
  };

  /* HL.bottle(ctx, x, y, s=1, glow=0, t=0)  小绿瓶（普通绿色小药瓶，不写任何名字）。x,y 是瓶身中心，屏幕或世界坐标都行。
     s=1 时约 54×66 像素；glow 0..1 给一圈绿光（脉动）。 */
  const BOT = [
    "....kkk....",
    "....ccc....",
    "...kNNNk...",
    "....NlN....",
    "...kNlNk...",
    "..kGGGGGk..",
    ".kGlLGGGGk.",
    ".kGlGGGGgk.",
    ".kGLGGGGgk.",
    ".kGGGGGggk.",
    ".kGGGGgggk.",
    "..kgggggk..",
  ];
  const BOTC = { k: "#0E1A12", c: "#8A5A30", N: "#7FE0A0", l: "#E6FFF0", L: "#B8FFD2", G: "#3FC46E", g: "#1E7A44" };
  HL.bottle = function (ctx, x, y, s, glow, t) {
    s = s || 1; const p = 6 * s, w = BOT[0].length * p, h = BOT.length * p;
    if (glow) FX.glow(ctx, x, y + p, 64 * s, "#6CFF9C", glow * (0.75 + 0.25 * Math.sin((t || 0) * 5)));
    ctx.save();
    const x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
    for (let r = 0; r < BOT.length; r++) for (let c = 0; c < BOT[r].length; c++) {
      const ch = BOT[r][c]; if (ch === ".") continue;
      ctx.fillStyle = BOTC[ch]; ctx.fillRect(x0 + c * p, y0 + r * p, Math.ceil(p), Math.ceil(p));
    }
    ctx.restore();
  };

  /* HL.tag(ctx, mode, text, a=1)  左上角模式签（屏幕坐标，固定在 48,40 起）。
     mode "yuan"：棕色「原著」签 + text（如「第8章」）。在原著回放段用（HL.retro 的 tag 会自动画）。
     mode "hl"：小绿瓶 + 绿色「推演」签 + text（可空）。在韩立式推演段用。
     mode "fact"：金色「原著」签，不加滤镜，用在彩色画面里讲事实的段落。 */
  HL.tag = function (ctx, mode, text, a, t) {
    a = a === undefined ? 1 : a; if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    const hl = mode === "hl";
    const col = hl ? "#5CE08A" : mode === "yuan" ? "#C8945A" : M.COL.gold;
    const head = hl ? "推演" : "原著";
    let x = 48; const y = 40, h = 64;
    if (hl) { HL.bottle(ctx, x + 30, y + h / 2, 0.82, 0.7, t || 0); x += 70; }
    ctx.font = "900 34px " + K.SERIF;
    const hw = ctx.measureText(head).width + 34;
    ctx.fillStyle = hl ? "rgba(10,34,20,.92)" : "rgba(36,20,10,.9)"; ctx.fillRect(x, y, hw, h);
    ctx.fillStyle = col; ctx.fillRect(x, y, hw, 5); ctx.fillRect(x, y, 5, h);
    ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(x, y + h - 5, hw, 5);
    UI.text(ctx, head, x + hw / 2 + 2, y + 45, { size: 34, w: 900, serif: true, col: hl ? "#DFFFE8" : "#FFF0DA", stroke: 0, track: 4 });
    if (text) {
      ctx.font = "700 30px " + K.SANS;
      const tw = ctx.measureText(text).width + 30;
      ctx.fillStyle = "rgba(14,8,20,.78)"; ctx.fillRect(x + hw, y + 8, tw, h - 16);
      UI.text(ctx, text, x + hw + 15, y + 44, { size: 30, w: 700, col: M.COL.bone, stroke: 0, align: "left" });
    }
    ctx.restore();
  };

  /* 场内倒带（同一机位，不算换镜头）。原著段演完后，在 [t0, t0+d] 秒里把画面倒回去，然后韩立式段从倒回去的状态重演。
     HL.rw(lt, t0, d, back)：倒带期间人物、道具要用的时间。lt<t0 返回 lt；[t0,t0+d] 内从 t0 倒退到 t0-back（先慢后快再慢）；
       之后返回 t0-back（停在倒回去的状态；韩立式段自己用另一份 PLAN 接着演）。
     HL.rewindFx(ctx, lt, t0, d, t)：屏幕层故障 + 扫描线 + 左上 ◀◀（放在 ui() 的最后）。配音：在全局秒 t0 登记 "rewind"。 */
  HL.rw = function (lt, t0, d, back) {
    if (lt < t0) return lt;
    return t0 - back * K.eIO(K.seg(lt, t0, t0 + d));
  };
  HL.rewindK = function (lt, t0, d) {
    if (lt < t0 - 0.05 || lt > t0 + d + 0.25) return 0;
    const u = K.seg(lt, t0, t0 + d);
    return lt <= t0 + d ? 0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.2)) : 0.45 * (1 - K.seg(lt, t0 + d, t0 + d + 0.25));
  };
  HL.rewindFx = function (ctx, lt, t0, d, t) {
    const k = HL.rewindK(lt, t0, d);
    if (k > 0) FX.glitch(ctx, k, t, { rewind: lt <= t0 + d });
  };

  /* HL.seal(ctx, x, y, text, u, { col="#C8202A", size=64, rot=-0.1, a })  红色印章砸下：u 0..1（建议 u=K.seg(lt,t0,t0+0.25)），
     从 2.4 倍大砸到 1 倍，落地瞬间轻微回弹；u≥1 一直停着。text 2–6 字，可用 "\n" 分两行。配音：在全局秒 t0 登记 "stamp"。 */
  HL.seal = function (ctx, x, y, text, u, o) {
    if (u <= 0) return; o = o || {};
    const size = o.size || 64, col = o.col || "#C8202A", lines = String(text).split("\n");
    ctx.save();
    ctx.font = "900 " + size + "px " + K.SERIF;
    // 字宽要算上字距（track = size*0.08，每个字后面都有），再留足内框边距，字才不会压到白框
    const track = size * 0.08;
    const tw = Math.max.apply(null, lines.map((l) => ctx.measureText(l).width + track * Array.from(l).length));
    const w = tw + size * 1.15, h = size * (lines.length * 1.12 + 0.75);
    const land = K.seg(u, 0.72, 1), s = u < 0.72 ? 2.4 - 1.45 * K.e3in(u / 0.72) : 0.95 + 0.05 * UI.pop(land);
    ctx.globalAlpha *= (o.a === undefined ? 1 : o.a) * Math.min(1, u * 3);
    ctx.translate(x, y); ctx.rotate(o.rot === undefined ? -0.1 : o.rot); ctx.scale(s, s);
    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 12; ctx.shadowOffsetX = 6; ctx.shadowOffsetY = 6;
    ctx.fillStyle = col; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#FFE8DA"; ctx.lineWidth = Math.max(4, size * 0.08);
    ctx.strokeRect(-w / 2 + size * 0.16, -h / 2 + size * 0.16, w - size * 0.32, h - size * 0.32);
    // 印泥斑驳：几块挖白
    ctx.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 10; i++) {
      const px = (M.hash(i, 7) - 0.5) * w, py = (M.hash(i, 9) - 0.5) * h, r = 2 + M.hash(i, 11) * size * 0.07;
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over";
    lines.forEach((l, i) => UI.text(ctx, l, track / 2, -h / 2 + size * (0.72 + i * 1.12) + size * 0.32, { size, w: 900, serif: true, col: "#FFF4EA", stroke: 0, track }));
    ctx.restore();
  };

  /* HL.bubble(ctx, x, y, text, { a, dir=1, size=40, pop, burst, col })  像素风台词气泡。x,y 是尾巴尖（指向说话人嘴边）。
     dir=1 气泡在尾巴右上方，-1 在左上方。pop 0..1 弹出（默认 1）；burst 0..1 破掉（碎成方块飞散、淡出）。
     字是深色，所以台词可以带「」。 */
  HL.bubble = function (ctx, x, y, text, o) {
    o = o || {}; const a0 = o.a === undefined ? 1 : o.a; if (a0 <= 0) return;
    const size = o.size || 40, dir = o.dir || 1, pop = o.pop === undefined ? 1 : o.pop, burst = o.burst || 0;
    if (pop <= 0 || burst >= 1) return;
    ctx.save();
    ctx.font = "800 " + size + "px " + K.SANS;
    const tw = ctx.measureText(text).width, w = Math.round((tw + size * 1.1) / 5) * 5, h = Math.round(size * 1.9 / 5) * 5;
    const bx = dir > 0 ? x + 20 : x - 20 - w, by = y - 50 - h;
    const s = UI.pop(pop) * (1 + 0.25 * burst);
    ctx.globalAlpha *= a0 * (1 - burst);
    ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y);
    const ink = "#1A1020", paper = o.col || "#FFF8EE";
    ctx.fillStyle = ink;
    ctx.fillRect(bx - 5, by, w + 10, h); ctx.fillRect(bx, by - 5, w, h + 10);
    ctx.fillStyle = paper; ctx.fillRect(bx, by, w, h);
    ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(bx, by + h - 10, w, 10); ctx.fillRect(bx + w - 10, by, 10, h);
    // 尾巴（像素台阶）
    const tx = dir > 0 ? bx + 30 : bx + w - 30;
    for (let i = 0; i < 5; i++) {
      const yy = by + h + i * 10, xx = dir > 0 ? tx - i * 4 : tx + i * 4 - 20 + i * 0;
      ctx.fillStyle = ink; ctx.fillRect(xx - 5, yy, 30 - i * 5 + 5, 10);
      ctx.fillStyle = paper; ctx.fillRect(xx, yy, 20 - i * 5, i === 4 ? 0 : 5);
    }
    ctx.fillStyle = ink; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, bx + w / 2, by + h / 2 + 2);
    // 破掉：方块碎片
    if (burst > 0) {
      for (let i = 0; i < 14; i++) {
        const ang = M.hash(i, 21) * Math.PI * 2, d = burst * (80 + 140 * M.hash(i, 22));
        ctx.fillStyle = i % 2 ? paper : ink;
        ctx.fillRect(bx + w / 2 + Math.cos(ang) * (w * 0.3 + d) - 5, by + h / 2 + Math.sin(ang) * (h * 0.3 + d) - 5, 10, 10);
      }
    }
    ctx.restore();
  };

  /* HL.docCard(ctx, x, y, { title, lines:[...], w=420, h, col, a, rot, s })  档案卡/文字卡（中心点）：米色纸、左上标题条、几行字。
     用于「嫌疑人：药老」「韩立早年的师父·墨大夫」这类只有字的卡片。 */
  HL.docCard = function (ctx, x, y, o) {
    o = o || {}; const a = o.a === undefined ? 1 : o.a; if (a <= 0) return;
    const lines = o.lines || [], col = o.col || "#7A4A26";
    // 每行按「：」拆成 标签 + 内容：标签一列右对齐、加粗、棕色；内容一列左对齐。没有「：」的行整行写。
    const rows = lines.map((l) => { const k = l.indexOf("："); return k > 0 ? [l.slice(0, k + 1), l.slice(k + 1)] : ["", l]; });
    const FS = 30, LH = 52, PADX = 34, HEAD = 66, PADB = 26;
    ctx.save();
    ctx.font = "800 " + FS + "px " + K.SANS;
    const labW = rows.reduce((m, r) => Math.max(m, r[0] ? ctx.measureText(r[0]).width : 0), 0);
    ctx.font = "600 " + FS + "px " + K.SANS;
    const valW = rows.reduce((m, r) => Math.max(m, ctx.measureText(r[1]).width), 0);
    ctx.font = "900 36px " + K.SERIF;
    const tw = o.title ? ctx.measureText(o.title).width + 4 * Array.from(o.title).length + 80 : 0;
    ctx.restore();
    const gap = labW ? 10 : 0;
    const w = Math.round(Math.max(o.w || 380, PADX * 2 + labW + gap + valW, tw));
    const h = Math.round(Math.max(o.h || 0, HEAD + 18 + rows.length * LH + PADB - 10));
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.s) ctx.scale(o.s, o.s);
    const x0 = -w / 2, y0 = -h / 2;
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(x0 + 12, y0 + 14, w, h);               // 投影
    ctx.fillStyle = "#2A1A0E"; ctx.fillRect(x0 - 3, y0 - 3, w + 6, h + 6);                  // 深描边
    ctx.fillStyle = "#F4E9D0"; ctx.fillRect(x0, y0, w, h);                                  // 纸
    ctx.fillStyle = "#FFF8E8"; ctx.fillRect(x0, y0 + HEAD, w, 3); ctx.fillRect(x0, y0, 3, h); // 左上亮边
    ctx.fillStyle = "#DCCBA6"; ctx.fillRect(x0, y0 + h - 7, w, 7); ctx.fillRect(x0 + w - 7, y0, 7, h); // 右下暗边
    // 纸面竖向纤维（像素点，按坐标定死）
    ctx.fillStyle = "rgba(160,120,70,.10)";
    for (let i = 0; i < 26; i++) ctx.fillRect(Math.round(x0 + 10 + M.hash(i, 3) * (w - 30)), Math.round(y0 + HEAD + 10 + M.hash(i, 5) * (h - HEAD - 30)), 3, 3);
    // 标题条：深棕底、下沿一条更深的线、左右两颗铆钉
    ctx.fillStyle = col; ctx.fillRect(x0, y0, w, HEAD);
    ctx.fillStyle = rgba("#000000", 0.28); ctx.fillRect(x0, y0 + HEAD - 5, w, 5);
    ctx.fillStyle = rgba("#FFFFFF", 0.18); ctx.fillRect(x0, y0, w, 3);
    ctx.fillStyle = "#E9C98A"; [x0 + 18, x0 + w - 26].forEach((px) => ctx.fillRect(px, y0 + HEAD / 2 - 5, 8, 8));
    if (o.title) UI.text(ctx, o.title, 0, y0 + HEAD / 2 + 13, { size: 36, w: 900, serif: true, col: "#FFF4E2", stroke: 0, track: 4 });
    // 正文
    const lx = x0 + PADX + labW, vx = lx + gap, top = y0 + HEAD + 18;
    rows.forEach((r, i) => {
      const by = top + i * LH + LH * 0.68;
      if (i > 0) { ctx.fillStyle = "rgba(122,74,38,.22)"; for (let dx = x0 + PADX - 6; dx < x0 + w - PADX + 6; dx += 10) ctx.fillRect(dx, top + i * LH - 2, 5, 2); }
      if (r[0]) UI.text(ctx, r[0], lx, by, { size: FS, w: 800, col: col, stroke: 0, align: "right" });
      UI.text(ctx, r[1], r[0] ? vx : 0, by, { size: FS, w: 600, col: "#2E1E12", stroke: 0, align: r[0] ? "left" : "center" });
    });
    ctx.restore();
  };
})();
