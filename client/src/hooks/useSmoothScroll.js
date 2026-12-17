import { useEffect } from 'react';

/*
 * Slower, smoother page scrolling (a light inertia scroll, no library).
 * EASE: smaller = slower glide. SPEED: how far one mouse-wheel notch travels.
 * Anchor links (#about …) and the back-to-top button glide with ANCHOR_EASE.
 */
const EASE = 0.075;
const SPEED = 0.85;
const ANCHOR_EASE = 0.06;
const ANCHOR_OFFSET = 10;

export function useSmoothScroll() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let current = window.scrollY;
    let target = window.scrollY;
    let rafId = null;
    let lastT = 0;
    let ease = EASE;
    let animating = false;

    const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const clamp = (v) => Math.min(Math.max(v, 0), maxScroll());

    function tick(t) {
      const dt = Math.min(t - (lastT || t), 50);
      lastT = t;
      // frame-rate independent easing (same feel on 60 Hz and 144 Hz screens)
      const k = 1 - Math.pow(1 - ease, dt / 16.667);
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.4) {
        current = target;
        window.scrollTo(0, current);
        animating = false;
        rafId = null;
        lastT = 0;
        return;
      }
      window.scrollTo(0, current);
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (animating) return;
      animating = true;
      rafId = requestAnimationFrame(tick);
    }

    function scrollToY(y, customEase) {
      target = clamp(y);
      if (reduceMotion) {
        window.scrollTo(0, target);
        current = target;
        return;
      }
      ease = customEase || EASE;
      start();
    }

    /* an inner scroller (chat, carousel, dropdown, modal) that can still scroll keeps the wheel */
    function innerCanScroll(el, dy) {
      let node = el;
      while (node && node !== document.body && node !== document.documentElement) {
        if (node.nodeType === 1) {
          const s = getComputedStyle(node);
          if ((s.overflowY === 'auto' || s.overflowY === 'scroll') && node.scrollHeight > node.clientHeight + 1) {
            if (dy < 0 && node.scrollTop > 0) return true;
            if (dy > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1) return true;
          }
        }
        node = node.parentNode;
      }
      return false;
    }

    function onWheel(e) {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.body.style.overflow === 'hidden' || document.documentElement.style.overflow === 'hidden') return;
      if (innerCanScroll(e.target, e.deltaY)) return;
      let dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 32;
      else if (e.deltaMode === 2) dy *= window.innerHeight;
      e.preventDefault();
      if (!animating) {
        current = window.scrollY;
        target = window.scrollY;
      }
      target = clamp(target + dy * SPEED);
      ease = EASE;
      start();
    }

    function onScroll() {
      if (!animating) {
        current = window.scrollY;
        target = window.scrollY;
      }
    }

    function onResize() {
      target = clamp(target);
    }

    function onClick(e) {
      const a = e.target.closest && e.target.closest('a[href*="#"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (a.target && a.target !== '_self') return;
      let url;
      try { url = new URL(a.href, location.href); } catch { return; }
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash || url.hash === '#') return;
      let el;
      try { el = document.querySelector(url.hash); } catch { return; }
      if (!el) return;
      e.preventDefault();
      const nav = document.querySelector('.navbar');
      const offset = (nav ? nav.offsetHeight : 0) + ANCHOR_OFFSET;
      current = window.scrollY;
      scrollToY(el.getBoundingClientRect().top + window.scrollY - offset, ANCHOR_EASE);
      history.pushState(null, '', url.hash);
    }

    /* the back-to-top button uses the same glide */
    window.sgScrollTo = (y) => {
      current = window.scrollY;
      scrollToY(y, ANCHOR_EASE);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    if (!reduceMotion) window.addEventListener('wheel', onWheel, { passive: false });
    document.addEventListener('click', onClick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', onWheel);
      document.removeEventListener('click', onClick);
      delete window.sgScrollTo;
    };
  }, []);
}
