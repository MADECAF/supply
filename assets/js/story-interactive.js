/* ==========================================================================
   About Us (our-story.html) — Lightweight Interactive Tab Controllers
   ========================================================================== */
(function () {
  'use strict';

  const USP_COPY = {
    origin: 'Introducing Madagascar as an agricultural coffee heritage still largely unexplored on the international market.',
    character: 'Highlighting the depth, structure and sensory potential of Malagasy Robusta beyond conventional perceptions.',
    exploration: 'Natural, Washed and Honey preparation profiles in accessible 1 kg, 5 kg and wholesale formats.',
    perspective: 'Bringing renewed attention to Madagascar’s coffee for forward-thinking roasters and cafés in Malaysia.',
  };

  const AUDIENCE_COPY = {
    roasters: 'Malaysian coffee roasters looking for distinctive green Robusta for single-origin roasts or signature blends.',
    cafes: 'Independent cafés exploring characterful coffee origins and processing profiles to differentiate their menu.',
    distributors: 'Coffee businesses and distributors seeking structured product information and tailored sourcing options from Madagascar.',
  };

  const init = () => {
    // 1. Mission / Vision Switcher
    const mvTabs = document.querySelectorAll('.mv-tab[data-mv]');
    const mvPanels = document.querySelectorAll('.mv-panel[data-mv-panel]');
    mvTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.getAttribute('data-mv');
        mvTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        mvPanels.forEach((p) => {
          p.classList.toggle('is-active', p.getAttribute('data-mv-panel') === key);
        });
      });
    });

    // 2. USP Interactive Pillars
    const uspBtns = document.querySelectorAll('.usp-pillar-btn[data-usp]');
    const uspText = document.getElementById('uspPillarText');
    uspBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-usp');
        uspBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (uspText && USP_COPY[key]) {
          uspText.style.opacity = '0';
          window.setTimeout(() => {
            uspText.textContent = USP_COPY[key];
            uspText.style.opacity = '1';
          }, 120);
        }
      });
    });

    // 3. Who We Work With Audience Tabs
    const audBtns = document.querySelectorAll('.audience-tab[data-audience]');
    const audText = document.getElementById('audiencePanelText');
    audBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-audience');
        audBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        if (audText && AUDIENCE_COPY[key]) {
          audText.style.opacity = '0';
          window.setTimeout(() => {
            audText.textContent = AUDIENCE_COPY[key];
            audText.style.opacity = '1';
          }, 120);
        }
      });
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
