// Makes the navy dot cluster (.cursor-dots) glide after the mouse pointer.
// It only runs on devices with a mouse, and stays off for people who ask for reduced motion.
(function () {
  var dots = document.querySelector('.cursor-dots');
  if (!dots) return;
  var hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!hasMouse || calm) return;

  var x = 0, y = 0, tx = 0, ty = 0, started = false;

  document.addEventListener('mousemove', function (e) {
    tx = e.clientX; ty = e.clientY;
    if (!started) { x = tx; y = ty; started = true; requestAnimationFrame(tick); }
    dots.classList.add('is-visible');
  });
  document.addEventListener('mouseleave', function () { dots.classList.remove('is-visible'); });

  // Grow a little over links and buttons.
  document.addEventListener('mouseover', function (e) {
    dots.classList.toggle('is-hovering', !!e.target.closest('a, button'));
  });

  function tick() {
    x += (tx - x) * 0.18;   // lower = lazier follow
    y += (ty - y) * 0.18;
    dots.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
    requestAnimationFrame(tick);
  }
})();
