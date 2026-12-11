# 韩立风萧炎 · 引擎说明（写给场景作者）

片子：《如果萧炎有韩立的性格，会发生什么》，1920×1080，30 fps，123 s，10 场。文案、字幕、角色演出按 `docs/计划.md` 第 3 节，**字幕照抄不改字、不改时间**。
引擎从《禁止越级》（`E:\project\VibeFilm\禁止越级`，只读）复制而来。写法参考：`out/check/demo_scenes/s01–s04.js`（演示），`out/check/ref_scenes/s01–s11.js`（禁止越级成片的场景，可照抄局部画法）。
**本片专用组件 `HL`（`assets/hl.js`）见第 12 节**：原著回放滤镜、场内倒带、推演签、小绿瓶、印章、台词气泡、档案卡。
画风：手画像素 HD-2D。背景和人物按 5× 像素格，光效、字幕、UI 是高清。光统一从左上来。禁用 `Math.random` / `Date`，每帧只由时间决定。

## 1. 文件与权限
| 文件 | 谁改 |
|---|---|
| `scenes/sNN.js` | **场景作者只改自己那一个文件** |
| `index.html` `main.js` `render.py` `assets/*.js` `assets/sfx/*` `assets/bgm.mp3` `SPEC.md` | 引擎负责人（场景作者只读） |
| `src/sprite/*.js` `tools/sprite_*` | 精灵画师（只读） |
| `docs/` `style/` `ref/` | 只读 |

要新背景、新 UI、新音效：写进报告交给引擎负责人。场景里临时的小道具、局部画法写在自己的 `sNN.js` 里（局部函数）。

## 2. 时间线
`assets/data.js`：`CUTS = [0, 10, 23, 36, 49, 61, 74, 87, 99, 110, 123]`（秒）。场景序号 `i` 从 0 起，S1 = 0。

| 场 | i | 秒 | 时长 |
|---|---|---|---|
| S1 测验 | 0 | 0–10 | 10 |
| S2 戒指 | 1 | 10–23 | 13 |
| S3 退婚 | 2 | 23–36 | 13 |
| S4 魔兽山脉 | 3 | 36–49 | 13 |
| S5 青莲 | 4 | 49–61 | 12 |
| S6 云岚宗 | 5 | 61–74 | 13 |
| S7 迦南 | 6 | 74–87 | 13 |
| S8 古玉 | 7 | 87–99 | 12 |
| S9 天墓 | 8 | 99–110 | 11 |
| S10 结论 | 9 | 110–123 | 13 |

## 3. 场景接口
```js
/* S3 谁偷了三年（22–36 s） */
(function () {
  const PLAN = [                                   // 人物分段时间线（局部秒）
    [0, 2.0, { act: "walk", loop: 0.6, x: [400, 900], y: 930, yaw: M.R }],
    [2.0, 4.0, { act: "shock", yaw: M.Q, face: "shock" }],
    [4.0, 6.0, { act: "idle", face: "angry", talk: true }],
  ];
  M.scene(2, {
    draw(ctx, lt, t) {                             // 世界坐标；lt 本场秒，t 全局秒
      B.draw(ctx, "cliff", lt);                    // 第一行：背景（也设定本帧场景光）
      const a = M.actor(ctx, "xiaoyan", M.track(lt, PLAN));
      FX.aura(ctx, a.x, a.y, 480, lt, { s: 0.8 });
    },
    ui(ctx, lt, t) {                               // 屏幕坐标（不跟镜头），画 UI
      UI.note(ctx, 60, 120, "原著第8章", { a: UI.fadeIO(lt, 0.5, 4) });
    },
    cam: [[0, { x: 960, y: 540, z: 1 }], [4, { x: 1000, z: 1.15 }]],   // 或 cam(lt, t) { return {x,y,z,rot}; }
    subs: [[22.1, 25.6, "原著第8章，药老亲口承认。"], [25.9, 29.8, "吸了三年斗之气。"]],
    sfx: [[23.0, "slurp", 0.8], [30.5, "redx", 1]],
    exit: "flash",                                 // 出场转场（下一场的入场自动配套）
  });
})();
```
| 字段 | 必填 | 说明 |
|---|---|---|
| `draw(ctx, lt, t)` | 是 | 画面。`ctx` 是世界画布（默认 1920×1080），引擎随后套镜头 |
| `ui(ctx, lt, t)` | 否 | 屏幕层：镜头、震动之后，字幕之前 |
| `cam` | 否 | 关键帧数组 `[[lt, {x,y,z,rot,ease}]]` 或函数。`x,y` 是画面中心（世界坐标），`z≥1` 推近，`rot` 弧度小角度。`ease`：`io`（默认）`in` `out` `linear` `cut`。超出世界边界自动夹住 |
| `world` | 否 | 世界大小，默认 `[1920,1080]`；阶梯赛道用 `[1920,2160]`，镜头往上摇 |
| `subs` | 是 | `[[a, b, "中文"]]`，**全局秒** |
| `sfx` | 否 | `[[t, "名", 增益]]`，**全局秒**，增益默认 1 |
| `exit` | 否 | `cut`（默认）`fade` `flash` `wipe` `rewind` |

镜头快捷：`M.push(lt, a, b, z0, z1, x, y)` 推、`M.pan(lt, a, b, x0, x1, y, z)` 摇、`M.camTrack(lt, keys)`。
少切镜头：一场里尽量一个长镜头加推拉摇，不要连续硬切。

### 转场 `exit`
| 名 | 效果 | 时长（出 / 入） |
|---|---|---|
| `cut` | 直切 | 0 |
| `fade` | 淡到黑再淡入 | 0.35 / 0.35 |
| `flash` | 白闪 | 0.25 / 0.3 |
| `wipe` | 像素方块从左往右盖黑、再揭开 | 0.45 / 0.45 |
| `rewind` | 倒带故障：本场最后 1 s 画面**倒着播**（3.5 倍速），加扫描线、横切错位、色偏、◀◀；下一场前 0.45 s 故障衰减。自动登记 `rewind` 音效 | 1.0 / 0.45 |

本片的倒带都在场内完成（`HL.rw` + `HL.rewindFx`，见第 12 节），场与场之间用计划里写的 `fade` `wipe` `cut` `flash`。

## 4. 人物
```js
const a = M.actor(ctx, kind, x, y, { s, act, p, yaw, face, talk, flip, light, alpha, shadow });
const a = M.actor(ctx, kind, M.track(lt, PLAN));    // 一行：track 结果里带 x, y
```
- `x, y` 是脚底点（世界坐标），自动对齐像素格。`s` 是每个精灵像素占几个屏幕像素，默认 5（标准）；远景族人可用 4，阶梯赛道用 2。
- `yaw`：0 朝观众，`M.Q` 3/4 朝右，`M.R` 侧面朝右，负数朝左。`act` / `face` 取值去 `out/check/sprite/<kind>/report.md` 查。
- `p`：动作进度 0..1。循环动作用 `M.cyc(lt, 周期秒)`。`M.track` 自动算：有 `loop` 的段按周期循环，没有的段在段内 0→1。
- `talk: true` 时 `M.track` 自动 8 Hz 开合嘴。
- 返回 `a.pt("palm" | "head" | "center" | "feet")`，给出世界坐标，用来挂光效（如 `FX.qi(ctx, ...a.pt("palm"), 1, lt, {dir:1})`）。`a.box` 是包围盒。
- 精灵文件缺失、kind 没注册、帧缺失时画占位剪影（带 `kind?` 字样），不报错。
- 人物默认染当前背景的场景光，并带右下投影。`light: null` 关掉染色，`shadow: false` 关掉投影。

kind：`xiaoyan`（少年）`xiaoyanHood`（少年黑袍兜帽版，本片新画）`xiaoyanKid`（儿童）`xiaoyanKing`（斗王版）`xiaoyanZong`（斗宗以后，成年）`yaolao` `nalan` `xiaomei` `tester` `crowdM` `crowdF` `hunshi`（魂殿黑袍人）`mushe`（穆蛇）`yunleng` `hanfeng`（韩枫）`yunshan` `dimo` `zhaixing` `hundianzhu`（魂殿殿主）`beilongwang` `huntiandi`。各精灵的 act / face 取值查 `out/check/sprite/<kind>/report.md`（老角色的报告也已复制到这里）。

本片现有 act（不含正在补画的）：
- `xiaoyan`：idle walk run sit palm hit shock fist cross point press ring；face neutral serious smirk shock sad angry determined calm。补画中：`bow`（抱拳躬身）。
- `xiaoyanKing`：idle stance palm hit shock getup ring；face neutral serious smirk shock angry determined。`ring`（手捂戒指，已画好）的戒指高光只有 1 格，需要时在手部加一点 `FX.glow`。
- `xiaoyanZong`：idle stance palm hit getup shock fist flame sit；face neutral serious smirk shock sad angry determined calm。`sit`（打坐循环，已画好）坐姿只有约 65 格高（s=5 时约 325 px），近景镜头要推到 z≈1.5，才能满足主角占画面 45%。
- `xiaoyanHood`（新）：idle walk hoodup。
- `yaolao`：idle emerge sip laugh panic peek point；face neutral smirk smile shock sleepy。
- `nalan`：idle walk leave hold stun tear bow ride；face neutral proud shock awkward smile。
- `tester`：idle read shake shock。`crowdM`/`crowdF`：idle laugh point bow shock（加 `_v0`…`_v7` 换色）。
- `mushe`：idle laugh point bow shock windpalm。`yunleng`/`hanfeng`：idle palm point；face neutral smirk angry shock。
- `hunshi`：idle emerge flick sway（无表情）。`hundianzhu`：idle palm float；face neutral angry shock closed。

`M.track(lt, PLAN)`：`PLAN = [[lt0, lt1, {act, loop?, x?, y?, yaw?, face?, talk?, ease?, p?}], ...]`。数值字段写 `[起, 止]` 在段内插值；没写的字段沿用上一段的结束值。

## 5. 背景 `B.draw(ctx, name, lt, o)`
| name | 内容 | o 参数 | `B.info[name]`（世界像素） |
|---|---|---|---|
| `plaza_dusk` / `plaza_day` | 萧家广场：飞檐主厅、灯笼、院墙、远屋、透视石板地、魔石碑 | `text:"斗之力,三段"`（逗号分列竖排）`glow` 0..1 `flare` 0..1 | `stand` 930，`ground` 750，`stele {x,y,w,h}` |
| `cliff` | 后山悬崖（第 8 章，夜）：月亮、星、三层远山、谷雾、松树 | 无 | `stand` 850，`edge` 1250（往右掉下去） |
| `hall` | 萧家大厅（退婚场）：匾「萧」、主座、红柱、客座、红毯、左窗光束 | 无 | `stand` 960，`seat`，`carpetX` 960 |
| `library` | 萧家书库：书架、卷轴堆、梯子、圆窗光束、书桌、烛台 | `candle` 0..1 | `stand` 1000，`desk`，`scroll` |
| `ladder` | 境界阶梯赛道，世界 1920×2160，11 阶从左下往右上，顶端入云 | `hi` 高亮阶号，`dashed:[阶号]`，`dim:[阶号]`，`cloud` 0..1，`labels` | `B.step(i)` → `{x, y, w}` 台面中心与顶 |
| `night` | 萧家夜景：祠堂、三层牌位、烛火、月 | `glow` 0..1，`text:"萧族"`，`col` | `stand` 960，`altar` |
| `fog` | 黑雾全景 | `a` | `stand` 960 |
| `forest` | 魔兽山脉林间悬崖（夜，S3）：月、星、远山两层、远林、谷雾，崖顶杉树，右边断崖下是深谷树冠；左缘前景大树、藤蔓、灌木；萤火虫 | 无 | `stand` 860（崖顶），`edge` 1310（往右掉下去），`moon` |
| `yunlan` | 云岚宗山顶广场（S4、S6）：云海、远峰、左侧石峰迎客松，白玉台阶 11 级从左下往右上，右上广场 + 华表 + 宗门大殿（匾「云岚宗」）；云海上云在漂 | `night` 0..1 切到夜色（月、星、灯笼亮，场景光变冷） | `stand` 580（广场脚底），`stairs` 台阶数组 `[{x,y}]`（每级台面中心，0 最低，11 个），`top {x,y}` 台阶顶 |
| `bloodpit` | 黑角域血池（S5 镜一）：暗红洞窟、岩柱、钟乳石、锁链，右侧血池（池里露肋骨），满地骨头骷髅、骨矛；血面流光、冒泡、血雾、余烬 | 无 | `stand` 960（左半边站人），`ground` 840，`pool {x,y,rx,ry}`（血池椭圆，范痨从这里升起） |
| `tower` | 迦南学院天焚炼气塔前（S5 镜二）：火红天空、七层塔（窗透火光、塔尖火团）、石台、塔门火光、两侧学院屋舍、院中两只火盆；火星、烟 | 无 | `stand` 960，`tower {x,base,top}`，`gate [x,y]`，`braziers [[x,y],…]` |
| `academy_ice` | 迦南学院冰天雪地（S7）：雪山、积雪屋舍和雪松、雪原、冰面、前景冰柱；飘雪 | `frost` 0..1 加重冰色（四周结霜、整体泛冰蓝，场景光变冷） | `stand` 940，`ground` 750，`pond [x,y]` 冰面中心 |
| `ruins` | 远古遗迹（S9）：星空 + 斜跨银河、远处巨兽骨架（肋骨拱、脊椎、头骨），断柱、倒下的柱段、碎石板地；流星、蓝色浮光 | 无 | `stand` 950，`ground` 840，`skull [x,y]` 巨骨头骨中心 |
| `void` | 魂殿虚空（S10 镜一）：紫黑星云、浮空碎岛、几道发光空间裂缝，人站在浮空黑曜石台上（台上有符文圈） | `rift` 0..2 裂缝亮度倍数（默认 1） | `stand` 930，`cracks [[x,y],…]` 每道裂缝中点 |
| `dragon_isle` | 龙岛（S10 镜二）：乌云、斜雨、海浪、海中石柱、龙骨山（山顶龙头骨、脊椎骨刺、肋骨），近处礁岸；**自动闪电约每 3.7 s 一次** | `bolt` 0..1 手动闪电强度（给了就不再自动闪，好卡音效），`boltSeed` 换闪电形状（整数） | `stand` 910（礁岸），`sea` 730 海平线，`mountain [x,y]` 山顶，`skull [x,y]` 龙头骨 |

新背景的动态（云、雪、雾、火、闪电）只由 `lt` 决定。`yunlan` 的 `night`、`academy_ice` 的 `frost`、`dragon_isle` 的闪电会同时改本帧场景光（人物染色跟着变）。

阶号：0 斗之气 1 斗者 2 斗师 3 大斗师 4 斗灵 5 斗王 6 斗皇 7 斗宗 8 斗尊 9 斗圣 10 斗帝。
叠加黑雾：`B.fog(ctx, lt, { a, y0, y1, seed, speed })`，任意背景上都能用。
碑上字：`B.steleText(ctx, "斗之力,三段", a, flare)`（`plaza_*` 的 `o.text` 就是调它）。

## 6. UI（`ui.js`，通常在 `ui()` 里调）
| 函数 | 用途 |
|---|---|
| `UI.text(ctx, s, x, y, {size, w, col, align, serif, stroke, glow, a})` | 描边高清字 |
| `UI.title(ctx, lt, s, {y, t0, out, size})` | 片名逐字弹出 |
| `UI.numCard(ctx, lt, t0, {big, unit, top, bottom, x, y, dur})` | 数字卡，**停留上限 2 s**（dur 超过按 2 s） |
| `UI.card(ctx, x, y, {title, sub, w, h, col, icon(ctx,w,h), rot, s, a})` | 卡片（外挂卡） |
| `UI.cardFly(ctx, x, y, u, {...card, to:[dx,dy]})` | 卡片抖一下再旋转飞走，u 0..1；配 `whoosh` |
| `UI.redX(ctx, x, y, w, h, u, {col, lw})` | 毛笔红叉，两笔；配 `redx` |
| `UI.strike(ctx, x0, y0, x1, y1, u)` | 一笔划掉 |
| `UI.bar(ctx, x, y, w, h, v, {label, ghost, seg, showVal, col})` | 斗气光条；`ghost` 画被吸走前的残条 |
| `UI.timeline(ctx, x, y, w, [[pos, "4岁", "练气"]], p)` | 时间轴，走过的点弹亮 |
| `UI.realm(ctx, x, y, "斗王", {s, stars, glow, dashed})` | 境界标签；`dashed` = 够不到 |
| `UI.note(ctx, x, y, "原著第8章", {line:[x1,y1], align})` | 小字注释 |
| `UI.fadeIO(lt, a, b, f)` | 给任意组件的淡入淡出透明度 |
| `UI.panel(ctx, x, y, w, h)` | 像素风面板 |

## 7. 光效（`fx.js`）
| 函数 | 用途 |
|---|---|
| `FX.glow(ctx, x, y, r, col, a)` | 辉光 |
| `FX.qi(ctx, x, y, s, t, {dir, col})` | 掌心斗气（光核 + 火舌） |
| `FX.aura(ctx, footX, footY, 高度, t, {s, col})` | 全身斗气光焰 |
| `FX.rings(ctx, x, y, t, {s, rx, ry, period})` | 打坐时一圈圈外扩的光环 |
| `FX.shockwave(ctx, x, y, u, {r, dir})` | 冲击波 |
| `FX.burst(ctx, x, y, u, {r})` | 命中闪光 |
| `FX.tongue(ctx, x, y, len, wid, ang, t, seed)` | 单条手画火舌（自定义光焰用） |
| `FX.particles(ctx, t, {seed, n, x, y, w, h, vx, vy, life, size, col, glow})` | 确定性粒子（像素尘、火星） |
| `FX.shake(amp)` / `FX.decay(lt, t0, dur, amp)` | 本帧震屏 / 震动包络。例：`FX.shake(FX.decay(lt, 4.4, 0.45, 18))` |
| `FX.speedLines(ctx, a, {cx, cy})` | 集中线 |
| `FX.scan(ctx, a, t)` / `FX.glitch(ctx, k, t, {rewind})` | 倒带扫描线 / 故障（屏幕层用） |
| `FX.flash(ctx, a, col)` | 整屏闪 |

## 8. 字幕规范（`render.py check` 检查，违例就不通过）
- 引擎统一画：底部居中，54 px 粗体，深色描边，淡入 0.2 s、淡出 0.2 s，同一时刻一条。场景里不要自己画字幕。
- 每条 ≤ 22 字（不算标记），只用中文，用全角标点，不出现英文字母。
- 省略号写「......」（6 个点），不用「…」。不用「功法」，用「口诀」。
- 每条 ≥ 1.5 s；相邻两条间隔 ≥ 0.2 s；按起点排序，不重叠；在本场时间内；本场覆盖率 ≥ 60%。
- 重点词可标 `[[金字]]`、`{{红字}}`。

## 9. 音效
| 名 | 内容 | 长 |
|---|---|---|
| `laugh` | 哄笑底噪 | 3.2 s |
| `ding` | 碑亮「叮」 | 2.2 s |
| `rewind` | 倒带（`exit:"rewind"` 自动登记） | 1.1 s |
| `slurp` | 吸管吸 | 1.7 s |
| `redx` | 红叉两笔 + 盖章 | 0.75 s |
| `tear` | 撕纸 | 0.9 s |
| `whoosh` | 嗖（卡片飞） | 0.6 s |
| `palm` | 出掌（嗖 + 嘭，嘭在 +0.3 s） | 0.8 s |
| `knock` | 击飞重击 | 1.3 s |
| `fog` | 黑雾低鸣（4 s，可连续登记接成长音） | 4.0 s |
| `wind` | 风旋（呼啸绕圈起伏，穆蛇风旋、风掌） | 2.0 s |
| `ice` | 结冰咔咔（越来越密，结尾一声脆，在 +0.82 s） | 1.0 s |
| `shatter` | 碎裂（起点即破裂冲击，随后碎渣落下） | 1.0 s |
| `crescent` | 尺子劈出弯月刀光（嗖 + 金属嗡 + 火呼） | 0.8 s |
| `stamp` | 盖章砰（砰在 +0.03 s） | 0.6 s |
| `book` | 书合上（先翻页，啪在 +0.42 s） | 0.7 s |
| `card` | 翻牌（啪在 +0.13 s） | 0.4 s |

登记：场景对象 `sfx: [[全局秒, "名", 增益]]`，音效起点就是该秒。动作要对上画面：出掌嘭在 `palm` 起点后 0.3 s。全部由 `assets/sfx/make_sfx.py` 用代码合成（固定种子）。
BGM：`assets/bgm.mp3` 是**占位**，复制自 `炼药作坊查封/assets/bgm.mp3`（与 `三千雷动过载` 用的是同一文件），待换。混音：BGM 音量 0.5，淡入 0.4 s、片尾淡出 2.5 s，再两遍 loudnorm 到 -14 LUFS（真峰值 ≤ -1.5 dBTP）。

## 10. 自查命令
```
python render.py check                 # JS 报错 + 字幕 + 音效登记 + 空壳；必须「check: 通过」
python render.py preview scene 3       # 第 3 场 6 帧 -> out/check/preview/s03/
python render.py preview 23.5 27       # 指定秒
python render.py preview all           # 每场 4 帧
```
预览图要自己打开看。同时最多 1 个渲染进程。整片 `python render.py full` 只在用户下令后跑；还有空壳场景或字幕违例时会拒绝。

## 11. 空壳
每个 `scenes/sNN.js` 起始是 `M.scene(i, M.shellScene(i));`。写场景时整行换掉。引擎演示在 `out/check/engine/demo.js`，只在 `index.html?demo` 下载入，可以照抄写法。

## 12. 本片专用组件 HL（`assets/hl.js`）
全片每场是同一个三段式：**原著回放（棕褐）→ 场内倒带 → 韩立式推演（彩色）**。中间穿插讲事实的彩色段。全部用下面的函数，观感才统一。样张：`out/check/hl_sample.png`。

| 函数 | 用途 |
|---|---|
| `HL.retro(ctx, k, t, {tag})` | 原著回放滤镜：整屏去饱和染棕、暗角、噪点、划痕。**放在 `ui()` 第一行**；`k` 用 `UI.fadeIO(lt, a, b, 0.25)`；`tag:"第7章"` 会在左上角画「原著 第7章」签 |
| `HL.tag(ctx, mode, text, a, t)` | 左上角签。`"hl"`＝小绿瓶加「推演」（韩立式段一直挂着）；`"fact"`＝金色「原著」签（彩色画面讲事实时用）；`"yuan"`＝棕色「原著」签（`retro` 自动画） |
| `HL.rw(lt, t0, d, back)` | 场内倒带的时间：`lt<t0` 原样；`[t0,t0+d]` 内从 `t0` 倒退到 `t0-back`；之后停在 `t0-back`。原著段的人物、道具时间用它包一下，倒带时就会倒着动 |
| `HL.rewindFx(ctx, lt, t0, d, t)` | 倒带故障画面（色偏、横切、扫描线、◀◀）。**放在 `ui()` 最后**。配音：全局秒 `t0` 登记 `rewind` |
| `HL.bottle(ctx, x, y, s, glow, t)` | 小绿瓶（普通绿色小药瓶，不写名字） |
| `HL.seal(ctx, x, y, text, u, {size, col, rot})` | 红印章砸下，`u = K.seg(lt, t0, t0 + 0.25)`；配 `stamp` |
| `HL.bubble(ctx, x, y, text, {pop, burst, dir, size})` | 像素台词气泡，`x,y` 是尾巴尖；`burst` 0..1 破掉 |
| `HL.docCard(ctx, x, y, {title, lines, w, a, rot, s})` | 米色档案卡或文字卡 |

规矩：
- 倒带的通常写法：原著段 `[a, t0]` 用 PLAN_A 演，`t0` 起倒带 `d≈0.6–0.9 s`，韩立式段从 `t0+d` 起用 PLAN_B 演。人物在倒带期间用 `M.track(HL.rw(lt, t0, d, back), PLAN_A)`。
- 韩立式段从倒带结束到本场结束，一直挂 `HL.tag(ctx, "hl", "", a, t)`；原著段由 `retro` 挂棕色签。两种签不要同时出现。
- 计划里写「棕褐回放」的字幕段，就用 `retro` 盖住那段时间（前后各留 0.2 s 淡入淡出）。
