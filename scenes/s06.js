/* S6 云岚宗（61–74 s，i=5）：萧炎两上云岚宗、当众杀云棱 → 倒带 → 韩立式不立约不露脸、云棱没借口。
   镜一（0–3.5）沿台阶仰摇到云棱：棕褐回放，萧炎走上台阶、出掌，火光闪白；理由卡弹出「丢面子、墨承之死」；
   镜二（3.5–13）横移跟拍萧炎（黑袍兜帽）：倒带 5.5 s 起，红叉两笔；萧炎换黑袍 hoodup 横穿台阶，不抬头；
   云棱左右转头；萧炎走出画面。 */
(function () {
  "use strict";
  const K = window.K, Q = M.Q, R = M.R;
  const T0 = 61, CUT = 3.5, RW = 5.5, RWD = 0.8, BACK = 2.5;
  const st = () => window.B.info.yunlan.stairs, top = () => window.B.info.yunlan.top;

  // 镜一·原著段：萧炎走上台阶接 palm，云棱在顶上 point
  const XY_A = [
    [0.0, 0.5, { act: "walk", loop: 0.48, x: 0, y: 0, yaw: R, face: "serious" }],
    [0.5, 1.5, { act: "walk", loop: 0.48, x: 0, y: 0, yaw: R, face: "determined" }],
    [1.5, 2.3, { act: "palm", p: [0, 0.55], yaw: R }],
    [2.3, 3.5, { act: "palm", p: 1, yaw: R, face: "serious" }],
  ];
  const YL_A = [
    [0.0, 0.8, { act: "idle", yaw: -Q, face: "neutral" }],
    [0.8, 2.3, { act: "point", p: [0, 1], yaw: -Q, face: "angry", talk: true }],
    [2.3, 3.5, { act: "point", p: 1, yaw: -Q, face: "shock" }],
  ];

  // 镜二·韩立式段：萧炎（黑袍兜帽）横穿台阶，云棱左右转头
  const HOOD = [
    [6.3, 7.3, { act: "idle", x: 0, y: 0, yaw: R, face: "neutral" }],
    [7.3, 10.5, { act: "walk", loop: 0.5, x: 0, y: 0, yaw: R, face: "neutral" }],
    [10.5, 13.0, { act: "idle", x: 0, y: 0, yaw: R, alpha: 0 }],
  ];
  const YL_B = [
    [6.3, 7.1, { act: "idle", yaw: 0, face: "neutral" }],
    [7.1, 8.5, { act: "idle", yaw: -Q, face: "neutral" }],
    [8.5, 9.9, { act: "idle", yaw: 0, face: "neutral" }],
    [9.9, 11.3, { act: "idle", yaw: Q, face: "neutral" }],
    [11.3, 13.0, { act: "idle", yaw: 0, face: "neutral" }],
  ];

  const T_CARD = 1.0, T_PALM = 1.5, T_REDX = 5.9, T_NOTE = 0.3;

  function xySt(lt, stairIdx) {
    // 计算萧炎在台阶 stairIdx 上的位置（镜一用）
    const stairs = st();
    if (lt < 0.5) return { x: stairs[0].x - 150, y: stairs[0].y };
    if (lt < 1.5) {
      const u = K.seg(lt, 0.5, 1.5);
      return { x: K.lerp(stairs[0].x - 150, stairs[5].x, u), y: K.lerp(stairs[0].y, stairs[5].y, u) };
    }
    return { x: stairs[6].x, y: stairs[6].y };
  }

  function hoodXY(lt) {
    // 萧炎（黑袍）横穿台阶，从左到右（镜二用）
    const stairs = st();
    if (lt < 7.3) return { x: stairs[1].x - 200, y: stairs[1].y };
    if (lt < 10.5) {
      const u = K.seg(lt, 7.3, 10.5);
      return { x: K.lerp(stairs[1].x - 200, stairs[9].x + 100, u), y: K.lerp(stairs[1].y, stairs[9].y, u) };
    }
    return { x: stairs[9].x + 100, y: stairs[9].y };
  }

  let palmPt = [0, 0], ylHead = [0, 0], hoodHead = [0, 0];

  M.scene(5, {
    draw(ctx, lt) {
      B.draw(ctx, "yunlan", lt);
      const tl = lt < RW + RWD ? HL.rw(lt, RW, RWD, BACK) : lt;
      const topPos = top();

      if (lt < CUT) {
        // 镜一：原著回放，萧炎走上台阶出掌
        const xy = xySt(tl, 5);
        const tr = M.track(tl, XY_A);
        const a = M.actor(ctx, "xiaoyan", Object.assign({}, tr, xy));
        palmPt = a.pt("palm");
        // 火光（掌心）
        if (tl > T_PALM && tl < 2.4) {
          FX.qi(ctx, palmPt[0], palmPt[1], 1.2, lt, { dir: 1, col: M.COL.fire });
        }
        // 闪白：命中
        if (tl > 2.25 && tl < 2.5) {
          const k = 1 - K.seg(tl, 2.25, 2.5);
          FX.flash(ctx, k * 0.65, "#FFFFFF");
          FX.glow(ctx, palmPt[0] + 60, palmPt[1] - 20, 320, "#FFE0A0", k * 0.9);
        }
        // 云棱
        const yl = M.actor(ctx, "yunleng", Object.assign(M.track(tl, YL_A), { x: topPos.x + 60, y: topPos.y }));
        ylHead = yl.pt("head");
      } else {
        // 镜二：韩立式，黑袍横穿，云棱转头
        const hxy = hoodXY(lt);
        const hp = M.actor(ctx, "xiaoyanHood", Object.assign(M.track(lt, HOOD), hxy));
        if (hp && !hp.placeholder) hoodHead = hp.pt("head");
        const yl = M.actor(ctx, "yunleng", Object.assign(M.track(lt, YL_B), { x: topPos.x + 60, y: topPos.y }));
        ylHead = yl.pt("head");
      }

      FX.shake(FX.decay(lt, T_PALM + 0.15, 0.3, 7));
      FX.shake(FX.decay(lt, 2.3, 0.35, 10));
    },
    ui(ctx, lt, t) {
      const kr = K.smooth(K.seg(lt, 0, 0.3)) * (1 - K.smooth(K.seg(lt, RW, RW + 0.3)));
      HL.retro(ctx, kr, t, { tag: "第358章" });

      // 理由卡（镜一）
      if (lt > T_CARD && lt < RW + 0.1) {
        const ci = K.e3out(K.seg(lt, T_CARD, T_CARD + 0.4));
        const co = K.e3in(K.seg(lt, RW - 0.3, RW + 0.1));
        if (ci > 0 && co < 1) {
          HL.docCard(ctx, 1540 + 640 * (1 - ci), 350 + 60 * co, {
            title: "云棱的理由", w: 460, rot: -0.03, a: 1 - co,
            lines: ["丢面子：萧炎害云岚宗声誉大损", "墨承之死：难逃关系"],
          });
          UI.note(ctx, 1540 + 640 * (1 - ci), 230 + 60 * co, "原著第356章", { a: 1 - co });
        }
      }

      if (lt >= RW + RWD) HL.tag(ctx, "hl", "", K.smooth(K.seg(lt, RW + RWD - 0.1, RW + RWD + 0.25)), t);

      // 红叉两笔（倒带后）
      if (lt > T_REDX && lt < 8.2) {
        UI.redX(ctx, 1230, 320, 460, 280, K.seg(lt, T_REDX, T_REDX + 0.75));
      }

      HL.rewindFx(ctx, lt, RW, RWD, t);
    },
    cam(lt) {
      if (lt < CUT) {
        // 镜一：沿台阶仰摇到云棱
        const u = K.eIO(K.seg(lt, 0, CUT));
        const stairs = st(), topPos = top();
        return {
          x: K.lerp(stairs[2].x + 40, topPos.x + 60, u),
          y: K.lerp(stairs[2].y - 60, topPos.y - 180, u),
          z: K.lerp(1.1, 1.18, u),
        };
      }
      // 镜二：横移跟拍萧炎（黑袍）
      const hxy = hoodXY(lt);
      return M.camTrack(lt, [
        [CUT, { x: hxy.x + 100, y: hxy.y - 100, z: 1.12, ease: "cut" }],
        [7.3, { x: hxy.x + 80, y: hxy.y - 90, z: 1.1 }],
        [9.5, { x: K.lerp(hxy.x, hoodXY(9.5).x, 0.5) + 100, y: hoodXY(9.5).y - 100, z: 1.14 }],
        [13, { x: hoodXY(10.5).x + 150, y: hoodXY(10.5).y - 110, z: 1.16 }],
      ]);
    },
    subs: [
      [61.3, 63.6, "原著萧炎两上云岚宗，当众杀了云棱。"],
      [63.8, 66.1, "云棱事后的理由：丢面子、墨承之死。"],
      [66.3, 68.8, "韩立式：不立约，杀墨承时脸也不露。"],
      [69.0, 71.3, "理由可能都没了，云棱也就没借口来。"],
      [71.5, 73.8, "云棱可能多活了，还不知道该谢谁。"],
    ],
    sfx: [
      [T0 + T_CARD, "card", 0.8],
      [T0 + T_PALM + 0.3, "palm", 1.0],
      [T0 + RW, "rewind", 0.9],
      [T0 + T_REDX, "redx", 1.0],
      [T0 + 9.0, "wind", 0.5],
    ],
    exit: "fade",
  });
})();
