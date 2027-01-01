// 主页资料。保留空字符串或空数组即不显示内容。中英文字段可分别填写。
// 多个条目之间用英文逗号隔开。将下面注释中的结构复制到对应的方括号中即可。
window.PROFILE = {
  name: {zh: "Frei", en: "Frei"},
  summary: {zh: "", en: ""}, // 左栏简短介绍
  bio: {zh: "", en: ""},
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
