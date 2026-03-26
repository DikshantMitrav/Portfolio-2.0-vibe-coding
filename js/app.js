/* ============================================================
   app.js — Main entry point: loader, GSAP setup, hero chart,
   Lenis smooth scroll, counter animation, orchestrates everything
   ============================================================ */

(function () {
  'use strict';

  window.addEventListener('load', () => {
    initLoader();
  });

  /* ===================== LOADER ===================== */
  function initLoader() {
    const loader = document.getElementById('loader');
    const tl = gsap.timeline({
      onComplete: () => {
        loader.style.display = 'none';
        initApp();
      }
    });

    tl.to(loader, {
      opacity: 0,
      duration: 0.6,
      delay: 1.8,
      ease: 'power2.inOut'
    });
  }

  /* ===================== MAIN INIT ===================== */
  function initApp() {
    // 1. Theme (must be first for correct colors)
    if (window.ThemeManager) ThemeManager.init();

    // 2. Split text
    if (window.SplitTextHelper) SplitTextHelper.splitAll();

    // 3. Horizontal scroll navigation
    if (window.ScrollNav) ScrollNav.init();

    // 4. Project modal
    if (window.ProjectModal) ProjectModal.init();

    // 5. Hero entrance
    animateHeroEntrance();

    // 6. Hero chart
    drawHeroChart();

    // 7. Counters
    animateCounters();

    // 8. Orb parallax
    initOrbParallax();
  }

  /* ===================== HERO ENTRANCE ===================== */
  function animateHeroEntrance() {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // Nav
    tl.from('.nav', { y: -80, opacity: 0, duration: 0.8 });

    // Greeting
    const greeting = document.querySelector('.hub__greeting');
    if (greeting && greeting.__split) {
      tl.fromTo(greeting.__split.chars,
        { opacity: 0, y: 40, rotateX: -40 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.5, stagger: 0.02 },
        '-=0.4'
      );
    }

    // Name
    const name = document.querySelector('.hub__name');
    if (name && name.__split) {
      tl.fromTo(name.__split.chars,
        { opacity: 0, y: 50, rotateX: -50 },
        { opacity: 1, y: 0, rotateX: 0, duration: 0.6, stagger: 0.025 },
        '-=0.3'
      );
    }

    // Role
    const role = document.querySelector('.hub__role');
    if (role && role.__split) {
      tl.fromTo(role.__split.chars,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.015 },
        '-=0.3'
      );
    }

    // Bento cards
    tl.fromTo('.hub__card', {
      y: 50, opacity: 0, scale: 0.92
    }, {
      y: 0, opacity: 1, scale: 1,
      duration: 0.7,
      stagger: { each: 0.1, from: 'start' }
    }, '-=0.3');
  }

  /* ===================== COUNTER ANIMATION ===================== */
  function animateCounters() {
    document.querySelectorAll('.counter').forEach(el => {
      const target = parseInt(el.dataset.target) || 0;
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 2,
        delay: 1.5, // after cards appear
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = Math.round(obj.val);
        }
      });
    });
  }

  /* ===================== HERO CHART ===================== */
  function drawHeroChart() {
    const canvas = document.getElementById('heroChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const parent = canvas.parentElement;
    const w = parent.offsetWidth;
    const h = parent.offsetHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);

    // Wave data
    const points = 60;
    const data = [];
    for (let i = 0; i < points; i++) {
      data.push(
        Math.sin(i * 0.15) * 30 +
        Math.cos(i * 0.08) * 20 +
        Math.sin(i * 0.3) * 10 + 60
      );
    }

    let progress = 0;

    function draw() {
      ctx.clearRect(0, 0, w, h);

      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, 'rgba(41,151,255,0.25)');
      grad.addColorStop(1, 'rgba(41,151,255,0)');

      const lineGrad = ctx.createLinearGradient(0, 0, w, 0);
      lineGrad.addColorStop(0, 'rgba(41,151,255,0.8)');
      lineGrad.addColorStop(0.5, 'rgba(191,90,242,0.8)');
      lineGrad.addColorStop(1, 'rgba(48,209,88,0.6)');

      const vis = Math.floor(progress * points);
      if (vis < 2) { progress += 0.02; requestAnimationFrame(draw); return; }

      const stepX = w / (points - 1);

      // Area
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < vis; i++) {
        const x = i * stepX, y = h - data[i] * (h / 120);
        if (i === 0) { ctx.lineTo(x, y); }
        else {
          const px = (i - 1) * stepX, py = h - data[i - 1] * (h / 120);
          ctx.bezierCurveTo((px + x) / 2, py, (px + x) / 2, y, x, y);
        }
      }
      ctx.lineTo((vis - 1) * stepX, h);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Line
      ctx.beginPath();
      for (let i = 0; i < vis; i++) {
        const x = i * stepX, y = h - data[i] * (h / 120);
        if (i === 0) { ctx.moveTo(x, y); }
        else {
          const px = (i - 1) * stepX, py = h - data[i - 1] * (h / 120);
          ctx.bezierCurveTo((px + x) / 2, py, (px + x) / 2, y, x, y);
        }
      }
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 2;
      ctx.stroke();

      // End dot
      if (vis > 0) {
        const lx = (vis - 1) * stepX, ly = h - data[vis - 1] * (h / 120);
        ctx.beginPath(); ctx.arc(lx, ly, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#2997ff'; ctx.fill();
        ctx.beginPath(); ctx.arc(lx, ly, 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(41,151,255,0.2)'; ctx.fill();
      }

      if (progress < 1) { progress += 0.015; requestAnimationFrame(draw); }
    }

    setTimeout(draw, 800);
  }

  /* ===================== ORB PARALLAX ===================== */
  function initOrbParallax() {
    const orbs = document.querySelectorAll('.orb');
    if (!orbs.length) return;

    document.addEventListener('mousemove', (e) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;

      orbs.forEach((orb, i) => {
        const strength = 20 + i * 12;
        gsap.to(orb, {
          x: dx * strength, y: dy * strength,
          duration: 1.5, ease: 'power2.out'
        });
      });
    });
  }

})();