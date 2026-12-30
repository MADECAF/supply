/* ==========================================================================
   QUICK 3-COFFEE VISUAL COMPARATOR CONTROLLER
   ========================================================================== */
(function () {
  'use strict';

  const openBtn = document.getElementById('btnCompareCoffees');
  const modal = document.getElementById('modalCompareCoffees');
  if (!openBtn || !modal) return;

  const closeBtns = modal.querySelectorAll('[data-close-compare]');

  const openModal = () => {
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    modal.removeAttribute('inert');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('inert', '');
    document.body.style.overflow = '';
    openBtn.focus();
  };

  openBtn.addEventListener('click', openModal);
  closeBtns.forEach((btn) => btn.addEventListener('click', closeModal));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
  });
})();
