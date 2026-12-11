# 按 kind 出精灵检查图（复制自 tools/sprite_capture.py，原文件写死了 xiaoyan；这里 kind 是参数，原文件不动）。
# 用法：
#   python tools/sprite_capture_kind.py <kind> sheet                      sheet.png：全部基础帧 5×，再加 F/Q/S 表情头像
#   python tools/sprite_capture_kind.py <kind> zoom a,b,c [名字]          这些帧 10× → zoom.png（或 <名字>.png）
#   python tools/sprite_capture_kind.py <kind> crop a,b y0 y1 [倍数]      裁一段行放大 → z_crop.png（工作用）
#   python tools/sprite_capture_kind.py <kind> compare <kindB> [帧] [名字] 并排对比（同一帧名，默认 idleQ，5×，脚底对齐）→ compare_<kindB>.png
#   python tools/sprite_capture_kind.py <kind> anchors                    anchors.json：每个基础帧的 a.pt 锚点（按 main.js 的算法）
# 一次只开一个浏览器。输出到 out/check/sprite/<kind>/。
import base64, json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = (ROOT / "src" / "demo.html").as_uri()
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
TITLE = {"xiaoyanZong": "萧炎（斗宗以后·成年）", "xiaoyanKing": "萧炎（斗王）", "mushe": "穆蛇（狼头佣兵团团长）"}
FACEBOX = {"xiaoyanZong": (10, 32, 36), "xiaoyanKing": (10, 28, 34)}   # 头像裁切：sx, sw, sh（格）

JS_LIB = r"""
window.__X = (() => {
  const D = (k) => window.SPR_DATA[k];
  const pick = (k, base) => {
    const f = D(k).frames;
    if (f[base]) return base;
    for (const e of ['neutral', 'serious', 'determined', 'shock', 'angry', 'smirk', 'sad', 'laugh']) if (f[base + '@' + e]) return base + '@' + e;
    const kk = Object.keys(f).find((q) => q.startsWith(base + '@') && !q.includes('@talk'));
    return kk || null;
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
([kind, title, box]) => {
  const X = window.__X, d = X.D(kind), SP = window.SpritePlayer, k = 5;
  const base = d.order.map((n) => [n, X.pick(kind, n)]).filter((v) => v[1]);
  const cellW = d.w * k + 16, cellH = d.h * k + 46, cols = 8;
  let cx = 0, cy = 0; const pos = [];
  for (const [n, key] of base) {
    const w = (d.frames[key].w || d.w) * k + 16, span = Math.ceil(w / cellW);
    if (cx + span > cols) { cx = 0; cy++; }
    pos.push([n, key, cx, cy, span]); cx += span;
  }
  const rowsMain = cy + 1;
  const [bx, bw, bh] = box, headH = bh * k + 40;
  const ex = d.expressions;
  const faceViews = ['F', 'Q', 'S'].filter((v) => ex.some((e) => d.frames[`idle${v}@${e}`]));
  const W = Math.max(cols * cellW + 20, (ex.length + 1) * (bw * k + 18) + 30), H = 60 + rowsMain * cellH + faceViews.length * headH + 20;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = X.bg(c);
  g.save(); g.font = 'bold 30px NotoSansSCLocal, sans-serif'; g.fillStyle = '#fff';
  g.fillText(`${title} · 手绘像素精灵（${d.w}×${d.h}，5× 最近邻） · 基础帧 ${base.length}`, 20, 40); g.restore();
  for (const [n, key, x, y, span] of pos) {
    const fc = SP.frameCanvas(kind, key, k, false), fh = d.frames[key].h || d.h;
    const ox = 10 + x * cellW + (span * cellW - fc.width) / 2, oy = 60 + y * cellH;
    g.drawImage(fc, ox, oy + (d.h - fh) * k);
    X.label(g, (d.labels[n] ? d.labels[n] + ' ' : '') + n, 10 + x * cellW + span * cellW / 2, oy + d.h * k + 30, 20);
  }
  let oy = 60 + rowsMain * cellH;
  for (const v of faceViews) {
    const list = [];
    for (const e of ex) { if (d.frames[`idle${v}@${e}`]) list.push([e, `idle${v}@${e}`]); }
    const tk = ex.find((e) => d.frames[`idle${v}@${e}@talk`]);
    if (tk) list.push(['说话', `idle${v}@${tk}@talk`]);
    list.forEach(([e, key], i) => {
      const fc = SP.frameCanvas(kind, key, k, false);
      const fx = (d.frames[key].w || d.w) > d.w ? 0 : 0;
      const sx = (bx + fx) * k, sw = bw * k, sh = bh * k;
      const ox = 14 + i * (sw + 18);
      g.drawImage(fc, sx, 0, sw, sh, ox, oy, sw, sh);
      X.label(g, `${v} ${e}`, ox + sw / 2, oy + sh + 28, 20);
    });
    oy += headH;
  }
  return c.toDataURL('image/png');
}
"""

JS_ZOOM = r"""
([kind, keys]) => {
  const X = window.__X, d = X.D(kind), SP = window.SpritePlayer, k = 10;
  const list = keys.map((n) => [n, X.pick(kind, n) || n]).filter((v) => d.frames[v[1]]);
  const cvs = list.map(([n, key]) => SP.frameCanvas(kind, key, k, false));
  const hmax = Math.max(d.h, ...list.map(([n, key]) => d.frames[key].h || d.h));
  const W = cvs.reduce((a, c) => a + c.width + 40, 40), H = hmax * k + 100;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = X.bg(c); let x = 40;
  list.forEach(([n, key], i) => {
    const fc = cvs[i]; g.drawImage(fc, x, 20 + hmax * k - fc.height);
    X.label(g, `${key} · 10×`, x + fc.width / 2, hmax * k + 70, 30); x += fc.width + 40;
  });
  return c.toDataURL('image/png');
}
"""

JS_CROP = r"""
([kind, keys, y0, y1, k]) => {
  const X = window.__X, d = X.D(kind), SP = window.SpritePlayer;
  const list = keys.map((n) => [n, X.pick(kind, n) || n]).filter((v) => d.frames[v[1]]);
  const cvs = list.map(([n, key]) => SP.frameCanvas(kind, key, k, false));
  const hh = (y1 - y0) * k;
  const W = cvs.reduce((a, c) => a + c.width + 20, 20), H = hh + 60;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = X.bg(c); let x = 20;
  list.forEach(([n, key], i) => {
    const fc = cvs[i];
    g.drawImage(fc, 0, y0 * k, fc.width, hh, x, 10, fc.width, hh);
    X.label(g, key, x + fc.width / 2, hh + 45, 24); x += fc.width + 20;
  });
  return c.toDataURL('image/png');
}
"""

# 两个 kind 的同名帧并排，5×，脚底点对齐到同一条地线，画身高刻度
JS_COMPARE = r"""
([ka, kb, frame, ta, tb]) => {
  const X = window.__X, SP = window.SpritePlayer, k = 5;
  const A = X.D(ka), B = X.D(kb), keyA = X.pick(ka, frame), keyB = X.pick(kb, frame);
  const fa = SP.frameCanvas(ka, keyA, k, false), fb = SP.frameCanvas(kb, keyB, k, false);
  const footA = A.frames[keyA].foot || A.foot, footB = B.frames[keyB].foot || B.foot;
  const top = (D, key) => { const r = D.frames[key].rows; for (let y = 0; y < r.length; y++) if (/[^.]/.test(r[y])) return y; return 0; };
  const hA = footA[1] - top(A, keyA), hB = footB[1] - top(B, keyB);
  const ground = Math.max(footA[1], footB[1]) * k + 60, cw = Math.max(fa.width, fb.width) + 420;
  const c = document.createElement('canvas'); c.width = cw * 2; c.height = ground + 120;
  const g = X.bg(c);
  g.drawImage(fa, cw / 2 - footA[0] * k, ground - footA[1] * k);
  g.drawImage(fb, cw + cw / 2 - footB[0] * k, ground - footB[1] * k);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, ground, c.width, 2);
  for (const [h, x0] of [[hA, 0], [hB, cw]]) { g.fillRect(x0 + 20, ground - h * k, cw - 40, 1); }
  X.label(g, `${ta} ${keyA}（身高 ${hA} 格）`, cw / 2, ground + 50, 26);
  X.label(g, `${tb} ${keyB}（身高 ${hB} 格）`, cw + cw / 2, ground + 50, 26);
  return c.toDataURL('image/png');
}
"""

# a.pt 锚点：照 main.js 的 frontPoint / topPoint / center 算法（原画朝左；朝右时镜像）。给出帧内像素坐标和相对脚底点的偏移
JS_ANCHORS = r"""
(kind) => {
  const X = window.__X, d = X.D(kind), out = [];
  for (const n of d.order) {
    const key = X.pick(kind, n); if (!key) continue;
    const f = d.frames[key], w = f.w || d.w, h = f.h || d.h, foot = f.foot || d.foot;
    let palm = null;
    for (let yy = Math.floor(h * 0.22); yy < Math.floor(h * 0.62); yy++) {
      const row = f.rows[yy]; if (!row) continue;
      for (let xx = 0; xx < w; xx++) if (row[xx] && row[xx] !== '.') { if (!palm || xx < palm[0]) palm = [xx, yy]; break; }
    }
    let head = [w / 2, 10];
    for (let yy = 0; yy < f.rows.length; yy++) { const xx = f.rows[yy].search(/[^.]/); if (xx >= 0) { head = [xx, yy + 10]; break; } }
    const exprs = Object.keys(d.frames).filter((q) => q.startsWith(n + '@') && !q.endsWith('@talk')).map((q) => q.slice(n.length + 1));
    const talk = Object.keys(d.frames).some((q) => q.startsWith(n + '@') && q.endsWith('@talk'));
    out.push({ frame: n, view: f.view, w, h, foot, exprs, talk, label: d.labels[n] || '',
      palm: palm && [palm[0] + 0.5, palm[1] + 0.5], head, center: [w / 2, +(h * 0.45).toFixed(1)] });
  }
  return { kind, w: d.w, h: d.h, foot: d.foot, expressions: d.expressions, acts: d.acts, frames: out };
}
"""


def save(url, path):
    path.write_bytes(base64.b64decode(url.split(",")[1]))
    print("wrote", path)


def main():
    kind, mode = sys.argv[1], sys.argv[2]
    args = sys.argv[3:]
    out = ROOT / "out" / "check" / "sprite" / kind
    out.mkdir(parents=True, exist_ok=True)
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=["--allow-file-access-from-files"])
        pg = b.new_page(viewport={"width": 1920, "height": 1080})
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("console", lambda m: errors.append("console." + m.type + ": " + m.text) if m.type == "error" else None)
        pg.goto(PAGE)
        pg.evaluate("() => window.__ready")
        pg.add_script_tag(path=str(ROOT / "src" / "sprite" / f"{kind}.js"))
        pg.add_script_tag(content=JS_LIB)
        if mode == "sheet":
            save(pg.evaluate(JS_SHEET, [kind, TITLE.get(kind, kind), list(FACEBOX.get(kind, (8, 32, 34)))]), out / "sheet.png")
        elif mode == "zoom":
            name = args[1] if len(args) > 1 else "zoom"
            save(pg.evaluate(JS_ZOOM, [kind, args[0].split(",")]), out / f"{name}.png")
        elif mode == "crop":
            y0, y1 = int(args[1]), int(args[2]); k = int(args[3]) if len(args) > 3 else 10
            save(pg.evaluate(JS_CROP, [kind, args[0].split(","), y0, y1, k]), out / "z_crop.png")
        elif mode == "compare":
            kb = args[0]; frame = args[1] if len(args) > 1 else "idleQ"
            name = args[2] if len(args) > 2 else f"compare_{kb}"
            pg.add_script_tag(path=str(ROOT / "src" / "sprite" / f"{kb}.js"))
            save(pg.evaluate(JS_COMPARE, [kind, kb, frame, TITLE.get(kind, kind), TITLE.get(kb, kb)]), out / f"{name}.png")
        elif mode == "anchors":
            data = pg.evaluate(JS_ANCHORS, kind)
            (out / "anchors.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
            print("wrote", out / "anchors.json")
        b.close()
    print("pageerror", len(errors), errors[:5])
    sys.exit(1 if errors else 0)


main()
