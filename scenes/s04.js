/* S4 魔兽山脉（36–49 s）：崖边起跳 → 营地回放 → 倒带后不露脸地离开。
   原著回放使用 HL.retro；场内倒带使用 HL.rw / HL.rewindFx；后半段一直挂 HL.tag("hl"). */
(function () {
  const K = window.K, R = M.R, Q = M.Q;
  const T0 = 36, CUT = 5.0, RW = 7.7, RWD = 0.8, BACK = 4.3, Y = 860;
  const JUMP = 2.75, FIRE = 9.9, STAMP = 11.15;

  const XY_A = [
    [0.0, 1.2, { act: "run", loop: 0.42, x: [420, 650], y: Y, yaw: R, face: "serious" }],
    [1.2, 2.7, { act: "idle", x: 650, y: Y, yaw: Q, face: "serious" }],
    [2.7, 4.6, { act: "run", loop: 0.38, x: [680, 1240], y: [Y, 690], yaw: R, face: "determined" }],
    [4.6, 5.0, { act: "shock", x: 1240, y: 690, yaw: R, face: "shock" }],
  ];
  const CROWD_A = [
    [0.0, 2.5, { act: "idle_v2", x: 1390, y: Y, yaw: -Q, face: "neutral" }],
    [2.5, 5.0, { act: "shock_v2", x: 1390, y: Y, yaw: -Q, face: "shock" }],
  ];
  const XY_CAMP = [
    [0.0, 1.0, { act: "walk", loop: 0.5, x: [650, 810], y: Y, yaw: R, face: "serious" }],
    [1.0, 2.6, { act: "idle", x: 810, y: Y, yaw: Q, face: "serious" }],
    [2.6, 4.7, { act: "walk", loop: 0.48, x: [810, 980], y: Y, yaw: R, face: "determined" }],
    [4.7, 7.0, { act: "idle", x: 980, y: Y, yaw: Q, face: "smirk" }],
  ];
  const MUSHE = [
    [0.0, 1.1, { act: "idle", x: 1280, y: Y, yaw: -Q, face: "smirk" }],
    [1.1, 2.8, { act: "point", x: 1280, y: Y, yaw: -Q, face: "laugh" }],
    [2.8, 4.7, { act: "laugh", loop: 0.55, x: 1280, y: Y, yaw: -Q, face: "laugh" }],
    [4.7, 7.0, { act: "shock", x: 1280, y: Y, yaw: -Q, face: "shock" }],
  ];
  const CROWD_CAMP = [
    [0.0, 2.8, { act: "laugh_v3", loop: 0.55, x: 1050, y: Y, yaw: -Q, face: "laugh" }],
    [2.8, 7.0, { act: "shock_v3", x: 1050, y: Y, yaw: -Q, face: "shock" }],
  ];
  const HOOD = [
    [8.5, 9.15, { act: "idle", x: 720, y: Y, yaw: R, face: "neutral" }],
    [9.15, 10.45, { act: "run", loop: 0.4, x: [760, 1220], y: [Y, 1010], yaw: R, face: "neutral" }],
    [10.45, 13.0, { act: "idle", x: 1360, y: 1080, yaw: R, alpha: 0 }],
  ];

  let xyHead = [720, 430], campHead = [800, 430], musheHead = [1280, 430];

  function ruler(ctx, x, y, ang, glow) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    const L = 300, W = 48, HN = 64;
    ctx.fillStyle = "#120f16"; ctx.fillRect(-14, -W / 2 - 5, L + 18, W + 10);
    ctx.fillStyle = "#5a3a26"; ctx.fillRect(-10, -11, HN, 22);
    for (let i = 0; i < 5; i++) { ctx.fillStyle = "#2e1e16"; ctx.fillRect(-6 + i * 12, -11, 5, 22); }
    ctx.fillStyle = "#26222e"; ctx.fillRect(HN - 10, -W / 2, 12, W);
    ctx.fillStyle = "#1c1a22"; ctx.fillRect(HN, -W / 2, L - HN, W);
    ctx.fillStyle = "#4a4658"; ctx.fillRect(HN, -W / 2, L - HN, 7);
    ctx.fillStyle = "#0a090e"; ctx.fillRect(HN, W / 2 - 7, L - HN, 7);
    ctx.fillStyle = "#34303e";
    for (let i = 0; i < 6; i++) ctx.fillRect(HN + 22 + i * 36, -6, 16, 6);
    if (glow > 0) {
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "rgba(255,90,50," + (0.55 * glow) + ")"; ctx.fillRect(HN, -W / 2, L - HN, W);
      ctx.fillStyle = "rgba(255,220,170," + (0.6 * glow) + ")"; ctx.fillRect(HN, -W / 2, L - HN, 5);
    }
    ctx.restore();
    if (glow > 0) FX.glow(ctx, x + Math.cos(ang) * 200, y + Math.sin(ang) * 200, 220, "#FF5A3A", 0.5 * glow);
  }

  function wings(ctx, x, y, u) {
    if (u <= 0) return;
    ctx.save(); ctx.globalAlpha = Math.min(1, u * 2); ctx.translate(x, y - 250);
    ctx.fillStyle = "#A8D9DE"; ctx.strokeStyle = "#213445"; ctx.lineWidth = 8;
    [-1, 1].forEach((side) => {
      const lift = 90 * Math.sin(Math.PI * K.clamp(u, 0, 1));
      ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(side * (100 + lift), -90); ctx.lineTo(side * (250 + lift), -220); ctx.lineTo(side * (285 + lift), -130); ctx.lineTo(side * (185 + lift), -15); ctx.lineTo(side * 70, 80); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(230,255,255,.65)"; ctx.lineWidth = 5;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(side * 24, 34); ctx.lineTo(side * (120 + i * 45), -100 - i * 35); ctx.stroke(); }
      ctx.strokeStyle = "#213445"; ctx.lineWidth = 8;
    });
    ctx.restore();
  }

  function campfire(ctx, x, y, k) {
    ctx.save();
    ctx.fillStyle = "#282029"; ctx.fillRect(x - 90, y - 4, 180, 18);
    ctx.fillStyle = "#6B4630"; ctx.fillRect(x - 78, y - 20, 156, 18); ctx.rotate(-0.14); ctx.fillRect(x - 78, y - 20, 156, 18); ctx.rotate(0.28); ctx.fillRect(x - 78, y - 20, 156, 18);
    ctx.globalCompositeOperation = "lighter";
    FX.glow(ctx, x, y - 95, 180, "#FF6A32", 0.35 * k);
    for (let i = 0; i < 5; i++) {
      const xx = x + (i - 2) * 24, h = 70 + 28 * Math.sin(ltSafe(0) * 4 + i * 1.7);
      FX.tongue(ctx, xx, y - 18, h * k, 20 + i * 3, -Math.PI / 2 + (i - 2) * 0.15, 0, i);
    }
    ctx.restore();
  }
  function ltSafe(v) { return v; }

  function drawCliff(ctx, lt) {
    B.draw(ctx, "forest", lt);
    const xp = M.track(lt, XY_A);
    const a = M.actor(ctx, "xiaoyan", xp.x, xp.y, Object.assign({}, xp, { y: undefined, s: 5 }));
    xyHead = a.pt("head");
    if (lt < 2.8) ruler(ctx, a.x + 42, a.y - 205, -2.1, 0);
    if (lt >= 2.55 && lt < 4.75) {
      const p = K.seg(lt, 2.55, 3.15);
      wings(ctx, a.x, a.y, p);
      if (lt > 3.0) ruler(ctx, a.x - 42, a.y - 210, -0.45, 0);
    }
    const c = M.actor(ctx, "crowdM", M.track(lt, CROWD_A));
    if (c && lt > 1.8) FX.glow(ctx, c.x, c.y - 400, 90, "#FFB06A", 0.18);
    if (lt > 2.55 && lt < 4.4) {
      const bu = K.seg(lt, 2.9, 3.2);
      HL.bubble(ctx, xyHead[0], xyHead[1], "来日，定原封回报！", { pop: bu, dir: 1, size: 36, burst: K.seg(lt, 3.9, 4.35) });
    }
    FX.speedLines(ctx, 0.6 * K.seg(lt, 2.7, 3.25), { cx: a.x, cy: a.y - 270, r0: 220 });
  }

  function drawCamp(ctx, lt) {
    B.draw(ctx, "forest", lt);
    campfire(ctx, 620, Y, 1);
    const mp = M.actor(ctx, "mushe", M.track(lt, MUSHE));
    musheHead = mp.pt("head");
    M.actor(ctx, "crowdM", M.track(lt, CROWD_CAMP));
    const xp = M.track(lt, XY_CAMP);
    const a = M.actor(ctx, "xiaoyan", xp.x, xp.y, Object.assign({}, xp, { y: undefined, s: 5 }));
    campHead = a.pt("head");
    ruler(ctx, a.x - 40, a.y - 215, -0.62, 0);
    if (lt > 1.15 && lt < 3.0) {
      HL.bubble(ctx, campHead[0], campHead[1], "抱歉，我来踢场！", { pop: K.seg(lt, 1.15, 1.5), dir: 1, size: 34, burst: K.seg(lt, 2.65, 3.0) });
    }
    FX.glow(ctx, 620, Y - 90, 200, "#FF6A32", 0.35);
  }

  function drawStealth(ctx, lt) {
    B.draw(ctx, "forest", lt);
    campfire(ctx, 620, Y, Math.max(0, 1 - K.seg(lt, FIRE - 0.15, FIRE + 0.45)));
    M.actor(ctx, "mushe", { act: "shock", x: 1280, y: Y, yaw: -Q, face: "shock", p: 1, s: 6, alpha: 1 - K.seg(lt, 10.3, 10.8) });
    M.actor(ctx, "crowdM", { act: "shock_v3", x: 1050, y: Y, yaw: -Q, face: "shock", p: 1, alpha: 1 - K.seg(lt, 10.3, 10.8) });
    const hp = M.actor(ctx, "xiaoyanHood", M.track(lt, HOOD));
    if (hp && !hp.placeholder) {
      const h = hp.pt("head");
      HL.bubble(ctx, h[0], h[1], "......", { pop: K.seg(lt, 8.55, 8.85), dir: 1, size: 38, burst: K.seg(lt, 9.35, 9.8) });
    }
    FX.speedLines(ctx, 0.55 * (1 - K.seg(lt, 9.5, 10.4)), { cx: 1180, cy: 610, r0: 260 });
  }

  function retroTag(lt) {
    if (lt < 2.7) return "第124章";
    if (lt < 5.25) return "第128章";
    return "第145章";
  }

  M.scene(3, {
    draw(ctx, lt, t) {
      if (lt < CUT) drawCliff(ctx, lt);
      else if (lt < RW + RWD) drawCamp(ctx, HL.rw(lt, RW, RWD, BACK));
      else drawStealth(ctx, lt);
    },
    ui(ctx, lt, t) {
      const retro = UI.fadeIO(lt, 0.0, RW + 0.25, 0.25);
      if (retro > 0) HL.retro(ctx, retro, t, { tag: retroTag(lt) });
      if (lt >= RW + RWD) HL.tag(ctx, "hl", "", UI.fadeIO(lt, RW + RWD - 0.1, RW + RWD + 0.25, 0.25), t);
      if (lt >= 8.55 && lt < 10.0) {
        const u = K.seg(lt, 8.55, 9.35);
        UI.cardFly(ctx, 1510, 190, u, { title: "韩跑跑", sub: "网友外号", w: 330, h: 210, col: "#63D59A", to: [80, -70] });
      }
      if (lt >= 9.35 && lt < 10.8) UI.card(ctx, 1590, 120, { title: "韩跑跑", sub: "网友外号", w: 300, h: 190, col: "#63D59A", a: 1 - K.seg(lt, 10.4, 10.8) });
      if (lt >= 10.45 && lt < 13.0) {
        HL.seal(ctx, 1540, 760, "凶手\n不明", K.seg(lt, 10.45, 10.7), { size: 54, rot: -0.08 });
      }
      if (lt >= RW - 0.05) HL.rewindFx(ctx, lt, RW, RWD, t);
    },
    cam: [
      [0, { x: 950, y: 540, z: 1.12 }],
      [2.7, { x: 1060, y: 520, z: 1.16, ease: "out" }],
      [CUT, { x: 1060, y: 540, z: 1.14, ease: "cut" }],
      [CUT + 0.001, { x: 1020, y: 540, z: 1.12, ease: "cut" }],
      [RW + RWD, { x: 1110, y: 560, z: 1.16 }],
      [13, { x: 1130, y: 570, z: 1.1 }],
    ],
    subs: [
      [36.3, 38.6, "原著萧炎刺杀三团长，还先露了脸。"],
      [38.8, 41.2, "飞过深渊还撂话：「来日，定原封回报！」"],
      [41.4, 43.7, "第145章回头收账：「抱歉，我来踢场！」"],
      [43.9, 46.2, "韩立式：不露脸，不放话，不踢场。"],
      [46.4, 48.8, "穆蛇可能到死，都没看清凶手的脸。"],
    ],
    sfx: [
      [38.9, "whoosh", 0.8],
      [43.7, "rewind", 0.9],
      [44.65, "card", 0.8],
      [47.15, "stamp", 1],
    ],
    exit: "cut",
  });
})();
