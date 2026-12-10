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

  var running = true;
  document.addEventListener('visibilitychange', function () {
    running = !document.hidden;
    if (running) requestAnimationFrame(tick);
  });

  function tick() {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    /* soft grey edge so flakes still show on the light page background */
    ctx.shadowColor = 'rgba(70,90,120,0.55)';
    ctx.shadowBlur = 3;
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.sway += 0.01;
      f.y += f.vy;
      f.x += Math.sin(f.sway) * 0.4;
      if (f.y > H + 10) flakes[i] = f = flake(true);
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + f.a + ')';
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
