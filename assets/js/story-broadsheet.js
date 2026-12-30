/* ==========================================================================
   MADAGASCAR'S COFFEE STORY — BROADSHEET SCROLL REVEAL & ERA TRACKER
   Gentle Progressive Reading Reveal + Active Era Highlighting
   ========================================================================== */
(function () {
  'use strict';

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Progressive Editorial Scroll-Reveal
  const textTargets = document.querySelectorAll(
    '.ed-band .ed-eyebrow, .ed-band .ed-heading, .ed-band .ed-prose, .ed-band .ed-keyline, ' +
    '.ed-band .ed-sidebar-note, .ed-band .ed-stat-col, .ed-band .ed-pullquote-wrap, ' +
    '.ed-band .ed-timeline-step, .ed-band .ed-vol-pair, .ed-band .ed-sober-stat, ' +
    '.ed-band .ed-1947-leadcol, .ed-band .ed-1930s-quote'
  );
  const photoTargets = document.querySelectorAll('.ed-band .ed-figure');

  if (!prefersReduced && 'IntersectionObserver' in window) {
    textTargets.forEach((el) => {
      el.classList.add('bs-reveal');
      // Subtle stagger for stat columns and timeline steps
      if (el.classList.contains('ed-stat-col') || el.classList.contains('ed-timeline-step') || el.classList.contains('ed-sober-stat')) {
        const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
        const idx = siblings.indexOf(el);
        if (idx > 0) {
          el.style.transitionDelay = `${Math.min(idx * 90, 320)}ms`;
        }
      }
    });

    photoTargets.forEach((fig) => fig.classList.add('bs-img-reveal'));

    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

    textTargets.forEach((el) => revealObserver.observe(el));
    photoTargets.forEach((fig) => revealObserver.observe(fig));

    // Safety fallback so nothing ever stays hidden
    window.setTimeout(() => {
      document.querySelectorAll('.bs-reveal:not(.is-in), .bs-img-reveal:not(.is-in)').forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.15) {
          el.classList.add('is-in');
        }
      });
    }, 650);
  }

  // 2. Active Era Dateline Highlighting While Scrolling
  const eraLinks = Array.from(document.querySelectorAll('.ed-era-link[href^="#"]'));
  if (!eraLinks.length) return;

  const sections = eraLinks
    .map((link) => {
      const id = link.getAttribute('href').slice(1);
      const heading = document.getElementById(id);
      const band = heading ? heading.closest('section') || heading : null;
      return band ? { link, band } : null;
    })
    .filter(Boolean);

  const setActiveEra = (activeLink) => {
    eraLinks.forEach((l) => l.classList.toggle('is-active', l === activeLink));
    if (activeLink && window.innerWidth <= 768) {
      activeLink.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  if ('IntersectionObserver' in window && sections.length) {
    const eraObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) {
        const match = sections.find((s) => s.band === visible[0].target);
        if (match) setActiveEra(match.link);
      }
    }, { rootMargin: '-18% 0px -65% 0px', threshold: 0.01 });

    sections.forEach((s) => eraObserver.observe(s.band));
  }
})();
