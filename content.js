// 主页资料。保留空字符串或空数组即不显示内容。中英文字段可分别填写。
// 多个条目之间用英文逗号隔开。将下面注释中的结构复制到对应的方括号中即可。
window.PROFILE = {
  name: {zh: "Frei", en: "Frei"},
  summary: {zh: "", en: ""}, // 左栏简短介绍
  bio: {
    zh: `你好呀，我是 Frei，现就读于华东师范大学数学与应用数学专业。

“俱怀逸兴壮思飞，欲上青天揽明月。”德语中的 Frei 恰有“自由”之意，与我名字中“飞”亦相近，便以此为名。

我目前学习的兴趣是代数和几何，也在了解深度学习、人工智能、金融量化等领域。

这个小小的角落，用来存放我的学习笔记、个人作品，偶尔也写些零零散散的随想。

但愿多年以后，翻阅这些旧日的文字，仍能依稀窥见今日的好奇与热忱。`,
    en: `Hi, I’m Frei. I study mathematics and applied mathematics at East China Normal University.

The character 飞 (fēi) in my Chinese name means “to fly.” I chose Frei, German for “free,” for the simple pleasure of finding flight and freedom a single letter apart.

These days I’m drawn to algebra and geometry. I’m also exploring deep learning, artificial intelligence, and quantitative finance.

In this little corner of the web, I keep my notes, share my projects, and set down the occasional wandering thought.

Years from now, I hope to find between these lines some trace of the wonder and eagerness I feel today.`
  },
  education: [
    {
      period: {zh: "2026 年 9 月至今", en: "Sep 2026 – Present"},
      school: {zh: "华东师范大学", en: "East China Normal University"},
      url: "https://www.ecnu.edu.cn/",
      degree: {zh: "数学与应用数学（本科）", en: "Mathematics and Applied Mathematics (Undergraduate)"}
    }
  ],
  interests: [
    // {zh: "", en: ""}
  ],
  email: "",
  github: "https://github.com/19Frei", // 完整 GitHub 主页或仓库网址
  notes: [
    // {title: {zh: "", en: ""}, pdf: "", date: ""}
  ],
  thoughts: [
    // {title: {zh: "", en: ""}, date: "", text: {zh: "", en: ""}, url: ""}
  ],
  projects: [
    // {title: {zh: "", en: ""}, description: {zh: "", en: ""}, image: "", url: "", github: ""}
  ]
};
