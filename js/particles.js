/* ============================================================
   particles.js — Lightweight particle network background
   Connects nearby particles with lines, reacts to mouse
   ============================================================ */

(function () {
  'use strict';

  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let w, h, particles, mouse, animId;
  const CONFIG = {
    count: 80,
    maxDist: 140,
    speed: 0.3,
    radius: 1.5,
    mouseRadius: 180,
    mouseForce: 0.04
  };

  mouse = { x: -9999, y: -9999 };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);
  }

  function createParticles() {
    particles = [];
    // Scale count for mobile
    const count = w < 768 ? Math.floor(CONFIG.count * 0.5) : CONFIG.count;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * CONFIG.speed,
        vy: (Math.random() - 0.5) * CONFIG.speed,
        r: Math.random() * CONFIG.radius + 0.5
      });
    }
  }

  function getColor() {
    const theme = document.documentElement.getAttribute('data-theme');
    return theme === 'light'
      ? { particle: 'rgba(0,0,0,0.25)', line: 'rgba(0,0,0,' }
      : { particle: 'rgba(255,255,255,0.25)', line: 'rgba(255,255,255,' };
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const colors = getColor();

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Mouse repulsion
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < CONFIG.mouseRadius && dist > 0) {
        const force = (CONFIG.mouseRadius - dist) / CONFIG.mouseRadius * CONFIG.mouseForce;
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      }

      // Dampen velocity
      p.vx *= 0.99;
      p.vy *= 0.99;

      // Move
      p.x += p.vx;
      p.y += p.vy;

      // Wrap edges
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10;
      if (p.y > h + 10) p.y = -10;

      // Draw particle
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = colors.particle;
      ctx.fill();

      // Connect to nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const p2 = particles[j];
        const lx = p.x - p2.x;
        const ly = p.y - p2.y;
        const ld = Math.sqrt(lx * lx + ly * ly);
        if (ld < CONFIG.maxDist) {
          const alpha = (1 - ld / CONFIG.maxDist) * 0.15;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = colors.line + alpha + ')';
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }

    animId = requestAnimationFrame(draw);
  }

  // --- Events ---
  document.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  document.addEventListener('mouseleave', () => {
    mouse.x = -9999;
    mouse.y = -9999;
  });

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      cancelAnimationFrame(animId);
      resize();
      createParticles();
      draw();
    }, 200);
  });

  // --- Reduced motion check ---
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!prefersReduced.matches) {
    resize();
    createParticles();
    draw();
  }

})();