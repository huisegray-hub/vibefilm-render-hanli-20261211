/* S1 测验（0–10 s，i=0）：萧家广场黄昏，魔石碑。
   原著（棕褐回放，第1章）：萧炎按碑 → 碑亮「斗之力，三段」→ 测验员念成绩、族人哄笑 → 萧炎攥拳、指甲扎进掌心；
   5.0 s 场内倒带（拳头松开、族人倒回去）→ 韩立式（彩色、小绿瓶「推演」）：小绿瓶亮起，萧炎松拳，表情回 neutral；
   族人还在笑、喊「废物」，萧炎抱臂 smirk，气泡破掉；9.0 s 低头看戒指。
   一个镜头：中景起（片名在顶上）→ 推近到拳头 → 拉回半身。 */
(function () {
  "use strict";
  const K = window.K, Q = M.Q;
  const SX = 1320, SY = 930;                 // 萧炎脚底（碑左边，S10 回到同一位置）
  const TX = 1770, TY = 935;                 // 测验员（碑右边）
  const RW0 = 5.0, RWD = 0.7, RWB = 2.3;     // 倒带：5.0 起 0.7 s，倒回到 2.7 s

  // 原著段（棕褐回放）
  const XA = [
    [0.0, 0.3, { act: "idle", x: SX, y: SY, yaw: Q, face: "serious" }],
    [0.3, 0.9, { act: "press", yaw: Q, p: [0, 1], face: "serious" }],              // 手按魔石碑
    [0.9, 1.5, { act: "press", p: 1, face: "serious" }],
    [1.5, 2.3, { act: "press", p: 1, face: "sad" }],                                // 碑亮出「三段」，僵住
    [2.3, 2.8, { act: "idle", yaw: 0, face: "sad" }],                               // 收手，转回正面
    [2.8, 3.3, { act: "fist", p: [0, 1], face: "angry" }],                          // 攥拳
    [3.3, 5.0, { act: "fist", p: 1, face: "angry" }],
  ];
  // 韩立式段（倒带之后）
  const XB = [
    [5.7, 6.5, { act: "idle", x: SX, y: SY, yaw: 0, face: "neutral" }],            // 松拳回 idle，表情 neutral
    [6.5, 7.6, { act: "idle", yaw: -Q, face: "neutral" }],                          // 瞟一眼笑他的族人
    [7.6, 9.0, { act: "cross", yaw: 0, face: "smirk" }],                            // 抱臂，「废物？好名字」
    [9.0, 10.0, { act: "ring", p: [0, 1], face: "smirk" }],                         // 低头看戒指
  ];
  const TA = [
    [0.0, 0.4, { act: "idle", x: TX, y: TY, yaw: -Q, face: "neutral" }],
    [0.4, 2.6, { act: "read", yaw: 0, p: [0, 1], face: "neutral", talk: true }],    // 念成绩
    [2.6, 5.0, { act: "shake", loop: 0.5, yaw: 0, face: "bored" }],
  ];
  const TB = [
    [5.7, 8.2, { act: "shake", loop: 0.5, x: TX, y: TY, yaw: 0, face: "bored" }],
    [8.2, 10.0, { act: "read", yaw: 0, p: [0, 1], face: "neutral", talk: true }],  // 念下一个
  ];
  // 族人 3 男 3 女：[kind, 变体, x, y, 指人?, 相位]
  const CROWD = [
    ["crowdM", 1, 250, 870, false, 0.0],
    ["crowdF", 3, 420, 885, true, 0.13],
    ["crowdM", 5, 590, 865, false, 0.27],
    ["crowdF", 0, 760, 880, false, 0.4],
    ["crowdM", 2, 930, 895, true, 0.21],
    ["crowdF", 6, 1080, 875, false, 0.33],
  ];
  let heads = [], hx = [SX, SY - 400], bubTail = [0, 0];

  function crowdA(lt, i, v, pt, ph) {       // 原著：先看热闹，碑亮后哄笑，攥拳时指人
    if (lt < 1.3) return { act: "idle_v" + v, yaw: Q, face: "smirk", talk: Math.floor((lt + ph) * 6) % 3 === 0 };
    if (pt && lt >= 2.8) return { act: "point_v" + v, p: K.clamp((lt - 2.8 - ph) / 0.4, 0, 1), yaw: Q, face: "laugh" };
    return { act: "laugh_v" + v, p: M.cyc(lt + ph, 0.5), yaw: Q, face: "laugh" };
  }
  function crowdB(lt, i, v, pt, ph) {       // 韩立式：照笑，喊废物，然后没兴趣、转开
    if (lt < 8.4 + ph) {
      if (i === 4 && lt >= 7.4) return { act: "point_v" + v, p: K.clamp((lt - 7.4) / 0.35, 0, 1), yaw: Q, face: "laugh" };
      return { act: "laugh_v" + v, p: M.cyc(lt + ph, 0.5), yaw: Q, face: "laugh" };
    }
    return { act: "idle_v" + v, yaw: -Q, face: "neutral", talk: Math.floor((lt + ph) * 5) % 3 === 0 };
  }
  function crowd(ctx, lt, wt) {
    heads = [];
    CROWD.forEach(([k, v, x, y, pt, ph], i) => {
      const o = lt < RW0 + RWD ? crowdA(wt, i, v, pt, ph) : crowdB(lt, i, v, pt, ph);
      const laughing = /laugh|point/.test(o.act);
      const bob = laughing ? Math.round(Math.sin((wt + ph) * 12)) * 4 : 0;
      const a = M.actor(ctx, k, x, y + bob, Object.assign({ s: 4 }, o));
      heads.push(a.pt("head"));
    });
  }

  M.scene(0, {
    draw(ctx, lt) {
      const tA = HL.rw(lt, RW0, RWD, RWB);                                  // 原著段 + 倒带用的时间
      const wt = lt < RW0 + RWD ? tA : RW0 - RWB + (lt - RW0 - RWD);        // 场景钟：倒带后从倒回去的地方接着走
      const lit = K.clamp((wt - 0.8) / 0.3, 0, 1) * (0.86 + 0.1 * Math.sin(wt * 6));
      const flare = wt > 0.8 && wt < 1.6 ? 0.85 * (1 - (wt - 0.8) / 0.8) : 0;
      B.draw(ctx, "plaza_dusk", wt, { text: "斗之力,三段", glow: lit, flare });
      FX.particles(ctx, wt, { seed: 11, n: 22, x: 0, y: 520, w: 1920, h: 480, vy: -30, life: 3.2, col: "#FFD9A0", a: 0.5 });
      crowd(ctx, lt, wt);
      M.actor(ctx, "tester", lt < RW0 + RWD ? M.track(tA, TA) : M.track(lt, TB));
      const tr = lt < RW0 + RWD ? M.track(tA, XA) : M.track(lt, XB);
      const fistOn = tr.act === "fist" && tA > 3.3 && lt < RW0 + RWD;
      if (fistOn) tr.x += Math.round(Math.sin(tA * 70)) * 5;                // 拳头攥得发抖
      const a = M.actor(ctx, "xiaoyan", tr);
      hx = a.pt("head");
      // 掌心贴碑：一点冷光
      if (tA > 0.5 && tA < 2.4 && lt < RW0 + RWD) { const [px, py] = a.pt("palm"); FX.glow(ctx, px + 10, py, 90, "#8FF0FF", 0.55 * K.seg(tA, 0.5, 0.8) * (1 - K.seg(tA, 2.0, 2.4))); }
      // 指甲扎进掌心：拳缝渗血（像素格），倒带时一起倒回去
      if (fistOn && tA > 3.6) {
        const [px, py] = a.pt("palm"), u = K.seg(tA, 3.6, 4.8);
        ctx.fillStyle = "#B3122A";
        ctx.fillRect(M.snap(px), M.snap(py + 10 + u * 50), 5, 5);
        if (u > 0.25) ctx.fillRect(M.snap(px), M.snap(py + 10), 5, 5);
      }
      // 小绿瓶亮起：脸上映一点绿光
      if (lt > 5.2 && lt < 6.8) FX.glow(ctx, hx[0] + 30, hx[1] - 10, 220, "#6CFF9C", 0.35 * Math.sin(Math.PI * K.seg(lt, 5.2, 6.8)));
      // 看戒指：戒指一闪
      if (lt > 9.1) {
        const rx = a.x - 10, ry = a.y - 235, k = Math.sin(Math.PI * K.seg(lt, 9.1, 9.9));
        FX.glow(ctx, rx, ry, 90, "#B9A0FF", 0.8 * k); FX.glow(ctx, rx, ry, 26, "#FFFFFF", 0.9 * k);
      }
      bubTail = heads[4] || [0, 0];
      FX.shake(FX.decay(tA, 0.8, 0.3, 5));
    },
    ui(ctx, lt, t) {
      // 原著回放：第0帧起棕褐，倒带时褪掉
      const kr = 1 - K.smooth(K.seg(lt, RW0, RW0 + 0.55));
      HL.retro(ctx, kr, t, { tag: "第1章" });
      // 片名 0.3–2.4 s
      UI.title(ctx, lt, window.DATA.TITLE, { t0: 0.3, out: 2.0, y: 196, size: 84 });
      // 族人喊「废物」：气泡，萧炎 smirk 后破掉
      if (lt > 7.4 && lt < 9.0) {
        const [bx, by] = M.toScreen(bubTail[0] + 20, bubTail[1] - 30);
        HL.bubble(ctx, bx, by, "废物！", { pop: K.seg(lt, 7.4, 7.65), burst: K.seg(lt, 8.45, 8.85), dir: 1, size: 40 });
      }
      // 韩立式：小绿瓶从头边弹出，再飞进左上角的「推演」签
      HL.tag(ctx, "hl", "", K.seg(lt, 5.65, 5.95), t);
      if (lt > 5.2 && lt < 6.75) {
        const [h0, h1] = M.toScreen(hx[0] + 150, hx[1] - 90);
        const fly = K.e3in(K.seg(lt, 6.35, 6.75));
        const bx = K.lerp(h0, 78, fly), by = K.lerp(h1, 72, fly);
        const s = UI.pop(K.seg(lt, 5.2, 5.5)) * K.lerp(1.6, 0.82, fly);
        HL.bottle(ctx, bx, by + Math.sin(lt * 5) * 6 * (1 - fly), s, 1, t);
      }
      if (lt > 6.7 && lt < 7.1) FX.glow(ctx, 78, 72, 120, "#6CFF9C", 0.9 * (1 - K.seg(lt, 6.7, 7.1)));
      HL.rewindFx(ctx, lt, RW0, RWD, t);
    },
    cam: [
      [0, { x: 1006, y: 589, z: 1.1 }],
      [2.7, { x: 1040, y: 595, z: 1.14 }],
      [4.3, { x: 1310, y: 700, z: 2.0 }],                 // 推近到拳头
      [5.0, { x: 1312, y: 705, z: 2.04 }],
      [6.3, { x: 1200, y: 615, z: 1.55 }],                // 拉回半身
      [9.0, { x: 1230, y: 620, z: 1.6 }],
      [10, { x: 1270, y: 640, z: 1.7 }],
    ],
    subs: [
      [0.3, 2.6, "原著第1章：「斗之力，三段！」一阵嘲讽。"],
      [2.8, 5.0, "原著萧炎攥紧拳头，指甲扎进掌心。"],
      [5.2, 7.4, "要是他换上韩立的脑子呢？"],
      [7.6, 9.8, "废物？好名字，可能没人会防着他。"],
    ],
    sfx: [[0.8, "ding", 0.9], [1.35, "laugh", 0.7], [5.0, "rewind", 0.9], [5.2, "card", 0.8], [7.4, "laugh", 0.45]],
    exit: "fade",
  });
})();
