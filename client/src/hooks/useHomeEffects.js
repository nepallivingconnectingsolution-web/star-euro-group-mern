import { useEffect } from 'react';

/*
 * Home page effects, mouse only: a custom cursor (dot and trailing ring), a gold
 * spotlight that follows the mouse over the hero, and buttons that lean toward the mouse.
 */
export function useHomeEffects() {
  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return undefined;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'fx-dot';
    ring.className = 'fx-ring';
    document.body.append(dot, ring);
    document.body.classList.add('has-cursor');

    const hero = document.querySelector('.home-page .hero');
    const LINKS = "a, button, .btn, input, textarea, select, label, [role='button'], .service-toggle, .burger";
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let spotX = 0;
    let spotY = 0;
    let spotTX = 0;
    let spotTY = 0;
    let looping = false;
    let frame = 0;

    function loop() {
      const ease = reduceMotion ? 1 : 0.18;
      ringX += (mouseX - ringX) * ease;
      ringY += (mouseY - ringY) * ease;
      ring.style.transform = `translate3d(${ringX}px,${ringY}px,0)`;
      if (hero) {
        spotX += (spotTX - spotX) * 0.1;
        spotY += (spotTY - spotY) * 0.1;
        hero.style.setProperty('--mx', `${spotX}px`);
        hero.style.setProperty('--my', `${spotY}px`);
      }
      const moving = Math.abs(mouseX - ringX) > 0.1 || Math.abs(mouseY - ringY) > 0.1
        || Math.abs(spotTX - spotX) > 0.1 || Math.abs(spotTY - spotY) > 0.1;
      if (moving) frame = requestAnimationFrame(loop);
      else looping = false;
    }

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate3d(${mouseX}px,${mouseY}px,0)`;
      document.body.classList.add('fx-show');
      if (!looping) {
        looping = true;
        frame = requestAnimationFrame(loop);
      }
    };
    const onOver = (e) => {
      const t = e.target;
      if (!t || !t.closest) return;
      const overLink = !!t.closest(LINKS);
      const overWord = !overLink && !!t.closest('.w');
      ring.classList.toggle('is-link', overLink);
      ring.classList.toggle('is-text', overWord);
    };
    const onDown = () => ring.classList.add('is-down');
    const onUp = () => ring.classList.remove('is-down');
    const onLeave = () => document.body.classList.remove('fx-show');
    const onEnter = () => document.body.classList.add('fx-show');
    const onHeroMove = (e) => {
      const r = hero.getBoundingClientRect();
      spotTX = e.clientX - r.left;
      spotTY = e.clientY - r.top;
      hero.classList.add('spot-on');
    };
    const onHeroLeave = () => hero.classList.remove('spot-on');

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('mouseup', onUp);
    document.documentElement.addEventListener('mouseleave', onLeave);
    document.documentElement.addEventListener('mouseenter', onEnter);
    if (hero) {
      hero.addEventListener('mousemove', onHeroMove);
      hero.addEventListener('mouseleave', onHeroLeave);
    }

    /* magnetic buttons */
    const magnets = [];
    if (!reduceMotion) {
      document.querySelectorAll('.home-page .hero-btns .btn').forEach((btn) => {
        const move = (e) => {
          const r = btn.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
          btn.style.transform = `translate(${dx}px,${dy - 3}px)`;
        };
        const leave = () => { btn.style.transform = ''; };
        btn.addEventListener('mousemove', move);
        btn.addEventListener('mouseleave', leave);
        magnets.push([btn, move, leave]);
      });
    }

    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('mouseup', onUp);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      document.documentElement.removeEventListener('mouseenter', onEnter);
      if (hero) {
        hero.removeEventListener('mousemove', onHeroMove);
        hero.removeEventListener('mouseleave', onHeroLeave);
        hero.classList.remove('spot-on');
      }
      magnets.forEach(([btn, move, leave]) => {
        btn.removeEventListener('mousemove', move);
        btn.removeEventListener('mouseleave', leave);
        btn.style.transform = '';
      });
      dot.remove();
      ring.remove();
      document.body.classList.remove('has-cursor', 'fx-show');
    };
  }, []);
}
