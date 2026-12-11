/* 韩立风萧炎 · 全片常量（引擎维护；场景作者只读）。render.py 读取同值。 */
window.DATA = {
  TITLE: "如果萧炎有韩立的性格，会发生什么",
  W: 1920, H: 1080, FPS: 30,
  PX: 5,                                              // 像素格：1 格 = 5 屏幕像素
  CUTS: [0, 10, 23, 36, 49, 61, 74, 87, 99, 110, 123],
  NAMES: ["测验", "戒指", "退婚", "魔兽山脉", "青莲", "云岚宗", "迦南", "古玉", "天墓", "结论"],
  // 全部精灵 kind（src/sprite/<kind>.js）。文件缺失或没注册时画占位剪影，不报错
  KINDS: ["xiaoyan", "xiaoyanHood", "yaolao", "nalan", "xiaomei", "tester", "crowdM", "crowdF", "hunshi", "xiaoyanKid", "xiaoyanKing", "xiaoyanZong", "mushe", "yunleng", "hanfeng", "yunshan", "dimo", "zhaixing", "hundianzhu", "beilongwang", "huntiandi"],
  // 境界阶梯，从下往上
  REALMS: ["斗之气", "斗者", "斗师", "大斗师", "斗灵", "斗王", "斗皇", "斗宗", "斗尊", "斗圣", "斗帝"],
  // 音效库（assets/sfx/<名>.wav，由 assets/sfx/make_sfx.py 生成）
  SFX: ["laugh", "ding", "rewind", "slurp", "redx", "tear", "whoosh", "palm", "knock", "fog", "wind", "ice", "shatter", "crescent", "stamp", "book", "card"],
  BGM: { file: "assets/bgm.mp3", ss: 0, vol: 0.5, fadeIn: 0.4, fadeOut: 2.5 },
};
