/* S9 天墓（99–110 s，i=8）：远古遗迹（ruins）压暗当天墓，天边一层红雾。一个镜头，推拉。
   棕褐回放（原著第1634章、第1636章）：光柱罩住萧炎（xiaoyanZong），震惊后定神；打坐（sit），光环外扩；
   日历卡 101.9–103.9 s（停 2.0 s）：左边撕十二页「天墓一年」，右边撕两页多「外面两个多月」。
   计划里这一场没有倒带（原著和韩立式差别最小）：回放结束时小绿瓶亮起配 ding，转彩色推演：
   抬头坏笑「能长租吗？」；远处红雾里闪光，「闭关中」木牌落下，萧炎闭眼；小字「凡人：一闭关就是二十年」。 */
(function () {
  const K = window.K, P = 5;
  const T0 = 99, Y = 950, XX = 620, SX = 990;
  const RET1 = 5.3, T_HL = 5.3;
  const T_BEAM = 0.15, T_SIT = 2.7, CAL0 = 2.9, CAL1 = 4.9;
  const T_ASK = 5.75, T_SIGN = 8.3, T_LAND = 8.55, T_CLOSE = 8.7;
  const GOLD = "#FFD76A";
  const FLASH = [[7.95, 1430, 700], [8.5, 1770, 660], [9.05, 1250, 735], [9.55, 1620, 690], [10.1, 1860, 720], [10.55, 1350, 680]];

  const XY = [
    [0, 0.4, { act: "idle", x: XX, y: Y, yaw: 0, face: "neutral" }],
    [0.4, 0.9, { act: "shock", p: [0, 1], face: "shock" }],
    [0.9, 1.6, { act: "shock", p: 1, face: "shock" }],
    [1.6, 2.1, { act: "fist", p: [0, 1], face: "determined" }],
    [2.1, T_SIT, { act: "fist", p: 1, face: "determined" }],
    [T_SIT, T_ASK - 0.15, { act: "sit", loop: 2.4, face: "calm" }],
    [T_ASK - 0.15, T_CLOSE, { act: "sit", loop: 2.4, face: "smirk" }],
    [T_CLOSE, 11, { act: "sit", loop: 2.4, face: "calm" }],
  ];

  function beam(ctx, x, lt, k, front) {      // 古帝传承的光柱：从天上落到萧炎身上
    if (k <= 0) return;
    const reach = K.e3out(K.seg(lt, T_BEAM, T_BEAM + 0.3)), bot = Y * reach, w = front ? 300 : 260, A = (front ? 0.16 : 0.5) * k;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, "rgba(255,190,80,0)"); g.addColorStop(0.28, "rgba(255,200,100," + A * 0.5 + ")");
    g.addColorStop(0.5, "rgba(255,246,214," + A + ")"); g.addColorStop(0.72, "rgba(255,200,100," + A * 0.5 + ")"); g.addColorStop(1, "rgba(255,190,80,0)");
    ctx.fillStyle = g; ctx.fillRect(x - w / 2, 0, w, bot);
    if (!front) {
      FX.glow(ctx, x, Y - 10, 320, GOLD, 0.55 * k * reach);
      FX.particles(ctx, lt, { seed: 19, n: 28, x: x - w * 0.4, y: 150, w: w * 0.8, h: 800, vy: -140, life: 1.5, size: 5, col: "#FFF0B8", a: 0.85 * k * reach, glow: true });
    }
    ctx.restore();
  }

  function redFog(ctx, lt, k) {              // 天边红雾（外面的中州大乱）
    ctx.save();
    const g = ctx.createLinearGradient(0, 430, 0, 870);
    g.addColorStop(0, "rgba(150,24,34,0)"); g.addColorStop(0.6, "rgba(170,30,40," + 0.34 * k + ")"); g.addColorStop(1, "rgba(110,18,28," + 0.16 * k + ")");
    ctx.fillStyle = g; ctx.fillRect(0, 430, 1920, 440);
    for (let i = 0; i < 10; i++) {
      const x = ((M.hash(i, 31) * 2300 + lt * (18 + 14 * M.hash(i, 32))) % 2300) - 190, y = 640 + M.hash(i, 33) * 150, r = 160 + 120 * M.hash(i, 34);
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, "rgba(196,40,46," + 0.22 * k + ")"); rg.addColorStop(1, "rgba(196,40,46,0)");
      ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    ctx.restore();
  }

  function flashes(ctx, lt) {               // 远处红雾里的闪光（打成一锅粥）
    for (const [ft, x, y] of FLASH) {
      const u = K.seg(lt, ft, ft + 0.4); if (u <= 0 || u >= 1) continue;
      FX.glow(ctx, x, y, 210, "#FF6A3A", 0.9 * (1 - u) * (1 - u));
      if (u < 0.25) {
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(255,230,200," + (1 - u * 4) + ")";
        let px = x, py = y - 150;
        for (let s = 0; s < 8; s++) { ctx.fillRect(M.snap(px), M.snap(py), 5, 20); px += (M.hash(s, (ft * 10) | 0) - 0.5) * 30; py += 18; }
        ctx.restore();
      }
    }
  }

  function sign(ctx, x, lt) {               // 「闭关中」木牌：从天上掉下来插进地里
    const u = K.seg(lt, T_SIGN, T_LAND); if (u <= 0) return;
    const b = lt > T_LAND ? -Math.abs(Math.sin((lt - T_LAND) * 13)) * 20 * Math.max(0, 1 - (lt - T_LAND) / 0.45) : 0;
    const gy = M.snap(Y - 10 - 1100 * (1 - K.e3in(u)) + b);
    const px0 = M.snap(x) - 10, bx = M.snap(x - 125), by = gy - 300, bw = 250, bh = 110;
    ctx.fillStyle = "#24160c"; ctx.fillRect(px0 - 5, gy - 250, 30, 250);
    ctx.fillStyle = "#4a2e18"; ctx.fillRect(px0, gy - 250, 20, 250);
    ctx.fillStyle = "#7a4e2a"; ctx.fillRect(px0, gy - 250, 5, 250);
    ctx.fillStyle = "#24160c"; ctx.fillRect(bx - 5, by - 5, bw + 10, bh + 10);
    ctx.fillStyle = "#8a5a32"; ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = "#b07a46"; ctx.fillRect(bx, by, bw, 10); ctx.fillRect(bx, by, 10, bh);
    ctx.fillStyle = "#5a3820"; ctx.fillRect(bx, by + bh - 10, bw, 10); ctx.fillRect(bx + bw - 10, by, 10, bh);
    ctx.fillStyle = "#74482a"; ctx.fillRect(bx + 20, by + 20, 50, 5); ctx.fillRect(bx + 170, by + 85, 60, 5);
    ctx.fillStyle = "#2a1a10"; ctx.fillRect(bx + 20, by + 45, 10, 10); ctx.fillRect(bx + bw - 30, by + 45, 10, 10);
    UI.text(ctx, "闭关中", x, by + 80, { size: 62, w: 900, serif: true, col: "#2a1408", stroke: 0, track: 8 });
    const d = K.seg(lt, T_LAND, T_LAND + 0.6);
    if (d > 0 && d < 1) {
      ctx.save();
      for (let i = 0; i < 12; i++) {
        const s = i % 2 ? 1 : -1, dx = s * (30 + 130 * K.e3out(d) * (0.5 + M.hash(i, 3))), dy = -50 * K.e3out(d) * M.hash(i, 4);
        ctx.globalAlpha = 0.6 * (1 - d); ctx.fillStyle = "#8a7a9a"; ctx.fillRect(M.snap(x + dx), M.snap(Y - 10 + dy), 10, 10);
      }
      ctx.restore();
    }
  }

  // 日历卡（屏幕坐标）
  const PW = 220, PH = 240, LT = [], RT = [3.35, 3.95], HALF = 4.3;
  for (let i = 0; i < 12; i++) LT.push(3.1 + i * 0.1);
  function calPage(ctx, x, y, head) {
    ctx.fillStyle = "#F4ECDA"; ctx.fillRect(x, y, PW, PH);
    ctx.fillStyle = "#B8242C"; ctx.fillRect(x, y, PW, 48);
    UI.text(ctx, head, x + PW / 2, y + 36, { size: 30, w: 900, serif: true, col: "#FFF4E8", stroke: 0, track: 6 });
    ctx.fillStyle = "#DCCFB4";
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) ctx.fillRect(x + 14 + c * 28, y + 64 + r * 34, 22, 26);
    ctx.fillStyle = "rgba(60,30,10,.12)"; ctx.fillRect(x, y + PH - 6, PW, 6);
  }
  function calPad(ctx, cx, cy, head, tears, n0, lt, dir, half) {
    const x = cx - PW / 2, y = cy - PH / 2, torn = tears.filter((tt) => lt >= tt).length;
    const layers = Math.max(1, n0 - torn);
    for (let i = Math.min(layers, 12); i >= 1; i--) { ctx.fillStyle = i % 2 ? "#CDBF9F" : "#B8A888"; ctx.fillRect(x + i, y + i * 3, PW, PH); }
    calPage(ctx, x, y, head);
    if (half && lt >= half) {                // 第三页撕到一半，斜挂着
      const ang = 0.4 * K.e3out(K.seg(lt, half, half + 0.2)) + 0.03 * Math.sin(lt * 10);
      ctx.save(); ctx.translate(x + PW, y); ctx.rotate(-ang * dir); ctx.translate(-PW, 0);
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(6, 8, PW, PH);
      calPage(ctx, 0, 0, head); ctx.restore();
    }
    tears.forEach((tt) => {                  // 撕下来的页飞走
      const u = K.seg(lt, tt, tt + 0.55); if (u <= 0 || u >= 1) return;
      ctx.save(); ctx.globalAlpha *= 1 - u;
      ctx.translate(cx + dir * 230 * u, cy - 120 * u + 380 * u * u); ctx.rotate(dir * 1.5 * u);
      calPage(ctx, -PW / 2, -PH / 2, head); ctx.restore();
    });
    ctx.fillStyle = "#3A2232"; ctx.fillRect(x - 8, y - 22, PW + 16, 28);
    for (const rx of [x + 50, x + PW - 50]) { ctx.fillStyle = "#120a10"; ctx.fillRect(rx - 8, y - 30, 16, 26); ctx.fillStyle = "#C8B8A0"; ctx.fillRect(rx - 8, y - 30, 4, 26); }
  }
  function calendar(ctx, lt) {
    if (lt < CAL0 || lt > CAL1) return;
    const kin = K.seg(lt, CAL0, CAL0 + 0.22), kout = K.seg(lt, CAL1 - 0.25, CAL1);
    const s = UI.pop(kin) * (1 - K.e3in(kout)), a = Math.min(1, kin * 3) * (1 - kout);
    const cx = 1420, cy = 390;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
    UI.panel(ctx, cx - 380, cy - 255, 760, 510, { fill: "rgba(20,12,28,.92)" });
    calPad(ctx, cx - 185, cy - 40, "天墓", LT, 13, lt, -1, 0);
    calPad(ctx, cx + 185, cy - 40, "外面", RT, 9, lt, 1, HALF);
    UI.text(ctx, "＝", cx, cy - 20, { size: 64, w: 900, col: M.COL.bone, stroke: 6 });
    UI.text(ctx, "天墓一年", cx - 185, cy + 190, { size: 46, w: 900, serif: true, col: GOLD, stroke: 6 });
    UI.text(ctx, "外面两个多月", cx + 185, cy + 190, { size: 46, w: 900, serif: true, col: "#FF9A84", stroke: 6 });
    ctx.restore();
  }

  function bottlePop(ctx, lt, t0, t) {     // 小绿瓶亮起：在推演签的位置放大一下再落回去
    const u = K.seg(lt, t0, t0 + 0.6); if (u <= 0 || u >= 1) return;
    HL.bottle(ctx, 78, 72, 0.82 * (1 + 0.9 * (1 - K.e3out(u))), 1.4 * (1 - u), t);
  }

  let head = [XX, 640];

  M.scene(8, {
    draw(ctx, lt, t) {
      B.draw(ctx, "ruins", lt);
      ctx.fillStyle = "rgba(5,3,12,.42)"; ctx.fillRect(0, 0, 1920, 1080);          // 压暗
      redFog(ctx, lt, 0.85 + 0.35 * K.smooth(K.seg(lt, 7.6, 8.2)));
      flashes(ctx, lt);
      const bk = K.smooth(K.seg(lt, 0.1, 0.4)) * (1 - 0.7 * K.smooth(K.seg(lt, T_SIT, 3.8)));
      beam(ctx, XX, lt, bk, false);
      const rk = K.smooth(K.seg(lt, T_SIT + 0.05, T_SIT + 0.6)) * (lt > T_CLOSE ? 0.75 : 1);
      FX.rings(ctx, XX, Y - 8, lt, { s: rk, col: GOLD, period: 1.6, rx: 300, ry: 70 });
      const a = M.actor(ctx, "xiaoyanZong", M.track(lt, XY));
      head = a.pt("head");
      beam(ctx, XX, lt, bk, true);
      FX.glow(ctx, XX, Y - 220, 300, "#FFE6A0", 0.7 * (1 - K.seg(lt, T_SIT, T_SIT + 0.4)) * (lt >= T_SIT ? 1 : 0));
      sign(ctx, SX, lt);
      FX.shake(FX.decay(lt, 0.45, 0.3, 6) + FX.decay(lt, T_LAND, 0.25, 6));
    },
    ui(ctx, lt, t) {
      const rk = UI.fadeIO(lt, -1, RET1, 0.25);
      if (rk > 0) HL.retro(ctx, rk, t, { tag: lt < 2.6 ? "第1634章" : "第1636章" });
      calendar(ctx, lt);
      if (lt > T_ASK && lt < 7.8) {
        const [hx, hy] = M.toScreen(head[0] + 40, head[1] - 50);
        HL.bubble(ctx, hx, hy, "能长租吗？", { pop: K.seg(lt, T_ASK, T_ASK + 0.25), burst: K.seg(lt, 7.4, 7.75), size: 38 });
      }
      const na = UI.fadeIO(lt, 9.0, 11.2, 0.3);
      if (na > 0) { const [sx, sy] = M.toScreen(SX + 60, Y - 300); UI.note(ctx, 1290, 250, "凡人：一闭关就是二十年", { a: na, size: 30, line: [sx, sy] }); }
      const h2 = UI.fadeIO(lt, T_HL, 12, 0.25);
      if (h2 > 0) { HL.tag(ctx, "hl", "", h2, t); bottlePop(ctx, lt, T_HL, t); }
    },
    cam: [
      [0, { x: 800, y: 500, z: 1.14 }],
      [1.2, { x: 780, y: 510, z: 1.18, ease: "out" }],
      [T_SIT, { x: 860, y: 540, z: 1.06 }],
      [T_HL, { x: 860, y: 540, z: 1.06 }],
      [6.3, { x: 720, y: 600, z: 1.28 }],
      [7.8, { x: 730, y: 600, z: 1.28 }],
      [8.9, { x: 960, y: 540, z: 1.05 }],
      [11, { x: 960, y: 540, z: 1.04 }],
    ],
    subs: [
      [99.3, 101.5, "第1634章：古帝传承选中了萧炎。"],
      [101.7, 104.2, "他把广场收进天墓：那里一年，外面两个多月。"],
      [104.4, 106.7, "韩立式可能先问：这地方能长租吗？"],
      [106.9, 109.4, "外面打成一锅粥，他可能说：再闭会儿。"],
    ],
    sfx: [
      [T0 + T_BEAM, "ding", 0.7],
      [T0 + CAL0, "book", 0.8],
      [T0 + T_HL, "ding", 0.55],
      [T0 + 7.8, "fog", 0.6],
      [T0 + T_LAND - 0.13, "card", 0.9],
    ],
    exit: "fade",
  });
})();
