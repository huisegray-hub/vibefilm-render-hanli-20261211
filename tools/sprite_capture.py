# 用法：
#   python tools/sprite_capture.py sheet                 精灵表 sheet.png（全部基础帧 5×，再加 F/Q 表情头像）
#   python tools/sprite_capture.py zoom a,b,c [名字]     这些帧 10× → zoom.png（或 <名字>.png）
#   python tools/sprite_capture.py compare               compare.png：左 萧炎 idleF 5×，右 ep3 测验官 idleF 5×
#   python tools/sprite_capture.py demo                  扫描 demo 每 0.1 s 一帧（pageerror 必须 0）+ 6 张截图 + contact.png
#   python tools/sprite_capture.py all                   以上全部（zoom 用默认 4 帧）
# 一次只开一个浏览器，串行渲染（同时最多 2 个渲染进程）。输出到 out/check/sprite/xiaoyan/。
import base64, json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "out" / "check" / "sprite" / "xiaoyan"
OUT.mkdir(parents=True, exist_ok=True)
PAGE = (ROOT / "src" / "demo.html").as_uri()
TESTER = pathlib.Path(r"e:\project\VibeFilm\斗破穿越\sandbox\dqvideo_ep3_pixel\src\sprite\tester.js")  # 只读
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
SHOTS = [1.2, 2.9, 3.8, 4.7, 5.9, 7.3]
ZOOM_DEFAULT = "idleF@neutral,idleQ@neutral,palmS2@angry,sitF1@calm"

# 浏览器里画图的小函数：pick 取帧的默认变体，label 写字
JS_LIB = r"""
window.__X = (() => {
  const D = () => window.SPR_DATA.xiaoyan;
  const pick = (base) => {
    const f = D().frames;
    if (f[base]) return base;
    for (const e of ['neutral', 'serious', 'determined', 'shock', 'angry', 'smirk', 'sad']) if (f[base + '@' + e]) return base + '@' + e;
    const k = Object.keys(f).find((k) => k.startsWith(base + '@') && !k.includes('@talk'));
    return k || null;
  };
  const label = (g, s, x, y, size) => {
    g.save(); g.font = `bold ${size || 22}px NotoSansSCLocal, sans-serif`; g.fillStyle = '#efe8dc';
    g.textAlign = 'center'; g.fillText(s, x, y); g.restore();
  };
  const bg = (c, col) => { const g = c.getContext('2d'); g.fillStyle = col || '#6e6a66'; g.fillRect(0, 0, c.width, c.height); return g; };
  return { D, pick, label, bg };
})();
"""

JS_SHEET = r"""
() => {
  const X = window.__X, d = X.D(), SP = window.SpritePlayer, k = 5;
  const base = d.order.map((n) => [n, X.pick(n)]).filter((v) => v[1]);
  // 帧宽不同（倒地帧更宽）：按格子排，宽帧占多格
  const cellW = d.w * k + 16, cellH = d.h * k + 46, cols = 8;
  let cx = 0, cy = 0; const pos = [];
  for (const [n, key] of base) {
    const w = (d.frames[key].w || d.w) * k + 16, span = Math.ceil(w / cellW);
    if (cx + span > cols) { cx = 0; cy++; }
    pos.push([n, key, cx, cy, span]); cx += span;
  }
  const rowsMain = cy + 1;
  const ex = d.expressions, headH = 34 * k + 40;
  const faceViews = ['F', 'Q'].filter((v) => d.frames[`idle${v}@neutral`]);
  const W = cols * cellW + 20, H = 60 + rowsMain * cellH + faceViews.length * headH + 20;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = X.bg(c);
  g.save(); g.font = 'bold 30px NotoSansSCLocal, sans-serif'; g.fillStyle = '#fff'; g.fillText(`萧炎（少年） · 手绘像素精灵（${d.w}×${d.h}，5× 最近邻） · 基础帧 ${base.length}`, 20, 40); g.restore();
  for (const [n, key, x, y, span] of pos) {
    const fc = SP.frameCanvas('xiaoyan', key, k, false);
    const ox = 10 + x * cellW + (span * cellW - fc.width) / 2, oy = 60 + y * cellH;
    g.drawImage(fc, ox, oy + (d.h * k - fc.height));
    X.label(g, (d.labels[n] ? d.labels[n] + ' ' : '') + n, 10 + x * cellW + span * cellW / 2, oy + d.h * k + 30, 20);
  }
  let oy = 60 + rowsMain * cellH;
  for (const v of faceViews) {
    const list = [];
    for (const e of ex) { if (d.frames[`idle${v}@${e}`]) list.push([e, `idle${v}@${e}`]); }
    if (d.frames[`idle${v}@neutral@talk`]) list.push(['说话', `idle${v}@neutral@talk`]);
    list.forEach(([e, key], i) => {
      const fc = SP.frameCanvas('xiaoyan', key, k, false);
      const sx = 8 * k, sw = 32 * k, sy = 0, sh = 34 * k;
      const ox = 14 + i * (sw + 18);
      g.drawImage(fc, sx, sy, sw, sh, ox, oy, sw, sh);
      X.label(g, `${v} ${e}`, ox + sw / 2, oy + sh + 28, 20);
    });
    oy += headH;
  }
  return c.toDataURL('image/png');
}
"""

JS_ZOOM = r"""
(keys) => {
  const X = window.__X, d = X.D(), SP = window.SpritePlayer, k = 10;
  const list = keys.map((n) => [n, X.pick(n) || n]).filter((v) => d.frames[v[1]]);
  const cvs = list.map(([n, key]) => SP.frameCanvas('xiaoyan', key, k, false));
  const W = cvs.reduce((a, c) => a + c.width + 40, 40), H = d.h * k + 100;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = X.bg(c); let x = 40;
  list.forEach(([n, key], i) => {
    const fc = cvs[i]; g.drawImage(fc, x, 20 + d.h * k - fc.height);
    X.label(g, `${key} · 10×`, x + fc.width / 2, d.h * k + 70, 30); x += fc.width + 40;
  });
  return c.toDataURL('image/png');
}
"""

JS_CROP = r"""
([keys, y0, y1, k]) => {
  const X = window.__X, d = X.D(), SP = window.SpritePlayer;
  const list = keys.map((n) => [n, X.pick(n) || n]).filter((v) => d.frames[v[1]]);
  const cvs = list.map(([n, key]) => SP.frameCanvas('xiaoyan', key, k, false));
  const hh = (y1 - y0) * k;
  const W = cvs.reduce((a, c) => a + c.width + 20, 20), H = hh + 60;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = X.bg(c); let x = 20;
  list.forEach(([n, key], i) => {
    const fc = cvs[i]; const fh = fc.height / k; const off = (d.frames[key].h || d.h) - d.h;
    g.drawImage(fc, 0, (y0 + off) * k, fc.width, hh, x, 10, fc.width, hh);
    X.label(g, key, x + fc.width / 2, hh + 45, 24); x += fc.width + 20;
  });
  return c.toDataURL('image/png');
}
"""

JS_COMPARE = r"""
() => {
  const X = window.__X, d = X.D(), T = window.SPR_DATA.tester, k = 5;
  const tf = T.frames.idleF.rows, tw = T.w, th = T.h;
  const t = document.createElement('canvas'); t.width = tw; t.height = th;
  const tg = t.getContext('2d'), img = tg.createImageData(tw, th);
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
    const ch = tf[y][x]; if (ch === '.') continue; const hx = T.pal[ch], i = (y * tw + x) * 4;
    img.data[i] = parseInt(hx.slice(1, 3), 16); img.data[i + 1] = parseInt(hx.slice(3, 5), 16); img.data[i + 2] = parseInt(hx.slice(5, 7), 16); img.data[i + 3] = 255;
  }
  tg.putImageData(img, 0, 0);
  const a = window.SpritePlayer.frameCanvas('xiaoyan', 'idleF@neutral', k, false);
  const cw = Math.max(d.w, tw) * k + 260, ch = Math.max(d.h, th) * k + 120;
  const c = document.createElement('canvas'); c.width = cw * 2; c.height = ch;
  const g = X.bg(c); g.imageSmoothingEnabled = false;
  g.drawImage(a, (cw - a.width) / 2, 30);
  g.drawImage(t, 0, 0, tw, th, cw + (cw - tw * k) / 2, 30, tw * k, th * k);
  X.label(g, '萧炎 idleF · 5×（本次）', cw / 2, ch - 40, 30);
  X.label(g, 'ep3 测验官 idleF · 5×', cw + cw / 2, ch - 40, 30);
  return c.toDataURL('image/png');
}
"""

JS_CONTACT = r"""
([urls, labs]) => new Promise((res) => {
  const imgs = urls.map((u) => { const i = new Image(); i.src = u; return i; });
  let n = 0; const done = () => {
    if (++n < imgs.length) return;
    const w = 640, h = 360, c = document.createElement('canvas'); c.width = w * 3 + 40; c.height = (h + 40) * 2 + 10;
    const g = window.__X.bg(c, '#1a1620');
    imgs.forEach((im, i) => { const x = 10 + (i % 3) * (w + 10), y = 10 + Math.floor(i / 3) * (h + 40);
      g.drawImage(im, x, y, w, h); window.__X.label(g, labs[i], x + w / 2, y + h + 28, 22); });
    res(c.toDataURL('image/png'));
  };
  imgs.forEach((i) => { i.onload = done; });
})
"""


def save(url, path):
    path.write_bytes(base64.b64decode(url.split(",")[1]))
    print("wrote", path)


def run(modes, zoom_keys, zoom_name):
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=["--allow-file-access-from-files"])
        pg = b.new_page(viewport={"width": 1920, "height": 1080})
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: errors.append("console." + m.type + ": " + m.text) if m.type == "error" else None)
        pg.goto(PAGE)
        pg.evaluate("() => window.__ready")
        pg.add_script_tag(content=JS_LIB)
        if "sheet" in modes:
            save(pg.evaluate(JS_SHEET), OUT / "sheet.png")
        if "zoom" in modes:
            save(pg.evaluate(JS_ZOOM, zoom_keys), OUT / f"{zoom_name}.png")
        if "crop" in modes:   # 工作用：python tools/sprite_capture.py crop a,b y0 y1 [倍数]
            a = sys.argv[3:]
            y0, y1 = int(a[0]), int(a[1]); k = int(a[2]) if len(a) > 2 else 10
            save(pg.evaluate(JS_CROP, [zoom_keys, y0, y1, k]), OUT / "z_crop.png")
        if "compare" in modes:
            pg.add_script_tag(path=str(TESTER))
            save(pg.evaluate(JS_COMPARE), OUT / "compare.png")
        if "demo" in modes:
            dd = OUT / "demo"; dd.mkdir(exist_ok=True)
            for f in dd.glob("*.png"):
                f.unlink()
            n, keys = 0, {}
            dur = pg.evaluate("() => window.__demoDur")
            for i in range(int(round(dur * 10)) + 1):
                r = pg.evaluate("(t) => window.renderFrame(t)", round(i * 0.1, 3))
                n += 1
                if r and r.get("key"):
                    keys[r["key"]] = keys.get(r["key"], 0) + 1
            urls = []
            for s in SHOTS:
                pg.evaluate("(t) => window.renderFrame(t)", s)
                u = pg.evaluate("() => document.getElementById('cv').toDataURL('image/png')")
                save(u, dd / f"t{s:04.1f}.png"); urls.append(u)
            save(pg.evaluate(JS_CONTACT, [urls, [f"t = {s:.1f} s" for s in SHOTS]]), OUT / "contact.png")
            print(json.dumps({"scanned_frames": n, "pageerror_count": len(errors), "errors": errors[:10], "sprite_keys": keys}, ensure_ascii=False))
        b.close()
    if errors:
        print("ERRORS:", errors[:10])
    return errors


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "all"
    modes = ["sheet", "zoom", "compare", "demo"] if mode == "all" else [mode]
    zk = (sys.argv[2] if len(sys.argv) > 2 and mode in ("zoom", "crop") else ZOOM_DEFAULT).split(",")
    zn = sys.argv[3] if len(sys.argv) > 3 and mode == "zoom" else "zoom"
    errs = run(modes, zk, zn)
    sys.exit(1 if errs else 0)
