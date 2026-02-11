/* ===================================================================
   RapidRoot Plumbing - Main JavaScript
   =================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. DARK MODE TOGGLE
     ------------------------------------------------------------------ */
  const THEME_KEY = 'rapidroot-theme';

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) {
      document.documentElement.setAttribute('data-theme', saved);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }

  // Apply theme before DOM loads to prevent flash
  initTheme();

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem(THEME_KEY, next);
  }

  /* ------------------------------------------------------------------
     2. MOBILE NAVIGATION
     ------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = document.querySelector('.mobile-toggle');
    const mobileNav = document.querySelector('.mobile-nav');
    const closeBtn = document.querySelector('.mobile-nav-close');
    const links = document.querySelectorAll('.mobile-nav a');

    if (!toggle || !mobileNav) return;

    function openNav() {
      mobileNav.classList.add('open');
      toggle.classList.add('active');
      document.body.style.overflow = 'hidden';
    }

    function closeNav() {
      mobileNav.classList.remove('open');
      toggle.classList.remove('active');
      document.body.style.overflow = '';
    }

    toggle.addEventListener('click', () => {
      mobileNav.classList.contains('open') ? closeNav() : openNav();
    });

    if (closeBtn) closeBtn.addEventListener('click', closeNav);
    links.forEach(link => link.addEventListener('click', closeNav));

    // Close on Escape
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeNav();
    });
  }

  /* ------------------------------------------------------------------
     3. SCROLL REVEAL ANIMATIONS
     ------------------------------------------------------------------ */
  function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stagger-children');
    if (!reveals.length) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -60px 0px' }
    );

    reveals.forEach(el => observer.observe(el));
  }

  /* ------------------------------------------------------------------
     4. BUTTON RIPPLE EFFECT
     ------------------------------------------------------------------ */
  function initRipple() {
    document.addEventListener('click', e => {
      const btn = e.target.closest('.btn');
      if (!btn) return;

      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      btn.style.setProperty('--ripple-x', x + 'px');
      btn.style.setProperty('--ripple-y', y + 'px');

      btn.classList.remove('ripple');
      void btn.offsetWidth;
      btn.classList.add('ripple');

      setTimeout(() => btn.classList.remove('ripple'), 500);
    });
  }

  /* ------------------------------------------------------------------
     5. BEFORE/AFTER GALLERY CAROUSEL
     ------------------------------------------------------------------ */
  function initCarousel() {
    const track = document.querySelector('.carousel-track');
    const slides = document.querySelectorAll('.carousel-slide');
    const prevBtn = document.querySelector('.carousel-prev');
    const nextBtn = document.querySelector('.carousel-next');
    const dotsContainer = document.querySelector('.carousel-dots');

    if (!track || !slides.length) return;

    let current = 0;
    const total = slides.length;

    // Create dots
    if (dotsContainer) {
      slides.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
      });
    }

    function goTo(index) {
      current = ((index % total) + total) % total;
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      updateDots();
    }

    function updateDots() {
      if (!dotsContainer) return;
      const dots = dotsContainer.querySelectorAll('.carousel-dot');
      dots.forEach((d, i) => d.classList.toggle('active', i === current));
    }

    if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));

    // Auto-advance every 6s
    let autoplay = setInterval(() => goTo(current + 1), 6000);

    const wrapper = track.closest('.carousel-wrapper');
    if (wrapper) {
      wrapper.addEventListener('mouseenter', () => clearInterval(autoplay));
      wrapper.addEventListener('mouseleave', () => {
        autoplay = setInterval(() => goTo(current + 1), 6000);
      });
    }

    // Touch / swipe
    let startX = 0;
    let startY = 0;
    let isDragging = false;

    track.addEventListener('touchstart', e => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      isDragging = true;
    }, { passive: true });

    track.addEventListener('touchend', e => {
      if (!isDragging) return;
      const diffX = startX - e.changedTouches[0].clientX;
      const diffY = startY - e.changedTouches[0].clientY;
      if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50) {
        diffX > 0 ? goTo(current + 1) : goTo(current - 1);
      }
      isDragging = false;
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     6. ACCORDION
     ------------------------------------------------------------------ */
  function initAccordion() {
    const items = document.querySelectorAll('.accordion-item');
    if (!items.length) return;

    items.forEach(item => {
      const header = item.querySelector('.accordion-header');
      if (!header) return;

      header.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Close all
        items.forEach(i => {
          i.classList.remove('active');
          const body = i.querySelector('.accordion-body');
          if (body) body.style.maxHeight = '0';
        });

        // Open clicked
        if (!isActive) {
          item.classList.add('active');
          const body = item.querySelector('.accordion-body');
          if (body) body.style.maxHeight = body.scrollHeight + 'px';
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     7. SERVICE AREA SEARCH
     ------------------------------------------------------------------ */
  function initCitySearch() {
    const input = document.querySelector('#city-search');
    const grid = document.querySelector('.cities-grid');
    const noResults = document.querySelector('.no-results');

    if (!input || !grid) return;

    const cities = grid.querySelectorAll('.city-item');

    input.addEventListener('input', () => {
      const term = input.value.toLowerCase().trim();
      let visible = 0;

      cities.forEach(city => {
        const name = city.textContent.toLowerCase();
        const match = name.includes(term);
        city.style.display = match ? '' : 'none';
        if (match) visible++;
      });

      if (noResults) {
        noResults.classList.toggle('show', visible === 0);
      }
    });
  }

  /* ------------------------------------------------------------------
     8. REVIEW CATEGORY FILTER
     ------------------------------------------------------------------ */
  function initReviewFilter() {
    const tabs = document.querySelectorAll('.filter-tab');
    const cards = document.querySelectorAll('.review-card[data-category]');

    if (!tabs.length || !cards.length) return;

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const cat = tab.dataset.filter;

        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        cards.forEach((card, i) => {
          if (cat === 'all' || card.dataset.category === cat) {
            card.style.display = '';
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            setTimeout(() => {
              card.style.transition = 'opacity 0.5s cubic-bezier(0.4,0,0.2,1), transform 0.5s cubic-bezier(0.4,0,0.2,1)';
              card.style.opacity = '1';
              card.style.transform = 'translateY(0)';
            }, i * 60);
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     9. CONTACT FORM VALIDATION
     ------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.querySelector('#contact-form');
    if (!form) return;

    const successEl = document.querySelector('.form-success');

    form.addEventListener('submit', e => {
      e.preventDefault();
      let valid = true;

      // Clear errors
      form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
      form.querySelectorAll('.error-msg').forEach(el => el.classList.remove('show'));

      // Required fields
      const requiredFields = form.querySelectorAll('[required]');
      requiredFields.forEach(field => {
        if (!field.value.trim()) {
          valid = false;
          field.classList.add('error');
          const msg = field.closest('.form-group')?.querySelector('.error-msg');
          if (msg) {
            msg.textContent = 'This field is required';
            msg.classList.add('show');
          }
        }
      });

      // Email validation
      const email = form.querySelector('#email');
      if (email && email.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.value.trim())) {
          valid = false;
          email.classList.add('error');
          const msg = email.closest('.form-group')?.querySelector('.error-msg');
          if (msg) {
            msg.textContent = 'Please enter a valid email address';
            msg.classList.add('show');
          }
        }
      }

      // Phone validation
      const phone = form.querySelector('#phone');
      if (phone && phone.value.trim()) {
        const phoneRegex = /^[\d\s\-\(\)\+]{7,}$/;
        if (!phoneRegex.test(phone.value.trim())) {
          valid = false;
          phone.classList.add('error');
          const msg = phone.closest('.form-group')?.querySelector('.error-msg');
          if (msg) {
            msg.textContent = 'Please enter a valid phone number';
            msg.classList.add('show');
          }
        }
      }

      if (valid) {
        form.style.display = 'none';
        if (successEl) successEl.classList.add('show');

        setTimeout(() => {
          form.reset();
          form.style.display = '';
          if (successEl) successEl.classList.remove('show');
        }, 5000);
      }
    });

    // Real-time clear errors
    form.querySelectorAll('input, textarea, select').forEach(field => {
      field.addEventListener('input', () => {
        field.classList.remove('error');
        const msg = field.closest('.form-group')?.querySelector('.error-msg');
        if (msg) msg.classList.remove('show');
      });
    });
  }

  /* ------------------------------------------------------------------
     10. NAVBAR SCROLL EFFECT
     ------------------------------------------------------------------ */
  function initNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    let lastScroll = 0;
    let ticking = false;

    function onScroll() {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;

          if (scrollY > 30) {
            navbar.classList.add('scrolled');
          } else {
            navbar.classList.remove('scrolled');
          }

          lastScroll = scrollY;
          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // Run once on load
  }

  /* ------------------------------------------------------------------
     11. COUNTER ANIMATION
     ------------------------------------------------------------------ */
  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach(el => observer.observe(el));

    function animateCounter(el) {
      const target = el.dataset.count;
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';

      // Extract numeric part
      const numericTarget = parseFloat(target.replace(/[^\d.]/g, ''));
      if (isNaN(numericTarget)) {
        el.textContent = prefix + target + suffix;
        return;
      }

      const duration = 2000;
      const start = performance.now();
      const isFloat = target.includes('.');

      function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out cubic
        const ease = 1 - Math.pow(1 - progress, 3);
        const current = ease * numericTarget;

        if (isFloat) {
          el.textContent = prefix + current.toFixed(1) + suffix;
        } else {
          el.textContent = prefix + Math.floor(current).toLocaleString() + suffix;
        }

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          el.textContent = prefix + target + suffix;
        }
      }

      requestAnimationFrame(update);
    }
  }

  /* ------------------------------------------------------------------
     12. SMOOTH SCROLL FOR ANCHORS
     ------------------------------------------------------------------ */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', e => {
        const href = anchor.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          const offset = 80;
          const top = target.getBoundingClientRect().top + window.scrollY - offset;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      });
    });
  }

  /* ------------------------------------------------------------------
     13. ACTIVE NAV LINK
     ------------------------------------------------------------------ */
  function initActiveNav() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a, .mobile-nav a').forEach(link => {
      const href = link.getAttribute('href');
      if (href === page || (page === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });
  }

  /* ------------------------------------------------------------------
     14. PARALLAX ON HERO IMAGE
     ------------------------------------------------------------------ */
  function initParallax() {
    const heroBg = document.querySelector('.hero-bg img');
    if (!heroBg) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          if (scrollY < 800) {
            heroBg.style.transform = 'scale(1.05) translateY(' + (scrollY * 0.15) + 'px)';
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     INIT ON DOM READY
     ------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    // Theme toggle buttons
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.addEventListener('click', toggleTheme);
    });

    initMobileNav();
    initScrollReveal();
    initRipple();
    initCarousel();
    initAccordion();
    initCitySearch();
    initReviewFilter();
    initContactForm();
    initNavbarScroll();
    initCounters();
    initSmoothScroll();
    initActiveNav();
    initParallax();
  });
})();
