/**
 * MADECAF — Main Client Engine
 * Features:
 * 1. 40-Second Apple Cinema Canvas Engine (4 Synchronized Terroir Scenes)
 * 2. Interactive B2B Shopping Cart with LocalStorage
 * 3. Algorithmic Coffee Sommelier (Sensory Matchmaker)
 * 4. B2B Checkout & Wholesale Modals with WhatsApp Link Generator
 * 5. Dynamic UI Controllers (Toast, Filter Tabs, Format Selectors)
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = reduceMotion ? 'auto' : 'smooth';

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));

  // Polite screen-reader announcements for changes that have no visible toast
  const liveRegion = document.createElement('div');
  liveRegion.className = 'sr-only';
  liveRegion.setAttribute('role', 'status');
  liveRegion.setAttribute('aria-live', 'polite');
  document.body.appendChild(liveRegion);
  const announce = (message) => {
    liveRegion.textContent = '';
    window.setTimeout(() => { liveRegion.textContent = message; }, 50);
  };

  // =========================================================================
  // 0. ACCESSIBLE DIALOGS (modals + cart drawer)
  // Closed dialogs are `inert` so their controls cannot receive focus.
  // =========================================================================
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const openDialogs = [];

  const getFocusable = (container) => Array.from(container.querySelectorAll(FOCUSABLE))
    .filter(el => el.offsetParent !== null || el === document.activeElement);

  const openDialog = (dialog, opener = document.activeElement) => {
    if (!dialog || openDialogs.some(d => d.el === dialog)) return;
    dialog.removeAttribute('inert');
    dialog.setAttribute('aria-hidden', 'false');
    dialog.classList.add('active');
    openDialogs.push({ el: dialog, opener });
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => {
      const target = dialog.querySelector('[data-autofocus]') || getFocusable(dialog)[0] || dialog;
      target.focus({ preventScroll: true });
    }, 60);
  };

  const closeDialog = (dialog, { restoreFocus = true } = {}) => {
    const idx = openDialogs.findIndex(d => d.el === dialog);
    if (idx === -1) return;
    const [{ opener }] = openDialogs.splice(idx, 1);
    dialog.classList.remove('active');
    dialog.setAttribute('aria-hidden', 'true');
    dialog.setAttribute('inert', '');
    if (openDialogs.length === 0) document.body.style.overflow = '';
    if (restoreFocus && opener && typeof opener.focus === 'function' && document.contains(opener)) {
      opener.focus({ preventScroll: true });
    }
  };

  document.addEventListener('keydown', (e) => {
    const top = openDialogs[openDialogs.length - 1];
    if (!top) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopImmediatePropagation();
      closeDialog(top.el);
      return;
    }
    if (e.key === 'Tab') {
      const items = getFocusable(top.el);
      if (items.length === 0) { e.preventDefault(); return; }
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !top.el.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !top.el.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    }
  }, true);

  // =========================================================================
  // 1. DATA & STATE MANAGEMENT
  // =========================================================================
  const PRODUCTS_DATA = {
    p1: {
      id: 'p1',
      name: 'Highland Robusta',
      origin: 'Madagascar',
      type: 'Green Robusta',
      process: 'Natural (Dry Process)',
      image: 'assets/images/product-natural-robusta.png',
      imageAlt: 'Highland Robusta Natural dry-process coffee cherries from Madagascar',
      description: 'Full-bodied with earthy notes, suitable for everyday coffee blends.',
      basePrice: 80.00,
      formats: {
        '1kg': { label: '1 kg Sample', price: 80.00, multiplier: 1 },
        '5kg': { label: '5 kg Pilot Order', price: 212.50, multiplier: 2.656 },
        '60kg': { label: 'Wholesale (min. 60 kg)', price: 0, isWholesale: true }
      }
    },
    p2: {
      id: 'p2',
      name: 'Select Robusta',
      origin: 'Madagascar',
      type: 'Green Robusta',
      process: 'Washed (Wet Process)',
      image: 'assets/images/product-washed-robusta.png',
      imageAlt: 'Select Robusta Washed wet-process green coffee beans from Madagascar',
      description: 'A balanced coffee option for roasters seeking a versatile Robusta with a distinctive Malagasy origin.',
      basePrice: 80.00,
      formats: {
        '1kg': { label: '1 kg Sample', price: 80.00, multiplier: 1 },
        '5kg': { label: '5 kg Pilot Order', price: 212.50, multiplier: 2.656 },
        '60kg': { label: 'Wholesale (min. 60 kg)', price: 0, isWholesale: true }
      }
    },
    p3: {
      id: 'p3',
      name: 'Signature Robusta',
      origin: 'Madagascar',
      type: 'Green Robusta',
      process: 'Honey Process',
      image: 'assets/images/product-honey-robusta.png',
      imageAlt: 'Signature Robusta Honey-process coffee beans drying in Madagascar',
      description: 'A distinctive specialty option for roasters exploring different processing methods and signature blends.',
      basePrice: 80.00,
      formats: {
        '1kg': { label: '1 kg Sample', price: 80.00, multiplier: 1 },
        '5kg': { label: '5 kg Pilot Order', price: 212.50, multiplier: 2.656 },
        '60kg': { label: 'Wholesale (min. 60 kg)', price: 0, isWholesale: true }
      }
    }
  };

  let cart = [];

  // Load cart from localStorage
  const loadCartFromStorage = () => {
    try {
      const stored = localStorage.getItem('madecaf_cart');
      if (stored) {
        cart = JSON.parse(stored);
      }
      localStorage.removeItem('madecaf_promo');
    } catch (e) {
      console.warn('Could not read from localStorage', e);
      cart = [];
    }
  };

  const saveCartToStorage = () => {
    try {
      localStorage.setItem('madecaf_cart', JSON.stringify(cart));
    } catch (e) {
      console.warn('Could not write to localStorage', e);
    }
  };

  // =========================================================================
  // 2. UI NOTIFICATIONS & TOASTS
  // =========================================================================
  const showToast = (message, duration = 3500) => {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    const icon = document.createElement('span');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '\u2713';
    const text = document.createElement('span');
    text.textContent = message;
    toast.append(icon, text);
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  };

  // =========================================================================
  // 3. CART CONTROLLER & SLIDE-OVER DRAWER
  // =========================================================================
  const cartSlideover = document.getElementById('cartSlideover');
  const cartBackdrop = document.getElementById('cartBackdrop');
  const openCartBtn = document.getElementById('openCartBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const btnContinueShopping = document.getElementById('btnContinueShopping');
  const btnContactFromCart = document.getElementById('btnContactFromCart');
  const cartCounter = document.getElementById('cartCounter');
  const cartItemsList = document.getElementById('cartItemsList');
  const cartSubtotalEl = document.getElementById('cartSubtotal');
  const cartTotalEl = document.getElementById('cartTotal');

  const openCart = (opener = openCartBtn) => {
    if (!cartSlideover) return;
    openDialog(cartSlideover, opener);
    cartBackdrop.classList.add('active');
    if (openCartBtn) openCartBtn.setAttribute('aria-expanded', 'true');
  };

  const closeCart = (options) => {
    if (!cartSlideover) return;
    closeDialog(cartSlideover, options);
    cartBackdrop.classList.remove('active');
    if (openCartBtn) openCartBtn.setAttribute('aria-expanded', 'false');
  };

  // Keep backdrop/button state in sync when Escape closes the drawer
  if (cartSlideover) {
    new MutationObserver(() => {
      if (!cartSlideover.classList.contains('active')) {
        cartBackdrop.classList.remove('active');
        if (openCartBtn) openCartBtn.setAttribute('aria-expanded', 'false');
      }
    }).observe(cartSlideover, { attributes: true, attributeFilter: ['class'] });
  }

  if (openCartBtn) openCartBtn.addEventListener('click', () => openCart(openCartBtn));
  if (closeCartBtn) closeCartBtn.addEventListener('click', () => closeCart());
  if (cartBackdrop) cartBackdrop.addEventListener('click', () => closeCart());
  if (btnContinueShopping) btnContinueShopping.addEventListener('click', () => closeCart());
  if (btnContactFromCart) {
    btnContactFromCart.addEventListener('click', () => {
      closeCart({ restoreFocus: false });
    });
  }

  const renderCart = () => {
    // Update counter
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    if (cartCounter) cartCounter.textContent = totalItems;

    // Render items
    if (!cartItemsList) return;
    if (cart.length === 0) {
      cartItemsList.innerHTML = `
        <div class="cart-empty-state">
          <svg class="cart-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <path d="M16 10a4 4 0 0 1-8 0"></path>
          </svg>
          <p><strong>Your sample cart is empty.</strong></p>
          <p style="font-size:0.85rem; margin-top:0.4rem;">Explore our Malagasy Robusta catalogue and request 1kg cupping or 5kg pilot test pouches.</p>
        </div>
      `;
    } else {
      cartItemsList.innerHTML = cart.map((item, idx) => {
        const name = escapeHtml(item.name);
        const label = `${name}, ${escapeHtml(item.formatLabel)}`;
        return `
        <div class="cart-item-card" data-index="${idx}">
          <div class="cart-item-top">
            <div>
              <div class="cart-item-name">${name}</div>
              <div class="cart-item-format">${escapeHtml(item.formatLabel)}, Unit: RM ${Number(item.price).toFixed(2)}</div>
            </div>
            <button type="button" class="cart-item-remove" data-action="remove" data-index="${idx}" aria-label="Remove ${label}">Remove</button>
          </div>
          <div class="cart-item-bottom">
            <div class="qty-controls" role="group" aria-label="Quantity of ${label}">
              <button type="button" class="qty-btn" data-action="decrease" data-index="${idx}" aria-label="Decrease quantity">-</button>
              <span class="qty-val">${item.quantity}</span>
              <button type="button" class="qty-btn" data-action="increase" data-index="${idx}" aria-label="Increase quantity">+</button>
            </div>
            <div class="cart-item-price">RM ${(item.price * item.quantity).toFixed(2)}</div>
          </div>
        </div>
      `;
      }).join('');
    }

    // Calculate totals
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const grandTotal = Math.max(0, subtotal);

    if (cartSubtotalEl) cartSubtotalEl.textContent = `RM ${subtotal.toFixed(2)}`;
    if (cartTotalEl) cartTotalEl.textContent = `RM ${grandTotal.toFixed(2)}`;

    saveCartToStorage();
  };

  // Cart item actions (Event delegation)
  if (cartItemsList) {
    cartItemsList.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.getAttribute('data-action');
      const index = parseInt(target.getAttribute('data-index'), 10);
      const item = cart[index];
      if (!item) return;

      if (action === 'increase') {
        item.quantity += 1;
        renderCart();
        announce(`${item.name}: quantity ${item.quantity}`);
      } else if (action === 'decrease') {
        if (item.quantity > 1) {
          item.quantity -= 1;
          renderCart();
          announce(`${item.name}: quantity ${item.quantity}`);
        } else {
          cart.splice(index, 1);
          renderCart();
          announce(`${item.name} removed from cart`);
        }
      } else if (action === 'remove') {
        cart.splice(index, 1);
        renderCart();
        showToast('Item removed from cart');
      }

      // Re-rendering replaces the buttons: keep keyboard focus inside the drawer
      const sameControl = cartItemsList.querySelector(`[data-action="${action}"][data-index="${index}"]`)
        || cartItemsList.querySelector('[data-action="remove"]')
        || closeCartBtn;
      if (sameControl) sameControl.focus();
    });
  }

  // Add to cart helper function
  const addToCart = (productId, formatKey = '1kg') => {
    const product = PRODUCTS_DATA[productId];
    if (!product) return;

    const formatData = product.formats[formatKey];
    if (!formatData) return;

    if (formatData.isWholesale) {
      openWholesaleModal(product.name);
      return;
    }

    const existingIndex = cart.findIndex(item => item.id === productId && item.formatKey === formatKey);
    if (existingIndex > -1) {
      cart[existingIndex].quantity += 1;
    } else {
      cart.push({
        id: productId,
        name: product.name,
        formatKey: formatKey,
        formatLabel: formatData.label,
        price: formatData.price,
        quantity: 1
      });
    }

    renderCart();
    openCart(document.activeElement);
    showToast(`Added ${product.name} (${formatKey}) to cart`);
  };

  // =========================================================================
  // 4. PRODUCT DETAIL PAGE HYDRATION & CATALOGUE CONTROLLERS
  // =========================================================================
  const productGrid = document.getElementById('productGrid');
  const catTabBtns = document.querySelectorAll('.cat-tab-btn');
  const catalogueStatus = document.getElementById('catalogueStatus');

  // Filter buttons (toggle buttons, announced via a live region)
  catTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      catTabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filter = btn.getAttribute('data-filter');
      const cards = document.querySelectorAll('.product-card');
      let visible = 0;

      cards.forEach(card => {
        const cat = card.getAttribute('data-category');
        const show = filter === 'all' || cat === filter;
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (catalogueStatus) {
        catalogueStatus.textContent = `Showing ${visible} ${visible === 1 ? 'coffee' : 'coffees'}: ${btn.textContent.replace(/\s+/g, ' ').trim()}`;
      }
    });
  });

  // Format selection on product cards
  document.querySelectorAll('.format-selector').forEach(selector => {
    const card = selector.closest('.product-card');
    const productId = card.getAttribute('data-id');
    const priceAmountEl = card.querySelector('.price-amount');
    const priceUnitEl = card.querySelector('.price-unit');
    const optButtons = selector.querySelectorAll('.format-opt');

    optButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        optButtons.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');

        const format = btn.getAttribute('data-format');
        const product = PRODUCTS_DATA[productId];
        const actionBtn = card.querySelector('[data-action="add-to-cart"]');
        const btnText = actionBtn ? actionBtn.querySelector('.btn-text') : null;

        if (format === '60kg') {
          priceAmountEl.textContent = 'Min. 60 kg';
          priceUnitEl.textContent = '/ Custom Quote';
          if (actionBtn) {
            actionBtn.classList.add('btn-quote-mode');
            if (btnText) btnText.textContent = 'Request a Quote';
          }
        } else {
          const itemPrice = product.formats[format].price;
          priceAmountEl.textContent = itemPrice.toFixed(2);
          priceUnitEl.textContent = format === '1kg' ? '/ 1 kg sample' : '/ 5 kg pilot';
          if (actionBtn) {
            actionBtn.classList.remove('btn-quote-mode');
            if (btnText) btnText.textContent = 'Add to Cart';
          }
        }
      });
    });
  });

  // Add to cart buttons on cards
  document.querySelectorAll('[data-action="add-to-cart"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const productId = card.getAttribute('data-id');
      const activeFormatBtn = card.querySelector('.format-opt.active');
      const formatKey = activeFormatBtn ? activeFormatBtn.getAttribute('data-format') : '1kg';

      if (formatKey === '60kg') {
        const product = PRODUCTS_DATA[productId];
        openWholesaleModal(product ? product.name : 'Highland Robusta');
        return;
      }
      addToCart(productId, formatKey);
    });
  });

  // =========================================================================
  // 5. APPLE CINEMA THEATER ENGINE (Dynamic 40s HTML5 Canvas)
  // =========================================================================
  const canvas = document.getElementById('cinemaCanvas');
  const cinemaGlow = document.getElementById('cinemaGlow');
  const hudPlayToggle = document.getElementById('hudPlayToggle');
  const canvasPlayCenter = document.getElementById('canvasPlayCenter');
  const progressBarContainer = document.getElementById('progressBarContainer');
  const progressBarFill = document.getElementById('progressBarFill');
  const progressHandle = document.getElementById('progressHandle');
  const hudTimer = document.getElementById('hudTimer');
  const hudSceneTag = document.getElementById('hudSceneTag');
  const hudFullscreen = document.getElementById('hudFullscreen');
  const chapterBtns = document.querySelectorAll('.chapter-btn');

  let ctx = canvas ? canvas.getContext('2d') : null;
  // Users who prefer reduced motion start on a still frame and can press Play
  let isPlaying = !reduceMotion;
  let cinemaVisible = true;
  let lastAnnouncedSecond = -1;
  let lastSceneTag = '';
  let currentTime = 0; // 0 to 40 seconds
  const DURATION = 40.0;
  let lastTimestamp = 0;
  let animationFrameId = null;

  // Scene definitions
  const SCENES = [
    {
      id: 1,
      start: 0,
      end: 10,
      tag: 'SCENE 1 / 4: TERROIR & INDIGENOUS CANOPY',
      title: 'THE WILD GREEN HEART',
      sub: 'Mananjary, Sambirano & Masomeloka (Altitude 450m)',
      glow: 'rgba(54, 63, 50, 0.45)'
    },
    {
      id: 2,
      start: 10,
      end: 20,
      tag: 'SCENE 2 / 4: SELECTIVE HARVEST & SCREEN 18',
      title: 'PRECISION SORTING',
      sub: 'Density Calibration, Defect Count &le; 5, Moisture 11.2%',
      glow: 'rgba(113, 117, 94, 0.45)'
    },
    {
      id: 3,
      start: 20,
      end: 30,
      tag: 'SCENE 3 / 4: DIRECT MALAYSIA AIR CORRIDOR',
      title: 'AIR FREIGHT COURIER',
      sub: 'Antananarivo (TNR) &rarr; Kuala Lumpur (KUL), Nitrogen Foil Pouches',
      glow: 'rgba(164, 136, 102, 0.45)'
    },
    {
      id: 4,
      start: 30,
      end: 40,
      tag: 'SCENE 4 / 4: THE CUPPING TABLE',
      title: 'SPECIALTY CUPPING SCORE',
      sub: 'Zero Harshness, Rich Crema: Cocoa Nibs, Toasted Almond, Cane Sugar',
      glow: 'rgba(122, 75, 42, 0.45)'
    }
  ];

  const getSceneForTime = (time) => {
    return SCENES.find(s => time >= s.start && time < s.end) || SCENES[3];
  };

  // Particles for atmospheric feel
  const particles = Array.from({ length: 45 }, () => ({
    x: Math.random() * 1280,
    y: Math.random() * 720,
    radius: Math.random() * 2 + 1,
    vx: (Math.random() - 0.5) * 0.4,
    vy: -Math.random() * 0.8 - 0.2,
    alpha: Math.random() * 0.6 + 0.2
  }));

  const drawScene = (t) => {
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const scene = getSceneForTime(t);
    const sceneProgress = (t - scene.start) / (scene.end - scene.start);

    // Dynamic Background Gradient
    let bgGrad = ctx.createLinearGradient(0, 0, w, h);
    if (scene.id === 1) {
      bgGrad.addColorStop(0, '#121911');
      bgGrad.addColorStop(0.5, '#222B1E');
      bgGrad.addColorStop(1, '#0C110B');
    } else if (scene.id === 2) {
      bgGrad.addColorStop(0, '#1C211A');
      bgGrad.addColorStop(0.5, '#2F3630');
      bgGrad.addColorStop(1, '#151914');
    } else if (scene.id === 3) {
      bgGrad.addColorStop(0, '#192026');
      bgGrad.addColorStop(0.5, '#2A343D');
      bgGrad.addColorStop(1, '#11151A');
    } else {
      bgGrad.addColorStop(0, '#261C14');
      bgGrad.addColorStop(0.5, '#3D2A1C');
      bgGrad.addColorStop(1, '#150E09');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Topographic / Atmospheric contour rings
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1.5;
    for (let r = 100; r < 900; r += 120) {
      ctx.beginPath();
      ctx.arc(w / 2 + Math.sin(t * 0.5) * 40, h / 2 + Math.cos(t * 0.3) * 30, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Specific Scene Animations
    if (scene.id === 1) {
      // Scene 1: Lush Hills & Sunrise Ray
      ctx.save();
      // Sun glow
      const sunGrad = ctx.createRadialGradient(w * 0.7, h * 0.35, 10, w * 0.7, h * 0.35, 350);
      sunGrad.addColorStop(0, 'rgba(235, 212, 187, 0.4)');
      sunGrad.addColorStop(1, 'rgba(235, 212, 187, 0)');
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(w * 0.7, h * 0.35, 350, 0, Math.PI * 2);
      ctx.fill();

      // Terroir Rolling Hills silhouettes
      ctx.fillStyle = 'rgba(38, 45, 35, 0.85)';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 40) {
        let y = h * 0.65 + Math.sin((x * 0.003) + (t * 0.2)) * 60 + Math.cos(x * 0.008) * 30;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Front hill
      ctx.fillStyle = '#1A2118';
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 40) {
        let y = h * 0.78 + Math.cos((x * 0.004) - (t * 0.3)) * 40;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

    } else if (scene.id === 2) {
      // Scene 2: Calibrated Screen 18 Sieve & Falling Green Beans
      ctx.save();
      const cx = w / 2;
      const cy = h / 2 - 20;

      // Sieve Grid
      ctx.strokeStyle = 'rgba(220, 220, 217, 0.12)';
      ctx.lineWidth = 1;
      for (let gx = cx - 240; gx <= cx + 240; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, cy - 140);
        ctx.lineTo(gx, cy + 140);
        ctx.stroke();
      }
      for (let gy = cy - 140; gy <= cy + 140; gy += 24) {
        ctx.beginPath();
        ctx.moveTo(cx - 240, gy);
        ctx.lineTo(cx + 240, gy);
        ctx.stroke();
      }

      // Screen 18 Precision Circle
      ctx.strokeStyle = '#A48866';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 180 + Math.sin(t * 2) * 5, 0, Math.PI * 2);
      ctx.stroke();

      // Calibrated Bean in Center
      ctx.fillStyle = '#71755E';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 60, 40, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#EBE2D5';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 25, 0.4, 2.7);
      ctx.stroke();

      ctx.restore();

    } else if (scene.id === 3) {
      // Scene 3: Air Freight Corridor TNR to KUL
      ctx.save();
      const p1x = w * 0.25;
      const p1y = h * 0.65;
      const p2x = w * 0.75;
      const p2y = h * 0.35;

      // Arc Flight Path
      ctx.strokeStyle = 'rgba(164, 136, 102, 0.35)';
      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.quadraticCurveTo(w * 0.5, h * 0.1, p2x, p2y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Flight plane indicator
      const arcT = (sceneProgress * 1.2) % 1.0;
      const planeX = (1 - arcT) * (1 - arcT) * p1x + 2 * (1 - arcT) * arcT * (w * 0.5) + arcT * arcT * p2x;
      const planeY = (1 - arcT) * (1 - arcT) * p1y + 2 * (1 - arcT) * arcT * (h * 0.1) + arcT * arcT * p2y;

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(planeX, planeY, 6, 0, Math.PI * 2);
      ctx.fill();

      // Pulse ring around plane
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(planeX, planeY, 14 + Math.sin(t * 8) * 4, 0, Math.PI * 2);
      ctx.stroke();

      // Hub nodes
      ctx.fillStyle = '#A48866';
      ctx.beginPath();
      ctx.arc(p1x, p1y, 9, 0, Math.PI * 2);
      ctx.arc(p2x, p2y, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '600 15px "Space Grotesk", monospace';
      ctx.fillText('MADAGASCAR (TNR)', p1x - 70, p1y + 35);
      ctx.fillText('KUALA LUMPUR (KUL)', p2x - 70, p2y + 35);
      ctx.restore();

    } else {
      // Scene 4: Cupping Radar & Sensory Notes
      ctx.save();
      const cx = w / 2;
      const cy = h / 2 - 15;

      // Radar rings
      ctx.strokeStyle = 'rgba(235, 226, 213, 0.15)';
      ctx.lineWidth = 1;
      [50, 100, 150].forEach(r => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Sensory polygon
      ctx.fillStyle = 'rgba(122, 75, 42, 0.45)';
      ctx.strokeStyle = '#E5D4BB';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const angles = [0, (Math.PI * 2) / 5, ((Math.PI * 2) * 2) / 5, ((Math.PI * 2) * 3) / 5, ((Math.PI * 2) * 4) / 5];
      const radii = [135, 120, 140, 130, 115];
      angles.forEach((ang, i) => {
        const px = cx + Math.cos(ang - Math.PI / 2) * (radii[i] + Math.sin(t * 2 + i) * 6);
        const py = cy + Math.sin(ang - Math.PI / 2) * (radii[i] + Math.sin(t * 2 + i) * 6);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }

    // Floating particles (Misty canopies / green bean pollen)
    ctx.save();
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < 0) p.y = h;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;

      ctx.fillStyle = `rgba(235, 226, 213, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Cinematic Central Typography Overlay
    ctx.save();
    ctx.textAlign = 'center';

    // Eyebrow Tag
    ctx.fillStyle = 'rgba(235, 226, 213, 0.75)';
    ctx.font = '700 13px "Space Grotesk", monospace';
    ctx.letterSpacing = '0.15em';
    ctx.fillText(scene.tag, w / 2, h * 0.28);

    // Grand Scene Title
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(scene.title, w / 2, h * 0.36);

    // Subtitle Spec
    ctx.fillStyle = '#E5D4BB';
    ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(scene.sub.replace('&rarr;', '→').replace('&le;', '≤'), w / 2, h * 0.42);

    ctx.restore();
  };

  // Cinema loop (skips work while off-screen or in a background tab)
  let needsRedraw = true;
  const updateCinema = (timestamp) => {
    if (!lastTimestamp) lastTimestamp = timestamp;
    const dt = Math.min(0.1, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;

    if (cinemaVisible && !document.hidden) {
      if (isPlaying) {
        currentTime += dt;
        if (currentTime >= DURATION) {
          currentTime = 0; // Seamless loop
        }
        updateHud();
      }

      // With reduced motion, a paused reel is a still frame
      if (isPlaying || !reduceMotion || needsRedraw) {
        drawScene(currentTime);
        needsRedraw = false;
      }
    }
    animationFrameId = requestAnimationFrame(updateCinema);
  };

  const updateHud = () => {
    needsRedraw = true;
    // Progress fill & handle
    const pct = (currentTime / DURATION) * 100;
    if (progressBarFill) progressBarFill.style.width = `${pct}%`;
    if (progressHandle) progressHandle.style.left = `${pct}%`;

    // Timer text
    const secs = Math.floor(currentTime);
    const formatted = `00:${secs < 10 ? '0' : ''}${secs} / 00:40`;
    if (hudTimer) hudTimer.textContent = formatted;

    if (progressBarContainer && secs !== lastAnnouncedSecond) {
      lastAnnouncedSecond = secs;
      progressBarContainer.setAttribute('aria-valuenow', String(secs));
      progressBarContainer.setAttribute('aria-valuetext', `${secs} of 40 seconds`);
    }

    // Scene tag & ambient glow
    const scene = getSceneForTime(currentTime);
    if (scene.tag !== lastSceneTag) {
      lastSceneTag = scene.tag;
      if (hudSceneTag) hudSceneTag.textContent = scene.tag;
      if (cinemaGlow) cinemaGlow.style.background = `radial-gradient(circle, ${scene.glow} 0%, rgba(27, 33, 26, 0.2) 50%, transparent 70%)`;

      // Active Chapter button
      chapterBtns.forEach(btn => {
        const seek = parseFloat(btn.getAttribute('data-seek'));
        const isActive = currentTime >= seek && currentTime < seek + 10;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }
  };

  const syncPlayUI = () => {
    const playIcon = hudPlayToggle ? hudPlayToggle.querySelector('.icon-play') : null;
    const pauseIcon = hudPlayToggle ? hudPlayToggle.querySelector('.icon-pause') : null;
    if (playIcon) playIcon.style.display = isPlaying ? 'none' : 'block';
    if (pauseIcon) pauseIcon.style.display = isPlaying ? 'block' : 'none';
    if (canvasPlayCenter) canvasPlayCenter.style.display = isPlaying ? 'none' : 'flex';
    if (hudPlayToggle) hudPlayToggle.setAttribute('aria-label', isPlaying ? 'Pause origin reel' : 'Play origin reel');
  };

  const togglePlay = () => {
    const centerHadFocus = document.activeElement === canvasPlayCenter;
    isPlaying = !isPlaying;
    syncPlayUI();
    // The centre button disappears while playing; keep focus on a visible control
    if (centerHadFocus && isPlaying && hudPlayToggle) hudPlayToggle.focus();
  };

  if (hudPlayToggle) hudPlayToggle.addEventListener('click', togglePlay);
  if (canvasPlayCenter) canvasPlayCenter.addEventListener('click', togglePlay);

  // Chapter buttons seek
  chapterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const seek = parseFloat(btn.getAttribute('data-seek'));
      currentTime = seek;
      if (!isPlaying) togglePlay();
      updateHud();
    });
  });

  // Scrubbing via the timeline slider (pointer + keyboard)
  if (progressBarContainer) {
    progressBarContainer.addEventListener('click', (e) => {
      const rect = progressBarContainer.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const pct = Math.max(0, Math.min(1, clickX / rect.width));
      currentTime = pct * DURATION;
      updateHud();
    });

    progressBarContainer.addEventListener('keydown', (e) => {
      const steps = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 };
      let next = null;
      if (e.key in steps) next = currentTime + steps[e.key];
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = DURATION - 0.01;
      if (next === null) return;
      e.preventDefault();
      currentTime = Math.max(0, Math.min(DURATION - 0.01, next));
      updateHud();
    });
  }

  // Fullscreen toggle for cinema
  if (hudFullscreen && canvas) {
    hudFullscreen.addEventListener('click', () => {
      const theater = document.getElementById('cinemaTheater');
      if (!document.fullscreenElement) {
        if (theater.requestFullscreen) theater.requestFullscreen();
      } else {
        if (document.exitFullscreen) document.exitFullscreen();
      }
    });
  }

  // Start Cinema loop
  if (canvas) {
    syncPlayUI();
    updateHud();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        cinemaVisible = entries[0].isIntersecting;
      }).observe(canvas);
    }
    animationFrameId = requestAnimationFrame(updateCinema);
  }

  // =========================================================================
  // 6. COFFEE MATCHMAKER (Qualitative Preferences -> Custom Sourcing Brief)
  // =========================================================================
  const matchmakerForm = document.getElementById('matchmakerForm');
  const matchResult = document.getElementById('matchResult');
  const briefSummaryGrid = document.getElementById('briefSummaryGrid');
  const btnCloseBrief = document.getElementById('btnCloseBrief');
  const btnApplyMatchToSourcing = document.getElementById('btnApplyMatchToSourcing');
  const matchmakerPrefillNotice = document.getElementById('matchmakerPrefillNotice');
  const btnApplyMatchToContact = document.getElementById('btnApplyMatchToContact');

  let lastMatch = null;

  // Compact Multi-Select Desired Flavour Notes Dropdown + Custom Notes
  const flavourDropdown = document.getElementById('flavourDropdown');
  const flavourDropdownTrigger = document.getElementById('flavourDropdownTrigger');
  const flavourDropdownSummary = document.getElementById('flavourDropdownSummary');
  const flavourSelectedTags = document.getElementById('flavourSelectedTags');
  const flavourDropdownPanel = document.getElementById('flavourDropdownPanel');
  const critFlavourOther = document.getElementById('critFlavourOther');
  const btnAddCustomFlavour = document.getElementById('btnAddCustomFlavour');
  const btnClearFlavours = document.getElementById('btnClearFlavours');
  const btnDoneFlavours = document.getElementById('btnDoneFlavours');

  let customFlavourNotes = [];

  const getSelectedFlavours = () => {
    const selected = [];
    if (flavourDropdownPanel) {
      flavourDropdownPanel.querySelectorAll('input[type="checkbox"]:checked').forEach(cb => {
        selected.push(cb.value);
      });
    }
    customFlavourNotes.forEach(note => selected.push(note));
    return selected;
  };

  const renderFlavourSelectionUI = () => {
    const selected = getSelectedFlavours();

    if (flavourDropdownSummary) {
      if (selected.length === 0) {
        flavourDropdownSummary.textContent = 'Select desired flavour notes...';
        flavourDropdownSummary.classList.add('is-placeholder');
      } else if (selected.length <= 3) {
        flavourDropdownSummary.textContent = selected.join(', ');
        flavourDropdownSummary.classList.remove('is-placeholder');
      } else {
        flavourDropdownSummary.textContent = `${selected.slice(0, 2).join(', ')} (+${selected.length - 2} more)`;
        flavourDropdownSummary.classList.remove('is-placeholder');
      }
    }

    if (flavourSelectedTags) {
      if (selected.length === 0) {
        flavourSelectedTags.innerHTML = '';
        flavourSelectedTags.style.display = 'none';
      } else {
        flavourSelectedTags.style.display = 'flex';
        flavourSelectedTags.innerHTML = selected.map(note => {
          const isCustom = customFlavourNotes.includes(note);
          const safe = escapeHtml(note);
          return `<span class="flavour-tag-chip">${safe}<button type="button" class="flavour-tag-remove" data-remove-note="${safe}" data-is-custom="${isCustom}" aria-label="Remove ${safe}">&times;</button></span>`;
        }).join('');
      }
    }
  };

  const closeFlavourDropdown = () => {
    if (!flavourDropdown) return;
    flavourDropdown.classList.remove('open');
    if (flavourDropdownTrigger) flavourDropdownTrigger.setAttribute('aria-expanded', 'false');
  };

  const addCustomNoteFromInput = () => {
    if (!critFlavourOther) return;
    const raw = critFlavourOther.value.trim();
    if (!raw) return;
    const existing = getSelectedFlavours().map(n => n.toLowerCase());
    if (!existing.includes(raw.toLowerCase())) {
      customFlavourNotes.push(raw);
    }
    critFlavourOther.value = '';
    renderFlavourSelectionUI();
  };

  if (flavourDropdown && flavourDropdownTrigger && flavourDropdownPanel) {
    flavourDropdownTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = flavourDropdown.classList.toggle('open');
      flavourDropdownTrigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    flavourDropdownPanel.addEventListener('change', (e) => {
      if (e.target && e.target.matches('input[type="checkbox"]')) {
        renderFlavourSelectionUI();
      }
    });

    if (btnAddCustomFlavour) {
      btnAddCustomFlavour.addEventListener('click', addCustomNoteFromInput);
    }

    if (critFlavourOther) {
      critFlavourOther.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          addCustomNoteFromInput();
        }
      });
    }

    if (btnClearFlavours) {
      btnClearFlavours.addEventListener('click', () => {
        flavourDropdownPanel.querySelectorAll('input[type="checkbox"]:checked').forEach(cb => {
          cb.checked = false;
        });
        customFlavourNotes = [];
        if (critFlavourOther) critFlavourOther.value = '';
        renderFlavourSelectionUI();
      });
    }

    if (btnDoneFlavours) {
      btnDoneFlavours.addEventListener('click', () => {
        addCustomNoteFromInput();
        closeFlavourDropdown();
        flavourDropdownTrigger.focus();
      });
    }

    if (flavourSelectedTags) {
      flavourSelectedTags.addEventListener('click', (e) => {
        const btn = e.target.closest('.flavour-tag-remove');
        if (!btn) return;
        const noteToRemove = btn.getAttribute('data-remove-note');
        const isCustom = btn.getAttribute('data-is-custom') === 'true';
        if (isCustom) {
          customFlavourNotes = customFlavourNotes.filter(n => n !== noteToRemove);
        } else {
          flavourDropdownPanel.querySelectorAll('input[type="checkbox"]').forEach(cb => {
            if (cb.value === noteToRemove) cb.checked = false;
          });
        }
        renderFlavourSelectionUI();
        const nextChip = flavourSelectedTags.querySelector('.flavour-tag-remove');
        (nextChip || flavourDropdownTrigger).focus();
      });
    }

    document.addEventListener('click', (e) => {
      if (!flavourDropdown.contains(e.target)) {
        closeFlavourDropdown();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && flavourDropdown.classList.contains('open')) {
        const hadFocusInside = flavourDropdown.contains(document.activeElement);
        closeFlavourDropdown();
        if (hadFocusInside) flavourDropdownTrigger.focus();
      }
    });

    renderFlavourSelectionUI();
  }

  if (matchmakerForm) {
    matchmakerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      addCustomNoteFromInput();
      closeFlavourDropdown();

      const roastSelect = document.getElementById('critRoast');
      const processSelect = document.getElementById('critProcess');
      const appSelect = document.getElementById('critApplication');
      const bodySelect = document.getElementById('critBody');
      const aciditySelect = document.getElementById('critAcidity');
      const budgetInput = document.getElementById('critBudget');
      const quantityInput = document.getElementById('critQuantity');

      const roastVal = roastSelect ? roastSelect.value : 'Medium';
      const processVal = processSelect ? processSelect.value : 'No preference';
      const appVal = appSelect ? appSelect.value : 'Espresso';
      const bodyVal = bodySelect ? bodySelect.value : 'Full';
      const acidityVal = aciditySelect ? aciditySelect.value : 'Low';

      const rawBudget = budgetInput ? budgetInput.value.trim() : '';
      const rawQuantity = quantityInput ? quantityInput.value.trim() : '';
      const budgetVal = rawBudget !== '' && !Number.isNaN(Number(rawBudget))
        ? `RM ${Number(rawBudget).toLocaleString('en-MY')}`
        : 'Not specified';
      const quantityVal = rawQuantity !== '' && !Number.isNaN(Number(rawQuantity))
        ? `${Number(rawQuantity).toLocaleString('en-MY')} kg`
        : 'Not specified';

      const selectedFlavours = getSelectedFlavours();
      const flavoursText = selectedFlavours.length > 0 ? selectedFlavours.join(', ') : 'No specific preference';

      const formattedBrief =
        `CUSTOM SOURCING BRIEF\n` +
        `- Roasting Profile: ${roastVal}\n` +
        `- Preferred Processing: ${processVal}\n` +
        `- Intended Application: ${appVal}\n` +
        `- Body: ${bodyVal}\n` +
        `- Acidity: ${acidityVal}\n` +
        `- Desired Flavour Notes: ${flavoursText}\n` +
        `- Estimated Budget (RM): ${budgetVal}\n` +
        `- Desired Quantity (kg): ${quantityVal}`;

      lastMatch = {
        roast: roastVal,
        process: processVal,
        flavours: flavoursText,
        body: bodyVal,
        acidity: acidityVal,
        application: appVal,
        budget: budgetVal,
        quantity: quantityVal,
        formattedBrief
      };

      if (briefSummaryGrid) {
        briefSummaryGrid.innerHTML = `
          <div class="brief-item">
            <span class="brief-label">Roasting Profile</span>
            <strong class="brief-val">${escapeHtml(roastVal)}</strong>
          </div>
          <div class="brief-item">
            <span class="brief-label">Preferred Processing</span>
            <strong class="brief-val">${escapeHtml(processVal)}</strong>
          </div>
          <div class="brief-item">
            <span class="brief-label">Intended Application</span>
            <strong class="brief-val">${escapeHtml(appVal)}</strong>
          </div>
          <div class="brief-item">
            <span class="brief-label">Body</span>
            <strong class="brief-val">${escapeHtml(bodyVal)}</strong>
          </div>
          <div class="brief-item">
            <span class="brief-label">Acidity</span>
            <strong class="brief-val">${escapeHtml(acidityVal)}</strong>
          </div>
          <div class="brief-item">
            <span class="brief-label">Desired Flavour Notes</span>
            <strong class="brief-val">${escapeHtml(flavoursText)}</strong>
          </div>
          <div class="brief-item">
            <span class="brief-label">Estimated Budget (RM)</span>
            <strong class="brief-val">${escapeHtml(budgetVal)}</strong>
          </div>
          <div class="brief-item">
            <span class="brief-label">Desired Quantity (kg)</span>
            <strong class="brief-val">${escapeHtml(quantityVal)}</strong>
          </div>
        `;
      }

      if (matchResult) {
        matchResult.style.display = 'block';
        matchResult.scrollIntoView({ behavior: scrollBehavior, block: 'nearest' });
        matchResult.focus({ preventScroll: true });
      }

      if (matchmakerPrefillNotice) {
        matchmakerPrefillNotice.style.display = 'block';
      }

      showToast('Custom Sourcing Brief generated.');
    });
  }

  if (btnCloseBrief && matchResult) {
    btnCloseBrief.addEventListener('click', () => {
      matchResult.style.display = 'none';
      const submitBtn = document.getElementById('btnCalculateMatch');
      if (submitBtn) submitBtn.focus();
    });
  }

  function applyBriefToContactForm(scrollToSection = true) {
    if (!lastMatch) return;
    const messageInput = document.getElementById('contactMessage');
    const contactSection = document.getElementById('contact');
    const nameInput = document.getElementById('contactName');
    const fullBriefText = `${lastMatch.formattedBrief}\n\nHello MADECAF team, please review our qualitative preferences above so we can discuss sourcing possibilities together.`;

    if (!contactSection) {
      try {
        sessionStorage.setItem('madecaf_wholesale_prefill', fullBriefText);
      } catch (e) { /* ignore storage errors */ }
      window.location.href = 'contact.html';
      return;
    }

    if (messageInput) {
      if (!messageInput.value.includes('CUSTOM SOURCING BRIEF')) {
        messageInput.value = messageInput.value
          ? `${messageInput.value}\n\n${lastMatch.formattedBrief}`
          : fullBriefText;
      } else {
        messageInput.value = fullBriefText;
      }
    }

    if (scrollToSection && contactSection) {
      const headerEl = document.getElementById('mainHeader');
      const headerOffset = headerEl ? headerEl.offsetHeight : 65;
      const topPos = Math.ceil(contactSection.getBoundingClientRect().top + window.scrollY - headerOffset);
      window.scrollTo({ top: Math.max(0, topPos), behavior: scrollBehavior });
      if (nameInput) setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
    }

    showToast('Custom Sourcing Brief added to the Contact form.');
  }

  if (btnApplyMatchToSourcing) {
    btnApplyMatchToSourcing.addEventListener('click', () => {
      applyBriefToContactForm(true);
    });
  }

  if (btnApplyMatchToContact) {
    btnApplyMatchToContact.addEventListener('click', () => {
      applyBriefToContactForm(false);
    });
  }

  // =========================================================================
  // 7. B2B SAMPLE CHECKOUT MODAL & ORDER CONFIRMATION
  // =========================================================================
  const btnProceedCheckout = document.getElementById('btnProceedCheckout');
  const checkoutModal = document.getElementById('checkoutModal');
  const checkoutRecapBox = document.getElementById('checkoutRecapBox');
  const checkoutConfirmForm = document.getElementById('checkoutConfirmForm');

  if (btnProceedCheckout) {
    btnProceedCheckout.addEventListener('click', () => {
      if (cart.length === 0) {
        showToast('Please add at least one sample pouch to your cart.');
        return;
      }

      // Render order recap
      const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
      const total = subtotal;

      const itemsSummary = cart.map(i => `- ${i.quantity}x ${escapeHtml(i.name)} (${escapeHtml(i.formatLabel)}): RM ${(i.price * i.quantity).toFixed(2)}`).join('<br>');

      checkoutRecapBox.innerHTML = `
        <div style="font-weight:700; color:var(--c-botanical); margin-bottom:0.4rem;">Selected Sample Pouches (${cart.reduce((a, b) => a + b.quantity, 0)} items):</div>
        <div style="font-size:0.85rem; color:var(--c-muted-text); margin-bottom:0.75rem;">${itemsSummary}</div>
        <div style="border-top:1px solid rgba(54,63,50,0.1); padding-top:0.4rem; font-weight:700;">
          Estimated Total: RM ${total.toFixed(2)}
        </div>
      `;

      closeCart({ restoreFocus: false });
      openDialog(checkoutModal, openCartBtn);
    });
  }

  if (checkoutConfirmForm) {
    checkoutConfirmForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const roastery = document.getElementById('chkRoasteryName').value.trim();
      const person = document.getElementById('chkContactPerson').value.trim();
      const email = document.getElementById('chkEmail').value.trim();
      const phone = document.getElementById('chkPhone').value.trim();
      const address = document.getElementById('chkAddress').value.trim();

      const cartSummaryText = cart.map(i => `${i.quantity}x ${i.name} [${i.formatLabel}]`).join(', ');
      const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

      // Construct formatted WhatsApp message payload
      const waMsg = encodeURIComponent(
        `*NEW MADECAF B2B SAMPLE ORDER*\n\n` +
        `*Roastery:* ${roastery}\n` +
        `*Contact:* ${person}\n` +
        `*Email:* ${email}\n` +
        `*WhatsApp:* ${phone}\n` +
        `*Delivery Address:* ${address}\n\n` +
        `*Samples Requested:*\n${cartSummaryText}\n` +
        `*Total Estimate:* RM ${total.toFixed(2)}\n\n` +
        `_Please confirm dispatch availability and courier invoice._`
      );

      closeDialog(checkoutModal);
      showToast('Sample request transmitted! Opening WhatsApp desk...');

      // Reset cart
      cart = [];
      saveCartToStorage();
      renderCart();

      // Open WhatsApp direct hotline
      setTimeout(() => {
        window.open(`https://wa.me/601160808293?text=${waMsg}`, '_blank');
      }, 600);
    });
  }

  // =========================================================================
  // 8. WHOLESALE INQUIRY ROUTING & EQUIPMENT CONTROLLERS
  // =========================================================================
  const openWholesaleModal = (coffeeName) => {
    const contactSection = document.getElementById('contact');
    const messageInput = document.getElementById('contactMessage');
    const nameInput = document.getElementById('contactName');
    const selectedCoffee = coffeeName || 'Malagasy Green Robusta';
    const prefillText = `WHOLESALE INQUIRY: ${selectedCoffee} (MOQ 60 kg)\n\nHello MADECAF team, we would like to discuss wholesale availability and shipping terms for ${selectedCoffee}.`;

    if (!contactSection) {
      try {
        sessionStorage.setItem('madecaf_wholesale_prefill', prefillText);
      } catch (e) { /* ignore storage errors */ }
      window.location.href = 'contact.html';
      return;
    }

    if (messageInput) {
      messageInput.value = prefillText;
    }

    if (contactSection) {
      const headerEl = document.getElementById('mainHeader');
      const headerOffset = headerEl ? headerEl.offsetHeight : 65;
      const topPos = Math.ceil(contactSection.getBoundingClientRect().top + window.scrollY - headerOffset);
      window.scrollTo({ top: Math.max(0, topPos), behavior: 'smooth' });
      if (nameInput) setTimeout(() => nameInput.focus(), 450);
    }

    showToast(`Wholesale inquiry for ${selectedCoffee} loaded into the Contact form.`);
  };

  // Apply any cross-page sourcing brief or wholesale inquiry prefill
  try {
    const pendingWholesale = sessionStorage.getItem('madecaf_wholesale_prefill');
    const contactMsgEl = document.getElementById('contactMessage');
    if (pendingWholesale && contactMsgEl) {
      contactMsgEl.value = pendingWholesale;
      sessionStorage.removeItem('madecaf_wholesale_prefill');
      showToast('Your sourcing details have been loaded into the Contact form.');
    }
  } catch (e) { /* ignore storage errors */ }

  // =========================================================================
  // 9. GENERAL MODALS (Privacy, Terms, Delivery, Refund, Close triggers)
  // Escape is handled by the dialog manager (section 0).
  // =========================================================================
  document.querySelectorAll('[data-modal]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const modalId = trigger.getAttribute('data-modal');
      openDialog(document.getElementById(modalId), trigger);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const overlay = btn.closest('.modal-overlay');
      if (overlay) closeDialog(overlay);
    });
  });

  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeDialog(modal);
    });
  });

  // =========================================================================
  // 10. SOURCING CONTACT FORM & FEEDBACK FORM CONTROLLERS
  // Static site: the enquiry is handed over to WhatsApp, prefilled.
  // =========================================================================
  const sourcingContactForm = document.getElementById('sourcingContactForm');
  const contactFeedback = document.getElementById('contactFeedback');

  if (sourcingContactForm) {
    sourcingContactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('contactName').value.trim();
      const roastery = document.getElementById('contactRoastery').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const message = document.getElementById('contactMessage').value.trim();

      const waText = encodeURIComponent(
        `*MADECAF ENQUIRY*\n\n*Name:* ${name}\n*Company:* ${roastery}\n*Email:* ${email}\n\n${message}`
      );

      contactFeedback.className = 'form-alert success';
      contactFeedback.innerHTML = `
        <div style="font-weight: 700; margin-bottom: 0.25rem;">Thank you, ${escapeHtml(name)} (${escapeHtml(roastery)}).</div>
        <p style="margin: 0 0 0.5rem; line-height: 1.5;">Your enquiry is ready. We will follow up at <strong>${escapeHtml(email)}</strong>.</p>
        <p style="margin: 0; line-height: 1.5;">
          <a href="https://wa.me/601160808293?text=${waText}" target="_blank" rel="noopener noreferrer">Send it now via WhatsApp<span class="sr-only"> (opens in a new tab)</span></a>
        </p>
      `;
      contactFeedback.style.display = 'block';

      showToast('Enquiry submitted to MADECAF.');
      sourcingContactForm.reset();
    });
  }

  const siteFeedbackForm = document.getElementById('siteFeedbackForm');
  const siteFeedbackAlert = document.getElementById('siteFeedbackAlert');

  if (siteFeedbackForm) {
    siteFeedbackForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const feedbackName = document.getElementById('feedbackName').value.trim();
      const greeting = feedbackName ? `Thank you, ${escapeHtml(feedbackName)}!` : 'Thank you for your feedback!';

      if (siteFeedbackAlert) {
        siteFeedbackAlert.className = 'form-alert success';
        siteFeedbackAlert.innerHTML = `
          <div style="font-weight: 700; margin-bottom: 0.2rem;">${greeting}</div>
          <p style="margin: 0; line-height: 1.45;">Your feedback has been recorded.</p>
        `;
        siteFeedbackAlert.style.display = 'block';
      }

      showToast('Feedback submitted. Thank you!');
      siteFeedbackForm.reset();
    });
  }

  // =========================================================================
  // 11. NAVBAR CONTROLLER, DROPDOWN SUB-MENU & MOBILE MENU
  // =========================================================================
  const mainHeader = document.getElementById('mainHeader');
  const mobileToggle = document.getElementById('mobileToggle');
  const primaryNav = document.getElementById('primaryNav');
  const navDropdowns = document.querySelectorAll('.nav-item-dropdown');

  const closeAllDropdowns = (exceptEl = null) => {
    navDropdowns.forEach(dd => {
      if (dd === exceptEl) return;
      dd.classList.remove('open');
      const trig = dd.querySelector('.nav-dropdown-trigger');
      if (trig) trig.setAttribute('aria-expanded', 'false');
    });
  };

  const closeMobileMenu = () => {
    if (!primaryNav || !mobileToggle) return;
    primaryNav.classList.remove('active');
    mobileToggle.classList.remove('active');
    mobileToggle.setAttribute('aria-expanded', 'false');
    closeAllDropdowns();
  };

  window.addEventListener('scroll', () => {
    if (mainHeader && window.scrollY > 40) {
      mainHeader.classList.add('scrolled');
    } else if (mainHeader) {
      mainHeader.classList.remove('scrolled');
    }
  });

  if (navDropdowns.length > 0) {
    navDropdowns.forEach(dd => {
      const trig = dd.querySelector('.nav-dropdown-trigger');
      if (!trig) return;

      trig.addEventListener('click', (e) => {
        e.stopPropagation();
        closeAllDropdowns(dd);
        const isOpen = dd.classList.toggle('open');
        trig.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });

      dd.querySelectorAll('.nav-dropdown-link').forEach(link => {
        link.addEventListener('click', () => {
          closeAllDropdowns();
          closeMobileMenu();
        });
      });
    });

    document.addEventListener('click', (e) => {
      let clickedInside = false;
      navDropdowns.forEach(dd => {
        if (dd.contains(e.target)) clickedInside = true;
      });
      if (!clickedInside) closeAllDropdowns();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const openDd = Array.from(navDropdowns).find(dd => dd.contains(document.activeElement));
        const menuWasOpen = primaryNav && primaryNav.classList.contains('active');
        closeAllDropdowns();
        closeMobileMenu();
        if (openDd) {
          const trig = openDd.querySelector('.nav-dropdown-trigger');
          if (trig && document.activeElement !== trig) trig.focus();
        } else if (menuWasOpen && mobileToggle) {
          mobileToggle.focus();
        }
      }
    });
  }

  // Continuous Auto-Scrolling Horizontal Community Gallery (community.html)
  const galleryTrack = document.getElementById('communityGalleryTrack');
  const galleryPrev = document.getElementById('galleryPrevBtn');
  const galleryNext = document.getElementById('galleryNextBtn');
  const galleryTogglePlayBtn = document.getElementById('galleryTogglePlayBtn');
  const galleryPlayIcon = document.getElementById('galleryPlayIcon');
  const galleryPlayLabel = document.getElementById('galleryPlayLabel');
  const galleryProgressFill = document.getElementById('galleryProgressFill');

  if (galleryTrack) {
    const galleryReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let userPaused = galleryReducedMotion;
    let interactionPaused = false;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let resumeTimer = null;
    let lastTimestamp = null;
    let scrollDirection = 1;
    const pixelsPerSecond = 34; // Calm, unhurried editorial pace

    const getLoopSpan = () => Math.max(1, galleryTrack.scrollWidth - galleryTrack.clientWidth);

    const updateProgressBar = () => {
      if (!galleryProgressFill) return;
      const maxScroll = getLoopSpan();
      const pct = maxScroll <= 1 ? 100 : Math.max(12, Math.min(100, (galleryTrack.scrollLeft / maxScroll) * 100));
      galleryProgressFill.style.width = `${pct.toFixed(1)}%`;
    };

    const syncPlayButtonUI = () => {
      if (!galleryTogglePlayBtn) return;
      galleryTogglePlayBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
      galleryTogglePlayBtn.setAttribute('aria-label', userPaused ? 'Resume gallery auto-scroll' : 'Pause gallery auto-scroll');
      if (galleryPlayIcon) galleryPlayIcon.innerHTML = userPaused ? '&#9654;' : '&#10074;&#10074;';
      if (galleryPlayLabel) galleryPlayLabel.textContent = userPaused ? 'Play' : 'Pause';
    };

    const pauseTemporarily = (ms = 2400) => {
      interactionPaused = true;
      if (resumeTimer) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        interactionPaused = false;
      }, ms);
    };

    const tick = (timestamp) => {
      if (lastTimestamp !== null && !userPaused && !interactionPaused && !isDragging) {
        const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
        const maxScroll = Math.max(0, galleryTrack.scrollWidth - galleryTrack.clientWidth);
        if (maxScroll > 0) {
          let nextScroll = galleryTrack.scrollLeft + pixelsPerSecond * dt * scrollDirection;
          if (nextScroll >= maxScroll) {
            nextScroll = maxScroll;
            scrollDirection = -1;
          } else if (nextScroll <= 0) {
            nextScroll = 0;
            scrollDirection = 1;
          }
          galleryTrack.scrollLeft = nextScroll;
        }
        updateProgressBar();
      }
      lastTimestamp = timestamp;
      window.requestAnimationFrame(tick);
    };

    syncPlayButtonUI();
    updateProgressBar();
    window.requestAnimationFrame(tick);

    if (galleryTogglePlayBtn) {
      galleryTogglePlayBtn.addEventListener('click', () => {
        userPaused = !userPaused;
        syncPlayButtonUI();
      });
    }

    const scrollStep = () => Math.max(320, Math.round(galleryTrack.clientWidth * 0.62));

    if (galleryPrev) {
      galleryPrev.addEventListener('click', () => {
        pauseTemporarily(2600);
        const loopSpan = getLoopSpan();
        if (galleryTrack.scrollLeft < 40) {
          galleryTrack.scrollLeft += loopSpan;
        }
        galleryTrack.scrollBy({ left: -scrollStep(), behavior: 'smooth' });
      });
    }

    if (galleryNext) {
      galleryNext.addEventListener('click', () => {
        pauseTemporarily(2600);
        galleryTrack.scrollBy({ left: scrollStep(), behavior: 'smooth' });
      });
    }

    // Pause cleanly on hover, focus, wheel, or touch swipe
    galleryTrack.addEventListener('mouseenter', () => { interactionPaused = true; });
    galleryTrack.addEventListener('mouseleave', () => {
      if (!isDragging) interactionPaused = false;
    });
    galleryTrack.addEventListener('focusin', () => { interactionPaused = true; });
    galleryTrack.addEventListener('focusout', () => { interactionPaused = false; });
    galleryTrack.addEventListener('touchstart', () => { interactionPaused = true; }, { passive: true });
    galleryTrack.addEventListener('touchend', () => { pauseTemporarily(2200); }, { passive: true });
    galleryTrack.addEventListener('wheel', () => { pauseTemporarily(2200); }, { passive: true });

    // Click-and-drag support on desktop
    galleryTrack.addEventListener('mousedown', (e) => {
      isDragging = true;
      interactionPaused = true;
      dragStartX = e.pageX;
      dragStartScroll = galleryTrack.scrollLeft;
      galleryTrack.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.pageX - dragStartX;
      galleryTrack.scrollLeft = dragStartScroll - dx;
      updateProgressBar();
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      galleryTrack.classList.remove('is-dragging');
      pauseTemporarily(1800);
    });

    galleryTrack.addEventListener('scroll', updateProgressBar, { passive: true });
  }

  if (mobileToggle && primaryNav) {
    mobileToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isActive = primaryNav.classList.toggle('active');
      mobileToggle.classList.toggle('active', isActive);
      mobileToggle.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    });

    primaryNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        closeMobileMenu();
      });
    });

    document.addEventListener('click', (e) => {
      if (primaryNav.classList.contains('active') && !primaryNav.contains(e.target) && !mobileToggle.contains(e.target)) {
        closeMobileMenu();
      }
    });
  }

  // Smooth anchor scrolling with exact sticky header offset; focus follows the
  // target so keyboard and screen-reader users continue from the new position
  const scrollToAnchorTarget = (targetEl) => {
    if (!targetEl) return;
    const headerHeight = mainHeader ? mainHeader.offsetHeight : 65;
    const isSection = targetEl.tagName === 'SECTION' || targetEl.tagName === 'MAIN';
    const extraOffset = isSection ? 0 : 18;
    const targetTop = Math.ceil(targetEl.getBoundingClientRect().top + window.scrollY - headerHeight - extraOffset);
    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: scrollBehavior
    });

    if (!targetEl.matches(FOCUSABLE)) {
      if (!targetEl.hasAttribute('tabindex')) targetEl.setAttribute('tabindex', '-1');
      targetEl.setAttribute('data-anchor-target', '');
    }
    targetEl.focus({ preventScroll: true });
  };

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || !targetId.startsWith('#')) return;
      const targetEl = document.getElementById(targetId.slice(1));
      if (targetEl) {
        e.preventDefault();
        scrollToAnchorTarget(targetEl);
      }
    });
  });

  // =========================================================================
  // 11B. SUBTLE PROGRESSIVE SCROLL REVEAL FOR SECTIONS
  // =========================================================================
  const revealTargets = document.querySelectorAll('main > section:not(#hero):not(.about-page-banner), .reveal-story');

  if (!reduceMotion && 'IntersectionObserver' in window && revealTargets.length > 0) {
    revealTargets.forEach(el => el.classList.add('reveal-on-scroll'));

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -30px 0px' });

    revealTargets.forEach(el => revealObserver.observe(el));
  }

  // =========================================================================
  // 11C. CONFIGURABLE SOCIAL MEDIA LINKS (TikTok & LinkedIn)
  // =========================================================================
  document.querySelectorAll('.social-icon-configurable').forEach(link => {
    const configuredUrl = (link.getAttribute('data-social-url') || '').trim();
    if (configuredUrl) {
      link.setAttribute('href', configuredUrl);
      link.classList.remove('social-icon-pending');
    } else {
      link.classList.add('social-icon-pending');
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const platform = link.getAttribute('data-social-platform') || 'Social';
        showToast(`${platform} profile coming soon.`);
      });
    }
  });

  // =========================================================================
  // 11D. RESPONSIVE COFFEE MATCHMAKER ROUTING (Desktop: Home Scroll | Mobile: matchmaker.html)
  // =========================================================================
  if (window.innerWidth <= 768 && (window.location.hash === '#matchmaker-section' || window.location.hash === '#embeddedMatchmaker')) {
    const homeMm = document.querySelector('#matchmaker-section.mm-home-only');
    if (homeMm) {
      window.location.replace('matchmaker.html');
      return;
    }
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href="matchmaker.html"]');
    if (!link) return;
    if (window.innerWidth > 768) {
      e.preventDefault();
      // Close any open nav dropdown
      document.querySelectorAll('.nav-item-dropdown.open').forEach((dd) => {
        dd.classList.remove('open');
        const btn = dd.querySelector('.nav-dropdown-trigger');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      const homeMm = document.querySelector('#matchmaker-section.mm-home-only');
      if (homeMm) {
        const headerEl = document.getElementById('mainHeader');
        const headerOffset = headerEl ? headerEl.offsetHeight : 68;
        const topPos = Math.ceil(homeMm.getBoundingClientRect().top + window.scrollY - headerOffset);
        window.scrollTo({ top: Math.max(0, topPos), behavior: scrollBehavior });
      } else {
        window.location.href = 'index.html#matchmaker-section';
      }
    }
  });

  // =========================================================================
  // 12. INITIALIZATION
  // =========================================================================
  loadCartFromStorage();
  renderCart();
  console.log('MADECAF Platform initialized successfully (Apple Canvas 40s + B2B Sourcing Cart)');
});
