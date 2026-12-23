/* ==========================================================================
   MADECAF Product Detail Hydration + Mini-Experience
   - Hydrates p1 (Highland), p2 (Select), p3 (Signature) from ?id= query param
     BEFORE main.js binds format & Add-to-Cart listeners
   - Smooth opening reveal
   - Qualitative process/roast sensory guide (no fabricated cupping scores)
   - Interactive 4-stage grain transformation timeline
   ========================================================================== */
(function () {
  'use strict';

  const NOTE_ICONS = {
    cocoa: `<svg viewBox="0 0 28 28" fill="none"><path d="M14 3c-5.2 2.4-8.2 7.2-8.2 11.4 0 4.6 3.5 8.8 8.2 10.6 4.7-1.8 8.2-6 8.2-10.6C22.2 10.2 19.2 5.4 14 3z" fill="#8C4B2F" stroke="#4D2919" stroke-width="1.3"/><path d="M14 4v20M9.8 7.6c1.5 2.4 1.5 10.4 0 12.8M18.2 7.6c-1.5 2.4-1.5 10.4 0 12.8" stroke="#5A301D" stroke-width="1.1"/></svg>`,
    nuts: `<svg viewBox="0 0 28 28" fill="none"><ellipse cx="10.8" cy="16" rx="5.5" ry="6" fill="#C98A4B" stroke="#5E3A1E" stroke-width="1.2"/><path d="M5.6 14.2c1.2-3 4.2-4.6 6.8-3.8 1.5.5 2.6 1.5 3.4 2.8" fill="#8F572C" stroke="#5E3A1E" stroke-width="1.1"/><ellipse cx="17.8" cy="17.2" rx="4.4" ry="4.8" fill="#D9A366" stroke="#5E3A1E" stroke-width="1.2"/><path d="M13.8 16c.9-2.2 3-3.4 5-2.8" stroke="#5E3A1E" stroke-width="1.1"/></svg>`,
    woody: `<svg viewBox="0 0 28 28" fill="none"><rect x="4" y="13" width="20" height="4.2" rx="2" transform="rotate(-24 14 15)" fill="#A9643D" stroke="#562E1A" stroke-width="1.2"/><rect x="5" y="11" width="18" height="3.8" rx="1.9" transform="rotate(14 14 13)" fill="#C27A4E" stroke="#562E1A" stroke-width="1.2"/></svg>`,
    spice: `<svg viewBox="0 0 28 28" fill="none"><path d="M14 23c-3.8-4.5-6-8.8-5.2-13.2C11.4 8.2 13 6.5 14 5c1 1.5 2.6 3.2 5.2 4.8.8 4.4-1.4 8.7-5.2 13.2z" fill="#859457" stroke="#3D4C25" stroke-width="1.2"/><path d="M14 6v16" stroke="#3D4C25" stroke-width="1.1"/><circle cx="19.5" cy="19.5" r="2.8" fill="#A86B3B" stroke="#563419" stroke-width="1.1"/></svg>`,
    milkchoc: `<svg viewBox="0 0 28 28" fill="none"><rect x="6" y="7" width="16" height="14" rx="2.2" fill="#8C5939" stroke="#4D2E1B" stroke-width="1.3"/><path d="M6 14h16M14 7v14" stroke="#5B3720" stroke-width="1.1"/><rect x="8.2" y="9" width="3.8" height="3.2" rx="0.6" fill="#A66E4A"/></svg>`,
    almond: `<svg viewBox="0 0 28 28" fill="none"><path d="M14 4c-4.5 3.6-6.8 8.4-6.4 13.2.3 3.6 3 6.4 6.4 6.8 3.4-.4 6.1-3.2 6.4-6.8C20.8 12.4 18.5 7.6 14 4z" fill="#D4A373" stroke="#6B4423" stroke-width="1.3"/><path d="M11 11c1.2 2 1.2 6 0 8.5M14 9c1.2 2.5 1.2 7.5 0 10.5M17 11c-.8 2-.8 6 0 8" stroke="#9C6B3D" stroke-width="0.9"/></svg>`,
    clean: `<svg viewBox="0 0 28 28" fill="none"><path d="M14 4C11 9.5 7.2 13.6 7.2 17.6a6.8 6.8 0 0 0 13.6 0C20.8 13.6 17 9.5 14 4z" fill="#8DB3A0" stroke="#1E5D42" stroke-width="1.3"/><path d="M11.2 17.5a3 3 0 0 0 2.6 2.8" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round"/></svg>`,
    citrus: `<svg viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="9.2" fill="#E6B85C" stroke="#8E621C" stroke-width="1.3"/><circle cx="14" cy="14" r="6.8" fill="#F6DC92"/><path d="M14 7.2v13.6M7.2 14h13.6M9.2 9.2l9.6 9.6M18.8 9.2l-9.6 9.6" stroke="#FFFFFF" stroke-width="1.1"/></svg>`,
    caramel: `<svg viewBox="0 0 28 28" fill="none"><path d="M6 12l8-4 8 4v6l-8 4-8-4v-6z" fill="#C98A3E" stroke="#6E4418" stroke-width="1.2"/><path d="M6 12l8 4 8-4M14 16v6" stroke="#6E4418" stroke-width="1.1"/><path d="M14 8l8 4-8 4-8-4 8-4z" fill="#E0A95C" stroke="#6E4418" stroke-width="1.1"/></svg>`,
    honey: `<svg viewBox="0 0 28 28" fill="none"><polygon points="14,4 20.5,7.8 20.5,15.2 14,19 7.5,15.2 7.5,7.8" fill="#E2AC43" stroke="#825614" stroke-width="1.2"/><polygon points="14,11 19,14 19,19.8 14,22.8 9,19.8 9,14" fill="#F0C66B" stroke="#825614" stroke-width="1.2"/></svg>`,
    darkcocoa: `<svg viewBox="0 0 28 28" fill="none"><circle cx="14" cy="14" r="8.5" fill="#5E3521" stroke="#361D11" stroke-width="1.3"/><path d="M9.5 11.5c2 1.8 7 1.8 9 0M9.5 16.5c2-1.8 7-1.8 9 0" stroke="#8F5A3D" stroke-width="1.1"/></svg>`,
    fruit: `<svg viewBox="0 0 28 28" fill="none"><circle cx="10.5" cy="17.5" r="5" fill="#B84B3E" stroke="#5E231D" stroke-width="1.2"/><circle cx="17.5" cy="17.5" r="5" fill="#C95F48" stroke="#5E231D" stroke-width="1.2"/><path d="M14 13c0-4.5 2-7 5.5-8M14 13c0-3-1.8-5.5-4.5-6.5" stroke="#2D5A3E" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  };

  const WHEEL_PALETTES = {
    p1: ['#6E432B', '#8E5A36', '#B57B45', '#D6B06C', '#939E54', '#5F7744', '#C68D6F', '#9F5D47'],
    p2: ['#5E3F2C', '#7C6142', '#D4B07A', '#E2CF95', '#8DA889', '#3F7356', '#2A5942', '#95A98A'],
    p3: ['#734124', '#A66126', '#CF8F34', '#E8C164', '#9EA157', '#6C7A3D', '#C97B56', '#9C4D34'],
  };

  const buildFlavorWheel = (id) => {
    const colors = WHEEL_PALETTES[id] || WHEEL_PALETTES.p1;
    const cx = 50, cy = 50, rOut = 44, rIn = 27;
    const segs = colors.map((color, i) => {
      const a0 = (i * 45 - 90) * Math.PI / 180;
      const a1 = ((i + 1) * 45 - 90) * Math.PI / 180;
      const x1 = cx + rOut * Math.cos(a0), y1 = cy + rOut * Math.sin(a0);
      const x2 = cx + rOut * Math.cos(a1), y2 = cy + rOut * Math.sin(a1);
      const x3 = cx + rIn * Math.cos(a1), y3 = cy + rIn * Math.sin(a1);
      const x4 = cx + rIn * Math.cos(a0), y4 = cy + rIn * Math.sin(a0);
      return `<path d="M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${rOut} ${rOut} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} A ${rIn} ${rIn} 0 0 0 ${x4.toFixed(1)} ${y4.toFixed(1)} Z" fill="${color}" stroke="#F6F2EA" stroke-width="1.4"/>`;
    }).join('');
    return `<svg viewBox="0 0 100 100" fill="none">${segs}<g transform="translate(50,50)"><ellipse cx="-4" cy="2" rx="7" ry="10.5" transform="rotate(-28 -4 2)" fill="#6E3D22" stroke="#3D1F10" stroke-width="1.6"/><path d="M -7 -5 C -3 -1 -3 5 -1 9" stroke="#3D1F10" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="6" cy="-1" rx="6.5" ry="9.5" transform="rotate(18 6 -1)" fill="#8B5130" stroke="#3D1F10" stroke-width="1.5"/><path d="M 8 -7 C 5 -3 6 3 4 7" stroke="#3D1F10" stroke-width="1.3" stroke-linecap="round"/></g></svg>`;
  };

  const CATALOG = {
    p1: {
      name: 'Highland Robusta',
      origin: 'Madagascar',
      type: 'Green Robusta',
      process: 'Natural (Dry Process)',
      image: 'assets/images/product-natural-robusta.png',
      imageAlt: 'Highland Robusta Natural dry-process coffee cherries from Madagascar',
      description: 'Full-bodied with earthy notes, suitable for everyday coffee blends.',
      notes: [
        { icon: 'cocoa', label: 'Cocoa' },
        { icon: 'nuts', label: 'Roasted Nuts' },
        { icon: 'woody', label: 'Woody' },
        { icon: 'spice', label: 'Subtle Spice' },
      ],
      originLine: 'Madagascar · Harvest window June – October',
      roasts: {
        light: { body: [68, 'Medium+'], sweetness: [72, 'High'], clarity: [46, 'Moderate'], acidity: [44, 'Mild'] },
        medium: { body: [84, 'Full'], sweetness: [68, 'High'], clarity: [40, 'Rounded'], acidity: [32, 'Low'] },
        dark: { body: [92, 'Heavy'], sweetness: [50, 'Warm'], clarity: [28, 'Bold'], acidity: [18, 'Very low'] },
      },
      stages: [
        'Ripe red Robusta cherries are picked by hand under native shade canopies.',
        'Whole cherries dry intact in the sun, keeping fruit in contact with the bean.',
        'Dried outer layers are hulled away to reveal dense green Robusta beans.',
        'Roasted for fuller body and rounded sweetness, ideal for espresso and blends.',
      ],
    },
    p2: {
      name: 'Select Robusta',
      origin: 'Madagascar',
      type: 'Green Robusta',
      process: 'Washed (Wet Process)',
      image: 'assets/images/product-washed-robusta.png',
      imageAlt: 'Select Robusta Washed wet-process green coffee beans from Madagascar',
      description: 'A balanced coffee option for roasters seeking a versatile Robusta with a distinctive Malagasy origin.',
      notes: [
        { icon: 'milkchoc', label: 'Milk Choc' },
        { icon: 'almond', label: 'Almond' },
        { icon: 'clean', label: 'Clean' },
        { icon: 'citrus', label: 'Soft Citrus' },
      ],
      originLine: 'Madagascar · Harvest window June – October',
      roasts: {
        light: { body: [56, 'Medium'], sweetness: [54, 'Balanced'], clarity: [80, 'High'], acidity: [56, 'Bright'] },
        medium: { body: [68, 'Medium+'], sweetness: [56, 'Balanced'], clarity: [76, 'Clean'], acidity: [42, 'Mild'] },
        dark: { body: [80, 'Full'], sweetness: [44, 'Dry'], clarity: [58, 'Defined'], acidity: [24, 'Low'] },
      },
      stages: [
        'Ripe Robusta cherries are selected by hand for uniform maturity.',
        'Cherries are depulped, fermented and washed clean of mucilage before drying.',
        'Beans dry evenly on beds, yielding clean, consistent green coffee.',
        'Roasted for a crisp, balanced cup versatile across single-origin or blends.',
      ],
    },
    p3: {
      name: 'Signature Robusta',
      origin: 'Madagascar',
      type: 'Green Robusta',
      process: 'Honey Process',
      image: 'assets/images/product-honey-robusta.png',
      imageAlt: 'Signature Robusta Honey-process coffee beans drying in Madagascar',
      description: 'A distinctive specialty option for roasters exploring different processing methods and signature blends.',
      notes: [
        { icon: 'caramel', label: 'Caramel' },
        { icon: 'honey', label: 'Honey' },
        { icon: 'darkcocoa', label: 'Dark Cocoa' },
        { icon: 'fruit', label: 'Ripe Fruit' },
      ],
      originLine: 'Madagascar · Harvest window June – October',
      roasts: {
        light: { body: [66, 'Medium+'], sweetness: [78, 'High'], clarity: [66, 'Defined'], acidity: [50, 'Mild+'] },
        medium: { body: [78, 'Full'], sweetness: [74, 'Sweet'], clarity: [62, 'Balanced'], acidity: [36, 'Low'] },
        dark: { body: [88, 'Heavy'], sweetness: [56, 'Caramel'], clarity: [46, 'Rich'], acidity: [22, 'Very low'] },
      },
      stages: [
        'Ripe cherries are hand-harvested at peak colour in tropical microclimates.',
        'Outer skin is removed while part of the sweet mucilage stays on during drying.',
        'Carefully turned beans dry into distinctive honey-prepared green coffee.',
        'Roasted to balance velvety body, gentle sweetness and clear structure.',
      ],
    },
  };

  const hydrate = () => {
    const card = document.getElementById('productDetailCard');
    if (!card) return;

    const params = new URLSearchParams(window.location.search);
    const id = CATALOG[params.get('id')] ? params.get('id') : 'p1';
    const data = CATALOG[id];

    // Hydrate product card attributes & DOM synchronously so main.js reads the exact ID
    card.setAttribute('data-id', id);
    document.body.setAttribute('data-coffee', id);
    const selector = card.querySelector('.format-selector');
    if (selector) selector.setAttribute('data-base-name', data.name);

    const img = document.getElementById('detailImage');
    const nameEl = document.getElementById('detailName');
    const typeEl = document.getElementById('detailType');
    const processEl = document.getElementById('detailProcess');
    const descEl = document.getElementById('detailDesc');
    const addSr = document.getElementById('detailAddSr');

    document.title = `${data.name} | MADECAF`;
    if (img) {
      img.src = data.image;
      img.alt = data.imageAlt;
    }
    if (nameEl) nameEl.textContent = data.name;
    if (typeEl) typeEl.textContent = data.type;
    if (processEl) processEl.textContent = data.process;
    if (descEl) descEl.textContent = data.description;
    if (addSr) addSr.textContent = `: ${data.name}`;

    // 1. Trigger smooth opening animation
    card.classList.add('is-entering');

    const sensoryRoot = document.getElementById('pdpSensoryBlock');
    const expRoot = document.getElementById('pdpExperience');
    const wheelEl = document.getElementById('pdpFlavorWheel');
    const notesEl = document.getElementById('pdpNotesIcons');

    if (wheelEl) wheelEl.innerHTML = buildFlavorWheel(id);
    if (notesEl && Array.isArray(data.notes)) {
      notesEl.innerHTML = data.notes
        .map((n) => `<span class="pdp-note-chip">${NOTE_ICONS[n.icon] || ''}<span>${n.label}</span></span>`)
        .join('');
    }

    // 2. Qualitative Sensory Profile Roast Toggle (inside right column!)
    if (sensoryRoot) {
      const roastBtns = sensoryRoot.querySelectorAll('.pdp-roast-tab[data-roast]');
      const applyRoast = (roastKey) => {
        const vals = data.roasts[roastKey] || data.roasts.medium;
        roastBtns.forEach((b) => {
          const active = b.getAttribute('data-roast') === roastKey;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        ['body', 'sweetness', 'clarity', 'acidity'].forEach((attr) => {
          const bar = document.getElementById(`bar-${attr}`);
          const word = document.getElementById(`word-${attr}`);
          if (bar) bar.style.width = `${vals[attr][0]}%`;
          if (word) word.textContent = vals[attr][1];
        });
      };

      roastBtns.forEach((btn) => {
        btn.addEventListener('click', () => applyRoast(btn.getAttribute('data-roast')));
      });

      window.setTimeout(() => applyRoast('medium'), 160);
    }

    if (!expRoot) return;

    // 3. Interactive 4-Stage Bean Transformation Timeline
    const stageBtns = expRoot.querySelectorAll('.pdp-stage-btn[data-stage]');
    const caption = document.getElementById('pdpStageCaption');

    const selectStage = (idx) => {
      stageBtns.forEach((b) => {
        const active = parseInt(b.getAttribute('data-stage'), 10) === idx;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (caption) {
        caption.style.opacity = '0';
        window.setTimeout(() => {
          caption.textContent = data.stages[idx] || data.stages[0];
          caption.style.opacity = '1';
        }, 110);
      }
    };

    stageBtns.forEach((btn) => {
      btn.addEventListener('click', () => selectStage(parseInt(btn.getAttribute('data-stage'), 10)));
    });
    selectStage(0);
  };

  hydrate();
})();
