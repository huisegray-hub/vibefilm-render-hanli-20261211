/* S5 青莲（49–61 s，i=4）
   cliff 夜，色调偏青。用石墙圈出山洞，青火种和药瓶在场景里画。
   原著：查一小时，封洞，坐下吞火；韩立式：倒带后火种伸到臂长外，药瓶一个个叠高。
   数字卡 54.4–56.4 s：十把降落伞只开一把。 */
(function () {
  const K = window.K, Q = M.Q, R = M.R;
  const T0 = 49, Y = 850;
  const CAVE_X = 1300, CAVE_Y = 740;   // 洞口中心
  const XY_A = [   // 原著段：走来走去查，推石，坐下吞火
    [0, 1.2, { act: "walk", loop: 0.48, x: [520, 780], y: Y, yaw: R, face: "serious" }],
    [1.2, 1.8, { act: "idle", x: 780, y: Y, yaw: Q, face: "serious" }],
    [1.8, 2.4, { act: "walk", loop: 0.48, x: [780, 520], y: Y, yaw: -R, face: "serious" }],
    [2.4, 2.8, { act: "press", x: 520, y: Y, yaw: Q, p: [0, 1], face: "serious" }],
    [2.8, 3.2, { act: "press", p: 1, face: "serious" }],
    [3.2, 3.8, { act: "cross", yaw: Q, face: "smirk" }],
    [3.8, 5.3, { act: "walk", loop: 0.5, x: [520, 780], y: Y, yaw: R, face: "smirk" }],
    [5.3, 5.8, { act: "sit", loop: 0.9, x: 780, y: Y, yaw: 0, face: "determined" }],
  ];
  const XY_B = [   // 韩立式段：倒带后 shock，火种伸到臂长外，坐下 smirk
    [7.8, 8.3, { act: "idle", x: 780, y: Y, yaw: Q, face: "shock" }],
    [8.3, 8.6, { act: "shock", yaw: Q, p: [0, 1], face: "shock" }],
    [8.6, 9.8, { act: "shock", p: 1, face: "shock" }],
    [9.8, 12.0, { act: "sit", loop: 0.9, x: 780, y: Y, yaw: 0, face: "smirk" }],
  ];

  const T_RW = 7.4, D_RW = 0.75, BACK = 2.1, T_RWE = T_RW + D_RW;
  const tlOf = (lt) => (lt < T_RWE ? HL.rw(lt, T_RW, D_RW, BACK) : lt);

  // 石墙洞口：一堵墙，黑洞口，推石时石块滑动挡住洞口
  function caveWall(ctx, lt) {
    const tl = tlOf(lt);
    ctx.save();
    ctx.fillStyle = "#3A3842"; ctx.fillRect(CAVE_X - 220, CAVE_Y - 140, 440, 200);
    ctx.fillStyle = "#2A2832"; ctx.fillRect(CAVE_X - 200, CAVE_Y - 120, 400, 160);
    ctx.fillStyle = "#1A1822"; ctx.fillRect(CAVE_X - 180, CAVE_Y - 100, 360, 120);
    // 洞口：黑
    const holeW = 160, holeH = 110;
    ctx.fillStyle = "#0A0A0E";
    if (tl < 2.4) {
      ctx.fillRect(CAVE_X - holeW / 2, CAVE_Y - holeH / 2, holeW, holeH);
    } else {
      // 石块滑动：2.4–3.2 s 从右往左盖
      const u = K.seg(tl, 2.4, 3.2);
      const covered = holeW * u;
      if (covered < holeW) ctx.fillRect(CAVE_X - holeW / 2 + covered, CAVE_Y - holeH / 2, holeW - covered, holeH);
      // 石块本身
      const bx = CAVE_X + holeW / 2 + 50 - 240 * u, by = CAVE_Y - holeH / 2 - 15;
      ctx.fillStyle = "#5A5868"; ctx.fillRect(bx, by, 140, 140);
      ctx.fillStyle = "#4A4858"; ctx.fillRect(bx + 10, by + 10, 120, 120);
      ctx.fillStyle = "#3A3842"; ctx.fillRect(bx + 20, by + 100, 100, 20);
    }
    ctx.restore();
  }

  // 青莲地心火：火种，火焰舌
  function qinglianFire(ctx, lt) {
    const tl = tlOf(lt);
    // 原著段：火种在萧炎手里，5.3–7.4 s 送进嘴里
    if (tl >= 3.8 && tl < T_RW) {
      const a = M.actor(ctx, "xiaoyan", { act: "sit", x: 780, y: Y, yaw: 0, s: 5, p: 0.5 });
      const palm = a.pt("palm");
      let fx = palm[0], fy = palm[1];
      if (tl >= 5.3) {
        const u = K.seg(tl, 5.3, 7.3);
        const mouth = a.pt("head"); mouth[1] -= 20;
        fx = K.lerp(palm[0], mouth[0], u); fy = K.lerp(palm[1], mouth[1], u);
      }
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      FX.glow(ctx, fx, fy, 90, "#3AC8FF", 0.8);
      for (let i = 0; i < 4; i++) {
        const ang = -Math.PI / 2 + (i - 1.5) * 0.3, len = 40 + 10 * i;
        FX.tongue(ctx, fx, fy, len, 12 + i * 2, ang, lt, i);
      }
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(M.snap(fx - 8), M.snap(fy - 8), 16, 16);
      ctx.fillStyle = "#3AC8FF"; ctx.fillRect(M.snap(fx - 6), M.snap(fy - 6), 12, 12);
      ctx.restore();
    }
    // 韩立式段：火种伸到臂长外，8.3 s 起
    if (lt >= 8.3) {
      const a = M.actor(ctx, "xiaoyan", { act: "shock", x: 780, y: Y, yaw: Q, s: 5, p: 1 });
      const palm = a.pt("palm");
      const fx = palm[0] + 90, fy = palm[1];
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      FX.glow(ctx, fx, fy, 80, "#3AC8FF", 0.75);
      for (let i = 0; i < 4; i++) {
        const ang = -Math.PI / 2 + (i - 1.5) * 0.3, len = 36 + 8 * i;
        FX.tongue(ctx, fx, fy, len, 11 + i * 2, ang, lt, i);
      }
      ctx.fillStyle = "#FFFFFF"; ctx.fillRect(M.snap(fx - 7), M.snap(fy - 7), 14, 14);
      ctx.fillStyle = "#3AC8FF"; ctx.fillRect(M.snap(fx - 5), M.snap(fy - 5), 10, 10);
      ctx.restore();
    }
  }

  // 药瓶一个个叠高：9.8 s 起，从地面往上叠，每 0.25 s 一个，到 11.8 s 共 8 个
  function bottles(ctx, lt) {
    if (lt < 9.8) return;
    const n = Math.min(8, Math.floor((lt - 9.8) / 0.25) + 1);
    for (let i = 0; i < n; i++) {
      const bx = 900, by = Y - 30 - i * 48;
      const a = K.seg(lt, 9.8 + i * 0.25, 9.8 + i * 0.25 + 0.15);
      HL.bottle(ctx, bx, by, 1, 0.3 + 0.2 * Math.sin(lt * 6 + i), lt);
      if (a < 1) {
        const h = 60 * Math.sin(Math.PI * a);
        HL.bottle(ctx, bx, by - h, 1, 0.3, lt);
      }
    }
  }

  // 月亮挪位：0–2.4 s 月亮从左往右挪
  function moveMoon(ctx, lt) {
    const tl = tlOf(lt);
    const u = K.seg(tl, 0, 2.4);
    if (u > 0) {
      const mx = 320 + 180 * u, my = 200 - 20 * u;
      FX.glow(ctx, mx, my, 160, "#E8E0C0", 0.3);
      ctx.fillStyle = "#FFFAE0"; ctx.beginPath(); ctx.arc(mx, my, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#F0E8C8"; ctx.beginPath(); ctx.arc(mx - 10, my + 8, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#E8E0C0"; ctx.beginPath(); ctx.arc(mx + 12, my - 6, 8, 0, Math.PI * 2); ctx.fill();
    }
  }

  M.scene(4, {
    draw(ctx, lt) {
      B.draw(ctx, "cliff", lt);   // 偏青色调通过滤镜实现
      caveWall(ctx, lt);
      // moveMoon 关掉：cliff 背景自带月亮，再画会出现两个月亮
      qinglianFire(ctx, lt);
      const tl = tlOf(lt);
      const xp = lt < T_RWE ? M.track(tl, XY_A) : M.track(lt, XY_B);
      M.actor(ctx, "xiaoyan", xp);
      bottles(ctx, lt);
      // 小绿瓶点头：2.65–3.5 s 弹跳两次
      if (lt >= 2.65 && lt < 3.5) {
        const bx = 480, by = 300 + Math.abs(Math.sin((lt - 2.65) * 7)) * 20;
        HL.bottle(ctx, bx, by, 1.2, 0.5 + 0.2 * Math.sin(lt * 8), lt);
      }
    },
    ui(ctx, lt, t) {
      const kr = UI.fadeIO(lt, 0.0, T_RW + 0.25, 0.25) * (1 - K.seg(lt, T_RW, T_RW + 0.3));
      if (kr > 0) HL.retro(ctx, kr, t, { tag: "第224、226章" });
      if (lt >= T_RWE - 0.1) HL.tag(ctx, "hl", "", K.smooth(K.seg(lt, T_RWE, T_RWE + 0.25)), t);
      // 数字卡：54.4–56.4 s，十把降落伞只开一把
      if (lt >= 5.4 && lt < 7.4) {
        UI.numCard(ctx, lt, 5.4, {
          big: "10", unit: "把降落伞", bottom: "只开一把", x: 1480, y: 300, dur: 2.0,
        });
      }
      HL.rewindFx(ctx, lt, T_RW, D_RW, t);
    },
    cam(lt) {
      return M.camTrack(lt, [
        [0, { x: 920, y: 540, z: 1.1 }],
        [2.4, { x: 1000, y: 540, z: 1.08 }],
        [5.3, { x: 980, y: 540, z: 1.28 }],
        [T_RWE, { x: 980, y: 540, z: 1.26 }],
        [9.8, { x: 1000, y: 540, z: 1.18 }],
        [12, { x: 1020, y: 540, z: 1.22 }],
      ]);
    },
    subs: [
      [49.3, 51.7, "原著第224章：查了近一个小时，再封洞口。"],
      [51.9, 54.0, "这一步已经很韩立了，下一步不是。"],
      [54.2, 56.5, "第226章：成功率约百分之十，照吞。"],
      [56.7, 58.7, "韩立式：十把伞只开一把？可能先不跳。"],
      [58.9, 60.9, "可能先多备几把伞，胜算高了再跳。"],
    ],
    sfx: [
      [T0 + 2.5, "knock", 0.8],
      [T0 + 2.65, "ding", 0.6],
      [T0 + 5.4, "card", 0.8],
      [T0 + 7.0, "slurp", 0.7],
      [T0 + T_RW, "rewind", 0.9],
    ],
    exit: "wipe",
  });
})();
