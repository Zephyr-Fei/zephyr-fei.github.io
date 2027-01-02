"use strict";

// All reports remain in the visitor's browser until they send their own email.
function reportError(course,note,page,total){
  const dialog=$("#correction"), form=$("#report-form");
  const num=$("#report-page"), detail=$("#report-text"), message=$("#report-status");
  const title=words(course.title)+" · "+words(note.title);
  const address=data.email;
  form.reset();message.textContent="";detail.setCustomValidity("");
  num.max=total||parseInt(note.status?.zh,10)||100000;
  num.value=page||"";
  $("#correction-heading").textContent=t("笔记勘误","Report an error");
  $("#report-title").textContent=title;
  $("#report-page-label").textContent=t("PDF 页码（选填）","PDF page (optional)");
  $("#report-text-label").textContent=t("问题与修改建议","Error and suggested correction");
  detail.placeholder=t("请指出题号或原文，并说明哪里需要修改。","Include the question or passage and what should change.");
  $("#report-help").textContent=t("将打开邮件草稿，请确认后发送给 ","Review the email draft and send it to ")+address+
    t("。反馈由我审核，不会自动公开。"," for review. Nothing is posted publicly.");
  $("#copy-report").textContent=t("复制反馈","Copy report");
  $("#send-report").textContent=t("打开邮件草稿","Open email draft");
  hint($("#cancel-report"),t("关闭","Close"));
  $("#cancel-report").onclick=()=>dialog.close();
  const draft=()=>{
    detail.setCustomValidity(detail.value.trim()?"":t("请填写问题描述","Please describe the error."));
    if(!form.reportValidity())return null;
    const subject=t("笔记勘误 · ","Correction · ")+title.replace(/[\r\n]+/g," ");
    const url=new URL("#notes/"+course.id+"/"+note.id,location.href);
    const lines=[title,num.value?t("PDF 第 "+num.value+" 页","PDF page "+num.value):"",
      location.protocol==="https:"?url.href:""].filter(Boolean);
    return {subject,body:lines.join("\r\n")+"\r\n\r\n"+detail.value.trim()};
  };
  detail.oninput=()=>{detail.setCustomValidity("");message.textContent=""};
  num.oninput=()=>message.textContent="";
  form.onsubmit=event=>{
    event.preventDefault();const item=draft();if(!item)return;
    message.textContent=t("请在邮件应用中点发送。若未打开，请复制反馈后自行发邮件。","Send the draft in your mail app. If it didn’t open, copy the report and email it manually.");
    location.href="mailto:"+address+"?subject="+encodeURIComponent(item.subject)+"&body="+encodeURIComponent(item.body);
  };
  $("#copy-report").onclick=async()=>{
    const item=draft();if(!item)return;
    const text=item.subject+"\r\n\r\n"+item.body;
    try{
      await navigator.clipboard.writeText(text);
      message.textContent=t("已复制。请粘贴到邮件中，发送给 ","Copied. Paste into your mail app and send to ")+address;
    }catch{window.prompt(t("复制下方内容","Copy this report"),text)}
  };
  dialog.showModal();
  (page?detail:num).focus();
}

window.ZReader=(()=>{
  const $=selector=>document.querySelector(selector);
  let session=null;
  const box=$("#reader"),outline=$("#book-index"),sheet=$("#sheet"),pageField=$("#page-no");
  const narrow=matchMedia("(max-width: 850px)");
  const toggle=$("#toc-toggle"),full=$("#full");
  function drawer(visible){
    outline.hidden=!visible;
    $("#toc-shade").hidden=!visible||!narrow.matches;
    toggle.setAttribute("aria-expanded",String(visible));
    if(visible){
      $("#chapters [aria-current]")?.scrollIntoView({block:"nearest"});
      if(narrow.matches)$("#toc-close").focus();
    }
  }
  function fullscreenLabel(){
    const on=!!document.fullscreenElement||box.classList.contains("focus-mode");
    full.setAttribute("aria-pressed",String(on));
    hint(full,on?t("退出全屏","Exit full screen"):t("全屏阅读","Full screen"));
    full.querySelector("path").setAttribute("d",on?
      "M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5":"M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5");
  }
  function labels(){
    for(const [key,zh,en] of [
      ["dismiss","返回笔记","Back to notes"],["external","打开原始 PDF","Open original PDF"],
      ["toc-toggle","目录","Contents"],["toc-close","关闭目录","Close contents"],["toc-shade","关闭目录","Close contents"],
      ["prev","上一页","Previous page"],["next","下一页","Next page"],["page-no","跳转页码","Page number"],
      ["plus","放大","Zoom in"],["minus","缩小","Zoom out"],["fit","适合宽度","Fit width"]
    ])hint($("#"+key),t(zh,en));
    $("#report").textContent=t("勘误","Report");
    $("#toc-toggle span").textContent=$(".index-heading strong").textContent=t("目录","Contents");
    fullscreenLabel();
  }
  function update(page){
    const s=session;if(!s)return;
    s.page=page;
    if(document.activeElement!==pageField)pageField.value=page;
    $("#prev").disabled=page<=1;$("#next").disabled=page>=s.total;
    $(".meter div").style.width=(100*page/s.total)+"%";
    const active=(s.chapters.findLast(c=>c.num===page && (c.top==null ||
      (s.anchor===page && c.top>=s.top-15))) || s.chapters.find(c=>c.num===page) ||
      s.chapters.findLast(c=>c.num<page))?.button;
    if(active!==s.current){
      s.current?.removeAttribute("aria-current");s.current=active;
      active?.setAttribute("aria-current","location");
      if(!outline.hidden && !outline.matches(":hover"))active?.scrollIntoView({block:"nearest"});
    }
  }
  function buildContents(items){
    const s=session,parent=$("#chapters");parent.replaceChildren();
    s.chapters=[];
    if(!items.length){
      items=Array.from({length:s.total},(_,i)=>({title:t("第 "+(i+1)+" 页","Page "+(i+1)),num:i+1,depth:0}));
    }
    for(const item of items){
      const button=add(parent,"button");
      button.style.setProperty("--level",Math.min(item.depth,4));
      add(button,"span",item.title);add(button,"small",item.num);
      button.onclick=()=>{
        if(narrow.matches)drawer(false);
        s.api.jump(item);
        s.frame.focus();
      };
      s.chapters.push({...item,button});
    }
    update(s.page);
  }
  function status(message){
    const el=$("#book-status");el.hidden=!message;el.textContent=message;
  }
  function exit(){
    const s=session;if(!s)return;
    s.api?.save();session=null;
    clearTimeout(s.timer);clearTimeout(s.notice);
    if($("#correction").open)$("#correction").close();
    if(document.fullscreenElement && s.ownsFullscreen)document.exitFullscreen().catch(()=>{});
    s.frame.remove();box.hidden=true;box.classList.remove("focus-mode");
    document.body.classList.remove("reading");
    $(".layout").inert=false;
    $("#external").removeAttribute("href");$("#filename").textContent="";
    $("#chapters").replaceChildren();
    if(s.file)URL.revokeObjectURL(s.url);
    $("#report").onclick=null;
    if(s.focus?.isConnected)s.focus.focus({preventScroll:true});
  }
  function open(note,file,url,course){
    exit();labels();
    const frame=document.createElement("iframe");frame.id="pdf";
    frame.title=t("PDF 阅读器","PDF reader");
    const s=session={frame,file,url,focus:document.activeElement,page:1,total:1,chapters:[]};
    const key=file?null:"zephyr:progress:"+course.id+":"+note.id;
    $("#filename").textContent=words(note.title);$("#filename").title=words(note.title);
    $("#external").href=url;
    $("#report").hidden=!course||!data.email;
    $("#report").onclick=()=>reportError(course,note,s.api?s.page:null,s.api?s.total:null);
    $(".layout").inert=true;box.hidden=false;
    document.body.classList.add("reading");
    $("#dismiss").focus({preventScroll:true});
    drawer(!narrow.matches);
    $("#resume").hidden=true;
    status(t("正在载入 PDF…","Loading PDF…"));
    $(".meter div").style.width="0";pageField.value="1";$("#total").textContent="/ –";$("#fit").textContent="–";
    for(const el of $(".read-bar").querySelectorAll("button,input"))el.disabled=true;
    s.fail=()=>{
      if(session!==s)return;
      clearTimeout(s.timer);
      drawer(false);
      status(t("无法显示这份文档。","This document could not be displayed."));
      link($("#book-status"),t("打开原始 PDF","Open original PDF"),url);
    };
    s.timer=setTimeout(s.fail,35000);
    s.options={
      url,key,lang:root.lang, fail:s.fail, keyboard,close:closePDF,
      ready(api,count){
        if(session!==s)return;
        s.api=api;s.total=count;
        $("#total").textContent="/ "+count;
        for(const el of $(".read-bar").querySelectorAll("button,input"))el.disabled=false;
        update(s.page);
      },
      rendered(){
        if(session!==s)return;
        clearTimeout(s.timer);status("");
      },
      resumed(page){
        if(session!==s)return;
        const toast=$("#resume");toast.hidden=false;
        toast.textContent=t("已续读至第 "+page+" 页","Resumed on page "+page);
        add(toast,"button",t("回到首页","Start over")).onclick=()=>{toast.hidden=true;s.api.go(1)};
        s.notice=setTimeout(()=>toast.hidden=true,4200);
      },
      page:n=>{if(session===s)update(n)},
      position:(anchor,top)=>{
        if(session!==s)return;
        s.anchor=anchor;s.top=top;
        if(s.chapters.length)update(s.page);
      },
      scale:n=>{if(session===s)$("#fit").textContent=Math.round(n*100)+"%"},
      contents:items=>{if(session===s)buildContents(items)}
    };
    frame.src="assets/reader.html?v=1";
    sheet.append(frame);
  }
  function connect(win){
    if(!session||win!==session.frame.contentWindow)return null;
    return session.options;
  }
  function keyboard(e){
    if(!session||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||$("#correction").open||e.target?.matches?.("input,textarea"))return;
    if(e.key==="Escape"){
      if(box.classList.contains("focus-mode")){box.classList.remove("focus-mode");fullscreenLabel()}
      else if(narrow.matches&&!outline.hidden)drawer(false);
      else if(!document.fullscreenElement)closePDF();
      e.preventDefault();return;
    }
    if(!session.api)return;
    const id={ArrowLeft:"prev",ArrowRight:"next",PageUp:"prev",PageDown:"next","+":"plus","=":"plus","-":"minus","0":"fit"}[e.key];
    if(typeof id==="string"){e.preventDefault();$("#"+id).click()}
  }
  document.addEventListener("keydown",keyboard);
  window.addEventListener("pagehide",()=>session?.api?.save());
  document.addEventListener("fullscreenchange",fullscreenLabel);
  narrow.addEventListener("change",()=>{if(session)drawer(!narrow.matches)});
  toggle.onclick=()=>drawer(outline.hidden);
  $("#toc-close").onclick=$("#toc-shade").onclick=()=>{drawer(false);toggle.focus()};
  $("#prev").onclick=()=>session?.api?.go(session.page-1);
  $("#next").onclick=()=>session?.api?.go(session.page+1);
  $("#plus").onclick=()=>session?.api?.zoom(1);
  $("#minus").onclick=()=>session?.api?.zoom(-1);
  $("#fit").onclick=()=>session?.api?.fit();
  pageField.onfocus=()=>pageField.select();
  pageField.onkeydown=e=>{
    if(e.key==="Escape"){pageField.value=session.page;pageField.blur()}
    if(e.key==="Enter")pageField.blur();
  };
  pageField.onblur=()=>{
    if(!session?.api)return;
    const n=Number(pageField.value);
    if(Number.isInteger(n)&&n>0&&n<=session.total&&n!==session.page)session.api.go(n);
    else pageField.value=session.page;
  };
  full.onclick=async()=>{
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(root.requestFullscreen && document.fullscreenEnabled){
      try{session.ownsFullscreen=true;await root.requestFullscreen();return}catch{}
    }
    box.classList.toggle("focus-mode");fullscreenLabel();
  };
  return {open,exit,connect};
})();
