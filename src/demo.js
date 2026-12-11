// 8 秒演示：萧家广场黄昏。萧炎走入 → 停下看碑 → 震惊 → 握拳低头 → 出掌。
// 像素层 384×216（1 格 = 5 屏幕像素）画背景和精灵，整数放大到 1920×1080；镜头轻推在高清层上做（1.00 → 1.07）。
// 碑上的发光字、掌心斗气光、字幕是高清层。全部由时间 t 决定，不用 Math.random / Date。
(function () {
  const LW = 384, LH = 216, K = 5, DUR = 8;
  const cv = document.getElementById('cv'), g = cv.getContext('2d');
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const bgC = mk(LW, LH), low = mk(LW, LH), hd = mk(1920, 1080);
  const bg = bgC.getContext('2d'), lg = low.getContext('2d'), hg = hd.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  const lerp = (a, b, u) => a + (b - a) * clamp(u, 0, 1);
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const STELE = { x: 292, y: 62, w: 34, h: 124 };   // 魔石碑（像素层坐标）
  const GROUND = 150;

  // ── 背景（只画一次）──
  function sky() {
    // 黄昏天色：上紫下橙，相邻两档之间用 2 行棋盘格过渡（像素画的抖动）
    const bands = ['#2a2446', '#3b2f55', '#563a5e', '#764463', '#9a5166', '#bf6466', '#dc7e62', '#eea068'];
    const bh = 13;
    bands.forEach((c, i) => {
      px(bg, 0, i * bh, LW, bh, c);
      if (i > 0) for (let x = 0; x < LW; x++) if ((x + i) % 2 === 0) px(bg, x, i * bh, 1, 1, bands[i - 1]);
      if (i > 0) for (let x = 0; x < LW; x += 2) px(bg, x + (i % 2), i * bh + 1, 1, 1, bands[i - 1]);
    });
    px(bg, 0, bands.length * bh, LW, GROUND - bands.length * bh, '#f2b06e');
    // 落日（左边，半落在远屋后）+ 光晕环
    const sx = 70, sy = 92;
    [[22, '#f6b874'], [17, '#f9c985'], [12, '#fde0a0'], [8, '#fff0c4']].forEach(([r, c]) => {
      bg.fillStyle = c;
      for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); bg.fillRect(sx - w, sy + y, w * 2 + 1, 1); }
    });
    // 几条横云（暗紫，下沿受光）
    const cloud = (x, y, w) => { px(bg, x, y, w, 2, '#6a3f62'); px(bg, x + 3, y - 1, w - 8, 1, '#6a3f62'); px(bg, x + 2, y + 2, w - 4, 1, '#d27a64'); };
    cloud(140, 30, 60); cloud(200, 22, 38); cloud(20, 46, 44); cloud(250, 52, 70); cloud(110, 64, 30);
  }
  // 屋顶：屋脊、两端飞檐上翘、瓦垄竖纹、檐下阴影、墙和柱
  function hall(x, w, ridgeY, eaveY, col) {
    const [roof, roofL, roofD, wall, wallD, post] = col;
    const over = 8;
    for (let y = ridgeY; y <= eaveY; y++) {
      const u = (y - ridgeY) / (eaveY - ridgeY);
      const ext = Math.round(u * u * over);                 // 屋面往下越来越外展（凹曲线）
      const x0 = x - ext, x1 = x + w + ext;
      px(bg, x0, y, x1 - x0, 1, roof);
      for (let k = x0 + 2; k < x1 - 1; k += 4) px(bg, k, y, 1, 1, roofD);   // 瓦垄
      if (y === ridgeY + 1) px(bg, x0, y, x1 - x0, 1, roofL);
    }
    px(bg, x - 2, ridgeY - 2, w + 4, 2, roofD);              // 屋脊
    px(bg, x - 4, ridgeY - 4, 3, 2, roofD); px(bg, x + w + 1, ridgeY - 4, 3, 2, roofD);   // 鸱吻
    // 飞檐角：两端往上翘 3 格
    const e0 = x - over, e1 = x + w + over;
    px(bg, e0 - 3, eaveY - 3, 2, 1, roof); px(bg, e0 - 2, eaveY - 2, 3, 1, roof); px(bg, e0 - 1, eaveY - 1, 3, 1, roof);
    px(bg, e1 + 1, eaveY - 3, 2, 1, roof); px(bg, e1 - 1, eaveY - 2, 3, 1, roof); px(bg, e1 - 2, eaveY - 1, 3, 1, roof);
    px(bg, e0, eaveY + 1, e1 - e0, 1, roofL);                // 檐口受光边
    px(bg, x - 2, eaveY + 2, w + 4, 3, '#24182c');           // 檐下阴影
    px(bg, x, eaveY + 5, w, GROUND - eaveY - 5, wall);
    px(bg, x + w - 6, eaveY + 5, 6, GROUND - eaveY - 5, wallD);
    for (let k = x + 4; k < x + w - 2; k += 14) { px(bg, k, eaveY + 5, 3, GROUND - eaveY - 5, post); px(bg, k + 3, eaveY + 5, 1, GROUND - eaveY - 5, wallD); }
  }
  function town() {
    // 远处屋群（剪影，偏紫）
    hall(118, 60, 96, 106, ['#5a3a58', '#7a4c62', '#4a2e4c', '#6a4458', '#58384c', '#4c3046']);
    hall(196, 52, 100, 110, ['#55385a', '#764a64', '#462c4c', '#664258', '#54364c', '#482e44']);
    // 院墙（灰瓦顶）
    px(bg, 0, 124, LW, 3, '#3a2a40'); px(bg, 0, 123, LW, 1, '#6c4c5e');
    for (let x = 0; x < LW; x += 4) px(bg, x, 124, 1, 2, '#2a1e30');
    px(bg, 0, 127, LW, GROUND - 127, '#8a6058'); px(bg, 0, 127, LW, 1, '#5a3c48');
    for (let x = 6; x < LW; x += 22) px(bg, x, 129, 12, 8, '#7a5250');   // 墙上浅色砖框
    // 近处左侧主厅（大，暖色受光）
    hall(-20, 96, 58, 82, ['#4a3048', '#86586a', '#3a2440', '#a0705c', '#7a5048', '#6a2a2c']);
    // 主厅匾额 + 红灯笼
    px(bg, 18, 92, 26, 9, '#3a2030'); px(bg, 19, 93, 24, 7, '#6a3a2a'); px(bg, 20, 94, 22, 1, '#d8a050');
    for (const lx of [2, 62]) { px(bg, lx + 2, 88, 1, 3, '#2a1a20'); px(bg, lx, 91, 5, 7, '#c8402e'); px(bg, lx, 91, 2, 7, '#e8684a'); px(bg, lx + 4, 91, 1, 7, '#8a2228'); px(bg, lx + 1, 98, 3, 1, '#d8a050'); }
  }
  function floor() {
    // 石板地：越近越亮越大；石缝朝消失点 (200, 120) 汇聚
    const rowsY = [GROUND, 155, 161, 168, 176, 185, 195, 206, LH];
    const tone = ['#a07a68', '#a88070', '#b08878', '#b48c7a', '#b0887a', '#a88274', '#9c786c', '#8e6e64'];
    for (let r = 0; r < rowsY.length - 1; r++) {
      const y0 = rowsY[r], y1 = rowsY[r + 1];
      px(bg, 0, y0, LW, y1 - y0, tone[r]);
      px(bg, 0, y0, LW, 1, '#6c4e4e');                         // 横缝
      px(bg, 0, y0 + 1, LW, 1, r < 3 ? '#c09a84' : '#c49e88'); // 缝下沿受光
      // 竖缝：每行错开半块
      for (let i = -14; i <= 14; i++) {
        const vx = 200, vy = 120, bx = 200 + (i + (r % 2) * 0.5) * 34;
        for (let y = y0 + 1; y < y1; y++) {
          const x = Math.round(vx + (bx - vx) * (y - vy) / (LH - vy));
          if (x >= 0 && x < LW) px(bg, x, y, 1, 1, '#76565a');
        }
      }
    }
    // 石面斑点（固定哈希，不随机）
    for (let y = GROUND + 2; y < LH; y++) for (let x = 0; x < LW; x++) {
      const h = hash(x, y);
      if (h < 0.025) px(bg, x, y, 1, 1, '#8c6a62'); else if (h > 0.985) px(bg, x, y, 1, 1, '#c8a28e');
    }
    // 夕阳在地上的长光带
    for (let y = GROUND + 2; y < 175; y++) for (let x = 40; x < 140; x++) if ((x + y) % 3 === 0 && hash(x, y) < (175 - y) / 40) px(bg, x, y, 1, 1, '#d6a888');
  }

  function stele() {
    const { x, y, w, h } = STELE;
    // 两级石座
    px(bg, x - 8, y + h - 2, w + 16, 6, '#3a2e3c'); px(bg, x - 8, y + h - 2, w + 16, 1, '#6a5866'); px(bg, x - 8, y + h + 4, w + 16, 1, '#1c141e');
    px(bg, x - 4, y + h - 8, w + 8, 6, '#463848'); px(bg, x - 4, y + h - 8, w + 8, 1, '#7a6676');
    // 碑身：黑色魔石，左上受光（亮边 2 格），右侧暗
    px(bg, x, y + 6, w, h - 14, '#2c2438');
    px(bg, x, y + 6, 2, h - 14, '#5c4e70'); px(bg, x + 2, y + 6, 2, h - 14, '#403652');
    px(bg, x + w - 4, y + 6, 4, h - 14, '#1c1626');
    // 圆角碑首
    px(bg, x + 3, y, w - 6, 6, '#2c2438'); px(bg, x + 1, y + 2, w - 2, 4, '#2c2438');
    px(bg, x + 3, y, w - 6, 1, '#6a5c80'); px(bg, x + 1, y + 2, 2, 1, '#6a5c80');
    px(bg, x + w - 4, y + 1, 3, 5, '#1c1626');
    // 碑面内框（刻槽）
    px(bg, x + 6, y + 12, w - 12, 1, '#1a1422'); px(bg, x + 6, y + 13, w - 12, 1, '#4a3e5e');
    px(bg, x + 6, y + h - 16, w - 12, 1, '#1a1422');
    px(bg, x + 6, y + 12, 1, h - 28, '#1a1422'); px(bg, x + w - 7, y + 12, 1, h - 28, '#4a3e5e');
    // 石面纹理
    for (let yy = y + 8; yy < y + h - 10; yy++) for (let xx = x + 4; xx < x + w - 4; xx++) if (hash(xx, yy) < 0.04) px(bg, xx, yy, 1, 1, '#3a3048');
    // 碑脚的投影（朝右下）
    for (let k = 0; k < 18; k++) px(bg, x + w + 8 + k, y + h + 3 - Math.floor(k / 6), 1, 1, '#7a5a56');
  }
  function buildBackdrop() { sky(); town(); floor(); stele(); }
  buildBackdrop();

  // ── 角色时间线 ──
  const R = Math.PI / 2, Q = Math.PI / 4;
  function timeline(t) {
    const cyc = (d) => SpritePlayer.cycle(t, d);
    if (t < 2.4) return { act: 'walk', p: cyc(0.6), yaw: R, x: lerp(6, 146, t / 2.4), face: 'neutral' };
    if (t < 3.0) return { act: 'idle', p: 0, yaw: Q, x: 146, face: 'neutral' };
    if (t < 4.2) return { act: 'shock', p: (t - 3.0) / 1.2, yaw: Q, x: 146, face: 'shock' };
    if (t < 5.4) { const p = (t - 4.2) / 1.2; return { act: 'fist', p, yaw: 0, x: 146, face: p < 0.5 ? 'sad' : 'angry' }; }
    if (t < 7.0) { const p = (t - 5.4) / 1.6; return { act: 'palm', p, yaw: R, x: 146, face: p < 0.25 ? 'serious' : 'angry' }; }
    return { act: 'idle', p: 0, yaw: Q, x: 146, face: 'determined', talk: t > 7.1 && t < 7.8 && Math.floor(t * 8) % 2 === 0 };
  }
  // 镜头：1.00 → 1.07 缓推，中心从画面中间慢慢移到人和碑之间
  function camera(t) {
    const u = ease(clamp(t / DUR, 0, 1)), z = 1 + 0.07 * u;
    const cx = lerp(960, 1160, u), cy = lerp(540, 600, u);
    const w = 1920 / z, h = 1080 / z;
    return { sx: clamp(cx - w / 2, 0, 1920 - w), sy: clamp(cy - h / 2, 0, 1080 - h), sw: w, sh: h };
  }
  // 精灵帧里最靠前（原画朝左，所以是最左）的皮肤像素 = 掌心位置
  function palmPoint(key, feetX, feetY) {
    const d = window.SPR_DATA.xiaoyan, f = d.frames[key], w = f.w || d.w, foot = f.foot || d.foot;
    let best = null;
    f.rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if ('HS'.includes(row[x])) { if (!best || x < best[0]) best = [x, y]; break; } });
    if (!best) return null;
    const mx = w - 1 - best[0], fx = w - 1 - foot[0];   // 朝右：镜像
    return [feetX + (mx - fx), feetY - (foot[1] - best[1]) + 2];
  }

  // ── 高清光效 ──
  // 碑上的发光字：竖排「斗之力 三段」，字外一圈青光；亮度 a 由时间线给
  function steleGlyphs(a, flare) {
    if (a <= 0) return;
    const x = (STELE.x + STELE.w / 2) * K, y0 = (STELE.y + 26) * K;
    const glyphs = ['斗', '之', '力', '', '三', '段'];
    hg.save();
    hg.textAlign = 'center'; hg.textBaseline = 'middle';
    hg.font = 'bold 64px NotoSerifSCLocal, NotoSansSCLocal, serif';
    // 碑面底光
    const grd = hg.createLinearGradient(0, y0 - 60, 0, y0 + 460);
    grd.addColorStop(0, `rgba(90,200,255,${0.10 * a})`); grd.addColorStop(1, 'rgba(90,200,255,0)');
    hg.fillStyle = grd; hg.fillRect((STELE.x + 6) * K, y0 - 60, (STELE.w - 12) * K, 520);
    glyphs.forEach((ch, i) => {
      if (!ch) return;
      const yy = y0 + i * 72;
      hg.shadowColor = `rgba(120,230,255,${Math.min(1, 0.9 * a + flare)})`; hg.shadowBlur = 26 + 30 * flare;
      hg.fillStyle = `rgba(200,250,255,${clamp(a + flare, 0, 1)})`;
      hg.fillText(ch, x, yy);
      hg.shadowBlur = 0; hg.fillStyle = `rgba(255,255,255,${0.55 * a})`; hg.fillText(ch, x - 1, yy - 1);
    });
    hg.restore();
  }
  // 掌心斗气：中心白青光核 + 5 条往前飘的火舌（长度用 sin 闪动，确定性）
  function palmFlame(x, y, s, t) {
    if (s <= 0) return;
    hg.save(); hg.globalCompositeOperation = 'lighter';
    const core = hg.createRadialGradient(x, y, 0, x, y, 120 * s);
    core.addColorStop(0, `rgba(235,255,255,${0.95 * s})`); core.addColorStop(0.25, `rgba(120,230,255,${0.6 * s})`);
    core.addColorStop(1, 'rgba(40,120,255,0)');
    hg.fillStyle = core; hg.fillRect(x - 160 * s, y - 160 * s, 320 * s, 320 * s);
    for (let i = 0; i < 5; i++) {
      const ang = (i - 2) * 0.32 + 0.08 * Math.sin(t * 9 + i * 1.7);
      const len = (110 + 40 * Math.sin(t * 13 + i * 2.3)) * s, wid = (26 - Math.abs(i - 2) * 5) * s;
      const ex = x + Math.cos(ang) * len + 0, ey = y + Math.sin(ang) * len;
      const nx = -Math.sin(ang) * wid, ny = Math.cos(ang) * wid;
      const lg2 = hg.createLinearGradient(x, y, ex, ey);
      lg2.addColorStop(0, `rgba(190,250,255,${0.75 * s})`); lg2.addColorStop(1, 'rgba(60,160,255,0)');
      hg.fillStyle = lg2;
      hg.beginPath(); hg.moveTo(x + nx, y + ny);
      hg.quadraticCurveTo(x + (ex - x) * 0.5 + nx * 1.3, y + (ey - y) * 0.5 + ny * 1.3, ex, ey);
      hg.quadraticCurveTo(x + (ex - x) * 0.5 - nx * 1.3, y + (ey - y) * 0.5 - ny * 1.3, x - nx, y - ny);
      hg.closePath(); hg.fill();
    }
    hg.restore();
  }
  // 冲击波：出掌定格的一瞬，一圈青色环往前扩散
  function shockRing(x, y, u) {
    if (u <= 0 || u >= 1) return;
    hg.save(); hg.globalCompositeOperation = 'lighter';
    hg.strokeStyle = `rgba(150,235,255,${0.8 * (1 - u)})`; hg.lineWidth = 14 * (1 - u) + 2;
    hg.beginPath(); hg.ellipse(x + 260 * u, y, 40 + 60 * u, 90 + 160 * u, 0, 0, Math.PI * 2); hg.stroke();
    hg.restore();
  }

  // ── 字幕（只用中文；一次一条）──
  const SUBS = [
    [0.4, 2.3, '又到测验的日子了。'],
    [2.6, 4.2, '斗之力......三段？'],
    [4.3, 5.4, '三年了......还是三段。'],
    [5.6, 7.9, '那就再来一次！'],
  ];
  function subtitle(t) {
    const s = SUBS.find(([a, b]) => t >= a && t < b);
    if (!s) return;
    const u = clamp((t - s[0]) / 0.18, 0, 1) * clamp((s[1] - t) / 0.18, 0, 1);
    g.save();
    g.globalAlpha = u;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 72px NotoSansSCLocal, sans-serif';
    g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = 'rgba(20,10,24,0.9)';
    g.strokeText(s[2], 960, 1005);
    g.fillStyle = '#fff4dc'; g.fillText(s[2], 960, 1005);
    g.restore();
  }

  function renderFrame(t) {
    t = Number(t) || 0;
    const tl = timeline(t);
    lg.clearRect(0, 0, LW, LH);
    lg.drawImage(bgC, 0, 0);
    const feetX = tl.x, feetY = 186;
    // 脚下影子（半透明，朝右下拖一点）
    lg.fillStyle = 'rgba(52,26,36,0.38)';
    for (let k = -2; k <= 2; k++) { const w = 13 - k * k; lg.fillRect(Math.round(feetX - w + 3), feetY - 1 + k, w * 2, 1); }
    const key = SpritePlayer.drawSprite(lg, 'xiaoyan', {
      x: feetX, y: feetY, s: 1, act: tl.act, p: tl.p, yaw: tl.yaw, face: tl.face, talk: tl.talk,
      light: { col: '#ffb070', a: 0.08 },
    });
    // 像素层整数放大到高清层
    hg.imageSmoothingEnabled = false;
    hg.drawImage(low, 0, 0, LW * K, LH * K);
    // 碑字：2.5 s 起亮，出掌定格时闪一下
    const lit = clamp((t - 2.5) / 0.4, 0, 1) * (0.75 + 0.15 * Math.sin(t * 5));
    const flare = t > 6.0 && t < 6.9 ? 0.6 * (1 - (t - 6.0) / 0.9) : 0;
    steleGlyphs(lit, flare);
    // 掌心斗气
    if (tl.act === 'palm' && key) {
      const pp = palmPoint(key, feetX, feetY);
      const p = tl.p;
      const s = p < 0.25 ? 0.25 + p * 1.6 : p < 0.4 ? 0.9 : p < 0.85 ? 1.0 - (p - 0.4) * 0.6 : 0.4 * (1 - (p - 0.85) / 0.15);
      if (pp) {
        palmFlame((pp[0] + 7) * K, pp[1] * K, s, t);   // 光核在掌前 7 格，掌和手指不被光盖住
        shockRing(pp[0] * K, pp[1] * K, (t - 6.0) / 0.7);
      }
    }
    // 黄昏暗角
    const vg = hg.createRadialGradient(960, 520, 420, 960, 540, 1200);
    vg.addColorStop(0, 'rgba(30,10,30,0)'); vg.addColorStop(1, 'rgba(30,10,30,0.45)');
    hg.fillStyle = vg; hg.fillRect(0, 0, 1920, 1080);
    // 镜头推
    const c = camera(t);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(hd, c.sx, c.sy, c.sw, c.sh, 0, 0, 1920, 1080);
    subtitle(t);
    return { key, t: +t.toFixed(3) };
  }

  window.renderFrame = renderFrame;
  window.__ready = Promise.all([document.fonts.load('bold 72px NotoSansSCLocal'), document.fonts.load('bold 64px NotoSerifSCLocal')]).then(() => true, () => true);
  window.__demoDur = DUR;
  renderFrame(0);
})();
