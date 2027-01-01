(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 0. Bézier Easing solver (gre/bezier-easing Newton-Raphson + binary subdivision)
  const createCubicBezier = (mX1, mY1, mX2, mY2) => {
    if (mX1 === mY1 && mX2 === mY2) return (x) => x;
    const sampleSize = 11;
    const step = 1 / (sampleSize - 1);
    const a = (a1, a2) => 1 - 3 * a2 + 3 * a1;
    const b = (a1, a2) => 3 * a2 - 6 * a1;
    const c = (a1) => 3 * a1;
    const calc = (t, a1, a2) => ((a(a1, a2) * t + b(a1, a2)) * t + c(a1)) * t;
    const slope = (t, a1, a2) => 3 * a(a1, a2) * t * t + 2 * b(a1, a2) * t + c(a1);
    const samples = new Float32Array(sampleSize);
    for (let i = 0; i < sampleSize; i++) samples[i] = calc(i * step, mX1, mX2);

    const getTForX = (x) => {
      let intervalStart = 0;
      let current = 1;
      for (; current !== sampleSize - 1 && samples[current] <= x; current++) intervalStart += step;
      current--;
      const dist = (x - samples[current]) / (samples[current + 1] - samples[current] || 1e-6);
      let guess = intervalStart + dist * step;
      const initialSlope = slope(guess, mX1, mX2);
      if (initialSlope >= 0.001) {
        for (let i = 0; i < 4; i++) {
          const s = slope(guess, mX1, mX2);
          if (s === 0) return guess;
          guess -= (calc(guess, mX1, mX2) - x) / s;
        }
        return guess;
      }
      if (initialSlope === 0) return guess;
      let aB = intervalStart;
      let bB = intervalStart + step;
      for (let i = 0; i < 10; i++) {
        guess = aB + (bB - aB) / 2;
        const diff = calc(guess, mX1, mX2) - x;
        if (Math.abs(diff) < 1e-7) return guess;
        if (diff > 0) bB = guess; else aB = guess;
      }
      return guess;
    };

    return (x) => (x <= 0 ? 0 : x >= 1 ? 1 : calc(getTForX(x), mY1, mY2));
  };

  const easeLayout = createCubicBezier(0.22, 1, 0.36, 1);

  // 1. Liquid Glass optical edge refraction (Chromium SVG backdrop-filter enhancement)
  const buildDisplacementMap = (width, height, radius, bezelRatio) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const img = ctx.createImageData(width, height);
    const data = img.data;
    const halfW = width / 2;
    const halfH = height / 2;
    const r = Math.min(radius, halfW, halfH);
    const innerW = halfW - r;
    const innerH = halfH - r;
    const bezel = Math.max(4, Math.min(halfW, halfH) * bezelRatio);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const px = x + 0.5 - halfW;
        const py = y + 0.5 - halfH;
        const qx = Math.abs(px) - innerW;
        const qy = Math.abs(py) - innerH;
        const ox = Math.max(qx, 0);
        const oy = Math.max(qy, 0);
        const sdf = Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
        const idx = (y * width + x) * 4;

        let dx = 0;
        let dy = 0;
        if (sdf <= 0 && sdf > -bezel) {
          const t = 1 + sdf / bezel; // 0 inside flat core -> 1 at curved outer rim
          // Convex Snell-inspired curve keeps center flat and bends rim edges cleanly.
          const strength = Math.pow(t, 2.2) * (1 - 0.14 * t);
          let nx = 0;
          let ny = 0;
          if (ox > 0 || oy > 0) {
            const len = Math.hypot(ox, oy) || 1;
            nx = (ox / len) * Math.sign(px || 1);
            ny = (oy / len) * Math.sign(py || 1);
          } else if (qx > qy) {
            nx = Math.sign(px || 1);
          } else {
            ny = Math.sign(py || 1);
          }
          dx = -nx * strength;
          dy = -ny * strength;
        }
        data[idx] = Math.round(128 + dx * 127);
        data[idx + 1] = Math.round(128 + dy * 127);
        data[idx + 2] = 128;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas.toDataURL('image/png');
  };

  const initLiquidGlass = () => {
    if (prefersReducedMotion) return;
    const ua = navigator.userAgent || '';
    const isChromium = /Chrome|Chromium|Edg\//.test(ua) && !/OPR\//.test(ua) && !/Firefox/.test(ua);
    const supportsBackdrop = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('backdrop-filter', 'blur(1px)');
    if (!isChromium || !supportsBackdrop) return;

    const pillUrl = buildDisplacementMap(240, 56, 28, 0.38);
    const orbUrl = buildDisplacementMap(64, 64, 32, 0.44);
    if (!pillUrl || !orbUrl) return;

    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('class', 'lg-svg-defs');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.innerHTML = `
      <defs>
        <filter id="lg-pill-lens" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blurred"/>
          <feImage href="${pillUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="dispMap"/>
          <feDisplacementMap in="blurred" in2="dispMap" scale="14" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
        <filter id="lg-orb-lens" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3.5" result="blurred"/>
          <feImage href="${orbUrl}" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="dispMap"/>
          <feDisplacementMap in="blurred" in2="dispMap" scale="11" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>`;
    document.body.appendChild(svg);
    document.body.classList.add('has-lg-refraction');
  };

  // 2. NumberFlow per-digit vertical reel helper (tabular-nums + steady unit suffixes)
  const nfState = new WeakMap();
  const setNumberFlow = (el, nextText) => {
    if (!el) return;
    const prevText = nfState.get(el);
    if (prevText === nextText) return;
    nfState.set(el, nextText);

    if (prefersReducedMotion || prevText === undefined || prevText.length !== nextText.length) {
      el.textContent = '';
      const group = document.createElement('span');
      group.className = 'nf-group';
      for (const ch of nextText) {
        const span = document.createElement('span');
        span.className = 'nf-static';
        span.textContent = ch;
        group.appendChild(span);
      }
      el.appendChild(group);
      return;
    }

    const prevNum = parseInt(prevText.replace(/\D+/g, ''), 10);
    const nextNum = parseInt(nextText.replace(/\D+/g, ''), 10);
    const goingUp = Number.isNaN(prevNum) || Number.isNaN(nextNum) ? true : nextNum >= prevNum;

    el.textContent = '';
    const group = document.createElement('span');
    group.className = 'nf-group';
    for (let i = 0; i < nextText.length; i++) {
      const pCh = prevText[i];
      const nCh = nextText[i];
      if (pCh !== nCh && /\d/.test(pCh) && /\d/.test(nCh)) {
        const slot = document.createElement('span');
        slot.className = `nf-slot ${goingUp ? 'is-up' : 'is-down'}`;
        const prev = document.createElement('span');
        prev.className = 'nf-prev';
        prev.setAttribute('aria-hidden', 'true');
        prev.textContent = pCh;
        const curr = document.createElement('span');
        curr.className = 'nf-curr';
        curr.textContent = nCh;
        const removePrev = () => {
          if (prev.parentNode === slot) {
            slot.classList.remove('is-up', 'is-down');
            prev.remove();
          }
        };
        prev.addEventListener('animationend', removePrev, { once: true });
        window.setTimeout(removePrev, 360);
        slot.append(prev, curr);
        group.appendChild(slot);
      } else {
        const span = document.createElement('span');
        span.className = 'nf-static';
        span.textContent = nCh;
        group.appendChild(span);
      }
    }
    el.appendChild(group);
  };

  // 3. Motion shared sliding pill indicator (RTL-safe offset tracking)
  const pillUpdaters = [];
  const initSlidingPill = (container, activeSelector) => {
    if (!container) return () => {};
    const pill = container.querySelector('.sliding-pill');
    if (!pill) return () => {};

    const sync = () => {
      const active = container.querySelector(activeSelector);
      if (!active || active.offsetWidth === 0) return;
      container.style.setProperty('--pill-x', `${active.offsetLeft}px`);
      container.style.setProperty('--pill-y', `${active.offsetTop}px`);
      container.style.setProperty('--pill-w', `${active.offsetWidth}px`);
      container.style.setProperty('--pill-h', `${active.offsetHeight}px`);
      container.classList.add('has-pill');
    };

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(sync);
      ro.observe(container);
    }
    window.requestAnimationFrame(sync);
    pillUpdaters.push(sync);
    return sync;
  };

  // 4. Floating morphing navbar + scroll-progress back-to-top ring with rolling percentage
  const backToTop = document.querySelector('[data-back-to-top]');
  const scrollPctEl = document.querySelector('[data-scroll-pct]');
  const ring = document.querySelector('[data-scroll-ring]');
  const circumference = 2 * Math.PI * 19;
  if (ring) {
    ring.style.strokeDasharray = `${circumference}`;
    ring.style.strokeDashoffset = `${circumference}`;
  }

  let pctFadeTimer = null;
  let lastPct = -1;
  let ticking = false;

  const updateScrollChrome = () => {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    document.body.classList.toggle('is-scrolled', scrollY > 36);

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
    const pct = Math.round(ratio * 100);
    if (ring) {
      ring.style.strokeDashoffset = `${circumference * (1 - ratio)}`;
    }
    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollY > 420);
      if (scrollPctEl && pct !== lastPct) {
        lastPct = pct;
        setNumberFlow(scrollPctEl, `${String(pct).padStart(pct < 10 ? 1 : 2, '')}%`);
        if (scrollY > 420 && !prefersReducedMotion) {
          backToTop.classList.add('show-pct');
          if (pctFadeTimer) window.clearTimeout(pctFadeTimer);
          pctFadeTimer = window.setTimeout(() => backToTop.classList.remove('show-pct'), 1100);
        }
      }
    }
    syncStickyTour();
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollChrome);
    }
  }, { passive: true });

  window.addEventListener('resize', () => {
    pillUpdaters.forEach((fn) => fn());
  }, { passive: true });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // 5. Smooth height-interpolation helper for demo canvas reflow
  let canvasAnimRaf = null;
  const animateCanvasHeight = (canvas, mutate) => {
    if (!canvas || prefersReducedMotion) {
      mutate();
      return;
    }
    if (canvasAnimRaf) window.cancelAnimationFrame(canvasAnimRaf);
    const startH = canvas.offsetHeight;
    canvas.style.height = 'auto';
    mutate();
    const endH = canvas.offsetHeight;
    if (Math.abs(endH - startH) < 2) {
      canvas.style.height = '';
      return;
    }
    canvas.style.height = `${startH}px`;
    const duration = 320;
    const startTime = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = easeLayout(t);
      canvas.style.height = `${startH + (endH - startH) * eased}px`;
      if (t < 1) {
        canvasAnimRaf = window.requestAnimationFrame(tick);
      } else {
        canvas.style.height = '';
        canvasAnimRaf = null;
      }
    };
    canvasAnimRaf = window.requestAnimationFrame(tick);
  };

  // 6. Interactive 3-step mechanism demo (Write & Cover -> QR Video -> Reveal)
  const demoRoot = document.querySelector('[data-demo-root]');
  if (demoRoot) {
    const triggers = [...demoRoot.querySelectorAll('[data-demo-step-trigger]')];
    const tabs = [...demoRoot.querySelectorAll('[data-demo-tab]')];
    const segs = [...demoRoot.querySelectorAll('[data-demo-seg]')];
    const panels = [...demoRoot.querySelectorAll('[data-demo-panel]')];
    const formatButtons = [...demoRoot.querySelectorAll('[data-demo-format-btn]')];
    const demoCanvas = demoRoot.querySelector('.demo-canvas');
    const noteInput = demoRoot.querySelector('[data-demo-input]');
    const noteCounter = demoRoot.querySelector('[data-note-counter]');
    const noteOutput = demoRoot.querySelector('[data-demo-output]');
    const autoplayBtn = demoRoot.querySelector('[data-demo-autoplay]');
    const copyBtn = demoRoot.querySelector('[data-demo-copy]');

    const syncStagePill = initSlidingPill(demoRoot.querySelector('.demo-stage-pills'), 'button[aria-selected="true"]');
    const syncFormatPill = initSlidingPill(demoRoot.querySelector('.demo-format-toggle'), 'button[aria-pressed="true"]');

    let activeStep = 0;
    let autoplay = !prefersReducedMotion;
    let timerId = null;

    const restartScrubberAnimation = () => {
      const activeSeg = segs[activeStep];
      if (!activeSeg || !autoplay || prefersReducedMotion) return;
      activeSeg.classList.remove('is-active');
      void activeSeg.offsetWidth;
      activeSeg.classList.add('is-active');
    };

    const setStep = (index) => {
      const nextStep = ((index % 3) + 3) % 3;
      const changed = nextStep !== activeStep;
      activeStep = nextStep;
      demoRoot.dataset.demoStep = String(activeStep);

      const applyDOM = () => {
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

      if (changed) animateCanvasHeight(demoCanvas, applyDOM);
      else applyDOM();

      restartScrubberAnimation();
      syncStagePill();
      syncFormatPill();
    };

    const syncAutoplayUI = () => {
      demoRoot.dataset.demoPlaying = String(autoplay && !prefersReducedMotion);
      if (!autoplayBtn) return;
      autoplayBtn.setAttribute('aria-pressed', String(autoplay));
      const label = autoplay ? autoplayBtn.dataset.labelPause : autoplayBtn.dataset.labelPlay;
      const span = autoplayBtn.querySelector('[data-autoplay-label]');
      if (span && label) span.textContent = label;
    };

    const restartTimer = () => {
      if (timerId) window.clearInterval(timerId);
      timerId = null;
      if (autoplay) {
        restartScrubberAnimation();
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
        animateCanvasHeight(demoCanvas, () => {
          demoRoot.dataset.demoFormat = format;
          formatButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === btn)));
        });
        syncFormatPill();
      });
    });

    const syncNoteCounter = () => {
      if (!noteInput || !noteCounter) return;
      const len = String(noteInput.value.length).padStart(2, '0');
      setNumberFlow(noteCounter, `${len} / 90`);
    };

    if (noteInput && noteOutput) {
      const fallback = noteInput.dataset.defaultNote || noteOutput.textContent || '';
      noteInput.value = fallback;
      syncNoteCounter();
      noteInput.addEventListener('focus', () => {
        autoplay = false;
        syncAutoplayUI();
        restartTimer();
      });
      noteInput.addEventListener('input', () => {
        const text = noteInput.value.trim();
        noteOutput.textContent = text || fallback;
        syncNoteCounter();
      });
    }

    if (copyBtn && noteOutput) {
      let copyTimer = null;
      const copyLabel = copyBtn.querySelector('[data-copy-label]');
      copyBtn.addEventListener('click', async () => {
        const text = noteOutput.textContent?.trim() || '';
        if (!text) return;
        let copied = false;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          try {
            await navigator.clipboard.writeText(text);
            copied = true;
          } catch {
            copied = false;
          }
        }
        if (!copied) {
          const area = document.createElement('textarea');
          area.value = text;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          try { document.execCommand('copy'); } catch { /* ignore */ }
          document.body.removeChild(area);
        }
        copyBtn.dataset.copied = 'true';
        if (copyLabel && copyBtn.dataset.labelCopied) copyLabel.textContent = copyBtn.dataset.labelCopied;
        if (copyTimer) window.clearTimeout(copyTimer);
        copyTimer = window.setTimeout(() => {
          copyBtn.dataset.copied = 'false';
          if (copyLabel && copyBtn.dataset.labelCopy) copyLabel.textContent = copyBtn.dataset.labelCopy;
        }, 2000);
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

  // 7. Sticky scroll-driven & click-driven App Tour
  const tourTrack = document.querySelector('[data-tour-track]');
  const tourCard = tourTrack?.querySelector('.app-tour');
  const previewButtons = [...document.querySelectorAll('[data-preview-button]')];
  const previewImage = document.querySelector('#app-preview');
  const previewCaption = document.querySelector('[data-preview-caption]');
  const previewCounter = document.querySelector('[data-preview-counter]');
  const tourSegs = [...document.querySelectorAll('[data-tour-seg]')];
  const syncTourPill = initSlidingPill(document.querySelector('.preview-controls'), 'button[aria-pressed="true"]');

  if (previewCounter && previewButtons.length) {
    setNumberFlow(previewCounter, `01 / 0${previewButtons.length}`);
  }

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
    if (previewCounter) setNumberFlow(previewCounter, `0${index + 1} / 0${previewButtons.length}`);
    syncTourPill();
  };

  previewButtons.forEach((button, index) => {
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

  // 8. Smooth FAQ Accordion height reflow (siblings glide without jumping)
  const initSmoothAccordions = () => {
    if (prefersReducedMotion) return;
    const items = document.querySelectorAll('.faq details');
    items.forEach((details) => {
      const summary = details.querySelector('summary');
      if (!summary) return;
      let rafId = null;
      let isAnimating = false;

      const finish = (shouldBeOpen) => {
        details.open = shouldBeOpen;
        details.style.height = '';
        details.style.overflow = '';
        isAnimating = false;
        rafId = null;
      };

      summary.addEventListener('click', (event) => {
        event.preventDefault();
        if (isAnimating && rafId) window.cancelAnimationFrame(rafId);
        isAnimating = true;
        const startH = details.offsetHeight;
        details.style.overflow = 'hidden';

        const opening = !details.open;
        if (opening) {
          details.open = true;
          const endH = details.scrollHeight;
          const startTime = performance.now();
          const duration = 300;
          const step = (now) => {
            const t = Math.min(1, (now - startTime) / duration);
            details.style.height = `${startH + (endH - startH) * easeLayout(t)}px`;
            if (t < 1) rafId = window.requestAnimationFrame(step);
            else finish(true);
          };
          details.style.height = `${startH}px`;
          rafId = window.requestAnimationFrame(step);
        } else {
          const endH = summary.offsetHeight;
          const startTime = performance.now();
          const duration = 260;
          const step = (now) => {
            const t = Math.min(1, (now - startTime) / duration);
            details.style.height = `${startH + (endH - startH) * easeLayout(t)}px`;
            if (t < 1) rafId = window.requestAnimationFrame(step);
            else finish(false);
          };
          details.style.height = `${startH}px`;
          rafId = window.requestAnimationFrame(step);
        }
      });
    });
  };

  // 9. Subtle entrance reveal without leaving blank blocks on fast scroll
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

  initLiquidGlass();
  initSmoothAccordions();
  updateScrollChrome();
})();
