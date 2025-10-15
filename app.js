(function () {
  'use strict';

  // =====================
  // Constants & Utilities
  // =====================
  const SELECTORS = {
    header: '.header',
    nav: '.nav',
    navBurger: '.nav__burger',
    navMenu: '#navMenu',
    navLink: '.nav__link',
    heroTitle: '.hero__title',
    split: '.js-split',
    magnetic: '.js-magnetic',
    trayCount: '.tray__count',
    trayBtn: '.tray__btn',
    trayOverlay: '.tray-overlay',
    trayPanel: '#trayPanel',
    trayList: '#trayList',
    trayEmpty: '#trayEmpty',
    menuGrid: '#menuGrid',
    filters: '.filters',
    filterChip: '.chip',
    filtersIndicator: '.filters__indicator',
    galleryItem: '.gallery__item',
    lightbox: '.lightbox',
    lightboxImg: '.lightbox__img',
    lightboxPrev: '.lightbox__prev',
    lightboxNext: '.lightbox__next',
    lightboxClose: '.lightbox__close',
    parallax: '[data-parallax]',
    marqueeTrack: '[data-marquee]',
    timelineItem: '.timeline__item',
    cursor: '.cursor',
    cursorLabel: '.cursor__label',
    email: '#email',
    emailHelp: '#emailHelp',
    newsletterForm: '#newsletterForm',
    year: '#year',
  };

  const MOTION = {
    magneticStrength: 0.15,
    scrollEase: 0.15,
    parallaxMax: 30, // px
  };

  const SUPPORTS = {
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    touch: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
  };

  // Enable custom cursor mode on non-touch devices
  if (!SUPPORTS.touch) {
    document.documentElement.classList.add('has-custom-cursor');
  }

  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  // ============
  // App bootstrap
  // ============
  document.addEventListener('DOMContentLoaded', () => {
    // Remove custom cursor element entirely on touch devices
    if (SUPPORTS.touch) {
      const cursorEl = document.querySelector(SELECTORS.cursor);
      if (cursorEl) cursorEl.remove();
    }
    initHeader();
    initRouterAnchors();
    initSplitText();
    initHeroReveal();
    initMagneticButtons();
    initParallax();
    initMarquee();
    initMenu();
    initFilters();
    initLightbox();
    initEventsReveal();
    initCursor();
    initFooterYear();
    initNewsletter();
    initTray();
  });

  // =======
  // Header
  // =======
  function initHeader() {
    const header = document.querySelector(SELECTORS.header);
    const nav = document.querySelector(SELECTORS.nav);
    const burger = document.querySelector(SELECTORS.navBurger);
    const menu = document.querySelector(SELECTORS.navMenu);
    const links = Array.from(document.querySelectorAll(SELECTORS.navLink));

    let isOpen = false;
    const toggle = () => {
      isOpen = !isOpen;
      nav.classList.toggle('is-open', isOpen);
      burger.setAttribute('aria-expanded', String(isOpen));
    };
    burger.addEventListener('click', toggle, { passive: true });
    links.forEach(l => l.addEventListener('click', () => { if (isOpen) toggle(); }));

    // Sticky background change
    const onScroll = () => {
      const scrolled = window.scrollY > 8;
      header.classList.toggle('is-scrolled', scrolled);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    // Active nav highlighting via IntersectionObserver
    const sections = ['hero','about','menu','gallery','locations','events','contact']
      .map(id => document.getElementById(id))
      .filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        const id = e.target.id;
        const link = links.find(a => a.getAttribute('href') === `#${id}`);
        if (!link) return;
        if (e.isIntersecting) {
          links.forEach(a => a.classList.remove('is-active'));
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0.1 });
    sections.forEach(s => observer.observe(s));
  }

  // ===================
  // Smooth Anchor Scroll
  // ===================
  function initRouterAnchors() {
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
      link.addEventListener('click', (ev) => {
        const href = link.getAttribute('href');
        if (!href || href.length < 2) return;
        const target = document.querySelector(href);
        if (!target) return;
        ev.preventDefault();
        smoothScrollTo(target);
      });
    });
  }

  function smoothScrollTo(target) {
    const startY = window.scrollY;
    const rect = target.getBoundingClientRect();
    const targetY = rect.top + startY - 64; // account for header height
    let currentY = startY;
    let rafId = null;
    const step = () => {
      const delta = (targetY - currentY) * MOTION.scrollEase;
      currentY += delta;
      if (Math.abs(delta) < 0.5) {
        window.scrollTo(0, targetY);
        cancelAnimationFrame(rafId);
        return;
      }
      window.scrollTo(0, currentY);
      rafId = requestAnimationFrame(step);
    };
    if (SUPPORTS.reducedMotion) {
      window.scrollTo({ top: targetY });
    } else {
      rafId = requestAnimationFrame(step);
    }
  }

  // ===========
  // Split + Hero
  // ===========
  function initSplitText() {
    document.querySelectorAll(SELECTORS.split).forEach(el => {
      const text = el.textContent || '';
      el.setAttribute('aria-label', text);
      el.innerHTML = '';
      const frag = document.createDocumentFragment();
      let idx = 0;
      for (const ch of text) {
        const span = document.createElement('span');
        span.textContent = ch;
        span.className = 'split__char';
        span.style.setProperty('--i', String(idx++));
        frag.appendChild(span);
      }
      el.appendChild(frag);
    });
  }

  function initHeroReveal() {
    if (SUPPORTS.reducedMotion) return; // keep content readable without motion
    const title = document.querySelector(SELECTORS.heroTitle);
    const blob = document.querySelector('.hero__blob');
    if (!title) return;
    const chars = Array.from(title.querySelectorAll('.split__char'));
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        chars.forEach((ch, i) => {
          ch.style.transition = `transform 520ms cubic-bezier(.2,.8,.2,1) ${i * 22}ms, opacity 520ms ${i * 22}ms`;
          ch.style.transform = 'translateY(0)';
          ch.style.opacity = '1';
        });
        obs.disconnect();
      });
    }, { threshold: 0.6 });
    // initialize state
    chars.forEach(ch => { ch.style.transform = 'translateY(24px)'; ch.style.opacity = '0'; });
    io.observe(title);

    // cursor-driven dynamics in hero
    if (!SUPPORTS.touch && blob) {
      let hx = window.innerWidth / 2, hy = window.innerHeight / 2;
      let tx = hx, ty = hy;
      const follow = () => {
        hx += (tx - hx) * 0.15;
        hy += (ty - hy) * 0.15;
        // slight parallax on blob and tilt on title
        const px = (hx / window.innerWidth - 0.5);
        const py = (hy / window.innerHeight - 0.5);
        blob.style.transform = `translate(calc(-50% + ${px * 20}px), calc(-50% + ${py * 20}px))`;
        title.style.transform = `rotateX(${py * -6}deg) rotateY(${px * 6}deg)`;
        requestAnimationFrame(follow);
      };
      window.addEventListener('mousemove', (e) => { tx = e.clientX; ty = e.clientY; });
      follow();
    }
  }

  // ===============
  // Magnetic button
  // ===============
  function initMagneticButtons() {
    if (SUPPORTS.touch) return; // keep standard UX on touch
    const buttons = document.querySelectorAll(SELECTORS.magnetic);
    buttons.forEach(btn => {
      let x = 0, y = 0, tx = 0, ty = 0; // current and target offsets
      let rafId = 0;
      const rect = () => btn.getBoundingClientRect();

      const animate = () => {
        x += (tx - x) * MOTION.magneticStrength;
        y += (ty - y) * MOTION.magneticStrength;
        btn.style.transform = `translate(${x}px, ${y}px)`;
        rafId = requestAnimationFrame(animate);
      };
      const onMove = (e) => {
        const r = rect();
        const mx = e.clientX - (r.left + r.width / 2);
        const my = e.clientY - (r.top + r.height / 2);
        tx = clamp(mx, -20, 20);
        ty = clamp(my, -12, 12);
      };
      const onEnter = (e) => { animate(); };
      const onLeave = () => { tx = 0; ty = 0; cancelAnimationFrame(rafId); animate(); setTimeout(() => { cancelAnimationFrame(rafId); }, 220); };
      btn.addEventListener('mousemove', onMove);
      btn.addEventListener('mouseenter', onEnter);
      btn.addEventListener('mouseleave', onLeave);
    });
  }

  // =====================
  // Scroll-driven Parallax
  // =====================
  function initParallax() {
    const items = Array.from(document.querySelectorAll(SELECTORS.parallax));
    if (!items.length) return;

    const calc = () => {
      const vh = window.innerHeight;
      const scrollY = window.scrollY;
      for (const el of items) {
        const rect = el.getBoundingClientRect();
        const top = rect.top + scrollY;
        const height = rect.height;
        const p = clamp((scrollY - top + vh) / (height + vh), 0, 1);
        const dy = (p * -MOTION.parallaxMax);
        el.style.transform = `translateY(${dy}px)`;
      }
    };
    calc();
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { calc(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', () => { calc(); }, { passive: true });
  }

  // ========
  // Marquee
  // ========
  function initMarquee() {
    const track = document.querySelector(SELECTORS.marqueeTrack);
    if (!track) return;
    let x = 0;
    const speed = 0.4; // px per frame
    let rafId = 0;
    const step = () => {
      x -= speed;
      // reset at half width (we duplicated content 3 times in HTML)
      if (Math.abs(x) > track.scrollWidth / 3) x = 0;
      track.style.transform = `translateX(${x}px)`;
      rafId = requestAnimationFrame(step);
    };
    if (!SUPPORTS.reducedMotion) rafId = requestAnimationFrame(step);
  }

  // =====
  // Menu
  // =====
  let MENU_DATA = [];
  let activeFilter = 'all';
  function initMenu() {
    loadMenuData().then((data) => {
      MENU_DATA = Array.isArray(data) ? data : [];
      renderMenu();
    }).catch(() => {
      MENU_DATA = [];
      renderMenu();
    });
  }

  function loadMenuData() {
    // Try fetch first (works when served over http/https). If it fails (e.g., file://), fallback to inline script.
    return fetch('menu.json', { cache: 'no-cache' })
      .then(r => {
        if (!r.ok) throw new Error('Network');
        return r.json();
      })
      .catch(() => {
        const el = document.getElementById('menuData');
        if (el) {
          try {
            return JSON.parse(el.textContent || '[]');
          } catch (e) {
            return FALLBACK_MENU;
          }
        }
        return FALLBACK_MENU;
      });
  }

  const FALLBACK_MENU = [
    { id: 'fb-espresso-1', title: 'Double Espresso', category: 'espresso', desc: 'Dense double shot. Bright sweetness and cocoa.', price: 2.8, badge: 'BESTSELLER' },
    { id: 'fb-filter-1', title: 'V60 Ethiopia', category: 'filter', desc: 'Citrus, jasmine, bergamot. Clean profile.', price: 4.5 },
    { id: 'fb-sign-1', title: 'Nitro Cold Brew', category: 'signature', desc: 'Silky texture, caramel hints.', price: 5.8, badge: 'BESTSELLER' }
  ];

  function renderMenu() {
    const grid = document.querySelector(SELECTORS.menuGrid);
    if (!grid) return;
    grid.innerHTML = '';
    const items = MENU_DATA.filter(item => activeFilter === 'all' || item.category === activeFilter);
    const frag = document.createDocumentFragment();
    items.forEach(item => {
      const card = document.createElement('article');
      card.className = 'card';
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'group');
      card.setAttribute('aria-labelledby', `${item.id}-title`);
      card.innerHTML = `
        ${item.badge ? `<span class="card__badge">${item.badge}</span>` : ''}
        <h3 id="${item.id}-title" class="card__title">${item.title}</h3>
        <p class="card__desc">${item.desc}</p>
        <div class="card__row">
          <span class="price">€ ${item.price.toFixed(2)}</span>
          <button class="btn btn--primary js-add" data-cursor="tap" aria-label="Добавить ${item.title} в трей" data-id="${item.id}">Add to tray</button>
        </div>
      `;
      // micro-tilt on mouse
      attachMicroTilt(card);
      frag.appendChild(card);
    });
    grid.appendChild(frag);
    grid.querySelectorAll('.js-add').forEach(btn => btn.addEventListener('click', onAddToTray));
  }

  // ============
  // Filters chips
  // ============
  function initFilters() {
    const root = document.querySelector(SELECTORS.filters);
    if (!root) return;
    const chips = Array.from(root.querySelectorAll(SELECTORS.filterChip));
    const indicator = root.querySelector(SELECTORS.filtersIndicator);

    const updateIndicator = (el) => {
      const r = el.getBoundingClientRect();
      const pr = root.getBoundingClientRect();
      const width = r.width;
      const offset = r.left - pr.left;
      indicator.style.width = `${width}px`;
      indicator.style.transform = `translateX(${offset}px)`;
    };
    const setActive = (key) => {
      activeFilter = key;
      chips.forEach(c => c.classList.toggle('is-active', c.dataset.filter === key));
      const el = chips.find(c => c.dataset.filter === key) || chips[0];
      updateIndicator(el);
      renderMenu();
    };

    chips.forEach(chip => {
      chip.addEventListener('click', () => setActive(chip.dataset.filter));
    });
    // initial
    requestAnimationFrame(() => updateIndicator(chips[0]));
  }

  // ================
  // Tray (fake cart)
  // ================
  let trayCount = 0;
  function onAddToTray(ev) {
    trayCount += 1;
    const el = document.querySelector(SELECTORS.trayCount);
    el.textContent = String(trayCount);
    // springy bump
    el.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(1.25)' },
      { transform: 'scale(1)' }
    ], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }

  // ==========
  // Tray panel
  // ==========
  function initTray() {
    const btn = document.querySelector(SELECTORS.trayBtn);
    const overlay = document.querySelector(SELECTORS.trayOverlay);
    const panel = document.querySelector(SELECTORS.trayPanel);
    const close = panel?.querySelector('.tray-panel__close');
    const list = document.querySelector(SELECTORS.trayList);
    const empty = document.querySelector(SELECTORS.trayEmpty);
    if (!btn || !overlay || !panel || !list || !empty) return;

    const open = () => {
      overlay.hidden = false; panel.hidden = false;
      requestAnimationFrame(() => { overlay.classList.add('is-in'); panel.classList.add('is-in'); });
      btn.setAttribute('aria-expanded', 'true');
      renderTray(list, empty);
      document.body.style.overflow = 'hidden';
    };
    const closeFn = () => {
      overlay.classList.remove('is-in'); panel.classList.remove('is-in');
      setTimeout(() => { overlay.hidden = true; panel.hidden = true; }, 260);
      btn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    btn.addEventListener('click', open);
    overlay.addEventListener('click', closeFn);
    close?.addEventListener('click', closeFn);
  }

  function renderTray(listEl, emptyEl) {
    // fake items count only
    listEl.innerHTML = '';
    if (trayCount === 0) {
      emptyEl.style.display = '';
      return;
    }
    emptyEl.style.display = 'none';
    const li = document.createElement('li');
    li.className = 'tray-item';
    li.innerHTML = `<p class="tray-item__title">Items in tray</p><span class="tray-item__price">${trayCount}</span>`;
    listEl.appendChild(li);
  }

  // ============
  // Lightbox
  // ============
  let galleryItems = [];
  let currentIndex = 0;
  function initLightbox() {
    const items = Array.from(document.querySelectorAll(SELECTORS.galleryItem));
    const overlay = document.querySelector(SELECTORS.lightbox);
    const img = document.querySelector(SELECTORS.lightboxImg);
    const prev = document.querySelector(SELECTORS.lightboxPrev);
    const next = document.querySelector(SELECTORS.lightboxNext);
    const close = document.querySelector(SELECTORS.lightboxClose);
    if (!items.length || !overlay || !img) return;
    galleryItems = items;

    const open = (idx) => {
      currentIndex = idx;
      const src = items[idx].dataset.src;
      img.src = src;
      overlay.hidden = false;
      document.body.style.overflow = 'hidden';
    };
    const closeLb = () => {
      overlay.hidden = true;
      document.body.style.overflow = '';
    };
    const step = (dir) => {
      currentIndex = (currentIndex + dir + items.length) % items.length;
      img.style.opacity = '0';
      setTimeout(() => { img.src = items[currentIndex].dataset.src; img.style.opacity = '1'; }, 80);
    };

    items.forEach((btn, i) => btn.addEventListener('click', () => open(i)));
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    close.addEventListener('click', closeLb);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeLb(); });
    document.addEventListener('keydown', (e) => {
      if (overlay.hidden) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'ArrowRight') step(1);
    });
  }

  // ==================
  // Events staggered in
  // ==================
  function initEventsReveal() {
    const items = document.querySelectorAll(SELECTORS.timelineItem);
    if (!items.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const nodes = Array.from(e.target.parentElement.querySelectorAll('.js-stagger'));
        nodes.forEach((n, i) => {
          setTimeout(() => n.classList.add('is-in'), i * 90);
        });
      });
    }, { threshold: .2 });
    io.observe(items[0]);
  }

  // ============
  // Micro tilt
  // ============
  function attachMicroTilt(card) {
    if (SUPPORTS.touch) return;
    let raf = 0;
    const onMove = (e) => {
      const r = card.getBoundingClientRect();
      const rx = (e.clientY - (r.top + r.height/2)) / r.height; // -0.5..0.5
      const ry = (e.clientX - (r.left + r.width/2)) / r.width;  // -0.5..0.5
      const rotX = clamp(-rx * 6, -6, 6);
      const rotY = clamp(ry * 8, -8, 8);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
      });
    };
    const reset = () => { card.style.transform = ''; };
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', reset);
  }

  // ======
  // Cursor
  // ======
  function initCursor() {
    if (SUPPORTS.touch) return; // no custom cursor on touch devices
    const cursor = document.querySelector(SELECTORS.cursor);
    const label = document.querySelector(SELECTORS.cursorLabel);
    if (!cursor || !label) return;
    let x = 0, y = 0, tx = 0, ty = 0; // interpolated position
    const follow = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      cursor.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(follow);
    };
    window.addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
      cursor.classList.add('is-visible');
    });
    follow();

    const setMode = (el, on) => {
      cursor.classList.toggle('is-action', on);
      label.textContent = '';
    };
    document.addEventListener('mouseover', (e) => {
      const t = e.target;
      if (t instanceof HTMLElement && (t.matches('a,button,[role="button"],input,textarea,.js-magnetic'))) {
        setMode(t, true);
      }
    });
    document.addEventListener('mouseout', (e) => {
      const t = e.target;
      if (t instanceof HTMLElement && (t.matches('a,button,[role="button"],input,textarea,.js-magnetic'))) {
        setMode(t, false);
      }
    });
  }

  // ==========
  // Newsletter
  // ==========
  function initNewsletter() {
    const form = document.querySelector(SELECTORS.newsletterForm);
    if (!form) return;
    const input = document.querySelector(SELECTORS.email);
    const help = document.querySelector(SELECTORS.emailHelp);
    const confetti = form.querySelector('.confetti');
    const emailRe = /^[\w.!#$%&'*+/=?^_`{|}~-]+@[\w-]+(?:\.[\w-]+)+$/;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = String(input.value || '').trim();
      if (!emailRe.test(value)) {
        help.textContent = 'Please check your email format';
        input.setAttribute('aria-invalid', 'true');
        return;
      }
      help.textContent = 'Thanks! You are on the list.';
      input.removeAttribute('aria-invalid');
      input.value = '';
      launchConfetti(confetti);
    });
  }

  function launchConfetti(root) {
    if (!root) return;
    const dots = 8;
    for (let i = 0; i < dots; i++) {
      const el = document.createElement('span');
      const size = 6 + Math.random() * 6;
      el.style.position = 'absolute';
      el.style.left = '50%';
      el.style.top = '0';
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.borderRadius = '50%';
      el.style.background = i % 2 ? 'var(--color-neon)' : 'var(--color-cream)';
      root.appendChild(el);
      const dx = (Math.random() - 0.5) * 160;
      const dy = - (60 + Math.random() * 120);
      const rot = (Math.random() - .5) * 140;
      el.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`, opacity: 0 }
      ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => {
        el.remove();
      };
    }
  }

  // ======
  // Footer
  // ======
  function initFooterYear() {
    const y = document.querySelector(SELECTORS.year);
    if (y) y.textContent = String(new Date().getFullYear());
  }
})();


