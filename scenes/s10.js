/* S10 结论（110–123 s，i=9）：回到 S1 的魔石碑，碑前四张卡飞走；黑雾里魂殿绿眼；
   萧炎走进阴影；120.3 s 碑字换「查无此人」配 stamp；122.4–123 s 药老右下角 peek 坏笑、无字幕。 */
(function () {
  "use strict";
  const K = window.K, Q = M.Q, R = M.R;
  const T0 = 110;
  const SX = 1320, SY = 930;                    // 萧炎脚底（和 S1 同位置）
  const TX = 1770, TY = 935;                    // 测验员（和 S1 同位置）
  const T_CARD1 = 0.5, T_CARD2 = 0.9, T_CARD3 = 1.3, T_FOG = 2.9;
  const T_WALK = 7.9, T_HOODUP = 10.3, T_STAMP = 10.3, T_YAOLAO = 12.4;

  // 萧炎
  const XY = [
    [0.0, 2.8, { act: "cross", x: SX, y: SY, yaw: 0, face: "serious" }],
    [2.8, 5.2, { act: "fist", p: [0, 1], yaw: 0, face: "determined" }],
    [5.2, 7.9, { act: "fist", p: 1, yaw: 0, face: "determined" }],
    [7.9, 10.3, { act: "walk", loop: 0.5, x: [SX, SX + 220], yaw: R, face: "serious" }],
    [10.3, 10.9, { act: "hoodup", p: [0, 1], x: SX + 220, yaw: R }],
    [10.9, 13.0, { act: "hoodup", p: 1, x: SX + 220, yaw: R, alpha: [1, 0] }],
  ];
  // 测验员
  const TESTER = [
    [0.0, 2.8, { act: "idle", x: TX, y: TY, yaw: -Q, face: "neutral" }],
    [2.8, 5.2, { act: "shock", x: TX, y: TY, yaw: -Q, face: "shock", p: [0, 1] }],
    [5.2, 7.5, { act: "shake", loop: 0.5, x: TX, y: TY, yaw: -Q, face: "shock" }],
    [7.5, 13.0, { act: "shake", loop: 0.5, x: TX, y: TY, yaw: 0, face: "bored" }],
  ];
  // 族人 6 个（和 S1 同位置、同变体）
  const CROWD = [
    ["crowdM", 1, 250, 870, 0.0],
    ["crowdF", 3, 420, 885, 0.13],
    ["crowdM", 5, 590, 865, 0.27],
    ["crowdF", 0, 760, 880, 0.4],
    ["crowdM", 2, 930, 895, 0.21],
    ["crowdF", 6, 1080, 875, 0.33],
  ];

  function crowdAct(lt, ph) {
    if (lt < 2.8) return { act: "idle", yaw: Q, face: "neutral" };
    if (lt < 5.2) return { act: "shock", p: K.clamp((lt - 2.8 - ph * 0.3) / 0.5, 0, 1), yaw: Q, face: "shock" };
    if (lt < 7.9) return { act: "shock", p: 1, yaw: Q, face: "shock" };
    return { act: "idle", yaw: [-Q, 0, Q][Math.floor((lt + ph * 2) * 0.6) % 3], face: "neutral" };
  }

  // 四张卡片（休书、三年之约、杀云棱、药老被抓）
  const CARDS = [
    { title: "休书", sub: "血手印", x: 580, y: 330, to: [-120, -180] },
    { title: "三年之约", sub: "莫欺少年穷", x: 820, y: 300, to: [100, -160] },
    { title: "杀云棱", sub: "当众", x: 1060, y: 320, to: [140, -190] },
    { title: "药老被抓", sub: "魂殿", x: 1300, y: 310, to: [0, 0] },
  ];
  const cardT = [T_CARD1, T_CARD2, T_CARD3, T_FOG];

  let xHead = [SX, SY - 400];

  M.scene(9, {
    draw(ctx, lt) {
      const lit = lt > T_STAMP + 0.3 ? 0.86 + 0.1 * Math.sin((lt - T_STAMP) * 6) : 0;
      const flare = 0;
      B.draw(ctx, "plaza_dusk", lt, { text: lt < T_STAMP ? "斗之力,三段" : "查无此人", glow: lit, flare });
      FX.particles(ctx, lt, { seed: 11, n: 22, x: 0, y: 520, w: 1920, h: 480, vy: -30, life: 3.2, col: "#FFD9A0", a: 0.5 });

      // 族人
      CROWD.forEach(([k, v, x, y, ph]) => {
        M.actor(ctx, k, x, y, Object.assign({ s: 4 }, crowdAct(lt, ph), { act: crowdAct(lt, ph).act + "_v" + v }));
      });

      // 测验员
      M.actor(ctx, "tester", M.track(lt, TESTER));

      // 萧炎
      const a = M.actor(ctx, lt < T_HOODUP ? "xiaoyan" : "xiaoyanHood", M.track(lt, XY));
      xHead = a.pt("head");

      // 看戒指（2.8–5.0 s，和 S1 同一效果）
      if (lt > 2.9 && lt < 5.0) {
        const rx = a.x - 10, ry = a.y - 235, k = Math.sin(Math.PI * K.seg(lt, 2.9, 4.8));
        FX.glow(ctx, rx, ry, 90, "#B9A0FF", 0.8 * k);
        FX.glow(ctx, rx, ry, 26, "#FFFFFF", 0.9 * k);
      }

      // 黑雾：魂殿绿眼（2.9–7.6 s）
      if (lt > T_FOG && lt < 7.6) {
        const fa = UI.fadeIO(lt, T_FOG, 7.6, 0.4);
        B.fog(ctx, lt, { a: fa * 0.75, y0: 300, y1: 820, seed: 13, speed: 0.6 });
        // 绿眼（hunshi 的绿眼，两个点）
        const ex = 1800, ey = 460, ew = 60, eh = 25, eb = 0.85 + 0.15 * Math.sin(lt * 3.2);
        FX.glow(ctx, ex - ew, ey, 70, "#6CFF7A", fa * 0.9 * eb);
        FX.glow(ctx, ex + ew, ey, 70, "#6CFF7A", fa * 0.9 * eb);
        ctx.fillStyle = "#A0FFB8"; ctx.globalAlpha = fa * eb;
        ctx.fillRect(ex - ew - 10, ey - eh / 2, 20, eh);
        ctx.fillRect(ex + ew - 10, ey - eh / 2, 20, eh);
        ctx.globalAlpha = 1;
      }

      // 药老 peek（右下角，12.4–13 s）
      if (lt > T_YAOLAO) {
        const ya = UI.fadeIO(lt, T_YAOLAO, 13.0, 0.25);
        const yx = 1750, yy = 1020;
        FX.glow(ctx, yx, yy - 150, 220, "#9FD8FF", 0.2 * ya);
        M.actor(ctx, "yaolao", { act: "peek", p: K.seg(lt, T_YAOLAO, T_YAOLAO + 0.4), x: yx, y: yy, yaw: -Q, face: "smirk", alpha: ya, shadow: false });
      }

      FX.shake(FX.decay(lt, T_STAMP + 0.03, 0.25, 8));
    },
    ui(ctx, lt, t) {
      HL.tag(ctx, "hl", "", UI.fadeIO(lt, 0, 0.25, 0.25), t);

      // 四张卡片飞走（0.5, 0.9, 1.3 s 起飞；「药老被抓」不飞、只往后挪）
      CARDS.forEach((c, i) => {
        const t0 = cardT[i], dur = i < 3 ? 1.2 : 0;
        if (lt < t0 || (i === 3 && lt > T_FOG + 0.8)) return;
        if (i < 3) {
          // 前三张飞走
          const u = K.seg(lt, t0, t0 + dur);
          if (u < 1) UI.cardFly(ctx, c.x, c.y, u, { title: c.title, sub: c.sub, w: 220, h: 190, col: "#7A9FB8", to: c.to });
        } else {
          // 第四张「药老被抓」往后挪
          const u = K.e3out(K.seg(lt, t0, t0 + 0.5));
          UI.card(ctx, c.x + u * 160, c.y + u * 100, { title: c.title, sub: c.sub, w: 220, h: 190, col: "#7A9FB8", a: 1 - K.seg(lt, T_FOG + 0.4, T_FOG + 0.8) });
        }
      });

      // 碑字换「查无此人」：印章砸下（120.3 s = lt 10.3 s）
      if (lt > T_STAMP && lt < 11.5) {
        const stele = window.B.info.plaza_dusk.stele;
        const [sx, sy] = M.toScreen(stele.x, stele.y + stele.h / 2);
        HL.seal(ctx, sx, sy, "查无此人", K.seg(lt, T_STAMP, T_STAMP + 0.25), { size: 48, rot: -0.08 });
      }
    },
    cam: [
      [0, { x: 1006, y: 589, z: 1.1 }],
      [2.8, { x: 1050, y: 600, z: 1.14 }],
      [5.2, { x: 1100, y: 610, z: 1.16 }],
      [7.9, { x: 1180, y: 630, z: 1.2 }],
      [10.3, { x: 1260, y: 650, z: 1.26 }],
      [13, { x: 1320, y: 670, z: 1.3 }],
    ],
    subs: [
      [110.3, 112.6, "休书、三年之约、杀云棱，可能全没了。"],
      [112.8, 115.0, "小仇家少了，魂殿这个大的还在。"],
      [115.2, 117.6, "少冒险、少结仇，可能更能活到后期。"],
      [117.8, 120.1, "可能活得更稳，只是没人知道他还活着。"],
      [120.3, 122.4, "莫欺少年穷，换成了：莫问少年在哪。"],
    ],
    sfx: [
      [T0 + T_CARD1, "whoosh", 0.8],
      [T0 + T_CARD2, "whoosh", 0.8],
      [T0 + T_CARD3, "whoosh", 0.8],
      [T0 + T_FOG, "fog", 0.6],
      [T0 + T_STAMP, "stamp", 1.0],
    ],
  });
})();
