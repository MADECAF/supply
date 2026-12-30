/* ==========================================================================
   EDITORIAL SCROLL MOTION CONTROLLER
   Scroll Reveal · Stagger Cascade · Image Curtain Reveal · Subtle Parallax
   ========================================================================== */
(function () {
  'use strict';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    return;
  }

  document.documentElement.classList.add('mc-motion-ready');

  // 1. Standard Editorial Reveal Targets (excluding Hero & Matchmaker card to preserve stacking)
  const REVEAL_SELECTORS = [
    '#cinema .cinema-editorial-intro',
    '#cinema .cinema-video-stage',
    '#catalogue .section-header',
    '#catalogue .product-card',
    '#catalogue .compare-trigger-wrap',
    '#origin-intro .origin-split-content',
    '#model .section-header',
    '#model .vc-nodes-list > li',
    '#model .vc-detail-panel',
    '#matchmaker-section .mm-intro-col',
    '.story-hero-panel',
    '.community-gallery-item',
    '.work-with-photo-wrap',
    '.equipment-card',
    '.origin-map-card',
    '.pdp-transform-wrap'
  ];

  // 2. Curtain Image Reveal Targets
  const IMG_REVEAL_SELECTORS = [
    '#origin-intro .origin-split-media',
    '.story-hero-media'
  ];

  const allAnimated = [];

  const registerElement = (el, className, delayMs) => {
    if (!el || el.closest('#hero')) return;
    const rect = el.getBoundingClientRect();
    // Elements already in the initial viewport stay immediately visible
    if (rect.top < window.innerHeight * 0.9) return;
    el.classList.add(className);
    if (delayMs > 0) {
      el.style.transitionDelay = `${delayMs}ms`;
    }
    allAnimated.push(el);
  };

  // Apply standard reveals with refined editorial stagger
  document.querySelectorAll(REVEAL_SELECTORS.join(',')).forEach((el) => {
    let delay = 0;

    if (el.classList.contains('cinema-video-stage')) {
      delay = 140;
    } else if (el.classList.contains('product-card') || el.classList.contains('equipment-card')) {
      const siblings = Array.from(el.parentElement ? el.parentElement.children : []);
      delay = Math.min(siblings.indexOf(el), 3) * 120;
    } else if (el.matches('#model .vc-nodes-list > li')) {
      const siblings = Array.from(el.parentElement ? el.parentElement.children : []);
      delay = Math.min(siblings.indexOf(el), 6) * 55;
    } else if (el.classList.contains('origin-split-content')) {
      delay = 120;
    }

    registerElement(el, 'mc-reveal', delay);
  });

  // Apply curtain image unveils
  document.querySelectorAll(IMG_REVEAL_SELECTORS.join(',')).forEach((el) => {
    registerElement(el, 'mc-img-reveal', 0);
  });

  // IntersectionObserver with generous threshold for smooth, early entry
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
  );

  allAnimated.forEach((el) => observer.observe(el));

  // Failsafe: ensure any element above the current fold is always visible after load/scroll
  const revealPassed = () => {
    allAnimated.forEach((el) => {
      if (el.classList.contains('is-visible')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-visible');
        observer.unobserve(el);
      }
    });
  };
  window.addEventListener('load', revealPassed, { once: true });

  // 3. Subtle GPU Parallax on Large Feature Photographs (Desktop only, max ±18px)
  if (window.innerWidth > 900) {
    const parallaxTargets = [
      { el: document.querySelector('#hero .hero-img-integrated'), factor: 0.07, maxShift: 22 },
      { el: document.querySelector('#origin-intro .origin-split-img'), factor: 0.055, maxShift: 18 }
    ].filter((item) => Boolean(item.el));

    if (parallaxTargets.length) {
      parallaxTargets.forEach((item) => item.el.classList.add('mc-parallax-img'));
      let rafPending = false;

      const updateParallax = () => {
        rafPending = false;
        const vh = window.innerHeight;
        parallaxTargets.forEach(({ el, factor, maxShift }) => {
          const parent = el.parentElement;
          if (!parent) return;
          const rect = parent.getBoundingClientRect();
          if (rect.bottom < -60 || rect.top > vh + 60) return;
          const centerOffset = rect.top + rect.height / 2 - vh / 2;
          const raw = -centerOffset * factor;
          const clamped = Math.max(-maxShift, Math.min(maxShift, raw));
          el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0) scale(1.06)`;
        });
      };

      window.addEventListener(
        'scroll',
        () => {
          if (!rafPending) {
            rafPending = true;
            window.requestAnimationFrame(updateParallax);
          }
        },
        { passive: true }
      );
      updateParallax();
    }
  }
})();
