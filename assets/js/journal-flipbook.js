/* ==========================================================================
   THE MADECAF JOURNAL — 3D FLIPBOOK CONTROLLER (Desktop Spreads + Mobile Swipe)
   ========================================================================== */
(function () {
  'use strict';

  const book = document.getElementById('fbBook');
  if (!book) return;

  const sheets = Array.from(book.querySelectorAll('.fb-sheet'));
  const totalSpreads = sheets.length; // 0..4 (0=Cover, 1=02-03, 2=04-05, 3=06-07, 4=Back)
  const btnPrev = document.getElementById('fbPrevBtn');
  const btnNext = document.getElementById('fbNextBtn');
  const spreadPills = Array.from(document.querySelectorAll('.fb-pill'));

  let currentSpread = 0;

  function applyZOrder(activeIndex) {
    sheets.forEach((sheet, i) => {
      if (i < currentSpread) {
        sheet.classList.add('is-flipped');
        sheet.style.zIndex = String(i + 1);
      } else {
        sheet.classList.remove('is-flipped');
        sheet.style.zIndex = String(totalSpreads - i + 1);
      }
    });

    if (typeof activeIndex === 'number' && sheets[activeIndex]) {
      sheets[activeIndex].style.zIndex = String(totalSpreads + 10);
      window.setTimeout(() => {
        sheets.forEach((sheet, i) => {
          sheet.style.zIndex = i < currentSpread ? String(i + 1) : String(totalSpreads - i + 1);
        });
      }, 450);
    }
  }

  function updateBookState(targetSpread, turningSheetIndex) {
    currentSpread = Math.max(0, Math.min(totalSpreads, targetSpread));

    if (currentSpread === 0) {
      book.setAttribute('data-state', 'cover');
    } else if (currentSpread === totalSpreads) {
      book.setAttribute('data-state', 'back');
    } else {
      book.setAttribute('data-state', 'open');
    }

    applyZOrder(turningSheetIndex);

    if (btnPrev) btnPrev.disabled = currentSpread === 0;
    if (btnNext) btnNext.disabled = currentSpread === totalSpreads;

    spreadPills.forEach((pill, idx) => {
      const active = idx === currentSpread;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-current', active ? 'page' : 'false');
    });
  }

  function goNext() {
    if (currentSpread >= totalSpreads) return;
    const turningIndex = currentSpread;
    updateBookState(currentSpread + 1, turningIndex);
  }

  function goPrev() {
    if (currentSpread <= 0) return;
    const turningIndex = currentSpread - 1;
    updateBookState(currentSpread - 1, turningIndex);
  }

  // Click on sheet faces to turn page (ignore interactive links & buttons)
  sheets.forEach((sheet, index) => {
    sheet.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) return;
      if (sheet.classList.contains('is-flipped')) {
        goPrev();
      } else if (index === currentSpread) {
        goNext();
      }
    });
  });

  // Explicit buttons inside pages (Open Journal, TOC jump, Back to Cover)
  document.addEventListener('click', (e) => {
    const jumpBtn = e.target.closest('[data-fb-goto]');
    if (!jumpBtn) return;
    const target = parseInt(jumpBtn.getAttribute('data-fb-goto'), 10);
    if (!Number.isNaN(target)) {
      const turningIdx = target > currentSpread ? currentSpread : currentSpread - 1;
      updateBookState(target, turningIdx);
    }
  });

  if (btnNext) btnNext.addEventListener('click', goNext);
  if (btnPrev) btnPrev.addEventListener('click', goPrev);

  spreadPills.forEach((pill, idx) => {
    pill.addEventListener('click', () => {
      const turningIdx = idx > currentSpread ? currentSpread : currentSpread - 1;
      updateBookState(idx, turningIdx);
    });
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    const modalOpen = document.querySelector('.modal-overlay.active');
    if (modalOpen) return;

    if (e.key === 'ArrowRight') {
      if (window.innerWidth <= 860) {
        mobileGoNext();
      } else {
        goNext();
      }
    } else if (e.key === 'ArrowLeft') {
      if (window.innerWidth <= 860) {
        mobileGoPrev();
      } else {
        goPrev();
      }
    }
  });

  // Initial desktop state
  updateBookState(0);

  // =========================================================================
  // MOBILE SINGLE-PAGE SWIPE READER (6 Compact Combined Pages: Photo + Story Together)
  // =========================================================================
  const mobileCard = document.getElementById('fbMobileCard');
  const mobileCounter = document.getElementById('fbMobileCounter');
  const mobilePrevBtn = document.getElementById('fbMobilePrev');
  const mobileNextBtn = document.getElementById('fbMobileNext');
  const mobileDotsWrap = document.getElementById('fbMobileDots');

  // Extract raw desktop faces (0=Cover, 1=P2, 2=P3, 3=P4 Photo1, 4=P5 Story1, 5=P6 Story2, 6=P7 Photo2, 7=Back)
  const rawFaces = [];
  sheets.forEach((sheet) => {
    const front = sheet.querySelector('.fb-face-front');
    const back = sheet.querySelector('.fb-face-back');
    if (front) rawFaces.push(front);
    if (back) rawFaces.push(back);
  });

  function buildCombinedMobileFeature(photoFace, storyFace, pageNum) {
    const imgEl = photoFace ? photoFace.querySelector('img') : null;
    const clone = storyFace.cloneNode(true);
    const body = clone.querySelector('.fb-page-body');

    if (imgEl && body) {
      const thumb = document.createElement('div');
      thumb.className = 'fb-m-inline-photo';
      const newImg = document.createElement('img');
      newImg.src = imgEl.getAttribute('src') || '';
      newImg.alt = imgEl.getAttribute('alt') || '';
      newImg.loading = 'lazy';
      thumb.appendChild(newImg);
      body.insertBefore(thumb, body.firstChild);
    }

    const folioNum = clone.querySelector('.fb-folio-num');
    if (folioNum) folioNum.textContent = pageNum;
    return clone.innerHTML;
  }

  const mobileFaces = [];
  if (rawFaces.length >= 8) {
    // 0: Cover
    mobileFaces.push(rawFaces[0].innerHTML);
    // 1: Editor's Note
    mobileFaces.push(rawFaces[1].innerHTML);
    // 2: Table of Contents (update mobile jump targets to 3 and 4)
    const tocClone = rawFaces[2].cloneNode(true);
    const tocBtns = tocClone.querySelectorAll('[data-fb-mobile-goto]');
    if (tocBtns[0]) tocBtns[0].setAttribute('data-fb-mobile-goto', '3');
    if (tocBtns[1]) tocBtns[1].setAttribute('data-fb-mobile-goto', '4');
    mobileFaces.push(tocClone.innerHTML);
    // 3: Feature 01 (Compact Photo + Story on same page, no photo caption)
    mobileFaces.push(buildCombinedMobileFeature(rawFaces[3], rawFaces[4], '04'));
    // 4: Feature 02 (Compact Photo + Processing Guide on same page, no photo caption)
    mobileFaces.push(buildCombinedMobileFeature(rawFaces[6], rawFaces[5], '05'));
    // 5: Back Cover
    mobileFaces.push(rawFaces[7].innerHTML);
  }

  const mobileLabels = ['Cover', '02', '03', '04', '05', 'Back'];
  let mobileIndex = 0;

  function renderMobilePage(direction) {
    if (!mobileCard || !mobileFaces.length) return;

    const animClass = direction === 'next' ? 'is-turning-next' : (direction === 'prev' ? 'is-turning-prev' : '');
    const commit = () => {
      mobileCard.innerHTML = mobileFaces[mobileIndex];
      const isCover = mobileIndex === 0;
      const isBack = mobileIndex === mobileFaces.length - 1;
      mobileCard.classList.toggle('fb-cover', isCover);
      mobileCard.classList.toggle('fb-back-cover', isBack);

      if (mobileCounter) {
        mobileCounter.textContent = `${mobileLabels[mobileIndex] || (mobileIndex + 1)} / ${mobileFaces.length}`;
      }
      if (mobilePrevBtn) mobilePrevBtn.disabled = mobileIndex === 0;
      if (mobileNextBtn) mobileNextBtn.disabled = mobileIndex === mobileFaces.length - 1;

      if (mobileDotsWrap) {
        Array.from(mobileDotsWrap.children).forEach((dot, idx) => {
          dot.classList.toggle('is-active', idx === mobileIndex);
          dot.setAttribute('aria-current', idx === mobileIndex ? 'page' : 'false');
        });
      }

      mobileCard.querySelectorAll('[data-fb-mobile-goto]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = parseInt(btn.getAttribute('data-fb-mobile-goto'), 10);
          if (!Number.isNaN(target)) {
            const dir = target > mobileIndex ? 'next' : 'prev';
            mobileIndex = Math.max(0, Math.min(mobileFaces.length - 1, target));
            renderMobilePage(dir);
          }
        });
      });

      if (animClass) {
        mobileCard.classList.remove('is-turning-next', 'is-turning-prev');
      }
    };

    if (animClass) {
      mobileCard.classList.add(animClass);
      window.setTimeout(commit, 150);
    } else {
      commit();
    }
  }

  function mobileGoNext() {
    if (mobileIndex >= mobileFaces.length - 1) return;
    mobileIndex += 1;
    renderMobilePage('next');
  }

  function mobileGoPrev() {
    if (mobileIndex <= 0) return;
    mobileIndex -= 1;
    renderMobilePage('prev');
  }

  if (mobileDotsWrap && mobileFaces.length) {
    mobileFaces.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'fb-m-dot';
      dot.setAttribute('aria-label', `Go to page ${mobileLabels[idx] || idx + 1}`);
      dot.addEventListener('click', () => {
        const dir = idx > mobileIndex ? 'next' : 'prev';
        mobileIndex = idx;
        renderMobilePage(dir);
      });
      mobileDotsWrap.appendChild(dot);
    });
  }

  if (mobilePrevBtn) mobilePrevBtn.addEventListener('click', mobileGoPrev);
  if (mobileNextBtn) mobileNextBtn.addEventListener('click', mobileGoNext);

  // Touch swipe detection on mobile
  if (mobileCard) {
    let touchStartX = 0;
    let touchStartY = 0;

    mobileCard.addEventListener('touchstart', (e) => {
      if (!e.touches.length) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    mobileCard.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0) {
          mobileGoNext();
        } else {
          mobileGoPrev();
        }
      }
    }, { passive: true });

    renderMobilePage();
  }
})();
