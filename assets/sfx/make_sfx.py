"""没有药老 · 代码合成音效（确定性：固定随机种子）。
用法：python assets/sfx/make_sfx.py      → 生成 assets/sfx/<名>.wav（44.1 kHz，16 bit，单声道）
音效名与 assets/data.js 的 D.SFX 一致：laugh ding rewind slurp redx tear whoosh palm knock fog
                                      wind ice shatter crescent stamp book card（《禁止越级》新增）
每个文件峰值归一到 -3 dBFS；在场景 sfx 里用增益（第 3 项）调大小。
"""
import wave
from pathlib import Path
import numpy as np
from scipy import signal

SR = 44100
OUT = Path(__file__).parent


def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), hi / (SR / 2)], btype="band")
    return signal.lfilter(b, a, x)


def lp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), btype="low")
    return signal.lfilter(b, a, x)


def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), btype="high")
    return signal.lfilter(b, a, x)


def env(n, a, d, shape=2.0):
    """攻击 a 秒线性上升，之后 d 秒指数式衰减"""
    t = np.arange(n) / SR
    e = np.minimum(1.0, t / max(a, 1e-4))
    return e * np.exp(-np.maximum(0, t - a) / max(d, 1e-4) * shape)


def fades(x, fi=0.005, fo=0.02):
    n = len(x)
    i, o = int(fi * SR), int(fo * SR)
    if i:
        x[:i] *= np.linspace(0, 1, i)
    if o:
        x[-o:] *= np.linspace(1, 0, o)
    return x


def reverb(x, mix=0.25, rt=0.5):
    """几条梳状滤波叠加的简单房间混响"""
    y = np.copy(x)
    for d, g in [(0.029, 0.7), (0.037, 0.65), (0.041, 0.6), (0.053, 0.55)]:
        k = int(d * SR)
        fb = g ** (d / rt * 3)
        b = np.zeros(k + 1); b[0] = 1
        a = np.zeros(k + 1); a[0] = 1; a[k] = -fb
        y += mix * 0.25 * signal.lfilter(b, a, x)
    return y


def save(name, x, pad=0.05):
    x = np.concatenate([x, np.zeros(int(pad * SR))])
    x = fades(x.astype(np.float64))
    pk = np.max(np.abs(x)) or 1.0
    x = x / pk * 10 ** (-3 / 20)
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(f"{name}.wav  {len(x) / SR:.2f} s")


def laugh(rng):
    """哄笑底噪：十几个人的「哈哈哈」（声门脉冲 + 元音 a 共振峰），起伏、错开，带房间感。3.2 s"""
    dur = 3.2; n = int(dur * SR); out = np.zeros(n)
    for v in range(16):
        f0 = rng.uniform(140, 320); rate = rng.uniform(4.2, 6.5); start = rng.uniform(0, 0.5)
        nsyl = int((dur - start - 0.3) * rate)
        voice = np.zeros(n)
        for k in range(nsyl):
            t0 = start + k / rate + rng.uniform(-0.02, 0.02)
            L = int(rng.uniform(0.09, 0.15) * SR); i0 = int(t0 * SR)
            if i0 + L >= n:
                break
            tt = np.arange(L) / SR
            f = f0 * (1.15 - 0.3 * tt / tt[-1]) * (1 - 0.04 * k / max(1, nsyl))
            ph = 2 * np.pi * np.cumsum(f) / SR
            src = signal.sawtooth(ph) * 0.6 + rng.normal(0, 0.35, L)          # 带气声
            e = np.sin(np.pi * np.minimum(1, tt / (L / SR))) ** 1.5
            voice[i0:i0 + L] += src * e * (0.9 ** k) * rng.uniform(0.6, 1.0)
        f1, f2 = rng.uniform(700, 900), rng.uniform(1100, 1400)
        voice = bp(voice, f1 * 0.7, f1 * 1.3) * 1.0 + bp(voice, f2 * 0.8, f2 * 1.2) * 0.6 + bp(voice, 2400, 3200) * 0.2
        out += voice * rng.uniform(0.5, 1.0)
    t = t_axis(dur)
    out *= np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / 0.8)
    out += lp(rng.normal(0, 0.03, n), 900)                                       # 人群底噪
    return reverb(out, 0.35, 0.6)


def ding(rng):
    """碑亮叮：钟形泛音 1 / 2.76 / 5.4 / 8.9 倍，高音衰减快，带一点颤。2.2 s"""
    dur = 2.2; t = t_axis(dur); f0 = 1318.5
    x = np.zeros_like(t)
    for m, a, d in [(1, 1.0, 1.4), (2.0, 0.35, 0.9), (2.76, 0.5, 0.7), (5.4, 0.25, 0.35), (8.9, 0.12, 0.18)]:
        x += a * np.sin(2 * np.pi * f0 * m * t + 0.3 * np.sin(2 * np.pi * 5 * t)) * np.exp(-t / d)
    x *= np.minimum(1, t / 0.002)
    x += 0.3 * hp(rng.normal(0, 1, len(t)), 4000) * np.exp(-t / 0.01)
    return reverb(x, 0.3, 1.0)


def rewind(rng):
    """倒带：磁带高速倒卷的「叽叽喳喳」（快速变调锯齿 + 抖动）+ 嘶声，结尾卡一下。1.1 s"""
    dur = 1.1; t = t_axis(dur); n = len(t)
    f = 700 + 900 * np.abs(np.sin(2 * np.pi * 7.3 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.7 * t)) + 400 * t / dur
    f *= 1 + 0.15 * signal.sawtooth(2 * np.pi * 23 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = signal.sawtooth(ph) * 0.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t) ** 2)
    x = bp(x, 400, 4500) + 0.25 * bp(rng.normal(0, 1, n), 2000, 9000)
    x *= np.minimum(1, t / 0.05) * np.where(t < dur - 0.12, 1.0, np.maximum(0, (dur - t) / 0.12))
    k = int((dur - 0.1) * SR); clunk = np.sin(2 * np.pi * 90 * t[:int(0.08 * SR)]) * np.exp(-t[:int(0.08 * SR)] / 0.02)
    x[k:k + len(clunk)] += 0.8 * clunk[: n - k]
    return x


def slurp(rng):
    """吸管吸：带通噪声 + 不规则咕噜调幅 + 往下滑的小气泡，最后一下空吸。1.7 s"""
    dur = 1.7; t = t_axis(dur); n = len(t)
    am = np.clip(0.55 + 0.45 * np.sin(2 * np.pi * (14 + 6 * np.sin(2 * np.pi * 0.9 * t)) * t) + rng.normal(0, 0.15, n), 0, 1)
    x = bp(rng.normal(0, 1, n), 900, 2600) * am * np.minimum(1, t / 0.1)
    for k in range(18):
        t0 = rng.uniform(0.05, 1.3); L = int(rng.uniform(0.02, 0.05) * SR); i0 = int(t0 * SR)
        tt = np.arange(L) / SR; fb = rng.uniform(500, 900)
        x[i0:i0 + L] += 1.2 * np.sin(2 * np.pi * np.cumsum(fb * (1 - 0.5 * tt / tt[-1])) / SR) * np.sin(np.pi * tt / tt[-1])
    tail = (t > 1.35) & (t < 1.6)
    x[tail] += 0.6 * bp(rng.normal(0, 1, n), 2500, 6000)[tail] * np.sin(np.pi * (t[tail] - 1.35) / 0.25)
    return x


def swipe(rng, dur, lo=1500, hi=6000):
    t = t_axis(dur); n = len(t)
    e = np.sin(np.pi * np.minimum(1, t / dur)) ** 0.7 * np.exp(-t / dur)
    return bp(rng.normal(0, 1, n), lo, hi) * e


def redx(rng):
    """红叉：两笔马克笔划（高频擦纸声），第二笔后「咚」一下盖章。0.75 s"""
    dur = 0.75; n = int(dur * SR); x = np.zeros(n)
    for t0 in (0.0, 0.3):
        s = swipe(rng, 0.2, 1800, 7000); i0 = int(t0 * SR); x[i0:i0 + len(s)] += s
    i0 = int(0.5 * SR); tt = np.arange(int(0.2 * SR)) / SR
    x[i0:i0 + len(tt)] += 0.9 * np.sin(2 * np.pi * (160 - 260 * tt) * tt) * np.exp(-tt / 0.05)
    return x


def tear(rng):
    """撕纸：越撕越快的稀疏脆响（脉冲 + 带通），最后一下猛撕。0.9 s"""
    dur = 0.9; t = t_axis(dur); n = len(t)
    dens = 0.002 + 0.03 * (t / dur) ** 2
    imp = (rng.random(n) < dens).astype(float) * rng.uniform(0.3, 1, n)
    x = bp(imp, 1200, 6500, 2) * 6 + 0.25 * bp(rng.normal(0, 1, n), 2000, 7000) * (t / dur) ** 1.5
    x *= np.where(t < dur - 0.08, 1, np.maximum(0, (dur - t) / 0.08))
    return x


def whoosh(rng, dur=0.6, f0=350, f1=3200, peak=0.45):
    """嗖：带通中心从低扫到高的风声。0.6 s"""
    t = t_axis(dur); n = len(t)
    noise = rng.normal(0, 1, n); x = np.zeros(n); blk = 512
    for i in range(0, n, blk):
        u = i / n; fc = f0 * (f1 / f0) ** u
        seg = noise[max(0, i - 2048): i + blk]
        y = bp(seg, fc * 0.6, min(fc * 1.6, SR / 2 - 100))
        x[i:i + blk] = y[-len(x[i:i + blk]):]
    e = np.where(t < peak * dur, (t / (peak * dur)) ** 2, np.exp(-(t - peak * dur) / (dur * 0.2)))
    return x * e


def palm(rng):
    """出掌：短嗖 + 低频「嘭」（70 Hz 下滑）+ 气爆噪声。0.8 s"""
    w = whoosh(rng, 0.35, 300, 2500, 0.8)
    dur = 0.8; n = int(dur * SR); x = np.zeros(n); x[: len(w)] += 0.7 * w
    i0 = int(0.3 * SR); tt = np.arange(n - i0) / SR
    x[i0:] += 1.0 * np.sin(2 * np.pi * np.cumsum(90 * np.exp(-tt / 0.15) + 45) / SR) * np.exp(-tt / 0.12)
    x[i0:] += 0.5 * lp(rng.normal(0, 1, n - i0), 1800) * np.exp(-tt / 0.06)
    return x


def knock(rng):
    """击飞：重击（120→40 Hz 下潜 + 过载）+ 高频脆裂 + 低频碎屑尾巴。1.3 s"""
    dur = 1.3; t = t_axis(dur); n = len(t)
    f = 40 + 80 * np.exp(-t / 0.08)
    x = np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.35))
    x += 0.8 * hp(rng.normal(0, 1, n), 2500) * np.exp(-t / 0.025)
    x += 0.35 * lp(rng.normal(0, 1, n), 600) * np.exp(-t / 0.4) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t) ** 2)
    return reverb(x, 0.25, 0.7)


def fog(rng):
    """黑雾低鸣：失谐低音锯齿（55 / 55.6 / 82.4 Hz）低通 + 慢 LFO 的隆隆噪声，淡入淡出，可首尾相接。4 s"""
    dur = 4.0; t = t_axis(dur); n = len(t)
    x = sum(a * signal.sawtooth(2 * np.pi * f * t + p) for f, a, p in [(55, 0.5, 0), (55.6, 0.5, 1), (82.4, 0.3, 2), (27.5, 0.4, 0.5)])
    x = lp(x, 260)
    x *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.5 * t)
    x += 0.6 * lp(rng.normal(0, 1, n), 180) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t + 1))
    x *= np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.8)
    return x


# ---------------- 《禁止越级》新增 ----------------
def sweep_noise(rng, n, fc, q=0.6, blk=512):
    """按逐块中心频率 fc[i] 带通滤噪声（fc 为每个采样的中心频率数组）"""
    noise = rng.normal(0, 1, n); x = np.zeros(n)
    for i in range(0, n, blk):
        f = float(fc[min(n - 1, i)]); seg = noise[max(0, i - 2048): i + blk]
        y = bp(seg, max(40, f * (1 - q)), min(f * (1 + q), SR / 2 - 200))
        x[i:i + blk] = y[-len(x[i:i + blk]):]
    return x


def wind(rng):
    """风旋：带通噪声中心频率绕圈起伏（旋转感），左右摆的呼啸 + 低频呼呼。2 s"""
    dur = 2.0; t = t_axis(dur); n = len(t)
    fc = 600 + 450 * np.sin(2 * np.pi * 2.2 * t) + 300 * np.sin(2 * np.pi * 0.7 * t + 1) + 500 * t / dur
    x = sweep_noise(rng, n, fc, 0.35)
    whistle = np.sin(2 * np.pi * np.cumsum(fc * 1.8) / SR) * 0.12 * (0.5 + 0.5 * np.sin(2 * np.pi * 2.2 * t))
    x = x * (0.6 + 0.4 * np.sin(2 * np.pi * 2.2 * t + 0.5)) + whistle + 0.5 * lp(rng.normal(0, 1, n), 220)
    x *= np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.5)
    return x


def ice(rng):
    """结冰：一串越来越密的高频咔咔（短促共振脆响），底下一层冰面生长的嘶嘶 + 收尾一声脆。1 s"""
    dur = 1.0; t = t_axis(dur); n = len(t); x = np.zeros(n)
    times = np.cumsum(rng.uniform(0.015, 0.07, 40) * np.linspace(1.3, 0.4, 40))
    for k, t0 in enumerate(times[times < 0.8]):
        L = int(0.025 * SR); i0 = int(t0 * SR); tt = np.arange(L) / SR
        f = rng.uniform(2500, 6500)
        x[i0:i0 + L] += rng.uniform(0.4, 1.0) * np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.004)
        x[i0:i0 + L] += 0.5 * rng.normal(0, 1, L) * np.exp(-tt / 0.0015)
    x += 0.15 * hp(rng.normal(0, 1, n), 5000) * np.minimum(1, t / 0.6) * np.where(t < 0.85, 1, 0)
    i0 = int(0.82 * SR); tt = np.arange(n - i0) / SR
    x[i0:] += 0.9 * (np.sin(2 * np.pi * 3100 * tt) + 0.6 * np.sin(2 * np.pi * 4870 * tt)) * np.exp(-tt / 0.03)
    return reverb(x, 0.25, 0.4)


def shatter(rng):
    """碎裂：一记破裂冲击（宽带爆 + 低频咚），随后几十片碎渣叮叮当当落下、越来越稀。1 s"""
    dur = 1.0; t = t_axis(dur); n = len(t)
    x = 1.2 * hp(rng.normal(0, 1, n), 1500) * np.exp(-t / 0.03)
    x += 0.8 * np.sin(2 * np.pi * np.cumsum(140 * np.exp(-t / 0.05) + 60) / SR) * np.exp(-t / 0.08)
    for k in range(60):
        t0 = 0.02 + rng.exponential(0.18)
        if t0 > dur - 0.05:
            continue
        L = int(0.04 * SR); i0 = int(t0 * SR); tt = np.arange(L) / SR
        f = rng.uniform(1800, 7000); a = rng.uniform(0.15, 0.6) * np.exp(-t0 / 0.4)
        x[i0:i0 + L] += a * (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.73 * tt)) * np.exp(-tt / rng.uniform(0.005, 0.015))
    return reverb(x, 0.3, 0.5)


def crescent(rng):
    """弯月刀光：低→高快速扫的刀风（嗖）+ 金属嗡鸣（上滑的锯齿带通）+ 尾部火焰呼。0.8 s"""
    dur = 0.8; t = t_axis(dur); n = len(t)
    w = whoosh(rng, 0.5, 250, 4500, 0.55); x = np.zeros(n); x[: len(w)] += 0.9 * w
    f = 220 + 900 * np.minimum(1, t / 0.3) ** 1.5
    ring = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * np.exp(-np.maximum(0, t - 0.25) / 0.15) * np.minimum(1, t / 0.05)
    x += 0.35 * bp(ring, 600, 5000)
    fire = lp(rng.normal(0, 1, n), 900) * np.exp(-np.maximum(0, t - 0.3) / 0.2) * np.minimum(1, np.maximum(0, t - 0.15) / 0.15)
    x += 0.5 * fire
    return reverb(x, 0.2, 0.5)


def stamp(rng):
    """盖章：一下沉闷的「砰」（木+纸，80→50 Hz）+ 短促拍击噪声 + 一点桌面回响。0.6 s"""
    dur = 0.6; t = t_axis(dur); n = len(t)
    pre = int(0.03 * SR)
    x = np.zeros(n); tt = t[: n - pre]
    x[pre:] += 1.2 * np.tanh(2 * np.sin(2 * np.pi * np.cumsum(50 + 60 * np.exp(-tt / 0.02)) / SR) * np.exp(-tt / 0.09))
    x[pre:] += 0.8 * bp(rng.normal(0, 1, n - pre), 300, 2500) * np.exp(-tt / 0.012)
    x[pre:] += 0.25 * bp(rng.normal(0, 1, n - pre), 180, 600) * np.exp(-tt / 0.12)
    x[:pre] += 0.15 * hp(rng.normal(0, 1, pre), 2000) * np.linspace(0, 1, pre)       # 章落下前的一点风
    return reverb(x, 0.2, 0.35)


def book(rng):
    """书合上：书页簌簌翻过（越来越快的纸声）后「啪」一下拍合（低频拍 + 宽带）。0.7 s"""
    dur = 0.7; t = t_axis(dur); n = len(t); x = np.zeros(n)
    k0 = int(0.42 * SR)
    pages = bp(rng.normal(0, 1, k0), 1500, 7000) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * (12 + 30 * t[:k0]) * t[:k0]))) * np.minimum(1, t[:k0] / 0.1)
    x[:k0] += 0.35 * pages
    tt = t[: n - k0]
    x[k0:] += 1.1 * bp(rng.normal(0, 1, n - k0), 200, 3500) * np.exp(-tt / 0.018)
    x[k0:] += 0.9 * np.sin(2 * np.pi * np.cumsum(90 + 120 * np.exp(-tt / 0.01)) / SR) * np.exp(-tt / 0.06)
    return reverb(x, 0.2, 0.4)


def card(rng):
    """翻牌：卡片划出的短嗖 + 纸板「啪」的轻弹 + 一点高频。0.4 s"""
    dur = 0.4; t = t_axis(dur); n = len(t); x = np.zeros(n)
    s = swipe(rng, 0.14, 2000, 8000); x[: len(s)] += 0.6 * s
    i0 = int(0.13 * SR); tt = t[: n - i0]
    x[i0:] += 1.0 * bp(rng.normal(0, 1, n - i0), 800, 5000) * np.exp(-tt / 0.008)
    x[i0:] += 0.5 * np.sin(2 * np.pi * 420 * tt) * np.exp(-tt / 0.02)
    return reverb(x, 0.15, 0.3)


def main():
    for name, fn in [("laugh", laugh), ("ding", ding), ("rewind", rewind), ("slurp", slurp), ("redx", redx),
                     ("tear", tear), ("whoosh", whoosh), ("palm", palm), ("knock", knock), ("fog", fog),
                     ("wind", wind), ("ice", ice), ("shatter", shatter), ("crescent", crescent), ("stamp", stamp),
                     ("book", book), ("card", card)]:
        rng = np.random.default_rng(sum(map(ord, name)))   # 固定种子：每次生成一样
        save(name, fn(rng))


if __name__ == "__main__":
    main()
