/**
 * ELENA VOSS — main.js
 * GSAP 3 + ScrollTrigger + Barba.js v2.9.7
 * Custom cursor · Hamburger overlay · SVG signature · Parallax
 */

/* ════════════════════════════════════════════════
   UTILITIES
════════════════════════════════════════════════ */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const isMobile = () => window.innerWidth < 768;
const isTouch  = () => window.matchMedia('(hover:none)').matches;

/* ════════════════════════════════════════════════
   GSAP PLUGINS REGISTER
════════════════════════════════════════════════ */
gsap.registerPlugin(ScrollTrigger, TextPlugin);

/* ════════════════════════════════════════════════
   1 · PAGE LOADER
════════════════════════════════════════════════ */
function initLoader() {
  const loader = qs('#page-loader');
  if (!loader) return;

  const bar  = qs('.loader__bar', loader);
  const name = qs('.loader__name span', loader);

  const tl = gsap.timeline({
    onComplete: () => {
      gsap.to(loader, {
        yPercent: -100, duration: .9,
        ease: 'power3.inOut',
        onComplete: () => { loader.style.display = 'none'; }
      });
    }
  });

  tl.fromTo(name, { yPercent: 110 }, { yPercent: 0, duration: .9, ease: 'power3.out' })
    .to(bar, { width: '100%', duration: 1.1, ease: 'power2.inOut' }, '-=.4')
    .to(loader, { opacity: 0, duration: .5, delay: .2 }, '+=.2');
}

/* ════════════════════════════════════════════════
   2 · CUSTOM CURSOR
════════════════════════════════════════════════ */
function initCursor() {
  if (isTouch()) return;

  const dot  = qs('#cursor-dot');
  const ring = qs('#cursor-ring');
  if (!dot || !ring) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  (function loop() {
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
    rx += (mx - rx) * .1;
    ry += (my - ry) * .1;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(loop);
  })();

  qsa('a, button, .cursor-target').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('expand'));
    el.addEventListener('mouseleave', () => ring.classList.remove('expand'));
  });
}

/* ════════════════════════════════════════════════
   3 · NAV — sticky + hamburger overlay
════════════════════════════════════════════════ */
function initNav() {
  const nav = qs('#main-nav');
  if (!nav) return;

  /* Sticky class on scroll */
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  /* Hamburger menu */
  const ham     = qs('.nav__ham', nav);
  const overlay = qs('#menu-overlay');
  if (!ham || !overlay) return;

  let menuOpen = false;
  const items  = qsa('.menu-overlay__item span', overlay);

  const openTl = gsap.timeline({ paused: true })
    .set(overlay, { pointerEvents: 'all' })
    .to(overlay, { opacity: 1, duration: .5, ease: 'power2.out' })
    .fromTo(items,
      { yPercent: 110 },
      { yPercent: 0, duration: .7, ease: 'power3.out', stagger: .08 },
      '-=.25'
    )
    .fromTo('.menu-overlay__socials',
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: .5 },
      '-=.3'
    );

  ham.addEventListener('click', () => {
    menuOpen = !menuOpen;
    ham.classList.toggle('open', menuOpen);
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    menuOpen ? openTl.play() : openTl.reverse();
  });

  /* Close menu on link click */
  qsa('.menu-overlay__item', overlay).forEach(el => {
    el.addEventListener('click', () => {
      menuOpen = false;
      ham.classList.remove('open');
      document.body.style.overflow = '';
      openTl.reverse();
    });
  });
}

/* ════════════════════════════════════════════════
   4 · SCROLL REVEALS
════════════════════════════════════════════════ */
function initReveals(ctx = document) {

  /* Generic fade-up animation */
  qsa('.js-reveal', ctx).forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, y: 40 },
      {
        opacity: 1, y: 0,
        duration: 1,
        ease: 'power3.out',
        delay: el.dataset.delay ? parseFloat(el.dataset.delay) : 0,
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          toggleActions: 'play none none none',
        }
      }
    );
  });

  /* Slide in from left */
  qsa('.js-reveal-left', ctx).forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, x: -50 },
      {
        opacity: 1, x: 0,
        duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      }
    );
  });

  /* Slide in from right */
  qsa('.js-reveal-right', ctx).forEach(el => {
    gsap.fromTo(el,
      { opacity: 0, x: 50 },
      {
        opacity: 1, x: 0,
        duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      }
    );
  });

  /* Stagger animation for children inside [data-stagger] */
  qsa('[data-stagger]', ctx).forEach(parent => {
    const children = qsa(parent.dataset.stagger || '.stagger-child', parent);
    gsap.fromTo(children,
      { opacity: 0, y: 30 },
      {
        opacity: 1, y: 0,
        duration: .85, ease: 'power3.out',
        stagger: .12,
        scrollTrigger: { trigger: parent, start: 'top 85%' }
      }
    );
  });
}

/* ════════════════════════════════════════════════
   5 · HERO ANIMATIONS (index page)
════════════════════════════════════════════════ */
function initHero() {
  const hero = qs('#hero');
  if (!hero) return;

  const tl = gsap.timeline({ delay: 1.6 }); // After loader completes

  /* Portrait image reveal */
  tl.fromTo('.hero__portrait',
    { opacity: 0, scale: 1.04 },
    { opacity: 1, scale: 1, duration: 1.4, ease: 'power3.out' }
  )
  /* Side captions */
  .fromTo('.hero__side',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: .8, ease: 'power2.out', stagger: .12 },
    '-=.8'
  )
  /* Main name text */
  .fromTo('.hero__name-text',
    { opacity: 0 },
    { opacity: 1, duration: 1, ease: 'power2.out' },
    '-=.6'
  )
  /* Scroll indicator */
  .fromTo('.hero__scroll',
    { opacity: 0 },
    { opacity: 1, duration: .8 },
    '-=.2'
  );

  /* Parallax effect on portrait - desktop only */
  if (!isMobile()) {
    gsap.to('.hero__portrait', {
      yPercent: 12,
      ease: 'none',
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      }
    });
  }
}

/* ════════════════════════════════════════════════
   6 · PORTFOLIO FILTER
════════════════════════════════════════════════ */
function initFilter() {
  const btns  = qsa('.port-filter');
  const cells = qsa('.bento__cell');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;

      cells.forEach(cell => {
        const show = f === 'all' || cell.dataset.category === f;
        gsap.to(cell, {
          opacity: show ? 1 : .1,
          scale:   show ? 1 : .97,
          duration: .45, ease: 'power2.out',
          pointerEvents: show ? 'auto' : 'none',
        });
      });
    });
  });
}

/* ════════════════════════════════════════════════
   7 · SVG SIGNATURE (story page)
════════════════════════════════════════════════ */
function initSignature() {
  const paths = qsa('.signature-path');
  if (!paths.length) return;

  paths.forEach(path => {
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 3.2,
      ease: 'power2.inOut',
      scrollTrigger: {
        trigger: '.signature-wrap',
        start: 'top 80%',
        toggleActions: 'play none none none',
      }
    });
  });
}

/* ════════════════════════════════════════════════
   8 · STORY PAGE — narrative parallax images
════════════════════════════════════════════════ */
function initNarrativeParallax() {
  if (isMobile()) return; /* Disable heavy parallax on mobile */

  qsa('.narrative__img img').forEach(img => {
    gsap.fromTo(img,
      { yPercent: -6 },
      {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('.narrative__img'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        }
      }
    );
  });
}

/* ════════════════════════════════════════════════
   9 · CHAPTER NUMBER PARALLAX
════════════════════════════════════════════════ */
function initChapterNums() {
  if (isMobile()) return;
  qsa('.narrative__chapter-num').forEach(num => {
    gsap.fromTo(num,
      { y: 0 },
      {
        y: -60, ease: 'none',
        scrollTrigger: {
          trigger: num.closest('.narrative__section'),
          start: 'top bottom', end: 'bottom top', scrub: true,
        }
      }
    );
  });
}

/* ════════════════════════════════════════════════
   10 · STATS COUNTER
════════════════════════════════════════════════ */
function initCounters() {
  qsa('.stats__num[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.fromTo(
          { val: 0 },
          { val: target, duration: 1.8, ease: 'power2.out',
            onUpdate: function() { el.textContent = Math.round(this.targets()[0].val) + suffix; }
          }
        );
      }
    });
  });
}

/* ════════════════════════════════════════════════
   11 · CONTACT FORM
════════════════════════════════════════════════ */
function initForm() {
  const btn = qs('#btn-send');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const orig = btn.textContent;
    btn.textContent = 'Sent ✓';
    btn.style.background = 'var(--gold)';
    setTimeout(() => { btn.textContent = orig; btn.style.background = ''; }, 3200);
  });
}

/* ════════════════════════════════════════════════
   12 · BARBA.JS — PAGE TRANSITIONS (v2.9.7)
════════════════════════════════════════════════ */
function initBarba() {
  const curtain = qs('#barba-curtain');
  if (!curtain || typeof barba === 'undefined') {
    console.warn('⚠️ Barba.js not loaded or curtain element missing');
    return;
  }

  console.log('🚀 Initializing Barba.js transitions');

  barba.init({
    /* Default page transition */
    transitions: [{
      name: 'curtain',
      
      /* First time page loads - no navigation yet */
      once(data) {
        console.log('🟣 First load - initializing page');
        const namespace = data.next.container.getAttribute('data-barba-namespace');
        pageInit(namespace);
      },

      /* User is navigating away from current page */
      async leave(data) {
        console.log('🔴 Leaving page...');
        
        /* ✅ CRITICAL: Kill all old ScrollTriggers BEFORE leaving */
        const triggers = ScrollTrigger.getAll();
        console.log(`🧹 Killing ${triggers.length} ScrollTriggers`);
        triggers.forEach(trigger => trigger.kill());
        
        /* Animate curtain down (cover the page) */
        await gsap.fromTo(curtain,
          { yPercent: 100 },
          { yPercent: 0, duration: .7, ease: 'power3.inOut' }
        );
        
        /* Fade out current page */
        await gsap.to(data.current.container,
          { opacity: 0, duration: .3, ease: 'power2.in' }
        );
      },

      /* Next page is loaded in the background */
      enter(data) {
        console.log('🟡 Entering new page...');
        gsap.set(data.next.container, { opacity: 0 });
      },

      /* Transition is complete - show new page */
      async after(data) {
        console.log('🟢 Animating in new page...');
        
        /* Animate curtain up (reveal new page) */
        await gsap.to(curtain,
          { yPercent: -100, duration: .75, ease: 'power3.inOut' }
        );
        
        /* Fade in new page */
        await gsap.to(data.next.container,
          { opacity: 1, duration: .4, ease: 'power2.out' }
        );
        
        /* Reset curtain position for next transition */
        gsap.set(curtain, { yPercent: 100 });
        
        /* Get namespace from new page container */
        const newNamespace = data.next.container.getAttribute('data-barba-namespace');
        console.log(`📄 New namespace detected: "${newNamespace}"`);
        
        /* Initialize all animations on new page */
        pageInit(newNamespace);
        
        /* Refresh ScrollTrigger after a small delay */
        setTimeout(() => {
          console.log('🔄 Refreshing ScrollTrigger');
          ScrollTrigger.refresh();
        }, 100);
      }
    }]
  });

  /* Debug event listeners */
  barba.on('linkClick', (data) => {
    console.log('🔵 Link clicked:', data.href);
  });

  barba.on('transitionStart', (data) => {
    console.log('🟡 Transition started');
  });

  barba.on('transitionEnd', (data) => {
    console.log('🟢 Transition completed');
  });

  barba.on('error', (error) => {
    console.error('🔴 Barba error:', error);
  });
}

/* ════════════════════════════════════════════════
   PAGE INIT — Called on each page (after transition)
════════════════════════════════════════════════ */
function pageInit(ns) {
  console.log(`📄 Initializing page: "${ns || 'home'}"`);

  /* Always initialize on every page */
  initReveals();
  initNav();
  initCursor();
  initFilter();
  initForm();
  initCounters();

  /* Page-specific initialization */
  if (ns === 'home' || !ns) {
    console.log('🏠 Loading HOME page animations');
    initHero();
  }
  if (ns === 'story') {
    console.log('📖 Loading STORY page animations');
    initNarrativeParallax();
    initChapterNums();
    initSignature();
  }

  /* Refresh all scroll triggers after initialization */
  ScrollTrigger.refresh();
  console.log('✅ Page initialization complete');
}

/* ════════════════════════════════════════════════
   BOOT SEQUENCE
════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  console.log('%c✅ DOM Content Loaded', 'color: #4CAF50; font-weight: bold; font-size: 14px');
  
  /* Initialize page loader animation */
  initLoader();
  
  /* Initialize Barba.js for page transitions */
  if (typeof barba !== 'undefined') {
    console.log('%c🚀 Barba.js detected - initializing transitions', 'color: #2196F3; font-weight: bold');
    initBarba();
  } else {
    console.warn('%c⚠️ Barba.js not available - using standard page initialization', 'color: #FF9800; font-weight: bold');
    const container = qs('[data-barba="container"]');
    if (container) {
      const ns = container.getAttribute('data-barba-namespace') || '';
      pageInit(ns);
    }
  }
});

/* Fallback initialization in case Barba never initializes */
window.addEventListener('load', () => {
  const container = qs('[data-barba="container"]');
  if (container && !container.hasAttribute('data-initialized')) {
    console.warn('%c⚠️ Fallback initialization triggered', 'color: #FF9800; font-weight: bold');
    const ns = container.getAttribute('data-barba-namespace') || '';
    pageInit(ns);
    container.setAttribute('data-initialized', 'true');
  }
});