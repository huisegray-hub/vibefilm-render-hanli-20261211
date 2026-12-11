/* S2 戒指（10–23 s，i=1）：后山悬崖夜。
   镜一（0–2.8）往右摇向崖边：萧炎低头看戒指，一缕魂烟从戒指里飘出，药老成形、插吸管吸斗气，斗气条带残条往下掉（彩色，金签「原著 第8章」）。
   镜二（2.8–13）双人近景，萧炎左、药老右：棕褐回放——萧炎抱臂防着，药老捋须笑 → 15.1 s 场内倒带 →
   韩立式（挂「推演」签）：墨大夫文字卡滑入，萧炎后退半步；拜师礼照行，药老笑；萧炎指着药老一笑，「嫌疑人：药老」档案卡盖红章，药老慌了。 */
(function () {
  const K = window.K, Q = M.Q, R = M.R;
  const T0 = 10, Y = 850;
  const XX = 700, YX = 1100, YY = 830;          // 萧炎站位；药老（镜二）浮在崖边
  const YP = [990, 890];                          // 药老冒出、插吸管时的脚底点（吸管尖 = 脚底 + (-240, -350)）
  const T_CUT = 2.8;                              // 镜一 → 镜二
  const T_RW = 5.1, D_RW = 0.8, BACK = 2.0, T_RWE = T_RW + D_RW;   // 倒带 15.1–15.9 s，倒回 lt 3.1
  const T_MO = 5.95, T_DOC = 10.3, T_SEAL = 10.9;

  // 原著段（镜一 + 镜二棕褐回放）
  const XA = [
    [0, 0.7, { act: "ring", x: XX, y: Y, yaw: 0, p: [0, 1], face: "serious" }],
    [0.7, 1.05, { act: "shock", yaw: Q, p: [0, 1], face: "shock" }],
    [1.05, 2.45, { act: "shock", p: 1, face: "shock" }],
    [2.45, 3.25, { act: "idle", yaw: Q, face: "serious" }],
    [3.25, 6.0, { act: "cross", yaw: Q, face: "serious" }],
  ];
  const YA = [
    [0, 0.3, { act: "emerge", x: YP[0], y: YP[1], yaw: 0, p: 0, face: "neutral" }],
    [0.3, 1.2, { act: "emerge", p: [0, 1], face: "smirk" }],
    [1.2, 2.45, { act: "sip", yaw: -Q, p: [0, 1] }],
    [2.45, T_CUT, { act: "idle", loop: 1.2, yaw: 0, x: [YP[0], YX], y: [YP[1], YY], face: "smirk" }],
    [T_CUT, 6.0, { act: "laugh", loop: 0.6, x: YX, y: YY, face: "smile", talk: true }],
  ];
  // 韩立式段（倒带之后）
  const XB = [
    [T_RWE, 6.35, { act: "idle", x: XX, y: Y, yaw: Q, face: "serious" }],
    [6.35, 6.85, { act: "walk", yaw: R, x: [XX, XX - 50], p: [0.5, 0], ease: "linear", face: "serious" }],
    [6.85, 7.9, { act: "idle", yaw: Q, face: "serious" }],
    [7.9, 8.35, { act: "bow", p: [0, 1], face: "neutral" }],
    [8.35, 9.6, { act: "bow", p: 1, face: "neutral" }],
    [9.6, 10.15, { act: "idle", face: "neutral" }],
    [10.15, 10.5, { act: "point", p: [0, 1], face: "smirk" }],
    [10.5, 13, { act: "point", p: 1, face: "smirk" }],
  ];
  const YB = [
    [T_RWE, 7.9, { act: "idle", loop: 1.2, x: YX, y: YY, yaw: 0, face: "smirk" }],
    [7.9, 10.6, { act: "laugh", loop: 0.6, face: "smile", talk: true }],
    [10.6, 11.05, { act: "idle", loop: 1.2, face: "smirk" }],
    [11.05, 13, { act: "panic", loop: 0.36, face: "shock" }],
  ];

  const tlOf = (lt) => (lt < T_RWE ? HL.rw(lt, T_RW, D_RW, BACK) : lt);   // 原著段人物、道具用的时间

  // 戒指里飘出的魂烟：沿弧线从戒指流到药老烟尾，u 0..1
  function soulRibbon(ctx, p0, p1, u, a) {
    if (u <= 0 || a <= 0) return;
    const c = [(p0[0] + p1[0]) / 2 - 30, Math.min(p0[1], p1[1]) - 110];
    const at = (q) => [
      (1 - q) * (1 - q) * p0[0] + 2 * (1 - q) * q * c[0] + q * q * p1[0],
      (1 - q) * (1 - q) * p0[1] + 2 * (1 - q) * q * c[1] + q * q * p1[1],
    ];
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    const head = u * 1.35;
    for (let i = 0; i < 30; i++) {
      const q = head - i * 0.035;
      if (q < 0 || q > 1) continue;
      const [x, y] = at(q), k = 1 - i / 30;
      FX.glow(ctx, x, y, 34 * k + 10, "#9FD8FF", 0.55 * a * k);
      ctx.globalAlpha = a * k; ctx.fillStyle = i % 3 ? "#CFEFFF" : "#FFFFFF";
      ctx.fillRect(M.snap(x - 5), M.snap(y - 5), 10, 10);
    }
    ctx.restore();
  }

  // 吸管那头：斗气团被吸走，光珠沿吸管往药老嘴里跑
  function sipQi(ctx, fx, fy, u) {
    if (u <= 0 || u >= 1) return;
    const tip = [fx - 240, fy - 350], mouth = [fx - 40, fy - 368], left = 1 - K.seg(u, 0.15, 1);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    FX.glow(ctx, tip[0], tip[1], 70 + 70 * left, M.COL.qi, 0.9);
    for (let i = 0; i < 5; i++) {
      const q = K.frac(u * 3.2 + i / 5), x = K.lerp(tip[0], mouth[0], q), y = K.lerp(tip[1], mouth[1], q);
      FX.glow(ctx, x, y, 22, M.COL.qi, 0.9);
      ctx.fillStyle = "#E8FFFF"; ctx.fillRect(M.snap(x - 5), M.snap(y - 5), 10, 10);
    }
    ctx.restore();
  }

  let xHead = [0, 0];

  M.scene(1, {
    draw(ctx, lt) {
      B.draw(ctx, "cliff", lt);
      const tl = tlOf(lt);
      const xp = lt < T_RWE ? M.track(tl, XA) : M.track(lt, XB);
      const yp = lt < T_RWE ? M.track(tl, YA) : M.track(lt, YB);

      // 萧炎：被吸时身上斗气一点点散掉
      if (tl > 1.2 && tl < 2.5) FX.aura(ctx, xp.x, Y, 470, lt, { s: 0.6 * (1 - K.seg(tl, 1.3, 2.45)), col: M.COL.qi });
      const a = M.actor(ctx, "xiaoyan", xp);
      xHead = a.pt("head");

      // 药老：灵魂光 + 飘浮
      const ya = K.seg(tl, 0.25, 0.55);
      if (ya > 0) {
        const floating = yp.act === "idle" || yp.act === "laugh" || yp.act === "panic";
        const bob = floating ? M.snap(Math.sin(lt * 2.4) * 7) : 0;
        FX.glow(ctx, yp.x, yp.y - 250, 300, "#9FD8FF", 0.3 * ya * (0.85 + 0.15 * Math.sin(lt * 5)));
        M.actor(ctx, "yaolao", Object.assign({}, yp, { y: yp.y + bob, alpha: ya, shadow: false }));
      }
      // 戒指冒魂烟（戒指在 ringF 的手上）
      soulRibbon(ctx, [XX - 5, 565], [YP[0], YP[1] - 30], K.seg(tl, 0.1, 0.95), 1 - K.seg(tl, 0.95, 1.3));
      if (tl < 1.3) FX.glow(ctx, XX - 5, 565, 60, "#9FD8FF", 0.8 * (K.seg(tl, 0.05, 0.25) - K.seg(tl, 1.0, 1.3)));
      sipQi(ctx, YP[0], YP[1], K.seg(tl, 1.3, 2.45));

      FX.shake(FX.decay(lt, T_SEAL + 0.18, 0.25, 8));
    },
    ui(ctx, lt, t) {
      const kr = K.smooth(K.seg(lt, 2.7, 2.9)) * (1 - K.smooth(K.seg(lt, T_RW, T_RW + 0.3)));
      HL.retro(ctx, kr, t, { tag: "第8章" });
      HL.tag(ctx, "fact", "第8章", UI.fadeIO(lt, 0.15, 2.7, 0.2));

      // 斗气条：带残条往下掉
      const v = 0.9 - 0.6 * K.smooth(K.seg(lt, 1.35, 2.4));
      UI.bar(ctx, 720, 96, 560, 30, v, { label: "斗之气", ghost: 0.9, seg: 10, showVal: v < 0.31 ? "三段" : "", a: UI.fadeIO(lt, 0.35, 2.8, 0.25) });

      if (lt > T_RWE - 0.05) HL.tag(ctx, "hl", "", K.smooth(K.seg(lt, T_RWE, T_RWE + 0.25)), t);

      // 墨大夫文字卡：倒带后从右滑入，7.6 s 起往上退
      const mi = K.e3out(K.seg(lt, T_MO, T_MO + 0.4)), mo = K.e3in(K.seg(lt, 7.6, 7.95));
      if (mi > 0 && mo < 1) {
        HL.docCard(ctx, 1590 + 640 * (1 - mi), 330 - 90 * mo, {
          title: "墨大夫", w: 450, rot: 0.03 * (1 - mi) + 0.025, a: 1 - mo,
          lines: ["身份：韩立早年的师父", "图谋：夺他的身体", "结果：没成功"],
        });
      }
      // 「嫌疑人：药老」档案卡 + 红章
      const di = K.e3out(K.seg(lt, T_DOC, T_DOC + 0.35));
      if (di > 0) {
        const dx = 1590 + 640 * (1 - di);
        HL.docCard(ctx, dx, 340, {
          title: "嫌疑人：药老", w: 470, rot: -0.025,
          lines: ["住址：戒指里", "前科：吸了三年斗之气", "待遇：师父照叫"],
        });
        // 红章放在卡片右下角外侧，不压正文
        HL.seal(ctx, dx + 175, 470, "待查", K.seg(lt, T_SEAL, T_SEAL + 0.25), { size: 70, rot: -0.14 });
      }
      HL.rewindFx(ctx, lt, T_RW, D_RW, t);
    },
    cam(lt) {
      if (lt < T_CUT) {   // 镜一：往右摇向崖边
        const u = K.eIO(K.seg(lt, 0, T_CUT));
        return { x: K.lerp(873, 1060, u), y: K.lerp(560, 585, u), z: K.lerp(1.1, 1.16, u) };
      }
      if (lt < T_RWE) {   // 镜二·原著回放：慢推；倒带时镜头跟着倒回去
        const u = K.seg(tlOf(lt), T_CUT, T_RW);
        return { x: 920 + 12 * u, y: 600, z: 1.28 + 0.05 * u };
      }
      return M.camTrack(lt, [
        [T_RWE, { x: 920 + 12 * (0.3 / 2.3), y: 600, z: 1.28 + 0.05 * (0.3 / 2.3) }],
        [7.9, { x: 915, y: 600, z: 1.3 }],
        [10.1, { x: 935, y: 596, z: 1.27 }],
        [13, { x: 950, y: 592, z: 1.31 }],
      ]);
    },
    subs: [
      [10.3, 12.7, "原著第8章：戒指里的老头吸了他三年斗之气。"],
      [12.9, 15.1, "原著萧炎也防着：天下没有白吃的午餐。"],
      [15.3, 17.6, "韩立早年的师父墨大夫，想夺他的身体。"],
      [17.8, 20.1, "拜师礼照行，口诀照学。"],
      [20.3, 22.7, "这位老先生，先按嫌疑人处理。"],
    ],
    sfx: [
      [T0 + 1.3, "slurp", 0.9],
      [T0 + T_RW, "rewind", 0.9],
      [T0 + T_MO, "card", 0.8],
      [T0 + T_DOC, "card", 0.8],
      [T0 + T_SEAL, "stamp", 1.0],
    ],
    exit: "wipe",
  });
})();
