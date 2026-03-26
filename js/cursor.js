/* ============================================================
   cursor.js — Custom cursor, magnetic buttons, card glow
   ============================================================ */

(function () {
  'use strict';

  // Bail on touch devices
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;

  const cursor = document.getElementById('cursor');
  if (!cursor) return;

  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');

  // Create label element
  const label = document.createElement('div');
  label.className = 'cursor-label';
  document.body.appendChild(label);

  let mx = -100, my = -100;   // mouse pos
  let dx = -100, dy = -100;   // dot pos (instant)
  let rx = -100, ry = -100;   // ring pos (lerped)

  // --- Mouse Move ---
  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    dx = mx;
    dy = my;

    // Move label
    label.style.left = mx + 'px';
    label.style.top = (my - 36) + 'px';

    // Card glow tracking
    const cards = document.querySelectorAll('.hub__card');
    cards.forEach(card => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--glow-x', (mx - r.left) + 'px');
      card.style.setProperty('--glow-y', (my - r.top) + 'px');
    });
  });

  // --- Render Loop (ring follows with lerp) ---
  function render() {
    rx += (mx - rx) * 0.15;
    ry += (my - ry) * 0.15;

    dot.style.left = dx + 'px';
    dot.style.top = dy + 'px';
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';

    requestAnimationFrame(render);
  }
  render();

  // --- Hover State ---
  const hoverEls = 'a, button, [data-cursor], .hub__card, .work-item, .contact-card';

  document.addEventListener('mouseover', (e) => {
    const el = e.target.closest(hoverEls);
    if (el) {
      cursor.classList.add('is-hover');
      const txt = el.dataset.cursor;
      if (txt) {
        label.textContent = txt;
        label.classList.add('is-visible');
      }
    }
  });
  document.addEventListener('mouseout', (e) => {
    const el = e.target.closest(hoverEls);
    if (el) {
      cursor.classList.remove('is-hover');
      label.classList.remove('is-visible');
    }
  });

  // --- Click pulse ---
  document.addEventListener('mousedown', () => cursor.classList.add('is-click'));
  document.addEventListener('mouseup', () => cursor.classList.remove('is-click'));

  // --- Magnetic Effect ---
  const magnets = document.querySelectorAll('[data-magnetic]');
  magnets.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const pullX = (e.clientX - cx) * 0.25;
      const pullY = (e.clientY - cy) * 0.25;
      el.style.transform = `translate(${pullX}px, ${pullY}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
      el.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1)';
      setTimeout(() => el.style.transition = '', 500);
    });
  });

})();