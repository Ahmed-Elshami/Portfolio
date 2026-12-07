/* =========================================================
   Ahmed Elshamy — Portfolio scripts (vanilla JS)
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, ctx = document) => ctx.querySelector(s);
  const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];

  /* ---------- Theme toggle (persisted) ---------- */
  const root = document.documentElement;
  const themeBtn = $('#themeToggle');
  const setThemeIcon = () => {
    themeBtn.innerHTML = root.dataset.theme === 'light'
      ? '<i class="fas fa-moon"></i>'
      : '<i class="fas fa-sun"></i>';
  };
  setThemeIcon();
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', root.dataset.theme);
    setThemeIcon();
  });

  /* ---------- Typed text ---------- */
  if (window.Typed) {
    new Typed('#typed', {
      strings: ['Front-end Developer', 'React.js Developer', 'Next.js Developer', 'UI Developer', 'Creative Web Designer'],
      typeSpeed: 60,
      backSpeed: 35,
      backDelay: 1600,
      loop: true
    });
  }

  /* ---------- Mobile menu ---------- */
  const navLinks = $('#navLinks');
  const menuBtn = $('#menuToggle');
  const closeMenu = () => {
    navLinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.innerHTML = '<i class="fas fa-bars"></i>';
  };
  menuBtn.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.innerHTML = open ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
  });
  $$('a', navLinks).forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', e => {
    if (!navLinks.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Scroll: navbar, progress, top button ---------- */
  const navbar = $('.navbar');
  const progress = $('.scroll-progress');
  const topBtn = $('#topBtn');
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    navbar.classList.toggle('scrolled', y > 30);
    topBtn.classList.toggle('show', y > 600);
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Active nav link ---------- */
  const sections = $$('main section[id]');
  const linkFor = id => $(`.nav-links a[href="#${id}"]`);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        $$('.nav-links a').forEach(a => a.classList.remove('active'));
        const link = linkFor(entry.target.id);
        if (link) link.classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => revealer.observe(el));

  /* ---------- Animated counters ---------- */
  const counter = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = +el.dataset.count;
      const suffix = el.dataset.suffix || '';
      const start = performance.now();
      const dur = 1400;
      const tick = now => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => counter.observe(el));

  /* ---------- Project filters ---------- */
  const cards = $$('.project-card');
  const filterBtns = $$('.filter-btn');
  filterBtns.forEach(btn => {
    const f = btn.dataset.filter;
    const n = f === 'all' ? cards.length : cards.filter(c => c.dataset.category === f).length;
    btn.insertAdjacentHTML('beforeend', ` <span class="count">${n}</span>`);
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      cards.forEach(c => c.classList.toggle('hide', f !== 'all' && c.dataset.category !== f));
    });
  });

  /* ---------- Year ---------- */
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Contact form (Formspree) ---------- */
  const form = $('#my-form');
  const status = $('#my-form-status');
  const submitBtn = $('#my-form-button');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.className = '';
    status.textContent = '';
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      if (res.ok) {
        status.className = 'ok';
        status.textContent = 'Thanks! Your message has been sent — I\'ll get back to you soon.';
        form.reset();
      } else {
        const data = await res.json().catch(() => ({}));
        status.className = 'err';
        status.textContent = data.errors
          ? data.errors.map(er => er.message).join(', ')
          : 'Oops! There was a problem submitting your form.';
      }
    } catch (_) {
      status.className = 'err';
      status.textContent = 'Network error. Please try again or reach me on WhatsApp.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
    }
  });
})();
