// Parametric ink drawing. Each fan interpolates between two cubic Bézier splines.
(() => {
  const mount = document.querySelector("#flight");
  const ns = "http://www.w3.org/2000/svg";
  function node(parent, tag, attrs) {
    const el = document.createElementNS(ns,tag);
    for (const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
    parent.append(el);
    return el;
  }
  const svg=node(mount,"svg",{viewBox:"0 0 840 280",focusable:"false"});
  const defs=node(svg,"defs",{});
  function fade(id,stops) {
    const grad=node(defs,"linearGradient",{id});
    for(const [offset,opacity] of stops)node(grad,"stop",{offset,"stop-color":"currentColor","stop-opacity":opacity});
  }
  fade("slipstream",[[0,0],[.16,.24],[.62,.67],[1,.08]]);
  fade("plumage",[[0,.05],[.65,.35],[1,.95]]);
  const path=(parent,d,attrs={})=>node(parent,"path",{d,...attrs});
  const group=(parent,attrs={})=>node(parent,"g",attrs);
  const paper=group(svg,{opacity:.39,"stroke-width":.8});
  node(paper,"circle",{cx:510,cy:137,r:125,"stroke-dasharray":"2 5"});
  node(paper,"circle",{cx:510,cy:137,r:99,opacity:.49});
  path(paper,"M301 230L767 23M510 2V275M235 137H791",{"stroke-dasharray":"3 6",opacity:.68});
  for(const [x,y] of [[160,86],[310,68],[702,173],[760,74],[399,235],[257,196]]) {
    path(paper,`M${x-4} ${y}h8m-4 -4v8`);
  }
  for(const [x,y] of [[510,12],[510,262],[385,137],[635,137],[737,36],[310,226]]) {
    node(paper,"circle",{cx:x,cy:y,r:2,fill:"currentColor"});
  }
  const wind=group(svg,{stroke:"url(#slipstream)","stroke-width":.68});
  const bird=group(svg,{"stroke-width":.9});
  const shape=(a)=>"M"+a.slice(0,2).join(" ")+"C"+a.slice(2).join(" ");
  function fan(layer,a,b,count,width,opacity,bend=0) {
    const g=group(layer,{"stroke-width":width,opacity});
    for(let i=0;i<=count;i++) {
      const t=i/count;
      const v=a.map((x,k)=>+(x+(b[k]-x)*t+(k===5?bend*Math.sin(Math.PI*t):0)).toFixed(2));
      path(g,shape(v),{pathLength:1,class:"traced"});
    }
  }
  fan(wind,[-5,82,176,253,242,231,359,187,456,150,533,141,583,131],
    [-5,190,135,1,258,284,385,199,480,148,498,111,577,114],21,.76,.78,26);
  fan(wind,[2,140,169,197,270,28,422,150,535,236,685,210,840,93],
    [2,163,206,277,304,32,427,156,529,260,697,186,840,119],9,.65,.47,-17);
  // Far wing, swept under the body.
  fan(bird,[556,126,619,153,625,201,539,267],
    [493,158,564,157,564,209,539,267],25,.9,.83,14);
  fan(bird,[523,156,581,169,575,222,539,267],
    [488,159,557,163,550,196,520,235],9,.83,.68);
  // The forked tail trails away into the family of wave curves.
  fan(bird,[540,122,408,189,415,165,243,170],
    [509,149,384,181,419,198,243,170],14,.87,.95,6);
  fan(bird,[536,142,421,179,419,221,294,262],
    [495,137,444,165,385,246,294,262],13,.86,.94,8);
  // Tapered back, head, beak and breast.
  const shell="M400 185C467 152 494 125 568 106C594 99 597 75 626 85L652 83L627 95C609 118 594 138 556 148C499 164 474 155 400 185Z";
  path(bird,shell,{fill:"var(--bg)"});
  path(bird,shell,{fill:"url(#plumage)",stroke:"none"});
  fan(bird,[415,179,502,120,570,114,603,91],
    [412,180,489,140,559,181,622,98],21,.78,.9,6);
  path(bird,"M573 111C602 97 612 81 627 91L651 83M515 153Q601 145 625 95",{"stroke-width":1.5});
  node(bird,"circle",{cx:617,cy:90,r:2.45,fill:"var(--bg)",stroke:"none"});
  node(bird,"circle",{cx:617.5,cy:90,r:1.2,fill:"currentColor",stroke:"none"});
  // Upper wing. The long outer pinions converge at the shoulder.
  const wing="M577 117C525 35 445 6 308 23C421 28 452 107 490 135Q539 149 577 117Z";
  path(bird,wing,{fill:"var(--bg)"});
  path(bird,wing,{fill:"url(#plumage)",opacity:.46});
  fan(bird,[308,23,445,6,525,35,577,117],
    [308,23,421,28,452,107,490,135],31,1,.96,-7);
  fan(bird,[329,29,445,40,438,122,530,127],
    [403,88,450,103,457,150,542,134],14,.88,.84,6);
  fan(bird,[340,28,449,18,481,109,557,120],
    [420,97,476,131,504,147,571,110],10,.65,.7,15);
  path(bird,"M368 26Q491 30 546 115M389 56Q430 70 477 121M438 108Q485 153 532 136",{"stroke-width":1.3});
  // A single drawing pass, never repeated on tab or locale changes.
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  if(!reduce.matches && !document.querySelector("#view-home").hidden && svg.animate) {
    wind.animate([{opacity:0},{opacity:1}],{duration:650,easing:"ease-out"});
    bird.animate([{opacity:0},{opacity:1}],{duration:900,easing:"ease-in"});
    for(const line of svg.querySelectorAll(".traced")) {
      const isWind=wind.contains(line);
      const sign=!isWind && line.getPointAtLength(0).x>line.getPointAtLength(line.getTotalLength()).x?-1:1;
      line.animate([{strokeDasharray:"1 1",strokeDashoffset:String(sign)},{strokeDasharray:"1 1",strokeDashoffset:"0"}],
        {duration:isWind?1050:1260,delay:isWind?0:260,fill:"backwards",easing:"cubic-bezier(.32,0,.21,1)"});
    }
  }
})();
