/* jshint esversion: 9 */
'use strict';

(function () {

  const TOTAL = 7;
  const LIGHT_THEME_INDEX = 6; // word 7 (0-based)

  const body      = document.getElementById('body');
  const slides    = Array.from(document.querySelectorAll('.word-slide'));
  const dots      = Array.from(document.querySelectorAll('.dot'));
  const btnPrev   = document.getElementById('btn-prev');
  const btnNext   = document.getElementById('btn-next');
  const announce  = document.getElementById('sr-announce');

  let current = 0;

  /** Activate a specific word by index (0-based). */
  function navigateTo(index) {
    if (index < 0 || index >= TOTAL || index === current) return;

    // Deactivate current slide
    slides[current].classList.remove('active');
    slides[current].setAttribute('aria-hidden', 'true');
    dots[current].classList.remove('active');
    dots[current].removeAttribute('aria-current');

    current = index;

    // Activate target slide
    slides[current].classList.add('active');
    slides[current].removeAttribute('aria-hidden');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-current', 'true');

    // Theme switch: word 7 (index 6) is light, all others are dark
    if (current === LIGHT_THEME_INDEX) {
      body.classList.remove('dark-theme');
      body.classList.add('light-theme');
    } else {
      body.classList.remove('light-theme');
      body.classList.add('dark-theme');
    }

    // Update prev/next button state
    btnPrev.disabled = (current === 0);
    btnNext.disabled = (current === TOTAL - 1);

    // Announce to screen readers (clear then set to force re-announcement)
    announce.textContent = '';
    requestAnimationFrame(function () {
      announce.textContent = 'Word ' + (current + 1) + ' of ' + TOTAL;
    });
  }

  /** Initialize */
  function init() {
    // Ensure first slide is active and others hidden
    slides.forEach(function (slide, i) {
      if (i === 0) {
        slide.classList.add('active');
        slide.removeAttribute('aria-hidden');
      } else {
        slide.classList.remove('active');
        slide.setAttribute('aria-hidden', 'true');
      }
    });

    dots.forEach(function (dot, i) {
      if (i === 0) {
        dot.classList.add('active');
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.classList.remove('active');
        dot.removeAttribute('aria-current');
      }
    });

    btnPrev.disabled = true;
    btnNext.disabled = (TOTAL === 1);

    // Prev / Next button listeners
    btnPrev.addEventListener('click', function () {
      navigateTo(current - 1);
    });

    btnNext.addEventListener('click', function () {
      navigateTo(current + 1);
    });

    // Dot listeners
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var idx = parseInt(dot.getAttribute('data-index'), 10);
        navigateTo(idx);
      });
    });

    // Keyboard navigation (arrow keys + Home/End)
    document.addEventListener('keydown', function (e) {
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          navigateTo(current + 1);
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          navigateTo(current - 1);
          break;
        case 'Home':
          e.preventDefault();
          navigateTo(0);
          break;
        case 'End':
          e.preventDefault();
          navigateTo(TOTAL - 1);
          break;
        default:
          break;
      }
    });

    // Touch / swipe gesture support
    var touchStartX = 0;
    var touchStartY = 0;
    var SWIPE_THRESHOLD = 50; // px

    document.addEventListener('touchstart', function (e) {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    }, { passive: true });

    document.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - touchStartX;
      var dy = e.changedTouches[0].clientY - touchStartY;

      // Only trigger if horizontal swipe is dominant
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > SWIPE_THRESHOLD) {
        if (dx < 0) {
          navigateTo(current + 1); // swipe left → next
        } else {
          navigateTo(current - 1); // swipe right → prev
        }
      }
    }, { passive: true });
  }

  // Boot
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

}());
