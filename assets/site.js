"use strict";
const $ = selector => document.querySelector(selector);
const root = document.documentElement;
const data = window.PROFILE;
const defaults = {lang:"en", theme:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light",
  font:"auto", size:"16", accent:"blue", width:"normal"};
const pref = {...defaults};
try { Object.assign(pref, JSON.parse(localStorage.getItem("zephyr-v1"))); } catch {}
const t = (zh,en) => pref.lang==="zh"?zh:en;
const words = field => typeof field==="string"?field:(field?.[pref.lang] || field?.zh || field?.en || "");
const names = {home:["首页","Home"],notes:["笔记","Notes"],projects:["作品","Projects"],thoughts:["随笔","Thoughts"]};
const sections = {about:["关于我","About"],education:["教育经历","Education"],now:["我正在做","What I’m working on"],"contact-me":["联系我","Contact me"]};
const icons = {
  home:'<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',
  notes:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14Z"/>',
  projects:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  thoughts:'<path d="M5 18C4 12 7 5 21 3q-1 14-14 15M3 21 15 9m-4 4h6"/>',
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
  try{localStorage.setItem("zephyr-v1",JSON.stringify(pref))}catch{}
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
    ["font",t("正文字体","Typeface"),{auto:t("默认","Default"),sans:t("黑体","Sans serif"),serif:t("宋体","Serif"),kai:t("楷体","Kai") }],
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
  const university=data.education[0];
  const schoolName=words(university?.school);
  const schoolURL=safeURL(words(university?.url));
  const paragraphs=words(data.bio).trim().split(/\n\s*\n/).filter(Boolean);
  paragraphs.forEach((text,index)=>{
    const p=add(bio,"p");
    if(index===0 && schoolName && schoolURL && text.includes(schoolName)) {
      const at=text.indexOf(schoolName);
      p.append(text.slice(0,at));
      const a=add(p,"a",schoolName);
      a.href=schoolURL;
      a.target="_blank";
      a.rel="noopener noreferrer";
      p.append(text.slice(at+schoolName.length));
    } else {
      p.textContent=text;
    }
  });

  const education=section("education");
  for(const entry of data.education) {
    const row=add(education,"div","","study");
    if(words(entry.period))add(row,"small",words(entry.period));
    const detail=add(row,"div");
    const school=add(detail,"strong");
    const site=safeURL(words(entry.url));
    if(site)link(school,words(entry.school),site);
    else school.textContent=words(entry.school);
    add(detail,"p",words(entry.degree));
  }
  const now=section("now");
  const activities=data.now.filter(item=>words(item).trim());
  if(!activities.length)add(now,"p",t("暂无动态","No updates yet"),"pending");
  else {
    const list=add(now,"ul");
    for(const activity of activities) {
      const row=add(list,"li");
      const url=safeURL(activity.url);
      if(url)link(row,words(activity),url);
      else row.textContent=words(activity);
    }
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
    const email=add(section("contact-me"),"a",data.email);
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
$("#dismiss").onclick=()=>{
  if(location.hash.startsWith("#notes/")&&location.hash.endsWith("/read"))location.hash=location.hash.slice(0,-5);
  else closePDF();
};
const subjectIcons = {
  analysis:'<path d="M3 20h18M5 3v17M2 16C10 16 9 5 21 5M9 13v7m4-11v11m4-14v14"/>',
  algebra:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  geometry:'<circle cx="12" cy="12" r="9.5"/><path d="M9 3 3.9 17h16.2zM9 3v14"/>',
  probability:'<path d="M2 20h20M2 17c7 0 6-13 10-13s3 13 10 13M12 9v1m0 3v1m0 3v1"/>',
  applied:'<path d="M2 12h20M2 12c3-10 7-10 10 0s7 10 10 0M12 2v20"/>',
  cs:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5m-3-14-4 18"/>',
  quant:'<path d="M5 8V4m0 16v-5M3 8h4v7H3zM12 3v3m0 6v5m-2-11h4v6h-4zM19 7v5m0 6v3m-2-9h4v6h-4z"/>'
};
Object.assign(icons,subjectIcons,{
  down:'<path d="m6 9 6 6 6-6"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3"/>'
});

let subjectFilter="all";
function semester(term) {
  const [year,season]=term.split("-");
  return season==="fall"?t(year+" 秋季学期","Fall "+year):t(year+" 春季学期","Spring "+year);
}
const kinds={lecture:["课程笔记","Lecture notes"],topic:["专题整理","Topics"],exercise:["习题与考试","Exercises & exams"]};
const rows=data.subjects.flatMap(subject=>subject.courses.map(course=>({subject,course})));
const papers=rows.flatMap(({course,subject})=>course.notes.map(note=>({course,subject,note})));
const query=$("#note-query"), termFilter=$("#term");
const normalize=s=>String(s).normalize("NFKC").toLowerCase().replace(/[\s·—()（）,，\-_.]/g,"");
const titleText=x=>typeof x==="string"?x:[x?.zh,x?.en].filter(Boolean).join(" ");
const noteHash=(course,note)=>"#notes/"+course.id+"/"+note.id;
function routeLink(parent,text,hash,cls=""){
  const a=add(parent,"a",text,cls);a.href=hash;return a;
}
function courseText({course:c,subject:s}){
  const [y,season]=c.term.split("-"),autumn=season==="fall";
  const shorthand=c.title.zh.replace("数学分析","数分").replace("高等代数","高代").replace("Ⅰ","一").replace("Ⅱ","二");
  return [titleText(c.title),titleText(s.name),shorthand,c.term,y+"年"+(autumn?"秋季学期":"春季学期"),
    y+(autumn?"秋":"春"),autumn?"Fall "+y:"Spring "+y].join(" ");
}
const topicNames={"实数完备性":"Completeness","确界定理":"Supremum theorem","区间套":"Nested intervals","柯西准则":"Cauchy criterion","有限覆盖":"Finite covers","向量空间":"Vector spaces","矩阵的秩":"Matrix rank","行列式":"Determinants","线性方程组":"Linear systems"};
function tagLabel(tag){return t(tag,Object.hasOwn(topicNames,tag)?topicNames[tag]:tag)}
function filterLink(parent,tag){
  const b=add(parent,"button",tagLabel(tag));
  b.onclick=()=>{query.value=tagLabel(tag);subjectFilter="all";termFilter.value="";
    if(location.hash==="#notes"){notes();scrollHome()}else location.hash="notes"};
}
function related(note,course) {
  return papers.filter(r=>r.note!==note).map(r=>({...r,weight:
    (r.course===course?5:0)+(r.note.tags||[]).filter(k=>note.tags?.includes(k)).length}))
    .filter(r=>r.weight>0).sort((a,b)=>b.weight-a.weight).slice(0,3);
}
function shareButton(box,hash) {
  const b=add(box,"button",t("分享","Share"));
  b.append(icon("share"));
  b.onclick=async()=>{
    const url=new URL(hash,location.href).href;
    try{
      await navigator.clipboard.writeText(url);
      b.textContent=t("链接已复制","Link copied");
      setTimeout(()=>b.replaceChildren(t("分享","Share"),icon("share")),1800);
    }catch{window.prompt(t("复制这条笔记链接","Copy this link"),url)}
  };
}
function paper(parent,course,note,detail=false,showCourse=false){
  const article=add(parent,"article","","paper"),hash=noteHash(course,note);
  if(showCourse)routeLink(article,words(course.title),"#notes/"+course.id,"course-label");
  if(!detail)routeLink(add(article,"h3"),words(note.title),hash,"note-link");
  const alt=note.title[t("en","zh")];
  if(alt && alt!==words(note.title))add(article,"p",alt,"translation").lang=t("en","zh");
  const language={zh:t("中文","Chinese"),en:t("英文","English")}[note.language];
  const meta=[semester(course.term),language,note.pdf?"PDF":"",words(note.status),
    note.updated?t("修订于 ","Revised ")+note.updated:""];
  add(article,"p",meta.filter(Boolean).join("  ·  "),"paper-meta");
  if(note.tags?.length){
    const tags=add(article,"div","","tags");
    for(const k of note.tags)filterLink(tags,k);
  }
  const actions=add(article,"div","","actions");
  const pdf=safeURL(note.pdf),source=safeURL(note.source);
  if(pdf){
    const read=routeLink(actions,t("在线阅读","Read online"),hash+"/read");
    read.prepend(icon("notes"));
    if(location.hash===read.hash)read.onclick=e=>{e.preventDefault();readPDF(note)};
    const download=routeLink(actions,t("下载 PDF","Download PDF"),pdf);
    download.download="";download.append(icon("download"));
  }
  if(source)link(actions,t("LaTeX 源码","LaTeX source"),source);
  shareButton(actions,hash);
  if(!detail){
    const more=routeLink(actions,t("详情与勘误","Details & errata"),hash);
    if(note.errata?.length)more.append(" ("+note.errata.length+")");
    return;
  }
  const corrections=add(parent,"section","","note-more");
  add(corrections,"h2",t("勘误记录","Errata"));
  if(note.errata?.length){
    for(const correction of note.errata)add(corrections,"p",words(correction));
  }else add(corrections,"p",t("暂无勘误","No corrections recorded."),"pending");
  const list=related(note,course);
  if(list.length){
    const box=add(parent,"section","","note-more");
    add(box,"h2",t("相关笔记","Related notes"));
    for(const item of list)routeLink(box,words(item.note.title)+"  →",noteHash(item.course,item.note));
  }
}
function courseRow(section,c){
  const a=routeLink(section,"","#notes/"+c.id,"course-row");
  add(a,"span",words(c.title));const n=c.notes.length;
  add(a,"small",semester(c.term)+"   ·   "+(n?t(n+" 份",n+(n===1?" note":" notes")):t("待更新","Coming soon")));
  a.append(icon("right"));
}
function catalog(){
  const box=$("#catalog");box.replaceChildren();
  const terms=query.value.trim().split(/\s+/).map(normalize).filter(Boolean);
  const match=content=>terms.every(k=>normalize(content).includes(k));
  const chosen=termFilter.value;
  let count=0;
  for(const subject of data.subjects){
    if(subjectFilter!=="all" && subject.id!==subjectFilter)continue;
    const sec=document.createElement("section");sec.className="subject";
    const heading=add(sec,"h2",words(subject.name));heading.prepend(icon(subject.id));
    for(const course of subject.courses){
      if(chosen && chosen!==course.term)continue;
      const base=courseText({subject,course});
      if(!terms.length){courseRow(sec,course);count++;continue}
      const hits=course.notes.filter(n=>match([base,titleText(n.title),n.keywords,...(n.tags||[]).flatMap(k=>[k,Object.hasOwn(topicNames,k)?topicNames[k]:""]),...kinds[n.kind],n.updated].join(" ")));
      if(!hits.length && match(base)){courseRow(sec,course);count++}
      for(const n of hits){paper(sec,course,n,false,true);count++}
    }
    if(!subject.courses.length && !terms.length && !chosen){
      sec.classList.add("reserved");add(sec,"small",t("暂无课程","No courses yet"));
    }
    if(sec.childElementCount>1)box.append(sec);
  }
  const filtering=terms.length||chosen||subjectFilter!=="all";
  $("#reset-search").hidden=!filtering;
  $("#matches").textContent=filtering?t("共 "+count+" 项",count+(count===1?" result":" results")):"";
  if(!box.childElementCount)add(box,"p",t("没有匹配的资料，试试其他关键词或学期。","No matches. Try a different term or keyword."),"empty");
}
function coursePage(box,c) {
  const alternate=c.title[t("en","zh")];
  if(alternate && alternate!==words(c.title))add(box,"p",alternate,"translation").lang=t("en","zh");
  add(box,"p",[semester(c.term),words(data.education[0]?.school)].filter(Boolean).join("   ·   "),"course-info");
  const index=add(box,"div","","section-index");
  for(const [kind,labels] of Object.entries(kinds)){
    const list=c.notes.filter(n=>n.kind===kind);
    const section=add(box,"section","","chapter");
    const jump=add(index,"button",t(...labels)+t("（"+list.length+"）"," ("+list.length+")"));
    jump.onclick=()=>{section.scrollIntoView({block:"start"});section.focus({preventScroll:true})};
    section.tabIndex=-1;
    const head=add(section,"h2",t(...labels));
    head.prepend(icon({lecture:"notes",topic:"topic",exercise:"pen"}[kind]));
    if(!list.length)add(section,"p",t("暂未发布","Nothing published yet"),"pending");
    for(const n of list)paper(section,c,n);
  }
}
function notes(){
  const [,cid,nid,mode]=location.hash.slice(1).split("/");
  const active=location.hash==="#notes"||location.hash.startsWith("#notes/");
  const nested=active&&!!cid;
  $("#choose").hidden=!active||nested;
  $("#choose").replaceChildren(icon("folder"),t("打开本地 PDF","Open local PDF"));
  $("#external").replaceChildren(t("在新标签页打开","Open in new tab"),icon("open"));
  $("#dismiss").textContent=t("关闭","Close");$("#pdf").title=t("PDF 阅读器","PDF reader");
  $("#problem").textContent="";
  $("#search-tools").hidden=!!nested;
  const crumbs=$("#crumbs");crumbs.replaceChildren();crumbs.hidden=!nested;
  if(!active)return;
  if(nested){
    const box=$("#catalog");box.replaceChildren();
    const row=rows.find(r=>r.course.id===cid), course=row?.course;
    const note=course?.notes.find(n=>n.id===nid);
    routeLink(crumbs,t("全部笔记","All notes"),"#notes").onclick=()=>{query.value="";termFilter.value="";subjectFilter="all"};
    if(!course || (nid && !note)){
      add(box,"p",t("找不到这份资料。","This resource is unavailable."),"empty");return;
    }
    const subject=add(crumbs,"button",words(row.subject.name));
    subject.onclick=()=>{query.value="";termFilter.value="";subjectFilter=row.subject.id;location.hash="notes"};
    if(nid)routeLink(crumbs,words(course.title),"#notes/"+cid);
    $("#title").textContent=words((note||course).title);
    document.title=$("#title").textContent+" · Zephyr";
    if(!note)coursePage(box,course);
    else{
      paper(box,course,note,true);
      if(mode==="read"&&note.pdf){
        if(currentNote!==note)readPDF(note);
        else $("#filename").textContent=words(note.title);
      }
    }
    return;
  }
  query.placeholder=t("搜索课程、标题或知识点","Search notes…");
  hint(query,t("搜索课程、标题或知识点","Search courses, titles or topics"));
  hint(termFilter,t("选择学期","Filter by semester"));
  const saved=termFilter.value;termFilter.replaceChildren();
  add(termFilter,"option",t("全部学期","All semesters")).value="";
  for(const term of new Set(rows.map(r=>r.course.term)))add(termFilter,"option",semester(term)).value=term;
  termFilter.value=saved;
  query.oninput=termFilter.onchange=()=>{closePDF();catalog()};
  $("#reset-search").textContent=t("清除筛选","Clear filters");
  $("#reset-search").onclick=()=>{query.value="";termFilter.value="";subjectFilter="all";closePDF();notes();query.focus()};
  const filters=$("#subjects");filters.setAttribute("aria-label",t("按学科筛选","Filter by subject"));
  filters.replaceChildren();
  for(const subject of [{id:"all",name:t("全部","All")},...data.subjects]){
    const b=add(filters,"button",words(subject.name));
    b.setAttribute("aria-pressed",String(subject.id===subjectFilter));b.setAttribute("aria-controls","catalog");
    b.onclick=()=>{subjectFilter=subject.id;closePDF();notes();$("#subjects [aria-pressed=true]").focus({preventScroll:true})};
  }
  catalog();
}
Object.assign(icons,{
  right:'<path d="m9 5 7 7-7 7"/>',share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m-6 6 6 4"/>',
  topic:'<path d="M12 2 2 8l10 6 10-6zM2 12l10 6 10-6M2 16l10 6 10-6"/>',
  pen:'<path d="M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4M13 21h8"/>'
});

// Read the deployed site's timestamp, never the visitor's current clock.
let publishedAt;
async function loadPublishedAt() {
  try {
    let raw;
    if(location.protocol==="file:")raw=document.lastModified;
    else {
      const res=await fetch("index.html",{method:"HEAD"});
      if(res.ok)raw=res.headers.get("Last-Modified");
    }
    if(!raw || !Number.isFinite(Date.parse(raw)))return;
    publishedAt=new Date(raw);
    showPublishedAt();
  } catch {} // No date is better than an invented one when offline.
}
function showPublishedAt() {
  if(!publishedAt)return;
  const box=$("#updated");
  const timeZone="Asia/Shanghai";
  const format=new Intl.DateTimeFormat(root.lang,{timeZone,dateStyle:"long"});
  box.textContent=t("网站更新于 ","Site updated ");
  const date=add(box,"time",format.format(publishedAt));
  date.dateTime=publishedAt.toLocaleDateString("sv-SE",{timeZone});
  box.hidden=false;
}
function render() {
  apply();
  const hash=location.hash.slice(1);
  const route=hash.startsWith("notes/")?"notes":Object.hasOwn(names,hash)?hash:"home";
  $("#links").replaceChildren();
  const isHome=route==="home";
  $("#choose").hidden=route!=="notes";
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
  settings();home();projects();thoughts();notes();showPublishedAt();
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
    scrollHome();
  }
});
function scrollHome() {
  window.scrollTo(0,0);
  $("#pages").scrollTo(0,0);
}
function navigate() {
  closePDF();
  render();
  if(currentNote)return;
  const key=location.hash.slice(1);
  if(Object.hasOwn(sections,key) && document.getElementById(key))document.getElementById(key).scrollIntoView();
  else scrollHome();
}
window.addEventListener("hashchange",navigate);
navigate();
loadPublishedAt();
