/* ==========================================================================
   INTERACTIVE 7-STEP VALUE CHAIN CONTROLLER (Frameless Editorial Illustrations)
   ========================================================================== */
(function () {
  'use strict';

  const wrap = document.getElementById('vcJourneyWrap');
  if (!wrap) return;

  const STEPS = [
    {
      title: 'Origin & Harvesting',
      desc: 'Coffee cherries are sourced from coffee-growing areas in Madagascar and harvested at origin.',
      img: 'assets/images/value-chain-01-origin.svg',
      alt: 'Illustration of Malagasy coffee cherries and harvest basket'
    },
    {
      title: 'Processing & Drying',
      desc: 'Cherries undergo post-harvest processing, followed by drying to prepare the coffee beans.',
      img: 'assets/images/value-chain-02-processing.svg',
      alt: 'Illustration of coffee drying on raised bamboo beds'
    },
    {
      title: 'Sorting & Quality Control',
      desc: 'Green beans are sorted, inspected and checked against agreed specifications.',
      img: 'assets/images/value-chain-03-sorting.svg',
      alt: 'Illustration of green coffee bean sorting tray and inspection loupe'
    },
    {
      title: 'Sample Preparation & Dispatch',
      desc: '1 kg and 5 kg samples are prepared and dispatched to you for evaluation.',
      img: 'assets/images/value-chain-04-samples.svg',
      alt: 'Illustration of 1 kg and 5 kg coffee sample pouches prepared for dispatch'
    },
    {
      title: 'Roaster Evaluation & Order Confirmation',
      desc: 'You evaluate the samples, communicate your requirements and confirm your orders.',
      img: 'assets/images/value-chain-03-evaluation.svg',
      alt: 'Illustration of coffee cupping bowl, brass spoon and sample tray'
    },
    {
      title: 'Export & International Shipping',
      desc: 'Export documentation, applicable inspections and shipping arrangements are coordinated for Malaysia.',
      img: 'assets/images/value-chain-04-delivery.svg',
      alt: 'Illustration of export jute sack and ocean freight to Malaysia'
    },
    {
      title: 'Delivery to Malaysian Roasters',
      desc: 'Approved orders arrive in Malaysia and are delivered to you through the agreed logistics arrangements.',
      img: 'assets/images/value-chain-07-roasters.svg',
      alt: 'Illustration of delivered green coffee sack and roastery cup in Malaysia'
    }
  ];

  const buttons = Array.from(wrap.querySelectorAll('.vc-node-btn'));
  const progressFill = document.getElementById('vcProgressFill');
  const imgEl = document.getElementById('vcDetailImg');
  const titleEl = document.getElementById('vcDetailTitle');
  const descEl = document.getElementById('vcDetailDesc');
  const bodyEl = document.getElementById('vcDetailBody');

  let activeIdx = 0;

  function renderStep(idx, scrollChip) {
    activeIdx = Math.max(0, Math.min(STEPS.length - 1, idx));
    const step = STEPS[activeIdx];

    buttons.forEach((btn, i) => {
      const isActive = i === activeIdx;
      const isPassed = i < activeIdx;
      btn.classList.toggle('is-active', isActive);
      btn.classList.toggle('is-passed', isPassed);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (progressFill) {
      const pct = (activeIdx / (STEPS.length - 1)) * 100;
      progressFill.style.width = `${pct}%`;
    }

    if (imgEl) {
      imgEl.style.animation = 'none';
      imgEl.src = step.img;
      imgEl.alt = step.alt;
      void imgEl.offsetWidth;
      imgEl.style.animation = '';
    }

    if (bodyEl) {
      bodyEl.style.animation = 'none';
      void bodyEl.offsetWidth;
      bodyEl.style.animation = '';
    }

    if (titleEl) titleEl.textContent = step.title;
    if (descEl) descEl.textContent = step.desc;

    if (scrollChip && window.innerWidth <= 860 && buttons[activeIdx]) {
      buttons[activeIdx].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  buttons.forEach((btn, i) => {
    btn.addEventListener('click', () => renderStep(i, true));
  });

  renderStep(0, false);
})();
