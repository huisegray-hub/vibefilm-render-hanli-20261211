"""韩立风萧炎 · 渲染（场景作者只读，不要改）
用法：
  python render.py check                   加载页面，查 JS 报错（每 0.5 s 渲一帧，不截图）+ 字幕规范 + 音效登记 + 空壳场景；
                                           有报错/违例退出码 1。空壳场景只列出，不算失败。
  python render.py preview 0.5 5 12        渲指定秒 -> out/check/preview/adhoc/p_XXX.XX.png
  python render.py preview scene 3 [k]     第 3 场（1 起）k 帧（默认 6：首、尾、最长字幕 + 均匀补）-> out/check/preview/s03/
  python render.py preview all             每场 4 帧 -> out/check/preview/sNN/
                                           以上都可加 --out <目录> 改输出位置
  python render.py engine                  引擎样张：各背景预览、UI 组件样张、6 s 引擎演示截图 -> out/check/engine/
  python render.py audio [--demo]          只做音轨：BGM + 登记的 SFX 混音，两遍 loudnorm 到 -14 LUFS -> build/audio/mix.wav
  python render.py sfx                     重新合成 assets/sfx/*.wav
  python render.py full [--n 4]            N 路并行整片（N ≤ 6，默认 4）+ 音轨 -> out/韩立风萧炎.mp4。有空壳场景/字幕违例时拒绝
  python render.py partial 1 3 [--n 4]     只重渲第 1、3 段（0 起），再拼接混流（其余段必须已存在，且 N 与上次相同）
一次只开一个浏览器；预览只渲需要的帧。
"""
import asyncio, base64, json, os, re, shutil, subprocess, sys, wave
from pathlib import Path

ROOT = Path(__file__).parent.resolve()
CHROME = os.environ.get("CHROME_PATH") or (r"C:\Program Files\Google\Chrome\Application\chrome.exe" if os.name == "nt" else shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chromium-browser"))
FFMPEG = os.environ.get("FFMPEG_PATH") or (r"C:\Program Files\ffmpeg\bin\ffmpeg.exe" if os.name == "nt" else shutil.which("ffmpeg") or "ffmpeg")
CHROME_ARGS = ["--disable-gpu", "--allow-file-access-from-files", "--force-color-profile=srgb", "--disable-lcd-text", "--hide-scrollbars"] + (["--no-sandbox", "--disable-dev-shm-usage"] if os.name != "nt" else [])
W, H, FPS = 1920, 1080, 30
BUILD = ROOT / "build"
AUDIO = BUILD / "audio"
SEG = BUILD / "segs"
PREVIEW = ROOT / "out" / "check" / "preview"
ENGINE = ROOT / "out" / "check" / "engine"
OUT_MP4 = ROOT / "out" / "韩立风萧炎.mp4"
BGM = ROOT / "assets" / "bgm.mp3"       # 占位：炼药作坊查封/assets/bgm.mp3 的副本（与 三千雷动过载 同一文件），待换
SFX_DIR = ROOT / "assets" / "sfx"
SR = 44100
LUFS, TP, LRA = -14.0, -1.5, 11.0
ZH_MAX = 22
SUB_MIN, GAP_MIN, COVER_MIN = 1.5, 0.2, 0.6

sys.stdout.reconfigure(encoding="utf-8", errors="replace")


def arg_val(name, default=None):
    a = sys.argv
    if name in a:
        i = a.index(name)
        if i + 1 < len(a):
            v = a[i + 1]
            del a[i:i + 2]
            return v
    return default


def refresh_sprite_manifest():
    """写 assets/sprites.js：列出 src/sprite/ 里存在的精灵文件（player.js 除外）"""
    names = sorted(p.stem for p in (ROOT / "src" / "sprite").glob("*.js") if p.stem != "player")
    txt = "// 自动生成（render.py 每次运行刷新）：src/sprite/ 下存在的精灵文件。不要手改。\nwindow.SPRITE_FILES = " + json.dumps(names) + ";\n"
    f = ROOT / "assets" / "sprites.js"
    if not f.exists() or f.read_text(encoding="utf-8") != txt:
        f.write_text(txt, encoding="utf-8")
    return names


def shell_files():
    return [f.name for f in sorted((ROOT / "scenes").glob("s*.js")) if re.search(r"\bM\.shellScene\s*\(", f.read_text(encoding="utf-8"))]


# ---------------- 规范检查 ----------------
def strip_mark(s):
    return re.sub(r"\[\[|\]\]|\{\{|\}\}", "", s)


def check_text(s):
    bad = []
    z = strip_mark(s)
    if len(z) > ZH_MAX:
        bad.append(f"{len(z)} 字 > {ZH_MAX}")
    if re.search(r"[A-Za-z]", z):
        bad.append("含英文字母（字幕只用中文）")
    if re.search(r"[,!?;:]", z):
        bad.append("含半角标点，用全角")
    if "…" in z:
        bad.append("省略号写「......」（6 个点），不用「…」")
    for m in re.finditer(r"\.+", z):
        if len(m.group()) != 6:
            bad.append(f"省略号写「......」（6 个点），这里是 {len(m.group())} 个点")
    if "功法" in z:
        bad.append("禁用「功法」，用「口诀」")
    return bad


def check_struct(info):
    cuts, warn = info["cuts"], []
    names = set(info["sfxNames"])
    for sc in info["scenes"]:
        i, tag = sc["i"], f"S{sc['i'] + 1}"
        lo, hi = cuts[i], cuts[i + 1]
        if sc["shell"]:
            continue
        subs = sc["subs"]
        if not subs:
            warn.append(f"{tag}: 没有字幕")
        for k, s in enumerate(subs):
            if not (isinstance(s, list) and len(s) >= 3):
                warn.append(f"{tag}#{k + 1}: 字幕格式应为 [a, b, '中文']"); continue
            a, b, z = s[0], s[1], s[2]
            lab = f"{tag}#{k + 1}[{a:.2f}-{b:.2f}]「{z}」"
            if a < lo - 1e-6 or b > hi + 1e-6:
                warn.append(f"{lab} 越出本场 [{lo}, {hi}]（字幕用全局秒）")
            if b - a < SUB_MIN - 1e-6:
                warn.append(f"{lab} 时长 {b - a:.2f}s < {SUB_MIN}s")
            for e in check_text(z):
                warn.append(f"{lab} {e}")
            if k:
                pa, pb = subs[k - 1][0], subs[k - 1][1]
                if a < pa:
                    warn.append(f"{lab} 没按起点排序")
                gap = a - pb
                if gap < -1e-6:
                    warn.append(f"{lab} 与上一条重叠 {-gap:.2f}s")
                elif gap < GAP_MIN - 1e-6:
                    warn.append(f"{lab} 与上一条间隔 {gap:.2f}s < {GAP_MIN}s")
        if subs:
            cov = sum(max(0, min(s[1], hi) - max(s[0], lo)) for s in subs) / (hi - lo)
            if cov < COVER_MIN:
                warn.append(f"{tag} 字幕覆盖率 {cov * 100:.0f}% < {COVER_MIN * 100:.0f}%")
        for k, c in enumerate(sc["sfx"]):
            if not (isinstance(c, list) and len(c) >= 2):
                warn.append(f"{tag} sfx#{k + 1}: 格式应为 [t, '名', 增益]"); continue
            if c[1] not in names:
                warn.append(f"{tag} sfx#{k + 1}: 没有音效「{c[1]}」（可用：{' '.join(sorted(names))}）")
            elif not (SFX_DIR / f"{c[1]}.wav").exists():
                warn.append(f"{tag} sfx#{k + 1}: 缺文件 assets/sfx/{c[1]}.wav（先跑 python render.py sfx）")
            if not (lo - 1e-6 <= c[0] < hi):
                warn.append(f"{tag} sfx#{k + 1} t={c[0]} 不在本场 [{lo}, {hi})（音效用全局秒）")
    return warn


# ---------------- 浏览器 ----------------
async def launch(pw):
    kw = {"args": CHROME_ARGS}
    if CHROME:
        kw["executable_path"] = CHROME
    return await pw.chromium.launch(**kw)


async def open_page(browser, errs, demo=False):
    page = await browser.new_page(viewport={"width": W, "height": H})
    page.on("pageerror", lambda e: errs.append("pageerror: " + str(e)))
    page.on("console", lambda m: errs.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    page.on("requestfailed", lambda r: errs.append("requestfailed: " + r.url))
    await page.goto((ROOT / "index.html").as_uri() + ("?demo" if demo else ""))
    ok = await page.evaluate("() => window.whenReady()")
    if not ok:
        errs.append("whenReady() 返回 false")
    return page


async def shot(page, t):
    await page.evaluate(f"window.renderFrame({t})")
    return await page.screenshot(type="png", clip={"x": 0, "y": 0, "width": W, "height": H})


async def data_url_png(page, js):
    url = await page.evaluate(js)
    return base64.b64decode(url.split(",", 1)[1])


def pick_times(lo, hi, subs, k):
    ts = [lo + 0.05, hi - 0.05]
    if subs:
        s = max(subs, key=lambda x: len(strip_mark(x[2])))
        ts.append((s[0] + s[1]) / 2)
    n = max(0, k - len(ts))
    ts += [lo + (hi - lo) * (j + 1) / (n + 1) for j in range(n)]
    return sorted(set(round(t, 2) for t in ts))


async def cmd_check(pw):
    errs = []
    browser = await launch(pw)
    page = await open_page(browser, errs)
    info = await page.evaluate("() => M.inspect()")
    warns = check_struct(info)
    total = info["total"]
    n = int(total / 0.5)
    for k in range(n + 1):
        await page.evaluate(f"window.renderFrame({min(total - 0.01, k * 0.5)})")
    for c in info["cuts"][1:-1]:                                   # 场切前后
        for t in (c - 0.02, c + 0.02):
            await page.evaluate(f"window.renderFrame({t})")
    await browser.close()
    shells = shell_files()
    loaded = info["loadedKinds"]
    missing = [k for k in info["kinds"] if k not in loaded]
    print(f"场切点: {info['cuts']}  总长 {total} s")
    print(f"空壳场景（M.shellScene）: {', '.join(shells) if shells else '无'}")
    print(f"精灵已载入: {', '.join(loaded) or '无'}；缺（画占位剪影）: {', '.join(missing) or '无'}")
    print(f"音效登记: {len(info['cues'])} 条")
    if warns:
        print(f"规范违例 {len(warns)} 条：")
        for w in warns:
            print("  -", w)
    print(f"JS 报错 {len(errs)} 条" + ("：" if errs else ""))
    for e in errs[:30]:
        print("  -", e)
    ok = not errs and not warns
    print("check:", "通过" if ok else "未通过")
    return 0 if ok else 1


async def cmd_preview(pw, args, outdir):
    errs = []
    browser = await launch(pw)
    page = await open_page(browser, errs)
    info = await page.evaluate("() => M.inspect()")
    cuts = info["cuts"]
    jobs = []
    if args and args[0] == "scene":
        si = int(args[1]) - 1
        k = int(args[2]) if len(args) > 2 else 6
        jobs = [(f"s{si + 1:02d}", t) for t in pick_times(cuts[si], cuts[si + 1], info["scenes"][si]["subs"], k)]
    elif args and args[0] == "all":
        for si in range(len(cuts) - 1):
            jobs += [(f"s{si + 1:02d}", t) for t in pick_times(cuts[si], cuts[si + 1], info["scenes"][si]["subs"], 4)]
    else:
        jobs = [("adhoc", float(x)) for x in args]
    for d, t in jobs:
        p = outdir / d
        p.mkdir(parents=True, exist_ok=True)
        (p / f"p_{t:06.2f}.png").write_bytes(await shot(page, t))
    await browser.close()
    print("frames:", len(jobs), "->", outdir)
    print("errors:", errs)
    return 1 if errs else 0


def make_sheets(bgs):
    """sheet.png：全部背景缩略拼图；zoom.png：像素格放大（看抖动和受光）"""
    from PIL import Image, ImageDraw, ImageFont
    font = ImageFont.truetype(str(ROOT / "assets" / "fonts" / "NotoSansSC-VF.ttf"), 28)
    tw, th, cols = 640, 360, 3
    names = [n for n in bgs] + ["fog_overlay"]
    rows = (len(names) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw, rows * (th + 44)), (24, 18, 30))
    d = ImageDraw.Draw(sheet)
    for k, n in enumerate(names):
        im = Image.open(ENGINE / f"bg_{n}.png").convert("RGB")
        im = im.resize((tw, round(im.height * tw / im.width)), Image.LANCZOS)
        if im.height > th:
            im = im.crop((0, im.height - th, tw, im.height)) if n != "ladder" else im.resize((round(tw * th / im.height), th), Image.LANCZOS)
        x, y = (k % cols) * tw, (k // cols) * (th + 44)
        sheet.paste(im, (x + (tw - im.width) // 2, y + 44))
        d.text((x + 12, y + 6), n, font=font, fill=(240, 230, 210))
    sheet.save(ENGINE / "sheet.png")
    crops = [("plaza_dusk", (1380, 220, 1700, 400)), ("cliff", (0, 560, 320, 740)), ("hall", (60, 160, 380, 340)), ("library", (360, 60, 680, 240))]
    zoom = Image.new("RGB", (1280 * 2, 720 * 2), (24, 18, 30))
    for k, (n, box) in enumerate(crops):
        im = Image.open(ENGINE / f"bg_{n}.png").convert("RGB").crop(box).resize((1280, 720), Image.NEAREST)
        zoom.paste(im, ((k % 2) * 1280, (k // 2) * 720))
        ImageDraw.Draw(zoom).text(((k % 2) * 1280 + 12, (k // 2) * 720 + 8), f"{n} 4×", font=font, fill=(255, 255, 255))
    zoom.save(ENGINE / "zoom.png")


async def cmd_engine(pw):
    """各背景预览、UI 组件样张、6 s 演示截图"""
    ENGINE.mkdir(parents=True, exist_ok=True)
    errs = []
    browser = await launch(pw)
    page = await open_page(browser, errs, demo=True)
    bgs = await page.evaluate("() => B.list()")
    for name in bgs:
        png = await data_url_png(page, f"() => {{ const d = B.defs['{name}']; return M.debugWorld((g) => B.draw(g, '{name}', 1.3, ENGINE_DEMO.bgOpts['{name}'] || {{}}), d.world[0], d.world[1]); }}")
        (ENGINE / f"bg_{name}.png").write_bytes(png)
    (ENGINE / "bg_fog_overlay.png").write_bytes(await data_url_png(page, "() => M.debugWorld((g) => { B.draw(g, 'plaza_dusk', 1); B.fog(g, 2, { a: 1, y0: 540, y1: 1080 }); }, 1920, 1080)"))
    (ENGINE / "ui_sheet.png").write_bytes(await data_url_png(page, "() => M.debugWorld((g) => ENGINE_DEMO.uiSheet(g), 1920, 1080)"))
    (ENGINE / "fx_sheet.png").write_bytes(await data_url_png(page, "() => M.debugWorld((g) => ENGINE_DEMO.fxSheet(g), 1920, 1080)"))
    (ENGINE / "actor_sheet.png").write_bytes(await data_url_png(page, "() => M.debugWorld((g) => ENGINE_DEMO.actorSheet(g), 1920, 1080)"))
    demo = ENGINE / "demo"
    demo.mkdir(exist_ok=True)
    for t in [0.3, 1.2, 2.2, 3.0, 3.6, 4.4, 5.0, 5.75]:
        (demo / f"t{t:04.2f}.png").write_bytes(await shot(page, t))
    info = await page.evaluate("() => M.inspect()")
    await browser.close()
    make_sheets(bgs)
    print("背景:", ", ".join(bgs))
    print("demo 字幕违例:", check_struct(dict(info, scenes=[dict(s, shell=False) for s in info["scenes"]])) or "无")
    print("errors:", errs)
    return 1 if errs else 0


# ---------------- 音频 ----------------
def ff(args, capture=False):
    r = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-y"] + args, capture_output=True, text=True, errors="replace")
    if r.returncode != 0:
        print(r.stderr[-3000:])
        raise SystemExit("ffmpeg 失败")
    return r.stderr


def read_wav(p):
    import numpy as np
    with wave.open(str(p), "rb") as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2, f"{p} 需为 44.1 kHz 16 bit"
        x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(1)
    return x


def loud_json(stderr):
    m = re.findall(r"\{[^{}]*\"input_i\"[^{}]*\}", stderr, re.S)
    return json.loads(m[-1])


def build_audio(info):
    """BGM（占位）+ SFX 混音，两遍 loudnorm 到 -14 LUFS。返回 mix.wav 路径"""
    import numpy as np
    AUDIO.mkdir(parents=True, exist_ok=True)
    total, bgm = info["total"], info["bgm"]
    n = int(round(total * SR))
    track = np.zeros(n, dtype=np.float32)
    lib = {}
    for c in info["cues"]:
        if c["name"] not in lib:
            lib[c["name"]] = read_wav(SFX_DIR / f"{c['name']}.wav")
        x = lib[c["name"]] * float(c["gain"])
        i0 = int(round(c["t"] * SR))
        if i0 >= n:
            continue
        L = min(len(x), n - i0)
        track[i0:i0 + L] += x[:L]
    sfx = AUDIO / "sfx.wav"
    pcm = (np.clip(track, -1, 1) * 32767).astype("<i2")
    with wave.open(str(sfx), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    pre = AUDIO / "premix.wav"
    fo = float(bgm.get("fadeOut", 2.5))
    fc = (f"[0:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,volume={bgm.get('vol', 0.5)},"
          f"afade=t=in:d={bgm.get('fadeIn', 0.4)},afade=t=out:st={max(0, total - fo):.2f}:d={fo},apad[b];"
          f"[1:a]aformat=sample_fmts=fltp:channel_layouts=stereo,apad[s];"
          f"[b][s]amix=inputs=2:normalize=0:duration=longest,atrim=0:{total}[m]")
    ff(["-ss", str(bgm.get("ss", 0)), "-t", str(total), "-i", str(BGM), "-i", str(sfx), "-filter_complex", fc, "-map", "[m]", "-c:a", "pcm_f32le", str(pre)])
    m1 = loud_json(ff(["-i", str(pre), "-af", f"loudnorm=I={LUFS}:TP={TP}:LRA={LRA}:print_format=json", "-f", "null", "-"]))
    mix = AUDIO / "mix.wav"
    ln = (f"loudnorm=I={LUFS}:TP={TP}:LRA={LRA}:measured_I={m1['input_i']}:measured_TP={m1['input_tp']}:"
          f"measured_LRA={m1['input_lra']}:measured_thresh={m1['input_thresh']}:offset={m1['target_offset']}:linear=true:print_format=json")
    m2 = loud_json(ff(["-i", str(pre), "-af", ln, "-ar", "48000", "-c:a", "pcm_s24le", str(mix)]))
    m3 = loud_json(ff(["-i", str(mix), "-af", f"loudnorm=I={LUFS}:TP={TP}:LRA={LRA}:print_format=json", "-f", "null", "-"]))
    print(f"音轨: 音效 {len(info['cues'])} 条；第 1 遍测得 {m1['input_i']} LUFS / {m1['input_tp']} dBTP；"
          f"归一方式 {m2.get('normalization_type')}；成品 {m3['input_i']} LUFS / {m3['input_tp']} dBTP -> {mix}")
    return mix


# ---------------- 整片 ----------------
async def worker(browser, idx, f0, f1, out, errs):
    page = await open_page(browser, errs)
    p = subprocess.Popen([FFMPEG, "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", str(out)], stdin=subprocess.PIPE)
    for f in range(f0, f1):
        p.stdin.write(await shot(page, f / FPS))
        if (f - f0) % 150 == 0:
            print(f"[w{idx}] {f - f0}/{f1 - f0}", flush=True)
    p.stdin.close(); p.wait()
    await page.close()


async def cmd_full(pw, idx_list, N):
    assert 1 <= N <= 6, "N 必须 1..6（用户电脑弱）"
    sh = shell_files()
    if sh:
        print("拒绝渲染：这些场景还是空壳（M.shellScene）：", ", ".join(sh)); return 2
    errs = []
    browser = await launch(pw)
    page = await open_page(browser, errs)
    info = await page.evaluate("() => M.inspect()")
    await page.close()
    warns = check_struct(info)
    if warns or errs:
        print("拒绝渲染：先让 python render.py check 通过"); [print("  -", w) for w in warns + errs]; await browser.close(); return 2
    SEG.mkdir(parents=True, exist_ok=True)
    frames = round(info["total"] * FPS)
    bounds = [round(frames * i / N) for i in range(N + 1)]
    nfile = SEG / "n.txt"
    if idx_list is None:
        idx_list = list(range(N))
    else:
        if not nfile.exists() or int(nfile.read_text()) != N:
            print("拒绝：partial 的 N 与上次 full 不同或没有上次的段"); await browser.close(); return 2
        miss = [i for i in range(N) if i not in idx_list and not (SEG / f"seg{i}.mp4").exists()]
        if miss or any(not 0 <= i < N for i in idx_list):
            print("拒绝：段号越界或缺少已有段", miss); await browser.close(); return 2
    await asyncio.gather(*[worker(browser, i, bounds[i], bounds[i + 1], SEG / f"seg{i}.mp4", errs) for i in idx_list])
    await browser.close()
    nfile.write_text(str(N))
    if errs:
        print("渲染中 JS 报错：", errs[:10])
    mix = build_audio(info)
    lst = SEG / "list.txt"
    lst.write_text("".join(f"file '{(SEG / f'seg{i}.mp4').as_posix()}'\n" for i in range(N)), encoding="utf-8")
    OUT_MP4.parent.mkdir(parents=True, exist_ok=True)
    ff(["-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(mix), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k", "-t", str(info["total"]), "-movflags", "+faststart", str(OUT_MP4)])
    print("done:", OUT_MP4)
    return 0


async def main():
    from playwright.async_api import async_playwright
    outdir = Path(arg_val("--out", str(PREVIEW)))
    N = int(arg_val("--n", "4"))
    demo = "--demo" in sys.argv
    if demo:
        sys.argv.remove("--demo")
    mode = sys.argv[1] if len(sys.argv) > 1 else "check"
    if mode == "sfx":
        return subprocess.run([sys.executable, str(SFX_DIR / "make_sfx.py")]).returncode
    refresh_sprite_manifest()
    async with async_playwright() as pw:
        if mode == "check":
            return await cmd_check(pw)
        if mode == "preview":
            return await cmd_preview(pw, sys.argv[2:], outdir)
        if mode == "engine":
            return await cmd_engine(pw)
        if mode == "audio":
            errs = []
            browser = await launch(pw)
            page = await open_page(browser, errs, demo=demo)
            info = await page.evaluate("() => M.inspect()")
            await browser.close()
            build_audio(info)
            return 0
        if mode == "full":
            return await cmd_full(pw, None, N)
        if mode == "partial":
            return await cmd_full(pw, [int(x) for x in sys.argv[2:]], N)
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(asyncio.run(main()) or 0)
