/* ============================================================
   splitText.js — Splits text into chars/words for GSAP animation
   Lightweight alternative to SplitType / GSAP SplitText plugin
   ============================================================ */

(function () {
  'use strict';

  window.SplitTextHelper = {
    /**
     * Split an element's text into wrapped <span> chars inside word wrappers.
     * @param {HTMLElement} el
     * @returns {{ words: HTMLElement[], chars: HTMLElement[] }}
     */
    split(el) {
      const text = el.textContent;
      el.setAttribute('aria-label', text);
      el.innerHTML = '';

      const words = [];
      const chars = [];

      text.split(' ').forEach((word, wi) => {
        if (wi > 0) {
          // space between words
          const space = document.createElement('span');
          space.innerHTML = '&nbsp;';
          space.style.display = 'inline-block';
          el.appendChild(space);
        }

        const wordSpan = document.createElement('span');
        wordSpan.className = 'split-word';
        wordSpan.style.display = 'inline-block';
        wordSpan.style.overflow = 'hidden';
        wordSpan.style.verticalAlign = 'top';

        word.split('').forEach(ch => {
          const charSpan = document.createElement('span');
          charSpan.className = 'split-char';
          charSpan.textContent = ch;
          charSpan.style.display = 'inline-block';
          charSpan.style.willChange = 'transform, opacity';
          wordSpan.appendChild(charSpan);
          chars.push(charSpan);
        });

        el.appendChild(wordSpan);
        words.push(wordSpan);
      });

      return { words, chars };
    },

    /**
     * Split all .split-text elements in the document.
     * Stores result on element.__split
     */
    splitAll() {
      document.querySelectorAll('.split-text').forEach(el => {
        el.__split = this.split(el);
      });
    }
  };

})();