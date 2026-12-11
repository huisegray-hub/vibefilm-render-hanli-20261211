# 地魔老鬼 dimo / 摘星老鬼 zhaixing 的检查图（从 tools/sprite_capture.py 复制改写；原文件只认 xiaoyan，不动它）。
# 用法：
#   python tools/sprite_capture_laogui.py sheet <kind>              out/check/sprite/<kind>/sheet.png：全部基础帧 5× + F/Q/S 表情头像
#   python tools/sprite_capture_laogui.py zoom  <kind> a,b,c [名字]  这些帧 10× → <名字>.png（默认 zoom）
#   python tools/sprite_capture_laogui.py info  <kind>              打印 JSON：acts、每帧朝向/表情、a.pt('palm'|'head') 锚点（同 main.js 算法）、动作扫描缺帧数
# 一次只开一个浏览器。
import base64, json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
NAMES = {"dimo": "地魔老鬼（七星斗宗）", "zhaixing": "摘星老鬼（五星斗尊）"}

HTML = """<!doctype html><html><head><meta charset="utf-8"><style>
@font-face { font-family: 'NotoSansSCLocal'; src: url('%(font)s'); } body{margin:0;background:#000}</style></head>
<body><script src="%(kind)s"></script><script src="%(player)s"></script></body></html>"""

JS_LIB = r"""
window.__X = (() => {
  const label = (g, s, x, y, size) => { g.save(); g.font = `bold ${size || 22}px NotoSansSCLocal, sans-serif`; g.fillStyle = '#efe8dc'; g.textAlign = 'center'; g.fillText(s, x, y); g.restore(); };
  const bg = (c, col) => { const g = c.getContext('2d'); g.fillStyle = col || '#6e6a66'; g.fillRect(0, 0, c.width, c.height); return g; };
  const pick = (d, base) => {
    const f = d.frames; if (f[base]) return base;
    for (const e of ['neutral', 'smirk', 'angry', 'breath', 'laugh', 'shock']) if (f[base + '@' + e]) return base + '@' + e;
    return Object.keys(f).find((k) => k.startsWith(base + '@') && !k.includes('@talk')) || null;
  };
  return { label, bg, pick };
})();
"""

JS_SHEET = r"""
([kind, title]) => {
  const X = window.__X, d = window.SPR_DATA[kind], SP = window.SpritePlayer, k = 5;
  const base = d.order.map((n) => [n, X.pick(d, n)]).filter((v) => v[1]);
  const maxH = Math.max(...base.map(([n, key]) => d.frames[key].h || d.h));
  const cellW = d.w * k + 16, cellH = maxH * k + 46, cols = 8;
  let cx = 0, cy = 0; const pos = [];
  for (const [n, key] of base) {
    const w = (d.frames[key].w || d.w) * k + 16, span = Math.ceil(w / cellW);
    if (cx + span > cols) { cx = 0; cy++; }
    pos.push([n, key, cx, cy, span]); cx += span;
  }
  const rowsMain = cy + 1;
  const hb = d.anchors.head || [8, 0, 32, 34];
  const headH = hb[3] * k + 40;
  const views = ['F', 'Q', 'S'].filter((v) => Object.keys(d.frames).some((f) => f.startsWith('idle' + v + '@')));
  const W = cols * cellW + 20, H = 60 + rowsMain * cellH + views.length * headH + 20;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = X.bg(c);
  g.save(); g.font = 'bold 30px NotoSansSCLocal, sans-serif'; g.fillStyle = '#fff';
  g.fillText(`${title} · 手绘像素精灵（${d.w}×${d.h}，5× 最近邻） · 基础帧 ${base.length}`, 20, 40); g.restore();
  for (const [n, key, x, y, span] of pos) {
    const fc = SP.frameCanvas(kind, key, k, false);
    const ox = 10 + x * cellW + (span * cellW - fc.width) / 2, oy = 60 + y * cellH;
    g.drawImage(fc, ox, oy + (maxH * k - fc.height));
    X.label(g, (d.labels[n] ? d.labels[n] + ' ' : '') + key, 10 + x * cellW + span * cellW / 2, oy + maxH * k + 30, 18);
  }
  let oy = 60 + rowsMain * cellH;
  for (const v of views) {
    const b = 'idle' + v, list = [];
    for (const e of d.expressions) if (d.frames[`${b}@${e}`]) list.push([e, `${b}@${e}`]);
    for (const e of d.expressions) if (d.frames[`${b}@${e}@talk`]) list.push([e + '·说话', `${b}@${e}@talk`]);
    list.forEach(([e, key], i) => {
      const fc = SP.frameCanvas(kind, key, k, false);
      const sw = hb[2] * k, sh = hb[3] * k, ox = 14 + i * (sw + 18);
      g.drawImage(fc, hb[0] * k, hb[1] * k, sw, sh, ox, oy, sw, sh);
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
  const mh = Math.max(...cvs.map((c) => c.height));
  const W = cvs.reduce((a, c) => a + c.width + 40, 40), H = mh + 100;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = X.bg(c); let x = 40;
  list.forEach(([n, key], i) => { const fc = cvs[i]; g.drawImage(fc, x, 20 + mh - fc.height); X.label(g, `${key} · 10×`, x + fc.width / 2, mh + 70, 28); x += fc.width + 40; });
  return c.toDataURL('image/png');
}
"""

# 锚点：照抄 main.js 的 frontPoint / topPoint（原画坐标，未镜像；单位是精灵像素，相对脚底点）
JS_INFO = r"""
([kind]) => {
  const d = window.SPR_DATA[kind], SP = window.SpritePlayer;
  const front = (f, w, h) => { let best = null; for (let yy = Math.floor(h * 0.22); yy < Math.floor(h * 0.62); yy++) { const row = f.rows[yy]; if (!row) continue;
    for (let xx = 0; xx < w; xx++) if (row[xx] && row[xx] !== '.') { if (!best || xx < best[0]) best = [xx, yy]; break; } } return best; };
  const top = (f, w) => { for (let yy = 0; yy < f.rows.length; yy++) { const xx = f.rows[yy].search(/[^.]/); if (xx >= 0 && xx < w) return [xx, yy]; } return [w / 2, 0]; };
  const frames = {};
  for (const n of d.order) {
    const keys = Object.keys(d.frames).filter((k) => k === n || k.startsWith(n + '@'));
    const k0 = keys.find((k) => !k.includes('@talk')) || keys[0], f = d.frames[k0];
    const w = f.w || d.w, h = f.h || d.h, foot = f.foot || d.foot;
    const fp = front(f, w, h), tp = top(f, w);
    frames[n] = { view: f.view, w, h, foot, faces: [...new Set(keys.map((k) => k.split('@')[1]).filter(Boolean))], talk: keys.some((k) => k.endsWith('@talk')),
      palm: fp ? [fp[0] + 0.5 - foot[0], fp[1] + 0.5 - foot[1]] : null, head: [tp[0] - foot[0], tp[1] + 10 - foot[1]] };
  }
  const c = document.createElement('canvas'); c.width = 200; c.height = 200; const g = c.getContext('2d');
  let n = 0, miss = 0;
  for (const act of Object.keys(d.acts)) for (const yaw of [0, 0.6, -0.6, 1.4, -1.4, 2.8]) for (const face of d.expressions.concat(['zzz'])) for (let i = 0; i <= 20; i++) {
    n++; if (!SP.drawSprite(g, kind, { x: 60, y: 150, act, p: i / 20, yaw, face, talk: i % 2 === 0 })) miss++;
  }
  return { w: d.w, h: d.h, foot: d.foot, expressions: d.expressions, acts: d.acts, frames, scan: { draws: n, missing: miss } };
}
"""


def save(url, path):
    path.write_bytes(base64.b64decode(url.split(",")[1]))
    print("wrote", path)


def main():
    mode, kind = sys.argv[1], sys.argv[2]
    out = ROOT / "out" / "check" / "sprite" / kind
    out.mkdir(parents=True, exist_ok=True)
    page = out / "_capture.html"
    page.write_text(HTML % {"font": (ROOT / "assets/fonts/NotoSansSC-VF.ttf").as_uri(), "kind": (ROOT / f"src/sprite/{kind}.js").as_uri(),
                            "player": (ROOT / "src/sprite/player.js").as_uri()}, encoding="utf-8")
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=["--allow-file-access-from-files"])
        pg = b.new_page(viewport={"width": 800, "height": 600})
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: errors.append("console." + m.type + ": " + m.text) if m.type == "error" else None)
        pg.goto(page.as_uri())
        pg.wait_for_timeout(300)
        pg.add_script_tag(content=JS_LIB)
        if mode == "sheet":
            save(pg.evaluate(JS_SHEET, [kind, NAMES.get(kind, kind)]), out / "sheet.png")
        elif mode == "zoom":
            name = sys.argv[4] if len(sys.argv) > 4 else "zoom"
            save(pg.evaluate(JS_ZOOM, [kind, sys.argv[3].split(",")]), out / f"{name}.png")
        elif mode == "info":
            print(json.dumps(pg.evaluate(JS_INFO, [kind]), ensure_ascii=False))
        b.close()
    page.unlink()
    if errors:
        print(json.dumps({"pageerror_count": len(errors), "errors": errors[:5]}, ensure_ascii=False))
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
