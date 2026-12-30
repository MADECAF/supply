/* ==========================================================================
   EDITORIAL READING PROGRESS BAR (2.5px Terracotta Line for Journal Articles)
   ========================================================================== */
(function () {
  'use strict';

  if (document.getElementById('mcReadingProgress')) return;

  const bar = document.createElement('div');
  bar.id = 'mcReadingProgress';
  bar.setAttribute('aria-hidden', 'true');
  bar.style.cssText =
    'position:fixed;top:0;left:0;height:2.5px;width:0%;z-index:1200;' +
    'background:linear-gradient(90deg,#8F3F26 0%,#C88D4B 100%);' +
    'pointer-events:none;transition:width 0.08s linear;';
  document.body.appendChild(bar);

  let ticking = false;
  const update = () => {
    const doc = document.documentElement;
    const maxScroll = doc.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)) : 0;
    bar.style.width = `${pct.toFixed(2)}%`;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', update, { passive: true });
  update();
})();
