(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Floating morphing navbar + scroll-progress back-to-top ring
  const backToTop = document.querySelector('[data-back-to-top]');
  const ring = document.querySelector('[data-scroll-ring]');
  const circumference = 2 * Math.PI * 19;
  if (ring) {
    ring.style.strokeDasharray = `${circumference}`;
    ring.style.strokeDashoffset = `${circumference}`;
  }

  let ticking = false;
  const updateScrollChrome = () => {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    document.body.classList.toggle('is-scrolled', scrollY > 36);

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
    if (ring) {
      ring.style.strokeDashoffset = `${circumference * (1 - ratio)}`;
    }
    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollY > 420);
    }
    syncStickyTour(scrollY);
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollChrome);
    }
  }, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // 2. Interactive 3-step mechanism demo (Write & Cover -> QR Video -> Reveal)
  const demoRoot = document.querySelector('[data-demo-root]');
  if (demoRoot) {
    const triggers = [...demoRoot.querySelectorAll('[data-demo-step-trigger]')];
    const tabs = [...demoRoot.querySelectorAll('[data-demo-tab]')];
    const segs = [...demoRoot.querySelectorAll('[data-demo-seg]')];
    const panels = [...demoRoot.querySelectorAll('[data-demo-panel]')];
    const formatButtons = [...demoRoot.querySelectorAll('[data-demo-format-btn]')];
    const noteInput = demoRoot.querySelector('[data-demo-input]');
    const noteOutput = demoRoot.querySelector('[data-demo-output]');
    const autoplayBtn = demoRoot.querySelector('[data-demo-autoplay]');

    let activeStep = 0;
    let autoplay = !prefersReducedMotion;
    let timerId = null;

    const setStep = (index) => {
      activeStep = ((index % 3) + 3) % 3;
      demoRoot.dataset.demoStep = String(activeStep);
      triggers.forEach((el, i) => {
        el.classList.toggle('is-active', i === activeStep);
        el.setAttribute('aria-pressed', String(i === activeStep));
      });
      tabs.forEach((el, i) => el.setAttribute('aria-selected', String(i === activeStep)));
      segs.forEach((el, i) => {
        el.classList.toggle('is-active', i === activeStep);
        el.classList.toggle('is-done', i < activeStep);
      });
      panels.forEach((el, i) => el.classList.toggle('is-active', i === activeStep));
    };

    const syncAutoplayUI = () => {
      if (!autoplayBtn) return;
      autoplayBtn.setAttribute('aria-pressed', String(autoplay));
      const label = autoplay ? autoplayBtn.dataset.labelPause : autoplayBtn.dataset.labelPlay;
      const span = autoplayBtn.querySelector('span');
      if (span && label) span.textContent = label;
      const svg = autoplayBtn.querySelector('svg');
      if (svg) {
        svg.innerHTML = autoplay
          ? '<path fill="currentColor" stroke="none" d="M7 6h3.5v12H7zm6.5 0H17v12h-3.5z"/>'
          : '<path fill="currentColor" stroke="none" d="M8 6.5v11l9-5.5-9-5.5Z"/>';
      }
    };

    const restartTimer = () => {
      if (timerId) window.clearInterval(timerId);
      timerId = null;
      if (autoplay) {
        timerId = window.setInterval(() => setStep(activeStep + 1), 4200);
      }
    };

    const pickStep = (index) => {
      autoplay = false;
      syncAutoplayUI();
      setStep(index);
      restartTimer();
    };

    triggers.forEach((el) => {
      const idx = Number(el.dataset.demoStepTrigger);
      el.addEventListener('click', () => pickStep(idx));
      el.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          pickStep(idx);
        }
      });
    });

    tabs.forEach((el) => el.addEventListener('click', () => pickStep(Number(el.dataset.demoTab))));
    segs.forEach((el) => el.addEventListener('click', () => pickStep(Number(el.dataset.demoSeg))));

    formatButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const format = btn.dataset.demoFormatBtn;
        demoRoot.dataset.demoFormat = format;
        formatButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === btn)));
      });
    });

    if (noteInput && noteOutput) {
      const fallback = noteInput.dataset.defaultNote || noteOutput.textContent || '';
      noteInput.value = fallback;
      noteInput.addEventListener('focus', () => {
        autoplay = false;
        syncAutoplayUI();
        restartTimer();
      });
      noteInput.addEventListener('input', () => {
        const text = noteInput.value.trim();
        noteOutput.textContent = text || fallback;
      });
    }

    if (autoplayBtn) {
      autoplayBtn.addEventListener('click', () => {
        autoplay = !autoplay;
        syncAutoplayUI();
        restartTimer();
      });
    }

    setStep(0);
    syncAutoplayUI();
    restartTimer();
  }

  // 3. Sticky scroll-driven & click-driven App Tour
  const tourTrack = document.querySelector('[data-tour-track]');
  const tourCard = tourTrack?.querySelector('.app-tour');
  const previewButtons = [...document.querySelectorAll('[data-preview-button]')];
  const previewImage = document.querySelector('#app-preview');
  const previewCaption = document.querySelector('[data-preview-caption]');
  const previewCounter = document.querySelector('[data-preview-counter]');
  const tourSegs = [...document.querySelectorAll('[data-tour-seg]')];

  let currentTourIndex = 0;
  let manualLockUntil = 0;

  const activateTourStep = (index) => {
    const button = previewButtons[index];
    if (!button || !previewImage) return;
    if (currentTourIndex === index && previewImage.getAttribute('src') === button.dataset.previewSrc) return;
    currentTourIndex = index;

    previewButtons.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
    tourSegs.forEach((seg, i) => {
      seg.classList.toggle('is-active', i === index);
      seg.classList.toggle('is-done', i < index);
    });
    if (tourCard && button.dataset.previewScene) {
      tourCard.dataset.tourScene = button.dataset.previewScene;
    }

    if (previewImage.getAttribute('src') !== button.dataset.previewSrc) {
      previewImage.classList.add('is-swapping');
      previewImage.src = button.dataset.previewSrc;
      previewImage.alt = button.dataset.previewAlt;
      window.setTimeout(() => previewImage.classList.remove('is-swapping'), 180);
    }

    const label = button.querySelector('span:last-child')?.textContent?.trim() || button.textContent.trim();
    if (previewCaption) previewCaption.textContent = label;
    if (previewCounter) previewCounter.textContent = `0${index + 1} / 0${previewButtons.length}`;
  };

  previewButtons.forEach((button, index) => {
    // Preload real localized captures for instant switching.
    if (index > 0 && button.dataset.previewSrc) {
      const preload = new Image();
      preload.src = button.dataset.previewSrc;
    }
    button.addEventListener('click', () => {
      manualLockUntil = Date.now() + 2600;
      activateTourStep(index);
    });
  });

  function syncStickyTour() {
    if (!tourTrack || previewButtons.length < 2 || window.innerWidth < 960) return;
    if (Date.now() < manualLockUntil) return;
    const rect = tourTrack.getBoundingClientRect();
    const scrollable = tourTrack.offsetHeight - window.innerHeight;
    if (scrollable <= 120) return;
    const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
    const idx = Math.min(previewButtons.length - 1, Math.floor(progress * previewButtons.length));
    if (idx !== currentTourIndex) activateTourStep(idx);
  }

  // 4. Subtle entrance reveal without leaving blank blocks on fast scroll
  const reveals = document.querySelectorAll('.reveal-up');
  if (!prefersReducedMotion && 'IntersectionObserver' in window && reveals.length) {
    document.body.classList.add('has-motion');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -24px 0px', threshold: 0.04 });

    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-in');
      } else {
        observer.observe(el);
      }
    });
  }

  updateScrollChrome();
})();
