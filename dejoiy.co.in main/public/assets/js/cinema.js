/* DEJOIY cinematic layer: lazy background video, motion pause, reveals.
   (The :D intro lives in main.js.)
   Pictures and video are licensed Pexels stock (credited in the footer). */
;(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = navigator.connection && navigator.connection.saveData;

  /* ── Background videos: poster first, video after load, never for reduced motion ── */
  function paused() { return root.getAttribute('data-motion') === 'paused'; }
  var vids = Array.prototype.slice.call(document.querySelectorAll('video[data-src]'));
  function startVideos() {
    if (reduce || saveData) return;
    var wide = window.matchMedia('(min-width: 900px)').matches;
    vids.forEach(function (v) {
      v.src = wide ? v.getAttribute('data-src') : v.getAttribute('data-src-small') || v.getAttribute('data-src');
      v.addEventListener('playing', function () { v.parentNode.setAttribute('data-playing', 'true'); }, { once: true });
      if (!paused()) v.play().catch(function () {});
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) {
          if (en[0].isIntersecting && !paused()) v.play().catch(function () {});
          else v.pause();
        }).observe(v);
      }
    });
  }
  if (vids.length) {
    var later = function () { (window.requestIdleCallback || setTimeout)(startVideos, { timeout: 2000 }); };
    if (document.readyState === 'complete') later(); else window.addEventListener('load', later, { once: true });
  }

  /* ── Pause everything that moves (WCAG 2.2.2) ── */
  document.querySelectorAll('.motion-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = !paused();
      root.setAttribute('data-motion', next ? 'paused' : '');
      btn.setAttribute('aria-pressed', String(next));
      btn.querySelector('span').textContent = next ? 'Play motion' : 'Pause motion';
      vids.forEach(function (v) { if (next) v.pause(); else if (v.src) v.play().catch(function () {}); });
    });
  });

  /* ── Staggered reveal for cinematic blocks ── */
  var items = document.querySelectorAll('.cx-rise');
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }
})();
