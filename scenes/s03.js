/* S3 退婚（23–36 s，i=2）
   hall 大厅，萧炎左、纳兰右。桌上绿玉匣弹出三枚丹药；两条路卡左边「当场强退，公之于众」右边「三年后再比」；
   棕褐回放萧炎拍血手印休书；倒带后萧炎鞠躬、丹药飞入袖口；三年之约卡被 cardFly 带走。 */
(function () {
  const K = window.K, Q = M.Q, R = M.R;
  const T0 = 23, Y = 960;
  const XY_A = [   // 原著段：萧炎愤怒握拳，拍下血手印
    [0, 2.3, { act: "idle", x: 650, y: Y, yaw: Q, face: "serious" }],
    [2.3, 5.5, { act: "fist", x: 650, y: Y, yaw: Q, p: [0, 1], face: "serious" }],
    [5.5, 7.5, { act: "fist", p: 1, face: "serious" }],
    [7.5, 7.75, { act: "palm", yaw: 0, p: 0, face: "serious" }],
    [7.75, 8.0, { act: "palm", p: [0, 0.5], face: "serious" }],
  ];
  const NA_A = [
    [0, 2.3, { act: "hold", x: 1360, y: Y, yaw: -Q, p: 1, face: "proud" }],
    [2.3, 5.5, { act: "hold", p: 1, face: "proud" }],
    [5.5, 8.0, { act: "stun", yaw: -Q, p: [0, 1], face: "shock" }],
  ];
  const XY_B = [   // 韩立式段：收下丹药，鞠躬
    [8.6, 9.0, { act: "idle", x: 650, y: Y, yaw: Q, face: "neutral" }],
    [9.0, 9.4, { act: "bow", yaw: Q, p: [0, 1], face: "neutral" }],
    [9.4, 10.5, { act: "bow", p: 1, face: "neutral" }],
    [10.5, 10.9, { act: "bow", p: [1, 0], face: "neutral" }],
    [10.9, 13.0, { act: "cross", yaw: Q, face: "smirk" }],
  ];
  const NA_B = [
    [8.6, 10.5, { act: "hold", x: 1360, y: Y, yaw: -Q, p: 1, face: "awkward" }],
    [10.5, 13.0, { act: "walk", loop: 0.5, yaw: R, x: [1360, 1540], face: "awkward" }],
  ];

  const T_RW = 5.5, D_RW = 0.8, BACK = 2.6, T_RWE = T_RW + D_RW;
  const tlOf = (lt) => (lt < T_RWE ? HL.rw(lt, T_RW, D_RW, BACK) : lt);

  // 桌上玉匣、丹药；退婚书卷
  function deskItems(ctx, lt) {
    const tl = tlOf(lt);
    const desk = [1340, 950];   // 桌子位置（纳兰右侧）
    // 玉匣：0–1.4 s 合上；1.4–3.5 s 打开，三枚丹药依次弹出
    const boxClosed = tl < 1.4;
    if (tl < 3.5) {
      ctx.save();
      ctx.fillStyle = "#1A4A3C"; ctx.fillRect(desk[0] - 60, desk[1] - 20, 120, 24);
      ctx.fillStyle = "#2C6E5A"; ctx.fillRect(desk[0] - 55, desk[1] - 20, 110, 18);
      if (boxClosed) {
        ctx.fillStyle = "#1A4A3C"; ctx.fillRect(desk[0] - 55, desk[1] - 38, 110, 18);
        ctx.fillStyle = "#2C6E5A"; ctx.fillRect(desk[0] - 50, desk[1] - 38, 100, 14);
      } else {
        // 盖子往上翻
        const ang = -1.4 * K.seg(tl, 1.4, 1.75);
        ctx.translate(desk[0] - 55, desk[1] - 20); ctx.rotate(ang);
        ctx.fillStyle = "#1A4A3C"; ctx.fillRect(0, -18, 110, 18);
        ctx.fillStyle = "#2C6E5A"; ctx.fillRect(5, -16, 100, 14);
      }
      ctx.restore();
    }
    // 三枚丹药依次弹出（1.65, 2.05, 2.45 s），弧线往上再落回
    for (let i = 0; i < 3; i++) {
      const t1 = 1.65 + i * 0.4, dur = 0.5, u = K.seg(tl, t1, t1 + dur);
      if (u > 0 && u <= 1) {
        const h = 150 * Math.sin(Math.PI * u);
        const px = desk[0] - 50 + i * 55, py = desk[1] - 20 - h;
        FX.glow(ctx, px, py, 42, "#63D59A", 0.4);
        ctx.fillStyle = "#2AB573"; ctx.beginPath(); ctx.arc(px, py, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#63D59A"; ctx.fillRect(px - 6, py - 6, 12, 7);
      }
    }
    // 卷轴（退婚书）在纳兰手上，原著段拍下时出现
    const tla = tlOf(lt);
    if (tla >= 7.5 && tla < 8.0) {
      const px = 650 - 20, py = 870;
      ctx.fillStyle = "#F5E6C2"; ctx.fillRect(px, py, 90, 40);
      ctx.fillStyle = "#4A1C18"; ctx.fillRect(px + 5, py + 5, 80, 30);
      ctx.fillStyle = "#C83A3A"; ctx.fillRect(px + 25, py + 10, 20, 20);
      // 血手印（掌心压下去）
      FX.glow(ctx, px + 35, py + 20, 60, "#C83A3A", 0.6);
    }
  }

  // 两条路卡片：2.3–5.3 s 左右弹出
  function choiceCards(ctx, lt) {
    const tl = tlOf(lt);
    const u1 = K.e3out(K.seg(tl, 2.3, 2.7));
    if (u1 > 0 && tl < T_RW) {
      UI.card(ctx, 480 - 240 * (1 - u1), 320, {
        title: "当场强退", sub: "公之于众", w: 290, h: 230, col: "#C83A3A",
        icon(c, w, h) {
          c.fillStyle = "#FFFFFF"; c.fillRect(-18, -18, 36, 36);
          c.fillStyle = "#C83A3A"; c.fillRect(-14.4, -14.4, 28.8, 28.8);
        },
      });
      UI.card(ctx, 1440 + 240 * (1 - u1), 320, {
        title: "三年后再比", sub: "十年不晚", w: 290, h: 230, col: "#2AB573",
        icon(c, w, h) {
          c.fillStyle = "#FFFFFF"; c.fillRect(-24, -24, 48, 48);
          c.fillStyle = "#2AB573"; c.fillRect(-20.4, -20.4, 40.8, 40.8);
        },
      });
    }
  }

  M.scene(2, {
    draw(ctx, lt) {
      B.draw(ctx, "hall", lt);
      deskItems(ctx, lt);
      const tl = tlOf(lt);
      const xp = lt < T_RWE ? M.track(tl, XY_A) : M.track(lt, XY_B);
      const np = lt < T_RWE ? M.track(tl, NA_A) : M.track(lt, NA_B);
      M.actor(ctx, "xiaoyan", xp);
      M.actor(ctx, "nalan", np);
      // 丹药飞入袖口：8.75–9.3 s
      if (lt >= 8.75 && lt < 9.3) {
        const desk = [1340, 950];
        for (let i = 0; i < 3; i++) {
          const u = K.seg(lt, 8.75 + i * 0.1, 9.3);
          const sx = desk[0] - 50 + i * 55, sy = desk[1] - 20;
          const ex = 650 - 50, ey = 710;
          const px = K.lerp(sx, ex, u), py = K.lerp(sy, ey, u) - 50 * Math.sin(Math.PI * u);
          FX.glow(ctx, px, py, 36, "#63D59A", 0.4);
          ctx.fillStyle = "#2AB573"; ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#63D59A"; ctx.fillRect(px - 5, py - 5, 10, 6);
        }
      }
      FX.shake(FX.decay(lt, 7.75, 0.4, 10));
    },
    ui(ctx, lt, t) {
      const kr = UI.fadeIO(lt, 0.0, T_RW + 0.25, 0.25) * (1 - K.seg(lt, T_RW, T_RW + 0.3));
      if (kr > 0) HL.retro(ctx, kr, t, { tag: "第7章" });
      if (lt >= T_RWE - 0.1) HL.tag(ctx, "hl", "", K.smooth(K.seg(lt, T_RWE, T_RWE + 0.25)), t);
      choiceCards(ctx, lt);
      // 三年之约卡 cardFly：10.2–11.5 s 旋转飞走
      if (lt >= 10.2 && lt < 11.5) {
        const u = K.seg(lt, 10.2, 11.5);
        UI.cardFly(ctx, 1440, 320, u, {
          title: "三年之约", sub: "莫欺少年穷", w: 290, h: 230, col: "#FF8A3A", to: [160, -100],
          icon(c, w, h) {
            c.fillStyle = "#FFFFFF"; c.fillRect(-24, -24, 48, 48);
            c.fillStyle = "#FF8A3A"; c.fillRect(-20.4, -20.4, 40.8, 40.8);
          },
        });
      }
      HL.rewindFx(ctx, lt, T_RW, D_RW, t);
    },
    cam(lt) {
      return M.camTrack(lt, [
        [0, { x: 1020, y: 560, z: 1.1 }],
        [2.3, { x: 1000, y: 560, z: 1.1 }],
        [T_RW, { x: 980, y: 560, z: 1.08 }],
        [T_RWE, { x: 980, y: 560, z: 1.08 }],
        [9.0, { x: 1000, y: 560, z: 1.12 }],
        [13, { x: 1020, y: 560, z: 1.14 }],
      ]);
    },
    subs: [
      [23.3, 25.6, "第6章开价：三枚聚气散，外加进云岚宗。"],
      [25.8, 28.3, "第7章两条路：现在强退公布，或三年后再比。"],
      [28.5, 30.8, "原著：莫欺少年穷！休书一拍，三年后见。"],
      [31.0, 33.3, "韩立式：丹药收下，婚约好聚好散。"],
      [33.5, 35.8, "三年之约？没约，可能也就没仇。"],
    ],
    sfx: [
      [T0 + 1.4, "card", 0.7],
      [T0 + T_RW, "rewind", 0.9],
      [T0 + 7.75, "palm", 1.0],
      [T0 + 10.3, "whoosh", 0.8],
    ],
    exit: "fade",
  });
})();
