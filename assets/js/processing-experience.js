/* ==========================================================================
   INTERACTIVE COFFEE PROCESSING CONTROLLER (journal-processing.html)
   ========================================================================== */
(function () {
  'use strict';

  const METHODS = {
    natural: {
      title: 'Natural (Dry Process)',
      summary: 'Whole ripe cherry dries intact around the bean under the sun.',
      legend: 'Red fruit skin + mucilage stay intact during drying',
      body: 92,
      sweetness: 82,
      clarity: 54,
      lotText: 'See Highland Robusta (Natural) →',
      lotHref: 'product.html?id=p1'
    },
    washed: {
      title: 'Washed (Wet Process)',
      summary: 'Fruit skin and mucilage are removed and rinsed clean before drying.',
      legend: 'Clean parchment bean dried after washing',
      body: 70,
      sweetness: 64,
      clarity: 90,
      lotText: 'See Select Robusta (Washed) →',
      lotHref: 'product.html?id=p2'
    },
    honey: {
      title: 'Honey Process',
      summary: 'Outer skin is removed while golden mucilage dries directly on the bean.',
      legend: 'Golden sticky mucilage retained around parchment',
      body: 82,
      sweetness: 90,
      clarity: 74,
      lotText: 'See Signature Robusta (Honey) →',
      lotHref: 'product.html?id=p3'
    }
  };

  const tabs = Array.from(document.querySelectorAll('.proc-tab[data-proc]'));
  const svg = document.getElementById('procCherrySvg');
  const titleEl = document.getElementById('procLabTitle');
  const summaryEl = document.getElementById('procLabSummary');
  const legendEl = document.getElementById('procLayerLegend');
  const barBody = document.getElementById('procBarBody');
  const barSweet = document.getElementById('procBarSweet');
  const barClarity = document.getElementById('procBarClarity');
  const lotLink = document.getElementById('procLotLink');

  function selectMethod(key) {
    const m = METHODS[key];
    if (!m) return;

    tabs.forEach((t) => {
      const active = t.getAttribute('data-proc') === key;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (svg) svg.setAttribute('data-method', key);
    if (titleEl) {
      titleEl.textContent = m.title;
      titleEl.setAttribute('data-tone', key);
    }
    if (summaryEl) summaryEl.textContent = m.summary;
    if (legendEl) legendEl.textContent = m.legend;
    [
      [barBody, m.body],
      [barSweet, m.sweetness],
      [barClarity, m.clarity]
    ].forEach(([bar, val]) => {
      if (bar) {
        bar.style.width = `${val}%`;
        bar.setAttribute('data-tone', key);
      }
    });
    if (lotLink) {
      lotLink.textContent = m.lotText;
      lotLink.href = m.lotHref;
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => selectMethod(tab.getAttribute('data-proc')));
  });

  if (tabs.length) selectMethod('natural');

  // Subtle editorial scroll-reveal
  const targets = Array.from(document.querySelectorAll('.proc-reveal'));
  if (targets.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    targets.forEach((el) => io.observe(el));
  } else {
    targets.forEach((el) => el.classList.add('is-in'));
  }
})();
