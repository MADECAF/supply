/* ==========================================================================
   COFFEE MATCHMAKER — UNIFIED CUSTOM DROPDOWN ENHANCER
   Enhances all 5 selects into clean 46px hairline dropdowns & aligns 6-track grid
   ========================================================================== */
(function () {
  'use strict';

  const form = document.getElementById('matchmakerForm');
  if (!form) return;

  // Grid alignment helpers: Body, Acidity, Budget, Quantity = half-row pairs
  ['critBody', 'critAcidity', 'critBudget', 'critQuantity'].forEach((id) => {
    const el = document.getElementById(id);
    const parent = el && el.closest('.filter-step-mini');
    if (parent) parent.classList.add('mm-col-half');
  });

  const appEl = document.getElementById('critApplication');
  if (appEl && appEl.closest('.filter-step-mini')) {
    appEl.closest('.filter-step-mini').classList.add('mm-mobile-span');
  }

  // Convert all 5 selects into sober custom dropdowns (synced with native <select>)
  const customSelects = [];
  ['critRoast', 'critProcess', 'critApplication', 'critBody', 'critAcidity'].forEach((id) => {
    const select = document.getElementById(id);
    if (!select || select.dataset.mmInit) return;
    select.dataset.mmInit = '1';

    const wrap = document.createElement('div');
    wrap.className = 'mm-custom-select';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'mm-custom-trigger';
    trigger.setAttribute('aria-expanded', 'false');

    const valSpan = document.createElement('span');
    const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chevron.setAttribute('class', 'mm-custom-chevron');
    chevron.setAttribute('viewBox', '0 0 16 16');
    chevron.setAttribute('fill', 'none');
    chevron.setAttribute('stroke', 'currentColor');
    chevron.setAttribute('stroke-width', '1.7');
    chevron.setAttribute('aria-hidden', 'true');
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', '4 6 8 10 12 6');
    chevron.appendChild(poly);

    trigger.appendChild(valSpan);
    trigger.appendChild(chevron);

    const menu = document.createElement('ul');
    menu.className = 'mm-custom-menu';
    menu.setAttribute('role', 'listbox');

    const optBtns = [];
    Array.from(select.options).forEach((opt) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mm-custom-option';
      b.setAttribute('role', 'option');
      b.dataset.val = opt.value;
      b.textContent = opt.textContent;
      b.addEventListener('click', () => {
        select.value = opt.value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        sync();
        closeMenu();
      });
      li.appendChild(b);
      menu.appendChild(li);
      optBtns.push(b);
    });

    function sync() {
      const chosen = Array.from(select.options).find((o) => o.value === select.value);
      valSpan.textContent = chosen ? chosen.textContent : select.value;
      optBtns.forEach((b) => {
        const active = b.dataset.val === select.value;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function closeMenu() {
      wrap.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains('is-open');
      customSelects.forEach((c) => c.close());
      if (willOpen) {
        wrap.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });

    customSelects.push({ wrap, close: closeMenu });
    wrap.appendChild(trigger);
    wrap.appendChild(menu);

    select.classList.add('mm-sr-select');
    select.setAttribute('tabindex', '-1');
    select.addEventListener('change', sync);
    select.insertAdjacentElement('afterend', wrap);
    sync();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.mm-custom-select')) {
      customSelects.forEach((c) => c.close());
    }
  });
})();
