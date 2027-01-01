// The whiskers pass through a polar rose and a phase-shifted family of sine waves.
(() => {
  const sky=document.querySelector("#sky");
  const painting=sky.querySelector("#scroll-painting");
  const image=sky.querySelector(".dragon");
  const lines=sky.querySelector(".waves");
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  if(!motion.matches && painting.animate)sky.classList.add("pending");
  function draw(tag,attrs,parent=lines) {
    const el=document.createElementNS(lines.namespaceURI,tag);
    for (const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    parent.append(el);
    return el;
  }
  function curve(fn,steps=300) {
    const path=[];
    for(let i=0;i<=steps;i++) {
      const [x,y]=fn(i/steps);
      path.push((i?"L":"M")+x.toFixed(2)+" "+y.toFixed(2));
    }
    return path.join("");
  }
  const {PI,sin,cos}=Math;
  const pearl=draw("g",{transform:"translate(975 189) rotate(-18)"});
  for(const r of [36,46,65])draw("circle",{r,"stroke-dasharray":r===36?"none":"2 5",opacity:r===36?.62:.45},pearl);
  for(let j=0;j<6;j++) {
    const d=curve(t=>{
      const a=t*2*PI, r=(32-1.25*j)*cos(4*a);
      return [r*cos(a),r*sin(a)];
    });
    draw("path",{d,opacity:.52,"stroke-width":.82},pearl);
  }
  draw("circle",{cx:46,cy:0,r:2.5,fill:"currentColor"},pearl);
  draw("circle",{cx:-65,cy:0,r:2,fill:"currentColor"},pearl);
  for(let j=0;j<5;j++){
    const d=curve(t=>{
      const x=966*t;
      return [x,100+88*t**5+sin(6*PI*t+.17*j)*(45-4*j)*sin(PI*t)];
    });
    draw("path",{d,"stroke-width":.8,opacity:.44-j*.045});
  }
  // Render two small, feathered cloud banks once. Only transforms and opacity animate.
  if(motion.matches || !painting.animate)return;
  function cloud(side){
    const canvas=document.createElement("canvas");
    const w=canvas.width=432,h=canvas.height=272;
    const ctx=canvas.getContext("2d");
    if(!ctx)return null;
    const rgba=ctx.createImageData(w,h);
    const dark=document.documentElement.dataset.theme==="dark";
    const ink=dark?[19,32,48]:[251,253,255];
    const tint=dark?[55,80,110]:[188,216,242];
    let seed=side===1?179:109;
    const grid=Float32Array.from({length:128*128},()=>((seed=seed*16807%2147483647)/2147483647));
    const smooth=t=>t*t*(3-2*t);
    const mix=(a,b,t)=>a+(b-a)*t;
    const noise=(x,y)=>{
      const k=(y|0)*128+(x|0),u=smooth(x%1),v=smooth(y%1);
      return mix(mix(grid[k],grid[k+1],u),mix(grid[k+128],grid[k+129],u),v);
    };
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=x/w,v=y/h;
      let f=0;
      for(let i=0;i<5;i++)f+=noise(4*u*2**i,7*v*2**i)/2**(1+i);
      const depth=.5+(u-.5)*side;
      const a=smooth(Math.max(0,Math.min(1,(depth+f*.64-.39)*2.95)));
      const blend=Math.max(0,Math.min(1,(f-.33)*1.65));
      const k=4*(y*w+x);
      for(let c=0;c<3;c++)rgba.data[k+c]=mix(ink[c],tint[c],blend);
      const fringe=smooth(Math.min(1,depth*6,(1-v)*6));
      rgba.data[k+3]=a*fringe*255;
    }
    ctx.putImageData(rgba,0,0);
    sky.append(canvas);
    return canvas;
  }
  async function reveal(){
    const started=performance.now();
    try {await image.decode()}catch{return}finally{sky.classList.remove("pending")}
    if(motion.matches || performance.now()-started>2000)return;
    const duration=1020;
    const animations=[];
    for(const side of [-1,1]){
      const veil=cloud(side);
      if(!veil)continue;
      const animation=veil.animate([
        {transform:"translate3d(0,0,0)",opacity:.97},
        {transform:"translate3d("+side*13+"%,0,0)",opacity:.74,offset:.34},
        {transform:"translate3d("+side*48+"%,-6%,0)",opacity:0}
      ],{duration,easing:"cubic-bezier(.3,0,.28,1)"});
      animation.onfinish=animation.oncancel=()=>veil.remove();
      animations.push(animation);
    }
    const opacity=getComputedStyle(painting).opacity;
    animations.push(painting.animate([{opacity:.04},{opacity}],{duration:860,easing:"ease-out"}));
    motion.addEventListener("change",()=>animations.forEach(a=>a.cancel()),{once:true});
  }
  reveal();
})();
