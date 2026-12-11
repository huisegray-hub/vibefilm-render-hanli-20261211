# 复制自 tools/sprite_capture.py，改成按 kind 输出（原文件只认 xiaoyan，不改它）。云岚宗两人（yunleng / yunshan）用。
# 用法：
#   python tools/sprite_capture_yunlan.py sheet <kind>                 sheet.png（全部基础帧 5×，再加 F/Q/S 表情头像）
#   python tools/sprite_capture_yunlan.py zoom <kind> a,b,c [名字]     这些帧 10× → zoom.png（或 <名字>.png）
#   python tools/sprite_capture_yunlan.py scan <kind>                  每个 act × 6 朝向 × 表情 × 21 个 p 扫一遍，取不到帧计数
#   python tools/sprite_capture_yunlan.py all <kind> a,b,c             以上全部
# 输出到 out/check/sprite/<kind>/。一次只开一个浏览器。
import base64, json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = (ROOT / "src" / "demo.html").as_uri()
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
NAMES = {"yunleng": "云棱（云岚宗首席长老·斗王）", "yunshan": "云山（云岚宗宗主·斗宗）"}

JS_LIB = r"""
window.__X = (() => {
  const pick = (d, base) => {
    const f = d.frames;
    if (f[base]) return base;
    for (const e of ['neutral', 'smirk', 'angry', 'shock', 'laugh']) if (f[base + '@' + e]) return base + '@' + e;
    return Object.keys(f).find((k) => k.startsWith(base + '@') && !k.includes('@talk')) || null;
  };
  const label = (g, s, x, y, size) => {
    g.save(); g.font = `bold ${size || 22}px NotoSansSCLocal, sans-serif`; g.fillStyle = '#efe8dc';
    g.textAlign = 'center'; g.fillText(s, x, y); g.restore();
  };
  const bg = (c, col) => { const g = c.getContext('2d'); g.fillStyle = col || '#6e6a66'; g.fillRect(0, 0, c.width, c.height); return g; };
  return { pick, label, bg };
})();
"""

JS_SHEET = r"""
([kind, title]) => {
  const X = window.__X, d = window.SPR_DATA[kind], SP = window.SpritePlayer, k = 5;
  const base = d.order.map((n) => [n, X.pick(d, n)]).filter((v) => v[1]);
  const cellW = d.w * k + 16, cellH = d.h * k + 46, cols = 8;
  let cx = 0, cy = 0; const pos = [];
  for (const [n, key] of base) {
    const w = (d.frames[key].w || d.w) * k + 16, span = Math.ceil(w / cellW);
    if (cx + span > cols) { cx = 0; cy++; }
    pos.push([n, key, cx, cy, span]); cx += span;
  }
  const rowsMain = cy + 1;
  const hb = d.anchors.head || [8, 0, 32, 34];
  const headH = hb[3] * k + 40;
  const views = ['F', 'Q', 'S'].filter((v) => d.frames[`idle${v}@neutral`]);
  const W = cols * cellW + 20, H = 60 + rowsMain * cellH + views.length * headH + 20;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = X.bg(c);
  g.save(); g.font = 'bold 30px NotoSansSCLocal, sans-serif'; g.fillStyle = '#fff';
  g.fillText(`${title} · 手绘像素精灵（${d.w}×${d.h}，5× 最近邻） · 基础帧 ${base.length}`, 20, 40); g.restore();
  for (const [n, key, x, y, span] of pos) {
    const fc = SP.frameCanvas(kind, key, k, false);
    const ox = 10 + x * cellW + (span * cellW - fc.width) / 2, oy = 60 + y * cellH;
    g.drawImage(fc, ox, oy + (d.h * k - fc.height));
    X.label(g, (d.labels[n] ? d.labels[n] + ' ' : '') + n, 10 + x * cellW + span * cellW / 2, oy + d.h * k + 30, 20);
  }
  let oy = 60 + rowsMain * cellH;
  for (const v of views) {
    const list = [];
    for (const e of d.expressions) { if (d.frames[`idle${v}@${e}`]) list.push([e, `idle${v}@${e}`]); }
    if (d.frames[`idle${v}@neutral@talk`]) list.push(['说话', `idle${v}@neutral@talk`]);
    list.forEach(([e, key], i) => {
      const fc = SP.frameCanvas(kind, key, k, false);
      const sx = hb[0] * k, sw = hb[2] * k, sy = hb[1] * k, sh = hb[3] * k;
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
([kind, keys]) => {
  const X = window.__X, d = window.SPR_DATA[kind], SP = window.SpritePlayer, k = 10;
  const list = keys.map((n) => [n, X.pick(d, n) || n]).filter((v) => d.frames[v[1]]);
  const cvs = list.map(([n, key]) => SP.frameCanvas(kind, key, k, false));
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

JS_SCAN = r"""
(kind) => {
  const d = window.SPR_DATA[kind], SP = window.SpritePlayer;
  const c = document.createElement('canvas'); c.width = 400; c.height = 400; const g = c.getContext('2d');
  const yaws = [0, 0.6, -0.6, 1.4, -1.4, 3.0];
  let n = 0, miss = 0; const used = {};
  for (const act of Object.keys(d.acts)) for (const yaw of yaws) for (const face of d.expressions) for (let i = 0; i <= 20; i++) {
    const key = SP.drawSprite(g, kind, { x: 200, y: 380, s: 1, act, p: i / 20, yaw, face, talk: i % 2 === 1 });
    n++; if (!key) miss++; else used[key] = 1;
  }
  return { draws: n, missing: miss, framesUsed: Object.keys(used).length };
}
"""


def save(url, path):
    path.write_bytes(base64.b64decode(url.split(",")[1]))
    print("wrote", path)


def run(mode, kind, zoom_keys, zoom_name):
    errors = []
    out = ROOT / "out" / "check" / "sprite" / kind
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=["--allow-file-access-from-files"])
        pg = b.new_page(viewport={"width": 1920, "height": 1080})
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: errors.append("console." + m.type + ": " + m.text) if m.type == "error" else None)
        pg.goto(PAGE)
        pg.evaluate("() => window.__ready")
        pg.add_script_tag(path=str(ROOT / "src" / "sprite" / f"{kind}.js"))
        pg.add_script_tag(content=JS_LIB)
        if mode in ("sheet", "all"):
            save(pg.evaluate(JS_SHEET, [kind, NAMES.get(kind, kind)]), out / "sheet.png")
        if mode in ("zoom", "all") and zoom_keys:
            save(pg.evaluate(JS_ZOOM, [kind, zoom_keys]), out / f"{zoom_name}.png")
        if mode in ("scan", "all"):
            print(json.dumps(pg.evaluate(JS_SCAN, kind), ensure_ascii=False))
        b.close()
    if errors:
        print("ERRORS:", errors[:10])
    return errors


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "all"
    kind = sys.argv[2]
    zk = sys.argv[3].split(",") if len(sys.argv) > 3 else []
    zn = sys.argv[4] if len(sys.argv) > 4 else "zoom"
    errs = run(mode, kind, zk, zn)
    sys.exit(1 if errs else 0)
