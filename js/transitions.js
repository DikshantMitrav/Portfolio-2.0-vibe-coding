/* ============================================================
   transitions.js — Horizontal scroll navigation system
   Sections slide left/right; wheel, swipe, keyboard, nav all drive it
   ============================================================ */

(function () {
  'use strict';

  const SECTIONS   = ['hub', 'works', 'about', 'contact'];
  const SEC_LABELS = ['Hub', 'Works', 'About', 'Contact'];

  window.ScrollNav = {
    current:     0,
    isAnimating: false,
    track:       null,
    dots:        [],
    prevArrow:   null,
    nextArrow:   null,

    init() {
      this.track = document.getElementById('sectionsTrack');
      if (!this.track) return;

      this._buildDots();
      this._buildArrows();
      this._setPosition(0, false);
      this._updateNav(0);
      this._updateArrows(0);

      this._bindWheel();
      this._bindTouch();
      this._bindKeyboard();
      this._bindNav();
      this._bindCards();

      // Update track on resize
      window.addEventListener('resize', () => {
        this._setPosition(this.current, false);
      });

      // Pulse hint on the next arrow after load
      setTimeout(() => {
        if (this.nextArrow) this.nextArrow.classList.add('hint');
      }, 500);
    },

    /* ── Public navigate ─────────────────────────────────────── */
    goTo(index) {
      if (this.isAnimating) return;
      if (index < 0 || index >= SECTIONS.length) return;
      if (index === this.current) return;

      const prev = this.current;
      const dir  = index > prev ? 'right' : 'left';
      this.current = index;
      this.isAnimating = true;

      // Dim outgoing content
      const outEl = document.getElementById(SECTIONS[prev]);
      if (outEl) {
        gsap.to(outEl.querySelectorAll('.glass-card, .hub__intro, .panel__title, .panel__desc'), {
          opacity: 0.25, scale: 0.96,
          duration: 0.28, ease: 'power2.in'
        });
      }

      // Slide the track
      gsap.to(this.track, {
        x: -index * window.innerWidth,
        duration: 0.88,
        ease: 'power3.inOut',
        onComplete: () => {
          this.isAnimating = false;
          // Restore outgoing
          if (outEl) {
            gsap.set(outEl.querySelectorAll('.glass-card, .hub__intro, .panel__title, .panel__desc'),
              { opacity: 1, scale: 1 });
          }
          this._animateIn(index, dir);
          if (SECTIONS[index] === 'about') this._animateSkillBars();
        }
      });

      this._updateDots(index);
      this._updateNav(index);
      this._updateArrows(index);
    },

    /* ── Position helpers ────────────────────────────────────── */
    _setPosition(index, animate) {
      const x = -index * window.innerWidth;
      if (animate) {
        gsap.to(this.track, { x, duration: 0.88, ease: 'power3.inOut' });
      } else {
        gsap.set(this.track, { x });
      }
    },

    /* ── Content entrance animation ─────────────────────────── */
    _animateIn(index, dir) {
      const el    = document.getElementById(SECTIONS[index]);
      if (!el) return;
      const fromX = dir === 'right' ? 50 : -50;

      // Split-text headings
      el.querySelectorAll('.split-text').forEach(h => {
        if (h.__split) {
          gsap.fromTo(h.__split.chars,
            { opacity: 0, y: 28, rotateX: -25 },
            { opacity: 1, y: 0, rotateX: 0,
              duration: 0.55, ease: 'power3.out', stagger: 0.018 }
          );
        }
      });

      if (SECTIONS[index] === 'hub') {
        // Hub bento cards
        gsap.fromTo('.hub__card',
          { opacity: 0, y: 36, scale: 0.94, x: fromX * 0.4 },
          { opacity: 1, y: 0,  scale: 1,    x: 0,
            duration: 0.65, ease: 'power3.out',
            stagger: { each: 0.07, from: 'start' },
            delay: 0.05 }
        );
      } else {
        // Work items — fly in from direction
        const items = el.querySelectorAll('.work-item');
        if (items.length) {
          gsap.fromTo(items,
            { opacity: 0, x: fromX, y: 10 },
            { opacity: 1, x: 0,     y: 0,
              duration: 0.55, ease: 'power3.out',
              stagger: 0.08, delay: 0.1 }
          );
        }

        // Other glass-cards (bio, skill, contact)
        const cards = el.querySelectorAll('.glass-card:not(.work-item)');
        gsap.fromTo(cards,
          { opacity: 0, y: 28, x: fromX * 0.5 },
          { opacity: 1, y: 0,  x: 0,
            duration: 0.6, ease: 'power3.out',
            stagger: 0.08, delay: 0.12 }
        );
      }
    },

    _animateSkillBars() {
      document.querySelectorAll('.skill__fill').forEach(bar => {
        const w = bar.dataset.width || 80;
        gsap.fromTo(bar,
          { width: 0 },
          { width: w + '%', duration: 1.1, ease: 'power3.out', delay: 0.45 }
        );
      });
    },

    /* ── UI elements ─────────────────────────────────────────── */
    _buildDots() {
      const wrap = document.createElement('div');
      wrap.className = 'scroll-dots';
      wrap.setAttribute('role', 'tablist');
      wrap.setAttribute('aria-label', 'Navigate sections');

      SEC_LABELS.forEach((label, i) => {
        const dot = document.createElement('button');
        dot.className = 'scroll-dot' + (i === 0 ? ' active' : '');
        dot.setAttribute('role', 'tab');
        dot.setAttribute('aria-label', label);
        dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
        dot.dataset.go = i;
        dot.addEventListener('click', () => this.goTo(i));
        wrap.appendChild(dot);
        this.dots.push(dot);
      });

      document.body.appendChild(wrap);
    },

    _buildArrows() {
      const chevL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>';
      const chevR = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>';

      this.prevArrow = this._makeArrow('scroll-arrow--prev', 'Previous section', chevL, () => this.goTo(this.current - 1));
      this.nextArrow = this._makeArrow('scroll-arrow--next', 'Next section',     chevR, () => this.goTo(this.current + 1));
    },

    _makeArrow(cls, label, svg, onClick) {
      const btn = document.createElement('button');
      btn.className = 'scroll-arrow ' + cls;
      btn.setAttribute('aria-label', label);
      btn.innerHTML = svg;
      btn.addEventListener('click', onClick);
      document.body.appendChild(btn);
      return btn;
    },

    _updateDots(index) {
      this.dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
        dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
      });
    },

    _updateNav(index) {
      document.querySelectorAll('[data-nav]').forEach(link => {
        link.classList.toggle('active', link.dataset.nav === SECTIONS[index]);
      });
    },

    _updateArrows(index) {
      const atStart = index === 0;
      const atEnd   = index === SECTIONS.length - 1;
      this.prevArrow.classList.toggle('visible', !atStart);
      this.nextArrow.classList.toggle('visible', !atEnd);
    },

    /* ── Input bindings ──────────────────────────────────────── */
    _bindWheel() {
      let lastTime  = 0;
      const COOLDOWN = 900;

      window.addEventListener('wheel', (e) => {
        const now = Date.now();
        if (this.isAnimating || now - lastTime < COOLDOWN) return;

        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        const activeSec = document.getElementById(SECTIONS[this.current]);

        // Allow in-section scroll unless at boundary
        if (activeSec) {
          const atBottom = activeSec.scrollTop + activeSec.clientHeight >= activeSec.scrollHeight - 4;
          const atTop    = activeSec.scrollTop <= 4;
          if (delta > 0 && !atBottom) return;
          if (delta < 0 && !atTop)    return;
        }

        if (Math.abs(delta) < 20) return;
        lastTime = now;
        this.goTo(this.current + (delta > 0 ? 1 : -1));
      }, { passive: true });
    },

    _bindTouch() {
      let startX = 0, startY = 0, startTime = 0;

      window.addEventListener('touchstart', (e) => {
        startX    = e.touches[0].clientX;
        startY    = e.touches[0].clientY;
        startTime = Date.now();
      }, { passive: true });

      window.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        const dt = Date.now() - startTime;
        // Fast horizontal swipe, clearly more horizontal than vertical
        if (dt < 500 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          this.goTo(this.current + (dx < 0 ? 1 : -1));
        }
      }, { passive: true });
    },

    _bindKeyboard() {
      window.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        if (e.key === 'ArrowRight') { e.preventDefault(); this.goTo(this.current + 1); }
        if (e.key === 'ArrowLeft')  { e.preventDefault(); this.goTo(this.current - 1); }
      });
    },

    _bindNav() {
      document.querySelectorAll('[data-nav]').forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const idx = SECTIONS.indexOf(link.dataset.nav);
          if (idx !== -1) this.goTo(idx);
        });
      });
    },

    _bindCards() {
      document.querySelectorAll('[data-view]').forEach(el => {
        const go = () => {
          const idx = SECTIONS.indexOf(el.dataset.view);
          if (idx !== -1) this.goTo(idx);
        };
        el.addEventListener('click', go);
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
        });
      });
    }
  };

  // Backward-compat alias
  window.ViewTransitions = window.ScrollNav;

})();
