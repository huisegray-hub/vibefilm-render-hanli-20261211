// 像素精灵播放器。纯函数：同样的输入，画出同样的帧（禁 Math.random / Date）。
// 用法：drawSprite(ctx, 'xiaoyan', { x, y, s, act, p, yaw, flip, face, talk, light })
//   x,y    脚底点在 ctx 上的位置（ctx 是低分辨率像素层，1 格 = 1 个屏幕像素时 s=1）
//   s      整数缩放（默认 1）
//   act    动作名（见 SPR_DATA.acts），缺省 'idle'
//   p      动作进度 0..1。循环动作用 cycle(t, 秒数) 算
//   yaw    朝向弧度。0 = 朝观众，> 0 = 朝画面右。|yaw| 小于 π/8 用 F，小于 3π/8 用 Q，小于 5π/8 用 S，其余用 B
//   flip   F/B 视图的左右镜像（Q/S 视图只看 yaw）
//   face   表情名（neutral serious smirk shock sad angry determined），缺省 neutral
//   talk   true 时张嘴
//   light  { col, a }：光色叠在精灵上（场景光），a 为强度 0..1
'use strict';
(function (root) {
  const cache = new Map();
  const VIEW_ORDER = { F: ['Q', 'S', 'B'], Q: ['F', 'S', 'B'], S: ['Q', 'F', 'B'], B: ['S', 'Q', 'F'] };

  function cycle(t, dur) { return ((t % dur) + dur) % dur / dur; }

  function viewOf(yaw) {
    const a = Math.abs(yaw || 0);
    if (a < Math.PI / 8) return 'F';
    if (a < 3 * Math.PI / 8) return 'Q';
    if (a < 5 * Math.PI / 8) return 'S';
    return 'B';
  }

  // 选帧：动作表给出的帧名 → 朝向 → 表情。缺就按 VIEW_ORDER 回退。
  function pickKey(data, act, p, view, face, talk) {
    const a = data.acts[act] || data.acts.idle;
    const seg = a.seq.find((s) => p <= s[0] + 1e-9) || a.seq[a.seq.length - 1];
    const name = seg[1];
    const cands = name.includes('*') ? [view, ...VIEW_ORDER[view]].map((v) => name.replace('*', v)) : [name];
    for (const base of cands) {
      const exprs = [face, 'neutral'];
      for (const e of exprs) {
        if (talk && data.frames[`${base}@${e}@talk`]) return `${base}@${e}@talk`;
        if (data.frames[`${base}@${e}`]) return `${base}@${e}`;
      }
      if (data.frames[base]) return base;
    }
    // 兜底：本帧有别的表情就用第一个，不画占位剪影
    for (const base of cands) {
      const pre = base + '@';
      const any = Object.keys(data.frames).find((k) => k.startsWith(pre) && !k.endsWith('@talk'));
      if (any) return any;
    }
    return null;   // 没有数据：调用方可以回退骨架
  }

  function canvasFor(data, key) {
    const ck = data.kind + '|' + key;
    if (cache.has(ck)) return cache.get(ck);
    const f = data.frames[key], fw = f.w || data.w, fh = f.h || data.h;
    const c = document.createElement('canvas');
    c.width = fw; c.height = fh;
    const g = c.getContext('2d'), img = g.createImageData(fw, fh);
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const ch = f.rows[y][x]; if (ch === '.') continue;
      const hx = data.pal[ch], i = (y * fw + x) * 4;
      img.data[i] = parseInt(hx.slice(1, 3), 16); img.data[i + 1] = parseInt(hx.slice(3, 5), 16);
      img.data[i + 2] = parseInt(hx.slice(5, 7), 16);
      img.data[i + 3] = hx.length > 7 ? parseInt(hx.slice(7, 9), 16) : 255;
    }
    g.putImageData(img, 0, 0);
    cache.set(ck, c);
    return c;
  }

  // 返回用到的帧名、镜像与缩放，便于测试。
  function resolve(kind, o) {
    const data = root.SPR_DATA && root.SPR_DATA[kind];
    if (!data) return null;
    const yaw = o.yaw || 0, view = viewOf(yaw);
    const key = pickKey(data, o.act || 'idle', o.p || 0, view, o.face || 'neutral', !!o.talk);
    if (!key) return null;
    const f = data.frames[key], fv = f.view;
    // Q/S 原画朝左：朝右（yaw>0）时镜像。F/B 只看 flip。
    const mirror = (fv === 'Q' || fv === 'S') ? yaw > 0 : !!o.flip;
    return { data, key, view: fv, mirror, w: f.w || data.w, h: f.h || data.h, foot: f.foot || data.foot };
  }

  function drawSprite(ctx, kind, o) {
    const r = resolve(kind, o);
    if (!r) return null;
    const s = o.s || 1;
    const src = canvasFor(r.data, r.key);
    // 镜像时脚底点也跟着翻到另一边，人站在原地不跳
    const fx = r.mirror ? r.w - 1 - r.foot[0] : r.foot[0];
    const dx = Math.round(o.x - fx * s), dy = Math.round(o.y - r.foot[1] * s);
    // 光色要只叠在精灵像素上，所以先在小画布里染色再贴
    let img = src;
    if (o.light && o.light.a > 0) {
      const t = document.createElement('canvas'); t.width = r.w; t.height = r.h;
      const tg = t.getContext('2d'); tg.drawImage(src, 0, 0);
      tg.globalCompositeOperation = 'source-atop'; tg.globalAlpha = o.light.a;
      tg.fillStyle = o.light.col; tg.fillRect(0, 0, r.w, r.h);
      img = t;
    }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (r.mirror) { ctx.translate(dx + r.w * s, dy); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, r.w * s, r.h * s); }
    else ctx.drawImage(img, dx, dy, r.w * s, r.h * s);
    ctx.restore();
    return r.key;
  }

  // 把一帧画成放大图（精灵表、zoom 用）。返回 canvas。
  function frameCanvas(kind, key, scale, mirror) {
    const data = root.SPR_DATA[kind], f = data.frames[key];
    const w = f.w || data.w, h = f.h || data.h, src = canvasFor(data, key);
    const c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    if (mirror) { g.translate(w * scale, 0); g.scale(-1, 1); }
    g.drawImage(src, 0, 0, w * scale, h * scale);
    return c;
  }

  root.SpritePlayer = { drawSprite, resolve, cycle, viewOf, frameCanvas };
})(typeof window !== 'undefined' ? window : globalThis);
