(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const animateCounter = (el) => {
    if (!el || el.dataset.animated === 'true') return;
    el.dataset.animated = 'true';

    const target = Number.parseInt(el.dataset.target || '0', 10);
    const isMoney = el.textContent.trim().includes('€');
    const duration = prefersReducedMotion ? 1 : 1400;
    const start = performance.now();

    const render = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = isMoney ? `€${value.toLocaleString('it-IT')}` : value.toLocaleString('it-IT');
      if (progress < 1) requestAnimationFrame(render);
    };

    requestAnimationFrame(render);
  };

  const animateDonuts = (scope) => {
    if (!scope) return;
    const donuts = scope.matches('.donut') ? [scope] : scope.querySelectorAll('.donut');
    donuts.forEach((donut) => {
      if (donut.dataset.animated === 'true') return;
      donut.dataset.animated = 'true';

      const target = Number.parseFloat(getComputedStyle(donut).getPropertyValue('--p')) || 0;
      const duration = prefersReducedMotion ? 1 : 1250;
      const start = performance.now();

      const draw = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        donut.style.setProperty('--slice', (target * eased).toFixed(2));
        if (progress < 1) requestAnimationFrame(draw);
      };

      requestAnimationFrame(draw);
    });
  };

  const revealTargets = document.querySelectorAll([
    '.reveal',
    '.split-lines',
    '.chart-card',
    '.console-card',
    '.growth-card',
    '.metric-card',
    '.analytics-board',
    '.chart-panel'
  ].join(','));

  const onVisible = (el) => {
    el.classList.add('is-visible', 'chart-play');

    el.querySelectorAll('.count-up').forEach(animateCounter);
    if (el.matches('.count-up')) animateCounter(el);

    animateDonuts(el);
  };

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        onVisible(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });

    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach(onVisible);
  }

  const menuBtn = document.querySelector('.menu-btn');
  const mobileNav = document.querySelector('.mobile-nav');
  if (menuBtn && mobileNav) {
    const closeMenu = () => {
      mobileNav.classList.remove('open');
      menuBtn.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    };

    menuBtn.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      menuBtn.classList.toggle('is-open', isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  const mapViewport = document.getElementById('mapViewport');
  const mapCanvas = document.getElementById('mapCanvas');
  const zoomFill = document.getElementById('zoomFill');
  const zoomValue = document.getElementById('zoomValue');
  const routeSvg = document.querySelector('.route-svg');
  let mapScale = 1;

  const updateMapScale = () => {
    if (!zoomFill || !zoomValue) return;
    if (mapViewport) mapViewport.style.transform = 'none';
    if (mapCanvas) mapCanvas.style.transform = `scale(${mapScale})`;

    const percentage = Math.round(mapScale * 72);
    zoomFill.style.width = `${Math.min(100, Math.max(35, percentage))}%`;
    zoomValue.textContent = `${percentage}%`;
  };

  const animateRoute = () => {
    if (!routeSvg) return;
    routeSvg.classList.remove('animate');
    void routeSvg.offsetWidth;
    routeSvg.classList.add('animate');
  };

  document.querySelectorAll('[data-map-zoom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.getAttribute('data-map-zoom');
      if (action === 'in') mapScale = Math.min(1.28, +(mapScale + 0.08).toFixed(2));
      if (action === 'out') mapScale = Math.max(0.86, +(mapScale - 0.08).toFixed(2));
      updateMapScale();
    });
  });

  document.querySelectorAll('[data-map-reset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mapScale = 1;
      updateMapScale();
    });
  });

  const animateRouteBtn = document.getElementById('animateRouteBtn');
  if (animateRouteBtn) animateRouteBtn.addEventListener('click', animateRoute);

  updateMapScale();
  window.addEventListener('load', animateRoute);


  const initHeroPhoneLoop = () => {
    const heroPhone = document.querySelector('.hero-visual .phone-hero');
    if (!heroPhone || prefersReducedMotion) return;

    const phases = ['1', '2', '3', '4'];
    let idx = 0;
    heroPhone.setAttribute('data-phase', phases[idx]);

    window.setInterval(() => {
      idx = (idx + 1) % phases.length;
      heroPhone.setAttribute('data-phase', phases[idx]);
    }, 1700);
  };

  const initMobileStatusLoop = () => {
    const statusPhone = document.querySelector('#mobile-app .phone-status');
    if (!statusPhone || prefersReducedMotion) return;

    const tabs = statusPhone.querySelectorAll('.status-tabs button');
    if (!tabs.length) return;

    let activeIndex = 0;
    window.setInterval(() => {
      activeIndex = (activeIndex + 1) % tabs.length;
      tabs.forEach((tab, index) => tab.classList.toggle('active', index === activeIndex));
    }, 2600);
  };

  initHeroPhoneLoop();
  initMobileStatusLoop();


  const form = document.querySelector('.demo-form');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const submitBtn = form.querySelector('.btn-submit');
      if (!submitBtn) return;

      const oldText = submitBtn.textContent;
      submitBtn.textContent = 'Grazie! Demo richiesta';
      submitBtn.disabled = true;
      form.classList.add('submitted');

      setTimeout(() => {
        submitBtn.textContent = oldText;
        submitBtn.disabled = false;
        form.classList.remove('submitted');
        form.reset();
      }, 2400);
    });
  }
})();
