/* ============================================================
   theme.js — Dark/Light theme toggle with smooth transitions
   Persists preference, respects system preference
   ============================================================ */

(function () {
  'use strict';

  window.ThemeManager = {
    toggle: null,
    current: 'dark',

    init() {
      this.toggle = document.getElementById('themeToggle');
      if (!this.toggle) return;

      // Check saved preference, then system preference
      const saved = localStorage.getItem('theme');
      if (saved) {
        this.current = saved;
      } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.current = prefersDark ? 'dark' : 'dark'; // default dark
      }

      this.apply(false);

      // Toggle click
      this.toggle.addEventListener('click', () => {
        this.current = this.current === 'dark' ? 'light' : 'dark';
        this.apply(true);
        localStorage.setItem('theme', this.current);
      });

      // Listen for system changes
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
          this.current = e.matches ? 'dark' : 'light';
          this.apply(true);
        }
      });
    },

    apply(animate) {
      const root = document.documentElement;

      if (animate) {
        // Smooth color transition on body
        document.body.style.transition = 'background-color 0.5s ease, color 0.5s ease';
        setTimeout(() => {
          document.body.style.transition = '';
        }, 600);
      }

      root.setAttribute('data-theme', this.current);

      // Update toggle state
      if (this.toggle) {
        this.toggle.classList.toggle('is-light', this.current === 'light');
      }

      // Update CSS variables for light mode
      if (this.current === 'light') {
        root.style.setProperty('--bg', '#f5f5f7');
        root.style.setProperty('--surface', 'rgba(0,0,0,0.03)');
        root.style.setProperty('--text', '#1d1d1f');
        root.style.setProperty('--text-dim', 'rgba(0,0,0,0.5)');
        root.style.setProperty('--text-muted', 'rgba(0,0,0,0.25)');
        root.style.setProperty('--glass-bg', 'rgba(255,255,255,0.5)');
        root.style.setProperty('--glass-border', 'rgba(0,0,0,0.08)');
        root.style.setProperty('--glass-hover-bg', 'rgba(255,255,255,0.7)');
        root.style.setProperty('--glass-hover-bd', 'rgba(0,0,0,0.12)');
      } else {
        root.style.setProperty('--bg', '#050505');
        root.style.setProperty('--surface', 'rgba(255,255,255,0.03)');
        root.style.setProperty('--text', '#f0f0f3');
        root.style.setProperty('--text-dim', 'rgba(255,255,255,0.45)');
        root.style.setProperty('--text-muted', 'rgba(255,255,255,0.25)');
        root.style.setProperty('--glass-bg', 'rgba(255,255,255,0.04)');
        root.style.setProperty('--glass-border', 'rgba(255,255,255,0.08)');
        root.style.setProperty('--glass-hover-bg', 'rgba(255,255,255,0.08)');
        root.style.setProperty('--glass-hover-bd', 'rgba(255,255,255,0.15)');
      }

      // Animate orb opacity for light mode
      document.querySelectorAll('.orb').forEach(orb => {
        orb.style.opacity = this.current === 'light' ? '0.08' : '0.12';
      });
    }
  };

})();