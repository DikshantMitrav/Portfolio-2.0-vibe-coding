/* ============================================================
   modal.js — Project detail modal with GSAP Flip animation
   Card expands into a full modal with project details + chart
   ============================================================ */

(function () {
  'use strict';

  // Project data
  const PROJECTS = [
    {
      number: '01',
      title: 'Customer Segmentation & Marketing Analytics',
      tags: ['Python', 'SQL', 'Tableau'],
      overview: 'At Sprouts.AI, conducted in-depth analysis of customer data — quantitative, behavioral, and statistical — to develop account segmentation strategies and execute data-driven marketing campaigns. Collaborated with cross-functional teams to define goals and drive business growth.',
      results: [
        { label: 'Data Sources', value: '5+' },
        { label: 'Segments Built', value: '12+' },
        { label: 'Campaign Uplift', value: '+35%' },
        { label: 'Data Quality', value: '99%' }
      ],
      process: 'Used SQL and Python (Pandas, NumPy) to extract, transform, and analyze customer data from multiple sources. Collaborated with stakeholders to define segmentation goals. Built Tableau dashboards to monitor campaign performance and delivered weekly insight reports.',
      chartData: [30, 42, 38, 55, 62, 58, 74, 80, 76, 92, 88, 105]
    },
    {
      number: '02',
      title: 'Marketing Campaign Performance Analysis',
      tags: ['Pandas', 'SQL', 'Tableau'],
      overview: 'Analyzed marketing campaign performance across multiple channels at Sprouts.AI to identify trends and deliver actionable optimization recommendations. Ensured data integrity and quality across all sources while working closely with the marketing team.',
      results: [
        { label: 'Campaigns Analyzed', value: '20+' },
        { label: 'Reporting Cadence', value: 'Weekly' },
        { label: 'Efficiency Gain', value: '+28%' },
        { label: 'Data Integrity', value: '99%' }
      ],
      process: 'Extracted and transformed campaign data using SQL and Python. Identified performance trends across channels and built Tableau dashboards for the marketing team. Delivered actionable recommendations that informed budget allocation and campaign strategy.',
      chartData: [25, 38, 32, 50, 45, 62, 58, 75, 70, 85, 90, 102]
    },
    {
      number: '03',
      title: 'Automation & Data Scraping Solutions',
      tags: ['Python', 'Selenium', 'Google Script'],
      overview: 'Led development of Selenium and Google Script automation solutions to standardize data formats, reduce manual processing time, and streamline ETL workflows at Sprouts.AI. Managed task delegation and provided end-to-end support for scraping and automation tasks.',
      results: [
        { label: 'Manual Time Saved', value: '60%' },
        { label: 'Scripts Deployed', value: '10+' },
        { label: 'Data Accuracy', value: '99%+' },
        { label: 'Error Rate', value: '~0%' }
      ],
      process: 'Wrote Selenium scripts for web scraping and Google Apps Scripts for spreadsheet automation. Standardized disparate data formats across sources, resolved errors, and distributed automation tools to the team. Led troubleshooting and iterative improvements.',
      chartData: [80, 68, 72, 58, 62, 50, 45, 40, 35, 28, 22, 15]
    },
  ];

  window.ProjectModal = {
    overlay: null,
    modal: null,
    isOpen: false,
    sourceEl: null,

    init() {
      this.overlay = document.getElementById('modalOverlay');
      this.modal = document.getElementById('projectModal');
      if (!this.overlay || !this.modal) return;

      // Bind work item clicks + keyboard activation
      document.querySelectorAll('[data-project]').forEach(el => {
        el.addEventListener('click', () => {
          const idx = parseInt(el.dataset.project);
          this.open(idx, el);
        });
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const idx = parseInt(el.dataset.project);
            this.open(idx, el);
          }
        });
      });

      // Close
      document.getElementById('modalClose').addEventListener('click', () => this.close());
      this.overlay.addEventListener('click', (e) => {
        if (e.target === this.overlay) this.close();
      });

      // ESC key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isOpen) this.close();
      });
    },

    open(index, sourceEl) {
      if (this.isOpen) return;
      const project = PROJECTS[index];
      if (!project) return;

      this.isOpen = true;
      this.sourceEl = sourceEl;

      // Populate content
      document.getElementById('modalNumber').textContent = project.number;
      document.getElementById('modalTitle').textContent = project.title;
      document.getElementById('modalOverview').textContent = project.overview;
      document.getElementById('modalProcess').textContent = project.process;

      // Tags
      const tagsEl = document.getElementById('modalTags');
      tagsEl.innerHTML = project.tags.map(t => `<span class="tag">${t}</span>`).join('');

      // Results
      const resultsEl = document.getElementById('modalResults');
      resultsEl.innerHTML = project.results.map(r => `
        <div class="result-card glass-card">
          <span class="result-value">${r.value}</span>
          <span class="result-label">${r.label}</span>
        </div>
      `).join('');

      // GSAP Flip: capture source position, then animate
      const state = Flip.getState(sourceEl);

      // Show overlay
      this.overlay.classList.add('is-active');
      document.body.style.overflow = 'hidden';

      // Animate modal in
      const tl = gsap.timeline();
      tl.fromTo(this.overlay, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
      tl.fromTo(this.modal,
        { y: 60, opacity: 0, scale: 0.92 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'power3.out' },
        '-=0.15'
      );

      // Stagger inner content
      tl.fromTo(this.modal.querySelectorAll('.modal__section, .modal__chart-area'),
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: 'power2.out' },
        '-=0.2'
      );

      // Animate result cards counting up
      tl.call(() => this.animateResults(project.results), null, '-=0.2');

      // Draw chart
      tl.call(() => this.drawChart(project.chartData), null, '-=0.1');
    },

    close() {
      if (!this.isOpen) return;
      const returnFocus = this.sourceEl;

      const tl = gsap.timeline({
        onComplete: () => {
          this.overlay.classList.remove('is-active');
          document.body.style.overflow = '';
          this.isOpen = false;
          if (returnFocus) returnFocus.focus();
        }
      });

      tl.to(this.modal, { y: 40, opacity: 0, scale: 0.95, duration: 0.35, ease: 'power2.in' });
      tl.to(this.overlay, { opacity: 0, duration: 0.25, ease: 'power2.in' }, '-=0.15');
    },

    animateResults(results) {
      const cards = document.querySelectorAll('.result-card');
      cards.forEach((card, i) => {
        gsap.from(card, {
          scale: 0.8, opacity: 0, y: 15,
          duration: 0.5, delay: i * 0.08,
          ease: 'back.out(1.5)'
        });
      });
    },

    drawChart(data) {
      const canvas = document.getElementById('modalChart');
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const container = canvas.parentElement;
      const w = container.offsetWidth;
      const h = 200;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.scale(dpr, dpr);

      const max = Math.max(...data) * 1.15;
      const barW = (w - 40) / data.length - 8;
      const theme = document.documentElement.getAttribute('data-theme');

      // Animated bars
      let progress = 0;
      function render() {
        ctx.clearRect(0, 0, w, h);

        data.forEach((val, i) => {
          const barH = (val / max) * (h - 40) * Math.min(progress, 1);
          const x = 20 + i * ((w - 40) / data.length) + 4;
          const y = h - 20 - barH;

          // Gradient bar
          const grad = ctx.createLinearGradient(x, y, x, h - 20);
          grad.addColorStop(0, 'rgba(41,151,255,0.8)');
          grad.addColorStop(1, 'rgba(191,90,242,0.3)');

          ctx.beginPath();
          ctx.roundRect(x, y, barW, barH, [4, 4, 0, 0]);
          ctx.fillStyle = grad;
          ctx.fill();

          // Label
          if (progress >= 1) {
            ctx.fillStyle = theme === 'light' ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.3)';
            ctx.font = '10px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(val, x + barW / 2, y - 6);
          }
        });

        if (progress < 1) {
          progress += 0.04;
          requestAnimationFrame(render);
        }
      }
      render();
    }
  };

})();