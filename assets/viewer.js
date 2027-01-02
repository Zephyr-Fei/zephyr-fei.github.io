"use strict";
(async()=>{
  const host=window.parent.ZReader?.connect(window);
  if(!host)return;
  try{
    document.documentElement.lang=host.lang;
    const lib=new URL("../vendor/pdfjs/",location.href);
    const asset=path=>new URL(path,lib).href;
    const pdfjs=await import(asset("pdf.min.js"));
    const {EventBus,PDFViewer,PDFLinkService,LinkTarget}=await import(asset("pdf_viewer.js"));
    pdfjs.GlobalWorkerOptions.workerSrc=asset("pdf.worker.min.js");
    const bus=new EventBus(),container=document.getElementById("viewport");
    const links=new PDFLinkService({eventBus:bus,externalLinkTarget:LinkTarget.BLANK,
      externalLinkRel:"noopener noreferrer nofollow",ignoreDestinationZoom:true});
    const mobile=matchMedia("(max-width: 620px)");
    const viewer=new PDFViewer({container,eventBus:bus,linkService:links,removePageBorders:true,
      annotationMode:pdfjs.AnnotationMode.ENABLE,enableAutoLinking:false,
      maxCanvasPixels:mobile.matches?5500000:13500000});
    links.setViewer(viewer);
    const task=pdfjs.getDocument({url:host.url,cMapUrl:asset("cmaps/"),cMapPacked:true,
      standardFontDataUrl:asset("standard_fonts/"),wasmUrl:asset("wasm/"),iccUrl:asset("iccs/"),
      enableXfa:false,isEvalSupported:false});
    const doc=await task.promise;
    let ready=false,position=null,timer=null,atWidth=true,lastWidth=container.clientWidth;
    const key=host.key;
    const pageCount=doc.numPages;
    const valid=n=>Number.isInteger(n)&&n>=1&&n<=pageCount;
    function save(){
      clearTimeout(timer);
      if(!key || !position)return;
      try{localStorage.setItem(key,JSON.stringify(position))}catch{}
    }
    const go=n=>{
      if(!valid(n))return;
      viewer.scrollPageIntoView({pageNumber:n});viewer.update();
    };
    function fit(){
      atWidth=true;
      viewer.currentScaleValue="page-width";
      viewer.update();
    }
    function zoom(step){
      atWidth=false;
      viewer.updateScale({steps:step,drawingDelay:120});
    }
    function jump(item){
      if(item.dest)links.goToDestination(item.dest).then(()=>{
        if(item.top!=null)container.scrollBy(0,-12);
        viewer.update();
      }).catch(()=>go(item.num));
      else go(item.num);
    }
    function restore(){
      let saved;
      try{if(key)saved=JSON.parse(localStorage.getItem(key))}catch{}
      fit();
      if(saved && valid(saved.page)){
        const n=saved.page;
        if(Number.isFinite(saved.top)&&saved.top>=0&&saved.page===saved.anchor){
          viewer.scrollPageIntoView({pageNumber:n,destArray:[null,{name:"XYZ"},0,saved.top,null],ignoreDestinationZoom:true});
        }else go(n);
        if(n>1)host.resumed(n);
      }
      ready=true;viewer.update();host.page(viewer.currentPageNumber);host.scale(viewer.currentScale);
    }
    bus.on("pagesinit",()=>{
      host.ready({go,zoom,fit,save,jump},pageCount);
      restore();
    });
    bus.on("pagerendered",e=>{if(e.error)host.fail();else host.rendered()});
    bus.on("pagechanging",e=>{if(ready)host.page(e.pageNumber)});
    bus.on("scalechanging",e=>host.scale(e.scale));
    bus.on("updateviewarea",({location:loc})=>{
      if(!ready || !loc)return;
      host.position(loc.pageNumber,loc.top);
      if(!key)return;
      position={page:viewer.currentPageNumber,anchor:loc.pageNumber,top:loc.top};
      clearTimeout(timer);timer=setTimeout(save,240);
    });
    window.addEventListener("pagehide",save);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)save()});
    document.addEventListener("keydown",host.keyboard);
    new ResizeObserver(()=>{
      if(lastWidth===container.clientWidth)return;
      lastWidth=container.clientWidth;
      if(ready && atWidth && lastWidth)requestAnimationFrame(fit);
    }).observe(container);
    let pinch=0;
    function distance(touches){
      return Math.hypot(touches[1].clientX-touches[0].clientX,touches[1].clientY-touches[0].clientY);
    }
    container.addEventListener("touchstart",e=>{
      if(e.touches.length===2){pinch=distance(e.touches);e.preventDefault()}
    },{passive:false});
    container.addEventListener("touchmove",e=>{
      if(!ready||!pinch||e.touches.length!==2)return;
      e.preventDefault();
      const now=distance(e.touches);
      if(Math.abs(now-pinch)<3)return;
      const [a,b]=e.touches;atWidth=false;
      viewer.updateScale({scaleFactor:now/pinch,drawingDelay:150,origin:[(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2]});
      pinch=now;
    },{passive:false});
    container.addEventListener("touchend",()=>pinch=0);
    links.setDocument(doc);viewer.setDocument(doc);
    async function outline(nodes,depth=0){
      const entries=[];
      for(const node of nodes||[]){
        try{
          const dest=typeof node.dest==="string"?await doc.getDestination(node.dest):node.dest;
          if(dest?.length){
            const index=typeof dest[0]==="number"?dest[0]:await doc.getPageIndex(dest[0]);
            const top=dest[1]?.name==="XYZ"?dest[3]:dest[1]?.name==="FitH"?dest[2]:null;
            if(valid(index+1))entries.push({title:node.title,num:index+1,dest,depth,top});
          }
        }catch{} // A malformed bookmark should not block the rest of the outline.
        if(node.items?.length)entries.push(...await outline(node.items,depth+1));
      }
      return entries;
    }
    doc.getOutline().then(nodes=>outline(nodes)).then(host.contents).catch(()=>host.contents([]));
  }catch(error){
    console.error("PDF reader",error.name,error.message);
    host.fail();
  }
})();
