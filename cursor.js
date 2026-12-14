// Makes the navy dot cluster (.cursor-dots) glide after the mouse pointer.
// It turns itself on the first time a real mouse moves, so it stays hidden on phones and tablets.
// If the visitor's computer asks for reduced motion, the dots still follow, just without the glide.
(function () {
  var dots = document.querySelector('.cursor-dots');
  if (!dots) return;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var x = 0, y = 0, tx = 0, ty = 0, running = false;

  function onMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return; // ignore touch and pen
    tx = e.clientX; ty = e.clientY;
    dots.classList.add('is-visible');
    if (calm) { place(tx, ty); return; }
    if (!running) { x = tx; y = ty; running = true; requestAnimationFrame(tick); }
  }

  function place(px, py) {
    dots.style.transform = 'translate(' + px + 'px, ' + py + 'px)';
  }

  function tick() {
    x += (tx - x) * 0.18;   // lower = lazier follow
    y += (ty - y) * 0.18;
    place(x, y);
    requestAnimationFrame(tick);
  }

  if (window.PointerEvent) {
    document.addEventListener('pointermove', onMove);
  } else {
    document.addEventListener('mousemove', onMove);
  }
  document.documentElement.addEventListener('mouseleave', function () { dots.classList.remove('is-visible'); });

  // Grow a little over links and buttons.
  document.addEventListener('mouseover', function (e) {
    dots.classList.toggle('is-hovering', !!(e.target.closest && e.target.closest('a, button')));
  });
})();
