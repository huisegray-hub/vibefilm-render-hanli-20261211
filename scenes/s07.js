/* S7 迦南（74–87 s）：天焚炼气塔前 → 白闪 → 黑雾；韩枫海心焰、魂殿黑袍人和药老都在场。
   原著回放、场内倒带、韩立式推演统一使用 HL 组件。 */
(function () {
  const K = window.K, R = M.R, Q = M.Q;
  const T0 = 74, FOG = 8.0, RW = 10.2, RWD = 0.8, BACK = 4.5, Y = 960;

  const XY = [
    [0.0, 2.7, { act: "stance", x: 620, y: Y, yaw: Q, face: "serious", s: 5 }],
    [2.7, 5.2, { act: "stance", x: 620, y: Y, yaw: Q, face: "serious", s: 5 }],
    [5.2, 7.8, { act: "shock", x: 620, y: Y, yaw: Q, face: "shock", s: 5 }],
    [7.8, 10.5, { act: "shock", x: 620, y: Y, yaw: Q, face: "shock", s: 5 }],
  ];
  const HF = [
    [0.0, 2.7, { act: "idle", x: 1450, y: Y, yaw: -Q, face: "neutral", s: 5 }],
    [2.7, 5.2, { act: "idle", x: [1450, 1270], y: Y, yaw: -Q, face: "angry", s: 5, ease: "out" }],
    [5.2, 7.8, { act: "idle", x: 1270, y: Y, yaw: -Q, face: "angry", s: 5 }],
    [7.8, 10.5, { act: "idle", x: 1270, y: Y, yaw: -Q, face: "angry", s: 5 }],
  ];
  const YL = [
    [0.0, 0.8, { act: "emerge", x: 760, y: 900, yaw: Q, face: "neutral", s: 5 }],
    [0.8, 2.7, { act: "laugh", loop: 0.6, x: 760, y: 900, yaw: Q, face: "smirk", s: 5 }],
    [2.7, 5.2, { act: "idle", x: 760, y: 900, yaw: Q, face: "smirk", s: 5 }],
    [5.2, 7.8, { act: "idle", x: 760, y: 900, yaw: Q, face: "smirk", s: 5 }],
    [7.8, 10.5, { act: "panic", x: 760, y: 900, yaw: Q, face: "shock", s: 5 }],
  ];
  const HS = [
    [0.0, 5.2, { act: "idle", x: 1500, y: Y, yaw: -Q, s: 5 }],
    [5.2, 6.2, { act: "emerge", x: [1500, 1370], y: Y, yaw: -R, s: 5 }],
    [6.2, 8.0, { act: "idle", x: 1370, y: Y, yaw: -Q, s: 5 }],
    [8.0, 9.2, { act: "flick", x: 1370, y: Y, yaw: -Q, p: [0, 1], s: 5 }],
    [9.2, 10.5, { act: "flick", x: 1370, y: Y, yaw: -Q, p: 1, s: 5 }],
  ];

  let xyHead = [620, 460], hfHead = [1450, 460], yaoHead = [760, 500], hfPalm = [1300, 650];

  function ring(ctx, x, y, a) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = "#D5C6A3"; ctx.lineWidth = 7; ctx.fillStyle = "rgba(18,12,22,.8)";
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#FFF1B8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 21, -1.2, 1.6); ctx.stroke();
    ctx.restore();
  }

  function whiteFire(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    FX.glow(ctx, x, y, 100, "#FFF3C2", 0.55 * k);
    FX.qi(ctx, x, y, 0.75 * k, t, { dir: 1, col: "#FFF7D8" });
    for (let i = 0; i < 3; i++) FX.tongue(ctx, x + (i - 1) * 18, y + 20, 100 * k, 20, -Math.PI / 2 + (i - 1) * 0.22, t, i + 17);
    ctx.restore();
  }

  function seaFire(ctx, x, y, k, t) {
    if (k <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    FX.glow(ctx, x, y, 170, "#3AA8FF", 0.7 * k);
    FX.qi(ctx, x, y, 0.9 * k, t, { dir: -1, col: "#4DB7FF" });
    for (let i = 0; i < 4; i++) FX.tongue(ctx, x + (i - 1.5) * 20, y + 18, 160 * k, 26, -Math.PI / 2 + (i - 1.5) * 0.18, t, i + 31);
    FX.particles(ctx, t, { seed: 61, n: 18, x: x - 120, y: y - 260, w: 240, h: 260, vx: -10, vy: -90, life: 1.1, size: 5, col: "#A4DFFF", a: 0.75 * k, glow: true });
    ctx.restore();
  }

  function fogWorld(ctx, lt) {
    B.draw(ctx, "fog", lt);
    B.fog(ctx, lt, { a: 0.28, y0: 640, y1: 1080, seed: 14, speed: 0.9 });
  }

  function drawOriginal(ctx, st, t) {
    if (st < FOG) B.draw(ctx, "tower", st);
    else fogWorld(ctx, st);

    const xpo = M.actor(ctx, "xiaoyanKing", M.track(st, XY));
    xyHead = xpo.pt("head");
    if (st < 2.75) FX.aura(ctx, xpo.x, xpo.y, 560, st, { s: 0.7 * K.seg(st, 0.3, 1.2), col: "#FFF0B0" });
    if (st < 7.8) {
      const [px, py] = xpo.pt("palm");
      whiteFire(ctx, px, py, st < 2.7 ? K.seg(st, 1.0, 2.2) : K.seg(st, 2.7, 5.4), t);
      ring(ctx, xpo.x + 44, xpo.y - 180, 0.9);
    }

    const hfo = M.actor(ctx, "hanfeng", M.track(st, HF));
    hfHead = hfo.pt("head");
    hfPalm = hfo.pt("palm");
    if (st >= 2.7 && st < 8.0) seaFire(ctx, hfPalm[0], hfPalm[1], K.seg(st, 2.7, 3.4) * (1 - 0.25 * K.seg(st, 7.2, 7.8)), t);

    if (st < 8.0) {
      const ylo = M.actor(ctx, "yaolao", M.track(st, YL));
      yaoHead = ylo.pt("head");
      if (st > 0.8 && st < 2.8) FX.glow(ctx, ylo.x, ylo.y - 250, 120, "#A9DFFF", 0.35);
    } else {
      const absorb = K.seg(st, 8.0, 9.0);
      const ylp = M.track(st, YL);
      const ylo = M.actor(ctx, "yaolao", ylp.x - 130 * absorb, ylp.y, { act: "panic", p: K.seg(st, 8.0, 8.7), yaw: Q, face: "shock", s: K.lerp(5, 1.5, absorb), alpha: 1 - absorb });
      yaoHead = ylo.pt("head");
      ring(ctx, 650, 790, 1);
      if (st > 8.0 && st < 9.7) {
        const hso = M.actor(ctx, "hunshi", M.track(st, HS));
        const [px, py] = hso.pt("palm");
        FX.glow(ctx, px, py, 100, "#5CFF9A", K.seg(st, 8.2, 8.8));
      }
      FX.burst(ctx, 740, 700, K.seg(st, 8.0, 8.3), { r: 180, col: "#6CFF9A" });
    }
    FX.shake(FX.decay(st, 2.2, 0.35, 7) + FX.decay(st, 8.0, 0.4, 13));
  }

  function drawStealth(ctx, lt, t) {
    fogWorld(ctx, lt);
    const xp = M.actor(ctx, "xiaoyanKing", { act: "ring", x: 650, y: Y, yaw: Q, face: "smirk", p: K.seg(lt, RW + RWD, 11.7), s: 5 });
    xyHead = xp.pt("head");
    ring(ctx, xp.x + 45, xp.y - 180, 1);
    const [px, py] = xp.pt("palm");
    whiteFire(ctx, px, py, 1 - K.seg(lt, 11.15, 11.75), t);
    const peekA = K.seg(lt, 11.05, 11.45) * (1 - K.seg(lt, 11.9, 12.45));
    if (peekA > 0) {
      const ylo = M.actor(ctx, "yaolao", 760, 900, { act: "peek", p: K.seg(lt, 11.05, 12.0), yaw: Q, face: "sly", s: 5, alpha: peekA });
      yaoHead = ylo.pt("head");
    }
    FX.glow(ctx, px, py, 100, "#FFF1B8", 0.2 * (1 - K.seg(lt, 11.1, 11.8)));
  }

  function retroTag(lt) {
    if (lt < 2.7) return "第606章";
    if (lt < 7.8) return "第638章";
    return "第720章";
  }

  M.scene(6, {
    draw(ctx, lt, t) {
      if (lt < RW) drawOriginal(ctx, lt, t);
      else if (lt < RW + RWD) drawOriginal(ctx, HL.rw(lt, RW, RWD, BACK), t);
      else drawStealth(ctx, lt, t);
    },
    ui(ctx, lt, t) {
      const retro = UI.fadeIO(lt, 0.0, RW + 0.25, 0.25);
      if (retro > 0) HL.retro(ctx, retro, t, { tag: retroTag(lt) });
      if (lt >= 5.35 && lt < 7.8) {
        HL.docCard(ctx, 1550, 210, { title: "魂力线索", lines: ["口诀从哪来？", "认出老师魂力"], w: 390, h: 210, a: UI.fadeIO(lt, 5.35, 7.8, 0.2), rot: -0.03 });
      }
      // 白闪只在 FOG（8.0 s）切换那一下：7.78 起亮，8.0 最亮，8.3 灭
      const flash = K.seg(lt, 7.78, FOG) - K.seg(lt, FOG, FOG + 0.3);
      if (flash > 0) FX.flash(ctx, flash * 0.8, "#FFFFFF");
      if (lt >= RW + RWD) HL.tag(ctx, "hl", "", UI.fadeIO(lt, RW + RWD - 0.1, RW + RWD + 0.25, 0.25), t);
      if (lt >= RW - 0.05) HL.rewindFx(ctx, lt, RW, RWD, t);
    },
    cam: [
      [0, { x: 1030, y: 570, z: 1.08 }],
      [2.7, { x: 1060, y: 560, z: 1.12, ease: "out" }],
      [FOG, { x: 1060, y: 570, z: 1.1, ease: "cut" }],
      [FOG + 0.001, { x: 960, y: 570, z: 1.04, ease: "cut" }],
      [RW + RWD, { x: 900, y: 580, z: 1.08 }],
      [13, { x: 900, y: 580, z: 1.05 }],
    ],
    subs: [
      [74.3, 76.6, "第606章，药老：「也给他个『惊喜』吧。」"],
      [76.8, 79.3, "韩枫先问口诀从哪来，再认出老师的魂力。"],
      [79.5, 81.8, "第638章，魂殿：「韩枫说得果然不假」"],
      [82.0, 84.2, "第720章：药老被魂殿关进纳戒。"],
      [84.4, 86.8, "韩立式：不借魂力，口诀不露，我自学的。"],
    ],
    sfx: [
      [74.5, "whoosh", 0.8],
      [79.4, "fog", 0.7],
      [79.6, "card", 0.8],
      [82.15, "slurp", 0.9],
      [84.2, "rewind", 0.9],
    ],
    exit: "flash",
  });
})();
