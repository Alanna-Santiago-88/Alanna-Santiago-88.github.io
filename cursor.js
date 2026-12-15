// Navy halftone dots that pop up, one by one, wherever the mouse goes.
// The page is covered by an invisible grid of dots. Dots near the pointer pop in
// (closest first, then outward) and fade back out after the pointer moves on,
// leaving a short trail. Only runs once a real mouse moves, so phones never see it.
(function () {
  var COLOR = '#0d2c7a';   // dot color
  var SPACING = 24;        // distance between dots, in px
  // Big cluster over the top (hero) section, small one everywhere else so links stay easy to see.
  // radius = how far from the pointer dots appear (px), dot = biggest dot size,
  // falloff = how quickly dots shrink toward the edge (higher = smaller edge dots).
  var BIG = { radius: 230, dot: 7, falloff: 1.4 };
  var SMALL = { radius: 80, dot: 5.5, falloff: 0.6 };
  var RADIUS = BIG.radius, MAX_DOT = BIG.dot, FALLOFF = BIG.falloff; // current values, eased between BIG and SMALL
  var STAGGER = 260;       // ms between the center dot and the outermost dots popping in
  var FADE = 0.9;          // how fast dots shrink after the pointer leaves (lower = faster)

  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.createElement('canvas');
  canvas.className = 'cursor-dots';
  canvas.setAttribute('aria-hidden', 'true');
  var ctx = canvas.getContext('2d');
  var started = false, px = -9999, py = -9999, inside = false, overClickable = false;
  var CLICKABLE = 'a, button, input, select, textarea, label, summary, [role="button"]';
  var cols = 0, rows = 0, dots = [], dpr = 1;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    var w = window.innerWidth, h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(w / SPACING) + 1; rows = Math.ceil(h / SPACING) + 1;
    dots = new Array(cols * rows);
    for (var i = 0; i < dots.length; i++) dots[i] = { size: 0, vel: 0, popAt: 0 };
  }

  function start() {
    started = true;
    document.body.appendChild(canvas);
    resize();
    window.addEventListener('resize', resize);
    requestAnimationFrame(frame);
  }

  function onMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return; // ignore touch and pen
    px = e.clientX; py = e.clientY; inside = true;
    // Hide all the dots while the pointer is over something you can click.
    overClickable = !!(e.target && e.target.closest && e.target.closest(CLICKABLE));
    if (!started) start();
  }

  var hero = document.querySelector('.hero');
  function overHero() {
    if (!hero || !inside) return false;
    var b = hero.getBoundingClientRect();
    return px >= b.left && px <= b.right && py >= b.top && py <= b.bottom;
  }

  function frame(now) {
    var w = window.innerWidth, h = window.innerHeight;
    var want = overHero() ? BIG : SMALL;
    var ease = calm ? 1 : 0.12;
    RADIUS += (want.radius - RADIUS) * ease;
    MAX_DOT += (want.dot - MAX_DOT) * ease;
    FALLOFF += (want.falloff - FALLOFF) * ease;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = COLOR;
    var off = SPACING / 2;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var d = dots[r * cols + c];
        var x = off + c * SPACING, y = off + r * SPACING;
        var dist = (inside && !overClickable) ? Math.hypot(x - px, y - py) : Infinity;
        var target = 0;
        if (dist < RADIUS) {
          var t = 1 - dist / RADIUS;
          target = MAX_DOT * Math.pow(t, FALLOFF);
          // Give each dot a pop-in time based on its distance, plus a little jitter.
          if (!d.popAt) d.popAt = now + (dist / RADIUS) * STAGGER + Math.random() * 70;
          if (now < d.popAt) target = d.size; // not its turn yet: hold
        } else {
          d.popAt = 0;
        }
        if (calm) {
          d.size = target;
        } else if (target > d.size) {
          // springy pop: overshoots a little, then settles
          d.vel = (d.vel + (target - d.size) * 0.28) * 0.62;
          d.size += d.vel;
        } else {
          d.vel = 0;
          d.size = Math.max(target, d.size * (overClickable ? 0.7 : FADE)); // vanish faster over links
        }
        if (d.size > 0.35) {
          ctx.beginPath();
          ctx.arc(x, y, d.size, 0, 6.2832);
          ctx.fill();
        }
      }
    }
    requestAnimationFrame(frame);
  }

  document.addEventListener(window.PointerEvent ? 'pointermove' : 'mousemove', onMove);
  document.documentElement.addEventListener('mouseleave', function () { inside = false; });
})();
