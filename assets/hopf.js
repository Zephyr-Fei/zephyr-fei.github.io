(() => {
  "use strict";
  const {sin, cos, tan, PI} = Math, tau = 2 * PI;
  const root = document.documentElement;
  const sky = document.getElementById("sky");
  const intro = document.getElementById("intro");
  const canvas = intro.querySelector("canvas");
  const welcome = intro.querySelector("#welcome");
  const labels = intro.querySelectorAll(".notation span");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const blend = (a, b, t) => a + (b - a) * t;
  function ease(t, a, b) {
    const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return u * u * (3 - 2 * u);
  }

  // Orthographic view of the stereographic image of the U(1) orbit
  // (cos(a) exp(it), sin(a) exp(i(t+phi))). Reparametrize by arc length.
  function circle(a, phi, elevation, tilt) {
    const sa = sin(phi), ca = cos(phi), ce = cos(elevation), se = sin(elevation);
    const ct = cos(tilt), st = sin(tilt), r = 1 / cos(a), h = tan(a);
    return t => {
      const u = h + r * sin(t), v = cos(t);
      const x = ca * v + sa * u, y = ca * u - sa * v, z = h * v;
      const w = y * ce - z * se;
      return [x * ct - w * st, x * st + w * ct, y * se + z * ce];
    };
  }

  function drawing(selector, count, steps, point) {
    let d = "";
    for (let i = 0; i < count; ++i) {
      for (let j = 0; j <= steps; ++j) {
        const [x, y] = point(i, j / steps);
        d += (j ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2);
      }
    }
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    sky.querySelector(selector).append(path);
  }
  const orbits = Array.from({length: 9}, (_, k) => circle(.64, 1.13 + tau*k/19, .58, -.32));
  drawing(".orbits", 9, 100, (k, u) => {
    const [x, y] = orbits[k](tau * u);
    return [159 + 91*x, 90 + 91*y];
  });
  // Both rulings of a hyperbolic paraboloid.
  drawing(".saddle", 42, 1, (i, u) => {
    let x = (i % 21) / 10 - 1, y = 2*u - 1;
    if (i >= 21) [x,y] = [y,x];
    return [150 + 72*x - 69*y, 126 + 28*x + 33*y + 67*x*y];
  });
  drawing(".rose", 5, 390, (i, u) => {
    const t = u*PI, r = 144*cos(5*t + i*.17);
    return [150 + r*cos(t), 113 + .62*r*sin(t) - .21*r*cos(t)];
  });

  let raf, done = false;
  function finish() {
    done = true;
    cancelAnimationFrame(raf);
    clearTimeout(window.introTimeout);
    root.classList.remove("arriving");
    intro.remove();
    document.removeEventListener("keydown", skip);
    document.removeEventListener("visibilitychange", finish);
    window.removeEventListener("hashchange", finish);
    reduced.removeEventListener("change", finish);
  }
  function skip(e) {
    if (["Escape", "Enter", " ", "Tab"].includes(e.key)) finish();
  }
  if (!root.classList.contains("arriving") || reduced.matches) return finish();
  clearTimeout(window.introTimeout);
  // Keep the drawing and the reading pause on separate clocks (seconds).
  const drawingScale = 1.10;
  const greetingIn = 2.25, greetingReady = 2.55;
  const fadeOut = greetingReady + 1.25, end = fadeOut + .4;
  window.introTimeout = setTimeout(finish, end * 1000 + 450);
  const ctx = canvas.getContext("2d");
  if (!ctx) return finish();
  intro.addEventListener("click", finish);
  document.addEventListener("keydown", skip);
  document.addEventListener("visibilitychange", finish);
  window.addEventListener("hashchange", finish);
  reduced.addEventListener("change", finish);
  const dark = root.dataset.theme === "dark";
  welcome.textContent = root.lang === "zh-CN" ? "欢迎来到 Zephyr 的个人空间～" : "Welcome to Zephyr’s little corner of the world.";
  const order = [0,9,18,10,1,8,17,11,2,7,16,12,3,6,15,13,4,5,14];
  const levels = 28;
  const pixels = Math.ceil(canvas.clientWidth * Math.min(2.5, Math.max(1.5, devicePixelRatio)));
  canvas.width = canvas.height = pixels;
  ctx.setTransform(pixels/450,0,0,pixels/450,pixels/2,pixels/2);
  ctx.lineJoin = ctx.lineCap = "round";

  function render(t) {
    const tip = ease(t, .32, .92), open = ease(t, .39, .79), unfold = ease(t, .91, 1.77);
    const a = .78 - .14*unfold, phase = PI/2 - .55*tip + .32*ease(t, .95, 2.32);
    const elev = .78 - .3*tip + .12*unfold, tilt = -.24*tip - .14*ease(t, .9, 2.27);
    const size = 100 - 19*open + 14*unfold;
    const dx = sin(phase)*tan(a), dy = cos(phase)*tan(a)*cos(elev);
    const cx = (dx*cos(tilt) - dy*sin(tilt))*(1-open);
    const cy = (dx*sin(tilt) + dy*cos(tilt))*(1-open);
    const bins = Array.from({length: levels}, () => []);
    const trace = ease(t, 0, .51);
    let dot;
    for (let i = 0; i < order.length; ++i) {
      const k = order[i];
      const start = i === 1 ? .47 : .94 + (i-2)*.035;
      const alpha = i ? ease(t, start, start+(i===1 ? .38 : .29)) : 1;
      if (!alpha) continue;
      const project = circle(a, phase + tau*k/19, elev, tilt);
      let previous, path, lastBin;
      const length = !i ? trace : i===1 ? ease(t,.47,.93) : 1;
      const steps = Math.ceil(152*length) || 1;
      for (let j = 0; j <= steps; ++j) {
        const [x,y,z] = project((i === 1 ? 3.75 : .32) + tau*length*j/steps);
        const X = (x-cx)*size, Y = (y-cy)*size;
        if (j) {
          // Paint near arcs over far arcs, leaving a hairline at crossings.
          const depth = Math.max(0,Math.min(.999, .5 + (z+previous.z)/8));
          const bin = Math.floor(depth*levels);
          if (lastBin !== bin) {
            path = new Path2D();
            path.moveTo(previous.x, previous.y);
            bins[bin].push({path,k,alpha});
            lastBin = bin;
          }
          path.lineTo(X,Y);
        }
        previous = {x:X, y:Y, z};
      }
      if (!i) dot = previous;
    }
    ctx.clearRect(-225,-225,450,450);
    bins.forEach((arcs,b) => {
      const depth = (b+.5)/levels;
      const width = (5.1-1.28*unfold)*(.76+.32*depth);
      ctx.lineWidth = width+2.1;
      ctx.strokeStyle = dark ? "#152b43" : "#f9fcff";
      ctx.lineCap = "butt";
      for (const arc of arcs) {
        ctx.globalAlpha = arc.alpha;
        ctx.stroke(arc.path);
      }
      ctx.lineCap = "round";
      ctx.lineWidth = width;
      for (const {path,k,alpha} of arcs) {
        const lightness = dark ? (k ? 56 : 68) + 20*depth : (k ? 83 : 61) - 32*depth;
        // Fade the ink instead of overlapping translucent stroke ends.
        const ink = blend(dark ? 17 : 99, lightness, alpha);
        ctx.strokeStyle = "hsl(" + (k ? 206 + 4*cos(k*tau/19) : 213) + " 64% " + ink + "%)";
        ctx.globalAlpha = Math.min(1, alpha * 4);
        ctx.stroke(path);
      }
    });
    if (t < .68) {
      ctx.globalAlpha = 1-ease(t,.47,.68);
      ctx.beginPath();
      ctx.arc(dot.x,dot.y,5.4,0,tau);
      ctx.fillStyle = dark ? "#bee1ff" : "#2460a5";
      ctx.fill();
    }
  }
  let start;
  function frame(now) {
    if (done) return;
    start ??= now;
    const elapsed = (now-start)/1000;
    if (elapsed >= end) return finish();
    const t = elapsed / drawingScale;
    if (t <= 2.21) render(t);
    canvas.style.opacity = 1-ease(t,1.89,2.21);
    labels[0].style.opacity = ease(t,0,.13)*(1-ease(t,.49,.65));
    labels[1].style.opacity = ease(t,.65,.84)*(1-ease(t,1.82,2.05));
    welcome.style.opacity = ease(elapsed,greetingIn,greetingReady);
    intro.style.opacity = 1-ease(elapsed,fadeOut,end);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
})();
