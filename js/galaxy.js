// Star fields: the page background and the 1,000-star results field.
(() => {
  const TAU = Math.PI * 2;
  const COLORS = ['#e58a8f', '#a9c4de', '#f3ecef', '#a9c4de', '#8d7fb0'];

  // Seeded random numbers, so the galaxy looks the same on every visit.
  function random(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Two-armed spiral. r is 0 to 1 from the centre, a is the angle.
  function spiral(count, seed) {
    const rnd = random(seed);
    return Array.from({ length: count }, (_, i) => {
      const r = Math.pow(rnd(), 0.62);
      const spread = (rnd() + rnd() + rnd() - 1.5) * (0.95 - r * 0.35);
      return { r, a: (i % 2) * Math.PI + r * 4.4 + spread, size: 0.7 + rnd() * rnd() * 2.4, color: COLORS[Math.floor(rnd() * COLORS.length)], glow: 0.45 + rnd() * 0.55, order: rnd(), dx: 0, dy: 0 };
    });
  }

  function fit(canvas, maxRatio) {
    const ratio = Math.min(window.devicePixelRatio || 1, maxRatio);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { ctx, w, h };
  }

  function sky(canvas, still) {
    const small = matchMedia('(max-width: 760px)').matches;
    const stars = spiral(small ? 350 : 1000, 7);
    const frameGap = small ? 50 : 15;
    const mouse = { x: -9999, y: -9999 };
    let view = fit(canvas, small ? 1 : 2);
    let last = 0, turn = 0, frame = 0;

    function draw() {
      const { ctx, w, h } = view;
      const cx = w * (small ? 0.45 : 0.7), cy = h * (small ? 0.35 : 0.5) - Math.min(scrollY, h * 2) * 0.12;
      const reach = Math.max(w, h) * (small ? 0.62 : 0.5);
      const fade = Math.max(0.38, 1 - scrollY / h); // dimmer behind text
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        const a = s.a + turn * (1.25 - s.r * 0.6);
        const x = cx + Math.cos(a) * s.r * reach;
        const y = cy + Math.sin(a) * s.r * reach * 0.62 + Math.cos(a) * s.r * reach * -0.28;
        const mx = x - mouse.x, my = y - mouse.y, d = Math.hypot(mx, my);
        const push = d < 150 ? (1 - d / 150) * 46 : 0;
        s.dx += ((push ? (mx / (d || 1)) * push : 0) - s.dx) * 0.12;
        s.dy += ((push ? (my / (d || 1)) * push : 0) - s.dy) * 0.12;
        ctx.globalAlpha = s.glow * fade;
        ctx.fillStyle = s.color;
        if (small) { ctx.fillRect(x, y, s.size * 1.6, s.size * 1.6); continue; } // squares are cheaper on phones
        ctx.beginPath();
        ctx.arc(x + s.dx, y + s.dy, s.size, 0, TAU);
        ctx.fill();
      }
    }
    function tick(now) {
      frame = requestAnimationFrame(tick);
      if (now - last < frameGap) return;
      turn += Math.min(now - last, 60) * 0.000022;
      last = now;
      draw();
    }
    function run() {
      cancelAnimationFrame(frame);
      if (still || document.hidden) return draw();
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }

    if (!still && matchMedia('(pointer: fine)').matches) {
      addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
      document.documentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    }
    if (still) addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
    addEventListener('resize', () => { view = fit(canvas, small ? 1 : 2); draw(); });
    document.addEventListener('visibilitychange', run);
    run();
  }

  // Exactly 1,000 stars. light(n) turns on exactly n of them.
  function scoreField(canvas, still) {
    const stars = spiral(1000, 21).sort((a, b) => a.order - b.order);
    let view = fit(canvas, 2), shown = 0, target = 0, frame = 0;

    function draw() {
      const { ctx, w, h } = view, R = w * 0.47;
      ctx.clearRect(0, 0, w, h);
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i], on = i < shown;
        ctx.globalAlpha = on ? 1 : 0.75;
        ctx.fillStyle = on ? '#f59ba0' : '#9486b8';
        ctx.beginPath();
        ctx.arc(w / 2 + Math.cos(s.a) * s.r * R, h / 2 + Math.sin(s.a) * s.r * R, on ? 2.5 : 1.5, 0, TAU);
        ctx.fill();
      }
    }
    function step() {
      const gap = target - shown;
      shown += Math.sign(gap) * Math.min(Math.abs(gap), Math.max(1, Math.ceil(Math.abs(gap) * 0.09)));
      draw();
      if (shown !== target) frame = requestAnimationFrame(step);
    }
    addEventListener('resize', () => { view = fit(canvas, 2); draw(); });
    return {
      light(n) {
        target = n;
        cancelAnimationFrame(frame);
        if (still) { shown = n; draw(); } else step();
      },
    };
  }

  window.Galaxy = { sky, scoreField };
})();
