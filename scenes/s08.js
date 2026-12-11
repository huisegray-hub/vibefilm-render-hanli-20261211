/* S8 古玉（87–99 s，i=7）：魂殿虚空（void）。一个镜头：先拍魂殿这边，再摇到萧炎，推近拳头，拉回。
   彩色开场（推演）：黑袍人（当副殿主，hunshi）从雾里走出，发光囚笼亮起，笼里只画萧战剪影。
   棕褐回放（原著第1530章、第1447章）：魂殿殿主半透明 float 浮现一次，抬手，锁链一亮；
   镜头摇到萧炎（xiaoyanZong），黑袍人指向他手里的古玉；萧炎攥拳握住古玉不交（呼应 S1）。
   计划里这一场没有倒带（原著做法照留，只多一步）：回放结束时小绿瓶亮起配 ding，转彩色推演，
   两手各一块古玉，黑袍人的绿眼在两块之间来回闪。古玉画在手上：stance 前手用 a.pt("palm")，
   其余帧的 palm 锚点落在护肩上，所以按原画里手的格子换算（HANDS）。 */
(function () {
  const K = window.K, R = M.R, Q = M.Q, P = 5;
  const T0 = 87, Y = 930;
  const XX = 360, CX = 980, DX = 1270, DY = 840, HX = 1560;
  const CTOP = 480, CHW = 150, CBASE = Y - 35;                    // 囚笼：顶、半宽、底座顶
  const RET0 = 2.35, RET1 = 9.8, T_HL = 9.8;                       // 棕褐回放区间；推演段起点
  const T_LIT = 0.8, T_HDZ = 2.4, T_RAISE = 3.6, T_CHAIN = 3.95, T_GONE = 5.0;
  const T_PAN = 5.1, T_ANGRY = 6.1, T_FIST = 7.6, T_FAKE = 10.3, T_SMIRK = 10.75;
  const JCOL = "#7CFFD0", RED = "#FF4A6A";

  const XY = [
    [0, T_ANGRY, { act: "idle", x: XX, y: Y, yaw: Q, face: "neutral" }],
    [T_ANGRY, T_FIST, { act: "idle", face: "angry" }],
    [T_FIST, T_FIST + 0.45, { act: "fist", yaw: 0, p: [0, 1], face: "determined" }],
    [T_FIST + 0.45, T_HL, { act: "fist", p: 1, face: "determined" }],
    [T_HL, T_SMIRK, { act: "stance", yaw: Q, p: 0, face: "determined" }],
    [T_SMIRK, 12, { act: "idle", yaw: Q, face: "smirk" }],
  ];
  const HS = [
    [0, 0.2, { act: "emerge", x: 1620, y: Y, yaw: -R, p: 0 }],
    [0.2, 1.5, { act: "emerge", x: [1620, HX], p: [0, 1], ease: "out" }],
    [1.5, RET0, { act: "idle", x: HX, yaw: -Q }],
    [RET0, 5.4, { act: "sway", loop: 1.6, yaw: 0 }],
    [5.4, 6.0, { act: "flick", yaw: -Q, p: [0, 0.7] }],
    [6.0, T_FIST, { act: "flick", p: 0.7 }],
    [T_FIST, 12, { act: "idle", yaw: -Q }],
  ];
  const HD = [
    [0, T_RAISE, { act: "float", loop: 1.2, x: DX, y: DY, yaw: 0, face: "neutral" }],
    [T_RAISE, T_RAISE + 0.35, { act: "palm", yaw: -R, p: [0, 1], face: "angry" }],
    [T_RAISE + 0.35, 6, { act: "palm", p: 1, face: "angry" }],
  ];

  // 原画里手的格子（原画朝左；Q/S 帧朝右时镜像）。[0] 前手 [1] 后手
  const HANDS = { idleQ: [[13, 58.5], [38, 58.5]], fistF0: [[12.5, 58.5], [38.5, 58.5]], fistF1: [[11.5, 56.5], [38.5, 56.5]], stanceQ: [[8, 35], [39, 50]] };
  function handAt(a, yaw, i) {
    const base = String(a.key || "").split("@")[0], h = HANDS[base];
    if (!h) return a.pt("palm");
    const m = base.match(/([FQSB])\d*$/), v = m ? m[1] : "F";
    const w = Math.round((a.box[2] - a.box[0]) / a.s), mir = (v === "Q" || v === "S") && yaw > 0;
    const cx = mir ? w - 1 - h[i][0] : h[i][0];
    return [a.box[0] + (cx + 0.5) * a.s, a.box[1] + (h[i][1] + 0.5) * a.s];
  }

  // 古玉：10×9 格小玉块（两块一模一样，真假看不出来）
  const JADE = [
    "..kkkkk...",
    ".kLLlGGk..",
    "kLlGGGGGkk",
    "kLGGdGGGGk",
    "kGGGGdGGgk",
    "kGGGGGdggk",
    ".kGGGgggk.",
    "..kggggk..",
    "...kkkk...",
  ];
  const JC = { k: "#0a1a14", L: "#E4FFF4", l: "#A8F2D6", G: "#5CCFA4", g: "#2E8A6C", d: "#1C6650" };
  function jade(ctx, x, y, s, glow, t) {
    if (s <= 0) return;
    if (glow > 0) FX.glow(ctx, x, y, 80 * s, JCOL, glow * (0.8 + 0.2 * Math.sin(t * 5)));
    const p = P * s, w = JADE[0].length * p, h = JADE.length * p;
    const x0 = s === 1 ? M.snap(x - w / 2) : x - w / 2, y0 = s === 1 ? M.snap(y - h / 2) : y - h / 2;
    for (let r = 0; r < JADE.length; r++) for (let c = 0; c < JADE[r].length; c++) {
      const ch = JADE[r][c]; if (ch === ".") continue;
      ctx.fillStyle = JC[ch]; ctx.fillRect(x0 + c * p, y0 + r * p, Math.ceil(p), Math.ceil(p));
    }
  }

  // 萧战剪影：跪着、低头、两手被锁链吊起（格子坐标，原点在脚底中点，1 格 = 5 px）。只算一次。
  const SIL = (function () {
    const el = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    const sg = (x, y, x0, y0, x1, y1, w) => { const dx = x1 - x0, dy = y1 - y0; const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy))); return (x0 + u * dx - x) ** 2 + (y0 + u * dy - y) ** 2 <= w * w; };
    const tz = (x, y, y0, y1, w0, w1) => y >= y0 && y <= y1 && Math.abs(x) <= w0 + ((w1 - w0) * (y - y0)) / (y1 - y0);
    const ins = (x, y) => el(x, y, 0, -43.5, 4.6, 5.3) || el(x, y, 0, -49.6, 1.9, 1.5)
      || tz(x, y, -40.5, -22, 9.5, 7) || el(x, y, -7.6, -38.6, 3.3, 2.7) || el(x, y, 7.6, -38.6, 3.3, 2.7)
      || sg(x, y, -8.5, -38, -16.8, -54.5, 1.8) || sg(x, y, 8.5, -38, 16.8, -54.5, 1.8)
      || el(x, y, -17.2, -55.8, 1.7, 1.9) || el(x, y, 17.2, -55.8, 1.7, 1.9)
      || tz(x, y, -23, -5, 8, 12.5) || el(x, y, -7, -3, 6.5, 3) || el(x, y, 7, -3, 6.5, 3);
    const out = [];
    for (let cy = -60; cy < 0; cy++) for (let cx = -21; cx <= 20; cx++) {
      if (!ins(cx + 0.5, cy + 0.5)) continue;
      out.push([cx, cy, !ins(cx - 0.5, cy + 0.5) || !ins(cx + 0.5, cy - 0.5) ? 1 : 0]);
    }
    return out;
  })();
  const WRIST = [[-17.2, -56], [17.2, -56]];
  function xiaozhan(ctx, x, y, lit, jerk) {
    ctx.fillStyle = "#07030c";
    for (const [cx, cy] of SIL) ctx.fillRect(x + cx * P, y + cy * P - jerk, P, P);
    ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * lit; ctx.fillStyle = "#9A68D0";
    for (const [cx, cy, r] of SIL) if (r) ctx.fillRect(x + cx * P, y + cy * P - jerk, P, P);
    ctx.restore();
  }

  // 锁链：空心环和小节交替，pulse 0..1 是沿链跑的亮点（<0 不跑）
  function chainLine(ctx, x0, y0, x1, y1, col, a, pulse) {
    if (a <= 0) return;
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 10));
    ctx.save(); ctx.globalAlpha *= a;
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = M.snap(x0 + (x1 - x0) * u), y = M.snap(y0 + (y1 - y0) * u);
      const hot = pulse >= 0 ? Math.max(0, 1 - Math.abs(u - pulse) * 7) : 0;
      const c = hot > 0.35 ? "#FFE6F2" : col;
      if (i % 2 === 0) { ctx.fillStyle = "#06030a"; ctx.fillRect(x - 10, y - 10, 20, 20); ctx.fillStyle = c; ctx.fillRect(x - 5, y - 5, 15, 5); ctx.fillRect(x - 5, y - 5, 5, 15); ctx.fillRect(x - 5, y + 5, 15, 5); ctx.fillRect(x + 5, y - 5, 5, 15); }
      else { ctx.fillStyle = c; ctx.fillRect(x, y, 5, 5); }
    }
    ctx.restore();
    if (pulse >= 0 && pulse <= 1) FX.glow(ctx, x0 + (x1 - x0) * pulse, y0 + (y1 - y0) * pulse, 70, RED, 0.8 * a);
  }

  function cage(ctx, lt, lit, fl) {
    // 笼内光
    if (lit > 0) {
      const g = ctx.createLinearGradient(0, CTOP, 0, CBASE);
      g.addColorStop(0, FX.rgba("#B060F0", 0.26 * lit)); g.addColorStop(1, FX.rgba("#7A30B8", 0.5 * lit));
      ctx.fillStyle = g; ctx.fillRect(CX - CHW, CTOP, CHW * 2, CBASE - CTOP);
      FX.glow(ctx, CX, CBASE - 170, 280, "#C070FF", 0.4 * lit + 0.3 * fl);
    }
    const jerk = fl > 0.4 ? P : 0;
    xiaozhan(ctx, CX, CBASE, lit, jerk);
    // 手腕上的锁链（拉到笼顶两角）+ 镣铐
    const cc = fl > 0 ? "#FF6A86" : lit > 0.5 ? "#A070D8" : "#4A3466";
    const pulse = fl > 0 ? K.seg(lt, T_CHAIN, T_CHAIN + 0.55) : -1;
    WRIST.forEach(([wx, wy], i) => {
      const sx = CX + wx * P, sy = CBASE + wy * P - jerk, side = i ? 1 : -1;
      chainLine(ctx, sx, sy, CX + side * (CHW - 20), CTOP + 15, cc, 1, pulse);
      ctx.fillStyle = "#06030a"; ctx.fillRect(M.snap(sx) - 15, M.snap(sy) - 5, 30, 15);
      ctx.fillStyle = cc; ctx.fillRect(M.snap(sx) - 10, M.snap(sy), 20, 5);
    });
    // 底座 + 符文
    ctx.fillStyle = "#170e22"; ctx.fillRect(CX - CHW - 20, CBASE, (CHW + 20) * 2, 35);
    ctx.fillStyle = "#4a3466"; ctx.fillRect(CX - CHW - 20, CBASE, (CHW + 20) * 2, 5);
    ctx.fillStyle = FX.rgba("#E090FF", 0.2 + 0.7 * lit);
    for (let i = 0; i < 12; i++) ctx.fillRect(CX - CHW + 5 + i * 25, CBASE + 15, 10, 5);
    // 阶梯尖顶
    [[CHW + 20, 0], [CHW + 5, 15], [CHW - 25, 30], [CHW - 60, 45], [CHW - 100, 60], [25, 75]].forEach(([hw, dy]) => {
      ctx.fillStyle = "#170e22"; ctx.fillRect(CX - hw, CTOP - dy - 15, hw * 2, 15);
      ctx.fillStyle = lit > 0.5 ? "#7A52A8" : "#3a2850"; ctx.fillRect(CX - hw, CTOP - dy - 15, hw * 2, 5);
    });
    // 竖栏、横箍（左侧亮边）
    const core = fl > 0 ? "#FFB0C8" : "#E0A8FF";
    for (let i = 0; i < 7; i++) {
      const bx = M.snap(CX + (i - 3) * 46) - 5;
      ctx.fillStyle = "#170e22"; ctx.fillRect(bx, CTOP, 10, CBASE - CTOP);
      ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * lit; ctx.fillStyle = core; ctx.fillRect(bx, CTOP, 5, CBASE - CTOP); ctx.restore();
    }
    for (const hy of [CTOP + 25, CBASE - 60]) {
      ctx.fillStyle = "#170e22"; ctx.fillRect(CX - CHW - 5, hy, CHW * 2 + 10, 15);
      ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * lit; ctx.fillStyle = core; ctx.fillRect(CX - CHW - 5, hy, CHW * 2 + 10, 5); ctx.restore();
    }
    if (lit > 0) for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) FX.glow(ctx, CX + (i - 3) * 46, CTOP + 80 + j * 130, 60, fl > 0 ? RED : "#C878FF", 0.16 * lit + 0.25 * fl);
    // 笼顶往上吊进虚空的两根大链
    chainLine(ctx, CX - 40, CTOP - 85, CX - 230, 0, cc, 1, pulse >= 0 ? 1 - pulse : -1);
    chainLine(ctx, CX + 40, CTOP - 85, CX + 210, 0, cc, 1, pulse >= 0 ? 1 - pulse : -1);
  }

  function bottlePop(ctx, lt, t0, t) {     // 小绿瓶亮起：在推演签的位置放大一下再落回去
    const u = K.seg(lt, t0, t0 + 0.6); if (u <= 0 || u >= 1) return;
    HL.bottle(ctx, 78, 72, 0.82 * (1 + 0.9 * (1 - K.e3out(u))), 1.4 * (1 - u), t);
  }

  let jadeA = [XX + 60, 690], hdHead = [DX, 300], xyHead = [XX, 450];

  M.scene(7, {
    draw(ctx, lt, t) {
      const fl = K.seg(lt, T_CHAIN, T_CHAIN + 0.08) * (1 - K.smooth(K.seg(lt, T_CHAIN + 0.3, T_CHAIN + 1.3)));
      B.draw(ctx, "void", lt, { rift: 1 + 0.9 * fl });
      const lit = K.smooth(K.seg(lt, T_LIT, T_LIT + 0.6));

      // 殿主：半透明浮现一次，抬手
      const da = 0.58 * K.smooth(K.seg(lt, T_HDZ, T_HDZ + 0.6)) * (1 - K.smooth(K.seg(lt, T_GONE - 0.4, T_GONE + 0.3)));
      if (da > 0) {
        FX.glow(ctx, DX, DY - 360, 360, "#8A2A5A", 0.35 * da);
        const h = M.actor(ctx, "hundianzhu", Object.assign(M.track(lt, HD), { alpha: da, shadow: false }));
        hdHead = h.pt("head");
        if (/palmS1/.test(h.key || "")) {
          const [px, py] = h.pt("palm");
          FX.glow(ctx, px, py, 120, RED, 1.2 * da + 0.5 * fl);
          if (fl > 0) {   // 掌心到笼顶的一道红光
            ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.strokeStyle = FX.rgba(RED, 0.8 * fl); ctx.lineWidth = 8;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(CX + 40, CTOP - 85); ctx.stroke(); ctx.restore();
          }
        }
      }

      cage(ctx, lt, lit, fl);

      // 黑袍人（副殿主）
      const hp = M.track(lt, HS);
      const hs = M.actor(ctx, "hunshi", hp);
      if (lt < 1.6) FX.particles(ctx, lt, { seed: 41, n: 22, x: hs.x - 120, y: Y - 260, w: 260, h: 260, vx: 40, vy: -50, life: 1.2, size: 10, col: "#120a1c", a: 0.8 * (1 - K.seg(lt, 1.0, 1.6)) });
      if (/flickQ1/.test(hs.key || "")) { const [fx, fy] = hs.pt("palm"); FX.glow(ctx, fx, fy, 50, "#6CFF9A", 0.6); }

      // 萧炎 + 古玉
      const xp = M.track(lt, XY);
      const a = M.actor(ctx, "xiaoyanZong", xp);
      xyHead = a.pt("head");
      if (lt < T_FIST) {
        jadeA = handAt(a, xp.yaw, 0);
        jade(ctx, jadeA[0], jadeA[1] + 10, 1, 0.55, lt);
      } else if (lt < T_HL) {
        const f = handAt(a, 0, 1);
        FX.glow(ctx, f[0], f[1], 70, JCOL, 0.5 + 0.15 * Math.sin(lt * 7));          // 攥在拳里，只漏出一点光
        const du = K.seg(lt, 8.5, 9.1);                                               // 指甲掐进掌心：一滴
        if (du > 0 && du < 1) { ctx.fillStyle = "#B01C2A"; ctx.fillRect(M.snap(f[0]), M.snap(f[1] + 25 + 180 * du * du), 5, 10); }
      } else {
        const t2 = lt >= T_SMIRK;
        const A = t2 ? handAt(a, xp.yaw, 0) : a.pt("palm");                          // 原来那块：前手
        const Bp = handAt(a, xp.yaw, 1);                                              // 假的那块：后手
        jadeA = A;
        const look = Math.floor((lt - T_FAKE) * 3.2) % 2;                             // 黑袍人在两块之间来回看
        const on = lt > T_SMIRK - 0.1;
        jade(ctx, A[0] + (t2 ? 0 : 5), A[1] + (t2 ? 10 : 0), 1, 0.5 + (on && look === 0 ? 0.6 : 0), lt);
        const pu = K.seg(lt, T_FAKE, T_FAKE + 0.25);
        if (pu > 0) {
          jade(ctx, Bp[0], Bp[1] + (t2 ? 10 : 0), pu < 1 ? UI.pop(pu) : 1, 0.5 + (on && look === 1 ? 0.6 : 0), lt);
          FX.burst(ctx, Bp[0], Bp[1], K.seg(lt, T_FAKE, T_FAKE + 0.35), { r: 110, col: "#DFFFF0" });
        }
        // 黑袍人的绿眼：亮一下、往被看的那块偏一格
        if (on) {
          const ex = hs.box[0], ey = hs.box[1] + 21 * P, dx = look === 1 ? -P : 0;
          for (const c of [22, 28.5]) { FX.glow(ctx, ex + (c + 0.5) * P + dx, ey, 34, "#6CFF9A", 0.9); ctx.fillStyle = "#D8FFE4"; ctx.fillRect(M.snap(ex + c * P + dx), M.snap(ey - 2), 5, 5); }
        }
      }
      FX.shake(FX.decay(lt, T_CHAIN, 0.4, 9) + FX.decay(lt, T_FIST + 0.4, 0.3, 5));
    },
    ui(ctx, lt, t) {
      const rk = UI.fadeIO(lt, RET0, RET1, 0.25);
      if (rk > 0) HL.retro(ctx, rk, t, { tag: lt < T_PAN ? "第1530章" : "第1447章" });
      const na = UI.fadeIO(lt, 1.0, T_PAN + 0.3, 0.3);
      if (na > 0) { const [sx, sy] = M.toScreen(CX, CTOP - 120); UI.note(ctx, sx, sy, "萧战", { a: na, align: "center", size: 30 }); }
      const da = UI.fadeIO(lt, T_HDZ + 0.4, T_GONE - 0.1, 0.3);
      if (da > 0) { const [sx, sy] = M.toScreen(hdHead[0] + 190, hdHead[1]); UI.note(ctx, sx, sy, "魂殿殿主", { a: da, size: 30, col: RED }); }
      const ja = UI.fadeIO(lt, 5.9, T_FIST, 0.25);
      if (ja > 0) { const [jx, jy] = M.toScreen(jadeA[0], jadeA[1]); UI.note(ctx, jx + 110, jy - 100, "古玉", { a: ja, size: 30, col: JCOL, line: [jx + 14, jy - 14] }); }
      const h1 = UI.fadeIO(lt, -1, RET0, 0.2);
      if (h1 > 0) HL.tag(ctx, "hl", "", h1, t);
      const h2 = UI.fadeIO(lt, T_HL, 13, 0.25);
      if (h2 > 0) { HL.tag(ctx, "hl", "", h2, t); bottlePop(ctx, lt, T_HL, t); }
    },
    cam: [
      [0, { x: 1209, y: 520, z: 1.35 }],
      [T_PAN, { x: 1190, y: 525, z: 1.33 }],
      [6.7, { x: 860, y: 545, z: 1.12 }],
      [T_FIST, { x: 840, y: 550, z: 1.13 }],
      [9.3, { x: 700, y: 610, z: 1.3 }],
      [T_HL, { x: 700, y: 610, z: 1.3 }],
      [11.0, { x: 880, y: 560, z: 1.12 }],
      [12, { x: 890, y: 560, z: 1.11 }],
    ],
    subs: [
      [87.3, 89.3, "云岚宗不来，魂殿可能照样来。"],
      [89.5, 91.9, "第1530章：抓萧战，是魂殿殿主下的令。"],
      [92.1, 94.4, "第1447章：魂殿拿萧战，逼他交古玉。"],
      [94.6, 96.7, "原著：指甲掐进掌心，也不交。这回很韩立。"],
      [96.9, 98.8, "韩立式可能只多一步：再备块假的。"],
    ],
    sfx: [
      [T0 + 0.05, "fog", 0.75],
      [T0 + T_HDZ, "whoosh", 0.7],
      [T0 + T_CHAIN, "fog", 0.55],
      [T0 + T_HL, "ding", 0.7],
      [T0 + T_FAKE - 0.13, "card", 0.85],
    ],
    exit: "fade",
  });
})();
