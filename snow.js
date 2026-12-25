/* Christmas snow: light falling snow over the page.
   Turns itself off after 7 Jan 2027 and for visitors who prefer reduced motion. */
(function () {
  var now = new Date();
  if (now >= new Date('2027-01-07T00:00:00+11:00')) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var c = document.createElement('canvas');
  c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
  document.body.appendChild(c);
  var ctx = c.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W, H, flakes = [];

  function count() { return W < 700 ? 45 : 90; }
  function flake(top) {
    return {
      x: Math.random() * W,
      y: top ? -10 : Math.random() * H,
      r: 1 + Math.random() * 2.6,
      vy: 0.4 + Math.random() * 1.1,
      sway: Math.random() * Math.PI * 2,
      a: 0.45 + Math.random() * 0.5
    };
  }
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    while (flakes.length < count()) flakes.push(flake(false));
    flakes.length = count();
  }
  resize();
  window.addEventListener('resize', resize);

  /* draw each flake size once, then reuse it: live blur on every frame is slow on phones */
  var PAD = 5, sprites = {};
  function sprite(r) {
    var k = Math.round(r * 5) / 5;
    if (sprites[k]) return sprites[k];
    var s = document.createElement('canvas');
    s.width = s.height = Math.ceil((k * dpr + PAD) * 2);
    var x = s.getContext('2d');
    /* soft grey edge so flakes still show on the light page background */
    x.shadowColor = 'rgba(70,90,120,0.55)';
    x.shadowBlur = 3;
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(s.width / 2, s.width / 2, k * dpr, 0, Math.PI * 2);
    x.fill();
    return (sprites[k] = s);
  }

  var running = false, raf = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { running = false; cancelAnimationFrame(raf); }
    else start();
  });

  function tick() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.sway += 0.01;
      f.y += f.vy;
      f.x += Math.sin(f.sway) * 0.4;
      if (f.y > H + 10) flakes[i] = f = flake(true);
      var s = sprite(f.r), d = s.width / dpr;
      ctx.globalAlpha = f.a;
      ctx.drawImage(s, f.x - d / 2, f.y - d / 2, d, d);
    }
    raf = requestAnimationFrame(tick);
  }
  function start() {
    if (running || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(tick);
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
