# 按 kind 出精灵检查图：hundianzhu / beilongwang / huntiandi（复制自 tools/sprite_capture.py，那份写死了 xiaoyan；原文件不动）。
#   python tools/sprite_capture_boss.py <kind> sheet              全部基础帧 5× → out/check/sprite/<kind>/sheet.png（再加 F/Q/S 表情头像）
#   python tools/sprite_capture_boss.py <kind> zoom [a,b,c] [名字] 这些帧 10× → zoom.png（或 <名字>.png）
#   python tools/sprite_capture_boss.py <kind> report             report.md：动作、朝向、帧数、表情、a.pt 锚点（+ 同目录 notes.md）
#   python tools/sprite_capture_boss.py <kind> all                sheet + zoom（默认关键帧）+ report
# 一次只开一个浏览器。
import base64, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = (ROOT / "src" / "demo.html").as_uri()
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

CFG = {
    "hundianzhu": {"title": "魂殿殿主（五星斗圣）", "zoom": "idleF,idleQ,idleS,palmS1,floatF1"},
    "beilongwang": {"title": "北龙王（太虚古龙族）", "zoom": "idleF@neutral,idleQ@smirk,idleS@angry,roarS1@angry,clawS1@angry"},
    "huntiandi": {"title": "魂天帝（魂族族长，斗帝）", "zoom": "idleF@neutral,idleQ@smirk,idleS@neutral,stanceQ@angry"},
}

JS_LIB = r"""
(kind) => { window.__X = (() => {
  const D = () => window.SPR_DATA[kind];
  const pick = (base) => {
    const f = D().frames;
    if (f[base]) return base;
    for (const e of ['neutral', 'smirk', 'angry', 'shock']) if (f[base + '@' + e]) return base + '@' + e;
    const k = Object.keys(f).find((k) => k.startsWith(base + '@') && !k.includes('@talk'));
    return k || null;
  };
  const label = (g, s, x, y, size) => {
    g.save(); g.font = `bold ${size || 22}px NotoSansSCLocal, sans-serif`; g.fillStyle = '#efe8dc';
    g.textAlign = 'center'; g.fillText(s, x, y); g.restore();
  };
  const bg = (c, col) => { const g = c.getContext('2d'); g.fillStyle = col || '#6e6a66'; g.fillRect(0, 0, c.width, c.height); return g; };
  return { D, pick, label, bg, kind };
})(); }
"""

JS_SHEET = r"""
(title) => {
  const X = window.__X, d = X.D(), SP = window.SpritePlayer, k = 5, kind = X.kind;
  const base = d.order.map((n) => [n, X.pick(n)]).filter((v) => v[1]);
  const cellW = d.w * k + 16, cellH = d.h * k + 46, cols = 8;
  let cx = 0, cy = 0; const pos = [];
  for (const [n, key] of base) {
    const w = (d.frames[key].w || d.w) * k + 16, span = Math.ceil(w / cellW);
    if (cx + span > cols) { cx = 0; cy++; }
    pos.push([n, key, cx, cy, span]); cx += span;
  }
  const rowsMain = cy + 1;
  const hb = d.anchors.head || [0, 0, d.w, 34];
  const headH = hb[3] * k + 40;
  const views = ['F', 'Q', 'S'].filter((v) => Object.keys(d.frames).some((f) => f.startsWith(`idle${v}@`)));
  const W = Math.max(cols * cellW + 20, 14 + 6 * (hb[2] * k + 18)), H = 60 + rowsMain * cellH + views.length * headH + 20;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = X.bg(c);
  g.save(); g.font = 'bold 30px NotoSansSCLocal, sans-serif'; g.fillStyle = '#fff';
  g.fillText(`${title} · 手绘像素精灵（${d.w}×${d.h}，5× 最近邻） · 基础帧 ${base.length}`, 20, 40); g.restore();
  for (const [n, key, x, y, span] of pos) {
    const fc = SP.frameCanvas(kind, key, k, false), f = d.frames[key];
    const foot = f.foot || d.foot;
    const ox = 10 + x * cellW + (span * cellW - fc.width) / 2, oy = 60 + y * cellH + (d.foot[1] - foot[1]) * k;
    g.drawImage(fc, ox, oy);
    X.label(g, (d.labels[n] ? d.labels[n] + ' ' : '') + key, 10 + x * cellW + span * cellW / 2, 60 + y * cellH + d.h * k + 30, 18);
  }
  let oy = 60 + rowsMain * cellH;
  for (const v of views) {
    const list = [];
    for (const e of d.expressions) if (d.frames[`idle${v}@${e}`]) list.push([e, `idle${v}@${e}`]);
    if (d.frames[`idle${v}@neutral@talk`]) list.push(['说话', `idle${v}@neutral@talk`]);
    list.forEach(([e, key], i) => {
      const fc = SP.frameCanvas(kind, key, k, false);
      const [sx, sy, sw, sh] = hb.map((q) => q * k);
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
  const X = window.__X, d = X.D(), SP = window.SpritePlayer, k = 10, kind = X.kind;
  const list = keys.map((n) => [n, X.pick(n) || n]).filter((v) => d.frames[v[1]]);
  const cvs = list.map(([n, key]) => SP.frameCanvas(kind, key, k, false));
  const W = cvs.reduce((a, c) => a + c.width + 40, 40), H = d.h * k + 100;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = X.bg(c); let x = 40;
  list.forEach(([n, key], i) => {
    const fc = cvs[i], f = d.frames[key], foot = f.foot || d.foot;
    g.drawImage(fc, x, 20 + (d.foot[1] - foot[1]) * k);
    X.label(g, `${key} · 10×`, x + fc.width / 2, d.h * k + 70, 28); x += fc.width + 40;
  });
  return c.toDataURL('image/png');
}
"""

# a.pt 锚点：照抄 main.js 的 frontPoint / topPoint，换算成「相对脚底点、s=5」的世界像素偏移（朝左 / 不镜像时）
JS_REPORT = r"""
() => {
  const X = window.__X, d = X.D();
  const front = (f, w, h) => {
    let best = null;
    for (let yy = Math.floor(h * 0.22); yy < Math.floor(h * 0.62); yy++) {
      const row = f.rows[yy]; if (!row) continue;
      for (let xx = 0; xx < w; xx++) if (row[xx] && row[xx] !== '.') { if (!best || xx < best[0]) best = [xx, yy]; break; }
    }
    return best;
  };
  const top = (f, w) => { for (let yy = 0; yy < f.rows.length; yy++) { const xx = f.rows[yy].search(/[^.]/); if (xx >= 0 && xx < w) return [xx, yy]; } return [w / 2, 0]; };
  const out = {};
  for (const n of d.order) {
    const key = X.pick(n); if (!key) continue;
    const f = d.frames[key], w = f.w || d.w, h = f.h || d.h, foot = f.foot || d.foot;
    const fp = front(f, w, h), tp = top(f, w);
    const variants = Object.keys(d.frames).filter((k) => k === n || k.startsWith(n + '@'));
    out[n] = { key, view: f.view, w, h, foot, variants,
      palm: fp ? [Math.round((fp[0] + 0.5 - foot[0]) * 5), Math.round((fp[1] + 0.5 - foot[1]) * 5)] : null,
      head: [Math.round((tp[0] - foot[0]) * 5), Math.round((tp[1] + 10 - foot[1]) * 5)] };
  }
  return { w: d.w, h: d.h, foot: d.foot, expressions: d.expressions, acts: d.acts, labels: d.labels, frames: out, nkeys: Object.keys(d.frames).length };
}
"""


def save(url, path):
    path.write_bytes(base64.b64decode(url.split(",")[1]))
    print("wrote", path)


def write_report(kind, r, out):
    notes_f = out / "notes.md"
    notes = notes_f.read_text(encoding="utf-8") if notes_f.exists() else ""
    L = [f"# {kind} · {CFG[kind]['title']} · 报告", "",
         "| 项 | 值 |", "|---|---|",
         f"| 部件 | `tools/sprite_parts_{kind}.js` |",
         f"| 产物 | `src/sprite/{kind}.js`（`node tools/sprite_build.js {kind}`，warnings 0） |",
         f"| 检查图 | `python tools/sprite_capture_boss.py {kind} all` → `sheet.png`（5×）、`zoom.png`（10×） |",
         f"| 帧格 | {r['w']} × {r['h']}，脚底点 {r['foot']}，场景 s=5 |",
         f"| 表情 face | {', '.join('`'+e+'`' for e in r['expressions']) or '无（不用传 face）'} |",
         f"| 帧数 | 基础帧 {len(r['frames'])}，含表情 / 说话变体共 {r['nkeys']} |", "",
         "## 动作 act", "", "| act | 朝向 | 帧数 | seq（p ≤ 阈值 → 帧） | 循环 |", "|---|---|---|---|---|"]
    for act, a in r["acts"].items():
        names = [s[1] for s in a["seq"]]
        views = set()
        for n in names:
            if "*" in n:
                for v in "FQSB":
                    if n.replace("*", v) in r["frames"]:
                        views.add(v)
            elif n in r["frames"]:
                views.add(r["frames"][n]["view"])
        seq = "，".join(f"≤{s[0]} `{s[1]}`" for s in a["seq"])
        L.append(f"| `{act}` | {'/'.join(v for v in 'FQSB' if v in views)} | {len(names)} | {seq} | {'是，p 用 `M.cyc` / PLAN 里写 `loop`' if a.get('loop') else '否'} |")
    L += ["", "朝向：F 用 `yaw: 0`，Q 用 `±M.Q`，S 用 `±M.R`（没有 B 帧，背面回退到 S）。Q/S 原画朝左，`yaw > 0` 自动镜像。只有 S 帧的动作（如 palm）在 yaw=0 时也画侧面帧。", "",
          "## 基础帧与 a.pt 锚点", "",
          "锚点是 `a.pt(name)` 相对脚底点 `(a.x, a.y)` 的偏移，世界像素（s=5），朝左（`yaw<0`）或 F 时的值；`yaw>0` 镜像时 dx 取反。按 main.js 同一算法算（palm = 帧高 22%–62% 里最靠前的像素，head = 头顶往下 10 格）。", "",
          "| 帧 | 说明 | 朝向 | 尺寸 | 表情变体 | pt('palm') | pt('head') |", "|---|---|---|---|---|---|---|"]
    for n, f in r["frames"].items():
        ex = [v.split("@", 1)[1] for v in f["variants"] if "@" in v]
        L.append(f"| `{n}` | {r['labels'].get(n, '')} | {f['view']} | {f['w']}×{f['h']} | {', '.join(ex) if ex else '—'} | {tuple(f['palm']) if f['palm'] else '—'} | {tuple(f['head'])} |")
    L += ["", "`pt('center')` = 包围盒中心偏上（45%），`pt('feet')` = 脚底点。", ""]
    if notes:
        L += [notes.strip(), ""]
    (out / "report.md").write_text("\n".join(L), encoding="utf-8")
    print("wrote", out / "report.md")


def run(kind, modes, zoom_keys, zoom_name):
    out = ROOT / "out" / "check" / "sprite" / kind
    out.mkdir(parents=True, exist_ok=True)
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=["--allow-file-access-from-files"])
        pg = b.new_page(viewport={"width": 1920, "height": 1080})
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.goto(PAGE)
        pg.add_script_tag(path=str(ROOT / "src" / "sprite" / f"{kind}.js"))
        pg.evaluate(JS_LIB, kind)
        pg.evaluate("() => document.fonts.ready.then(() => 1)")
        if "sheet" in modes:
            save(pg.evaluate(JS_SHEET, CFG[kind]["title"]), out / "sheet.png")
        if "zoom" in modes:
            save(pg.evaluate(JS_ZOOM, zoom_keys), out / f"{zoom_name}.png")
        if "report" in modes:
            write_report(kind, pg.evaluate(JS_REPORT), out)
        b.close()
    if errors:
        print("ERRORS:", errors[:10])
    return errors


if __name__ == "__main__":
    kind = sys.argv[1]
    mode = sys.argv[2] if len(sys.argv) > 2 else "all"
    modes = ["sheet", "zoom", "report"] if mode == "all" else [mode]
    zk = (sys.argv[3] if len(sys.argv) > 3 and mode == "zoom" else CFG[kind]["zoom"]).split(",")
    zn = sys.argv[4] if len(sys.argv) > 4 and mode == "zoom" else "zoom"
    sys.exit(1 if run(kind, modes, zk, zn) else 0)
