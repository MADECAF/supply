/* ==========================================================================
   MADECAF Interactive Origin Map — Click-to-Reveal Logic
   ========================================================================== */
(function () {
  'use strict';

  const REGIONS = {
    mananjary: {
      name: 'Mananjary',
      kicker: 'South-Eastern Coast · Traditional Robusta Heartland',
      desc: 'Southeastern coastal growing area rooted in Madagascar’s traditional Robusta cultivation, shaped by warm maritime humidity and native shade canopies.',
      harvestLabel: 'Harvest: June – September',
      shippingLabel: 'Peak export: Oct – Jan',
      image: 'assets/images/community-madagascar-landscape.jpg',
      alt: 'Coastal agricultural highlands and rural landscape in Madagascar',
      harvestMonths: [6, 7, 8, 9],
      shippingMonths: [10, 11, 12, 1],
    },
    sambirano: {
      name: 'Sambirano',
      kicker: 'North-West Valley · Agroforestry Microclimate',
      desc: 'Fertile northern river valley where Robusta coffee trees grow alongside rich agroforestry biodiversity and humid tropical conditions.',
      harvestLabel: 'Harvest: June – October',
      shippingLabel: 'Peak export: Oct – Jan',
      image: 'assets/images/madagascar-origin-hero.jpg',
      alt: 'Coffee trees growing under lush shade canopies in Madagascar',
      harvestMonths: [6, 7, 8, 9, 10],
      shippingMonths: [10, 11, 12, 1],
    },
    masomeloka: {
      name: 'Masomeloka',
      kicker: 'Eastern Coast · Expressive Green Robusta Lots',
      desc: 'Eastern coastal coffee-growing zone contributing expressive Robusta green coffee lots harvested by hand during Madagascar’s drier season.',
      harvestLabel: 'Harvest: June – September',
      shippingLabel: 'Peak export: Oct – Jan',
      image: 'assets/images/community-coffee-plantation.jpg',
      alt: 'Coffee plantation rows with ripe red cherries against Madagascar hills',
      harvestMonths: [6, 7, 8, 9],
      shippingMonths: [10, 11, 12, 1],
    },
  };

  const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const init = () => {
    const pins = document.querySelectorAll('.map-pin[data-region]');
    const calGrid = document.getElementById('harvestCalGrid');
    const calRegion = document.getElementById('harvestCalRegion');
    const idleBox = document.getElementById('spotlightIdle');
    const contentBox = document.getElementById('spotlightContent');
    const tabs = document.querySelectorAll('.origin-map-tab[data-map-view]');
    const panels = document.querySelectorAll('.origin-map-panel[data-map-panel]');

    if (!pins.length) return;

    // Build 12-month calendar cells once
    if (calGrid) {
      calGrid.innerHTML = MONTHS.map((m, idx) => `
        <div class="harvest-month" data-month="${idx + 1}" title="${MONTH_NAMES[idx]}">
          <span class="harvest-month-bar" aria-hidden="true"></span>
          <span class="harvest-month-label">${m}</span>
        </div>
      `).join('');
    }

    const updateCalendar = (label, harvestMonths, shippingMonths) => {
      if (calRegion) calRegion.textContent = label;
      if (!calGrid) return;
      calGrid.querySelectorAll('.harvest-month').forEach((cell) => {
        const m = parseInt(cell.getAttribute('data-month'), 10);
        const isH = harvestMonths.includes(m);
        const isS = shippingMonths.includes(m);
        cell.classList.toggle('is-harvest', isH && !isS);
        cell.classList.toggle('is-shipping', isS && !isH);
        cell.classList.toggle('is-both', isH && isS);
        const status = isH && isS
          ? 'Harvest & peak export'
          : isH
            ? 'Main harvest window'
            : isS
              ? 'Peak export shipping'
              : 'Off-season / maintenance';
        cell.setAttribute('title', `${MONTH_NAMES[m - 1]}: ${status}`);
      });
    };

    const selectRegion = (key) => {
      const data = REGIONS[key];
      if (!data) return;

      pins.forEach((pin) => {
        const active = pin.getAttribute('data-region') === key;
        pin.classList.toggle('is-active', active);
        pin.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      updateCalendar(data.name, data.harvestMonths, data.shippingMonths);

      if (idleBox) idleBox.hidden = true;
      if (contentBox) {
        const title = document.getElementById('spotlightTitle');
        const desc = document.getElementById('spotlightDesc');
        if (title) title.textContent = data.name;
        if (desc) desc.textContent = data.desc;

        // Re-trigger smooth reveal animation
        contentBox.hidden = false;
        contentBox.style.animation = 'none';
        void contentBox.offsetHeight;
        contentBox.style.animation = '';

        // On mobile, scroll gently to the revealed region info so it's immediately visible
        if (window.innerWidth <= 900) {
          contentBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    };

    // Click-only reveal (no hover jumping)
    pins.forEach((el) => {
      const key = el.getAttribute('data-region');
      el.addEventListener('click', () => selectRegion(key));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectRegion(key);
        }
      });
    });

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const view = tab.getAttribute('data-map-view');
        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        panels.forEach((p) => {
          p.classList.toggle('is-active', p.getAttribute('data-map-panel') === view);
        });
      });
    });

    // Show general Madagascar calendar on initial load, wait for pin click to reveal region card
    updateCalendar('Madagascar (overview)', [6, 7, 8, 9, 10], [10, 11, 12, 1]);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
