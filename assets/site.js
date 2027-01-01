"use strict";
const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const data = window.PROFILE;
const defaults = {lang:"en", theme:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light",
  font:"sans", size:"16", accent:"blue", width:"normal"};
const pref = {...defaults};
try { Object.assign(pref, JSON.parse(localStorage.getItem("frei-v1"))); } catch {}
const t = (zh,en) => pref.lang==="zh"?zh:en;
const words = field => typeof field==="string"?field:(field?.[pref.lang] || field?.zh || field?.en || "");
const names = {home:["首页","Home"],notes:["笔记","Notes"],projects:["作品","Projects"],thoughts:["随笔","Thoughts"],math:["公式演示","Math lab"]};
const sections = {about:["关于我","About"],education:["教育经历","Education"],interests:["学习兴趣","Interests"]};
const icons = {
  home:'<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',
  notes:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14Z"/>',
  projects:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  thoughts:'<path d="M5 18C4 12 7 5 21 3q-1 14-14 15M3 21 15 9m-4 4h6"/>',
  math:'<path d="M3 20q4 3 5-3L11 6q1-5 5-3M5 10h10m0 3 6 7m0-7-6 7"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7 10-7"/>',
  github:'<path d="M9 21v-3.5c-4 1.3-4-2-5-2.5M15 21v-3.5c0-1-.2-1.7-.8-2.3C17.8 14.8 20 13 20 9c0-1.4-.5-2.6-1.5-3.5.4-1.2.3-2.3 0-3.2-1.3 0-2.5.5-3.6 1.3a12 12 0 0 0-5.8 0C8 2.8 6.8 2.3 5.5 2.3c-.3.9-.4 2 0 3.2A4.6 4.6 0 0 0 4 9c0 4 2.2 5.8 5.8 6.2-.6.6-.8 1.3-.8 2.3"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  moon:'<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/>',
  sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 1.5v2M12 20.5v2M1.5 12h2m17 0h2M4.5 4.5 6 6m12 12 1.5 1.5M4.5 19.5 6 18M18 6l1.5-1.5"/>',
  open:'<path d="M5 19 19 5M6 5h13v13"/>',
  folder:'<path d="M2 18V5h7l2 3h9v3M2 19l3-8h17l-3 8z"/>',
};
function icon(key) {
  const el = document.createElementNS("http://www.w3.org/2000/svg","svg");
  el.setAttribute("viewBox","0 0 24 24");
  el.setAttribute("aria-hidden","true");
  el.innerHTML=icons[key];
  return el;
}
function add(parent,tag,label="",cls="") {
  const el=document.createElement(tag);
  el.textContent=label;
  if(cls) el.className=cls;
  parent.append(el);
  return el;
}
function hint(node,text) {
  node.title=text;
  node.setAttribute("aria-label",text);
}
function safeURL(raw,github=false) {
  if(!raw?.trim())return "";
  try {
    const u=new URL(raw,location.href);
    if(github && (u.protocol!=="https:" || !["github.com","www.github.com"].includes(u.hostname)))return "";
    if(["http:","https:"].includes(u.protocol) || (u.protocol==="file:" && location.protocol==="file:"))return u.href;
  } catch {}
  return "";
}
function link(parent,label,url) {
  const a=add(parent,"a",label);
  a.href=url;
  a.target="_blank";
  a.rel="noopener noreferrer";
  a.append(icon("open"));
}
function apply() {
  root.lang=t("zh-CN","en");
  for(const k of ["theme","accent","font","width"])root.dataset[k]=pref[k];
  root.style.setProperty("--base",pref.size+"px");
  try{localStorage.setItem("frei-v1",JSON.stringify(pref))}catch{}
  $("#theme").replaceChildren(icon(pref.theme==="light"?"moon":"sun"));
  hint($("#theme"),pref.theme==="light"?t("切换到深色模式","Dark mode"):t("切换到浅色模式","Light mode"));
}
function settings() {
  $("#styling").textContent=t("阅读设置","Reading settings");
  hint($("#done"),t("关闭","Close"));
  $("#reset").textContent=t("恢复默认排版","Reset typography");
  const box=$("#preferences");
  box.replaceChildren();
  const choices=[
    ["font",t("正文字体","Typeface"),{sans:t("黑体","Sans serif"),serif:t("宋体","Serif"),kai:t("楷体","Kai") }],
    ["size",t("字号","Size"),{14:"14 px",16:"16 px",18:"18 px",20:"20 px"}],
    ["accent",t("主题色","Accent"),{blue:t("蓝","Blue"),jade:t("青","Teal"),violet:t("紫","Violet"),slate:t("灰","Slate")}],
    ["width",t("版心宽度","Page width"),{slim:t("窄","Narrow"),normal:t("标准","Standard"),wide:t("宽","Wide")}]
  ];
  for(const [k,label,values] of choices) {
    const item=add(box,"label",label);
    const select=add(item,"select");
    select.id=k;
    for(const [value,name] of Object.entries(values))add(select,"option",name).value=value;
    select.value=pref[k];
    select.onchange=()=>{pref[k]=select.value; apply()};
  }
}
function home() {
  const box=$("#profile");
  box.replaceChildren();
  function section(key) {
    const sec=add(box,"section");
    sec.id=key;
    add(sec,"h2",t(...sections[key]));
    return add(sec,"div","","body");
  }
  const bio=section("about");
  const url=safeURL(data.github,true);
  if(words(data.bio))add(bio,"p",words(data.bio));

  const education=section("education");
  for(const entry of data.education) {
    const row=add(education,"div","","study");
    add(row,"small",words(entry.period));
    const detail=add(row,"div");
    add(detail,"strong",words(entry.school));
    add(detail,"p",words(entry.degree));
  }
  const interests=section("interests");
  if(data.interests.length) {
    const list=add(interests,"ul");
    for(const text of data.interests)add(list,"li",words(text));
  }
  const summary=$("#summary");
  summary.textContent=words(data.summary);
  summary.hidden=!summary.textContent;
  const contact=$("#contact");
  contact.replaceChildren();
  if(url) {
    link(contact,new URL(url).pathname.slice(1) || "GitHub",url);
    contact.lastChild.prepend(icon("github"));
    hint(contact.lastChild,"GitHub · "+contact.lastChild.textContent);
  }
  if(data.email) {
    const email=add(contact,"a",data.email);
    email.href="mailto:"+data.email;
    email.prepend(icon("mail"));
  }
}
function thoughts() {
  const page=$("#view-thoughts");
  page.replaceChildren();
  for(const item of data.thoughts) {
    const entry=add(page,"article");
    if(item.date)add(entry,"time",item.date);
    const h=add(entry,"h2");
    if(safeURL(item.url))link(h,words(item.title),safeURL(item.url));
    else h.textContent=words(item.title);
    if(words(item.text))add(entry,"p",words(item.text));
  }
  if(!page.childElementCount)add(page,"p",t("暂无随笔","No essays yet"),"empty");
}
function projects() {
  const box=$("#view-projects");
  box.replaceChildren();
  const list=add(box,"div","","collection");
  for(const item of data.projects) {
    const card=add(list,"article");
    if(safeURL(item.image)) {
      const img=add(card,"img"); img.src=safeURL(item.image);img.alt=words(item.title);img.loading="lazy";
    }
    add(card,"h2",words(item.title));
    add(card,"p",words(item.description));
    const actions=add(card,"div","","actions");
    if(safeURL(item.url))link(actions,t("查看作品","View project"),safeURL(item.url));
    if(safeURL(item.github,true))link(actions,t("GitHub 源码","GitHub code"),safeURL(item.github,true));
  }
  if(!data.projects.length)add(box,"p",t("暂无作品","No projects yet"),"empty");
}
let objectURL="", currentNote=null;
function closePDF() {
  $("#reader").hidden=true;
  $("#pdf").removeAttribute("src");
  $("#external").removeAttribute("href");
  $("#filename").textContent="";
  currentNote=null;
  if(objectURL)URL.revokeObjectURL(objectURL);
  objectURL="";
}
function readPDF(note,file) {
  closePDF();
  $("#problem").textContent="";
  const url=file?(objectURL=URL.createObjectURL(file)):safeURL(note.pdf);
  if(!url)return;
  currentNote=note;
  $("#filename").textContent=words(note.title);
  $("#reader").hidden=false;
  $("#external").href=url;
  $("#pdf").src=url;
  $("#reader").scrollIntoView({block:"start"});
}
$("#choose").onclick=()=>$("#file").click();
$("#file").onchange=async event=>{
  const file=event.target.files[0];
  event.target.value="";
  if(!file)return;
  if(!(await file.slice(0,1024).text()).includes("%PDF-")) {
    $("#problem").textContent=t("请选择有效的 PDF 文件。","Select a valid PDF file.");
    return;
  }
  readPDF({title:file.name},file);
};
$("#dismiss").onclick=closePDF;
function notes() {
  $("#library").textContent=t("笔记目录","Library");
  $("#choose").replaceChildren(icon("folder"),t("打开本地 PDF","Open local PDF"));
  $("#external").replaceChildren(t("在新标签页打开","Open in new tab"),icon("open"));
  $("#dismiss").textContent=t("关闭","Close");
  $("#pdf").title=t("PDF 阅读器","PDF reader");
  $("#problem").textContent="";
  if(currentNote)$("#filename").textContent=words(currentNote.title);
  const box=$("#catalog");
  box.replaceChildren();
  for(const note of data.notes) {
    const url=safeURL(note.pdf);
    if(!url)continue;
    const a=add(box,"a",words(note.title),"entry");
    a.href=url;
    add(a,"small",note.date || "PDF");
    a.onclick=e=>{
      if(e.ctrlKey || e.metaKey || e.shiftKey)return;
      e.preventDefault();readPDF(note);
    };
  }
  if(!box.children.length)add(box,"p",t("暂无笔记","No notes yet"),"empty");
}
function preview() {
  const result=$("#result"), expr=$("#source").value.trim();
  result.replaceChildren(); result.className="";
  $("#clear").disabled=!expr;
  if(!expr)return;
  try {
    const tex=expr.replace(/^\$\$([\s\S]*)\$\$$/,"$1").replace(/^\$([\s\S]*)\$$/,"$1").replace(/^\\\[([\s\S]*)\\\]$/,"$1").replace(/^\\\(([\s\S]*)\\\)$/,"$1");
    katex.render(tex,result,{throwOnError:true,displayMode:true,trust:false,maxSize:20,maxExpand:1000});
  } catch(error) {
    result.className="error";
    result.textContent=t("请检查 LaTeX 语法。","Check the LaTeX syntax.");
  }
}
function math() {
  $("#display").textContent=t("公式预览","Preview");
  $("#clear").textContent=t("清空","Clear");
  $("#source").placeholder=t("输入 LaTeX 公式","Enter a LaTeX expression");
  $("#presets").replaceChildren();
  for(const entry of data.formulas) {
    const b=add($("#presets"),"button",words(entry.title));
    b.onclick=()=>{$("#source").value=entry.tex;preview()};
  }
  preview();
}
$("#source").oninput=preview;
$("#clear").onclick=()=>{
  $("#source").value="";
  preview();
  $("#source").focus();
};
function render() {
  apply();
  const hash=location.hash.slice(1);
  const route=Object.hasOwn(names,hash)?hash:"home";
  $("#links").replaceChildren();
  const isHome=route==="home";
  for(const key of Object.keys(names))$("#view-"+key).hidden=key!==route;
  const menus=names;
  for(const [key,labels] of Object.entries(menus)) {
    const a=add($("#links"),"a",t(...labels));
    a.href="#"+key;
    a.prepend(icon(key));
    if(key===route)a.setAttribute("aria-current","page");
  }
  const person=words(data.name);
  $("#brand span").textContent=person;
  hint($("#brand"),person+" · "+t(...names.home));
  $("#title").textContent=isHome?person:t(...names[route]);
  root.dataset.page=route;
  document.title=isHome?person:t(...names[route])+" · "+person;
  hint($("#links"),t("主导航","Navigation"));
  $("#language").replaceChildren(icon("globe"),t("EN","中文"));
  hint($("#language"),t("Switch to English","切换到中文"));
  hint($("#appearance"),t("阅读设置","Reading settings"));
  settings();home();projects();thoughts();notes();math();
}
$("#theme").onclick=()=>{pref.theme=pref.theme==="dark"?"light":"dark";apply()};
$("#language").onclick=()=>{pref.lang=t("en","zh");render()};
$("#appearance").onclick=()=>$("#settings").showModal();
$("#reset").onclick=()=>{
  for(const k of ["size","font","accent","width"])pref[k]=defaults[k];
  apply();settings();
};
document.addEventListener("click",event=>{
  const anchor=event.target.closest('a[href^="#"]');
  if(anchor && anchor.hash===location.hash && Object.hasOwn(names,location.hash.slice(1))) {
    window.scrollTo(0,0);
  }
});
function navigate() {
  render();
  const key=location.hash.slice(1);
  if(Object.hasOwn(sections,key))document.getElementById(key).scrollIntoView();
  else window.scrollTo(0,0);
}
window.addEventListener("hashchange",navigate);
navigate();
