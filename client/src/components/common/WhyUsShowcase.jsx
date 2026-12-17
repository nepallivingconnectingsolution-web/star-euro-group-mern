import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { isVideoUrl } from '../../utils/media';

/* "Save Time" points that each have their own photo or video: one card per point, in a row */
export function WhyUsShowcase({ points, onMore }) {
  const trackRef = useRef(null);
  const cardsRef = useRef([]);
  const [arrows, setArrows] = useState({ prev: false, next: false });

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    const update = () => {
      const overflow = track.scrollWidth > track.clientWidth + 4;
      setArrows({
        prev: overflow && track.scrollLeft > 4,
        next: overflow && track.scrollLeft + track.clientWidth < track.scrollWidth - 4,
      });
    };
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const timer = setTimeout(update, 300);
    return () => {
      clearTimeout(timer);
      track.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [points.length]);

  /* animate each card in when it scrolls into view; play its video only while visible */
  useEffect(() => {
    const cards = cardsRef.current.filter(Boolean);
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const video = entry.target.querySelector('video');
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          if (video) { const played = video.play(); if (played && played.catch) played.catch(() => {}); }
        } else if (video) {
          video.pause();
        }
      });
    }, { threshold: 0.25 });
    cards.forEach((card) => watcher.observe(card));
    return () => watcher.disconnect();
  }, [points]);

  const scrollBy = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(240, track.clientWidth * 0.7);
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <div className="whyus-showcase">
      {arrows.prev && <button type="button" className="whyus-arrow prev" aria-label="Previous" onClick={() => scrollBy(-1)}>&#10094;</button>}
      <div className="whyus-track" ref={trackRef}>
        {points.map((point, i) => {
          const video = point.url && (point.type === 'video' || isVideoUrl(point.url));
          return (
            <article className="whyus-card" style={{ '--i': i }} key={i} ref={(el) => { cardsRef.current[i] = el; }}>
              <div className="whyus-card-media">
                {!point.url ? (
                  <div className="whyus-card-ph">✓</div>
                ) : video ? (
                  <video src={point.url} muted loop playsInline preload="metadata" />
                ) : (
                  <img src={point.url} alt={point.text || ''} loading="lazy" decoding="async" />
                )}
                <span className="whyus-card-num">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="whyus-card-body">
                <span className="whyus-card-check" aria-hidden="true">✓</span>
                <h3>{point.text}</h3>
              </div>
              <div className="whyus-card-foot">
                <button type="button" className="whyus-more" onClick={() => onMore(point)}>
                  See more <span aria-hidden="true">&rarr;</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {arrows.next && <button type="button" className="whyus-arrow next" aria-label="Next" onClick={() => scrollBy(1)}>&#10095;</button>}
    </div>
  );
}

/* the details dialog opened by "See more" */
export function WhyUsModal({ point, fallbackText, contactTo, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const lastFocus = document.activeElement;
    document.body.classList.add('whyus-modal-open');
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    const frame = requestAnimationFrame(() => closeRef.current?.closest('.whyus-modal')?.classList.add('is-open'));
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('whyus-modal-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
  }, [onClose]);

  const body = String(point.details || '').trim() || String(fallbackText || '').trim();
  const paragraphs = body.split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const video = point.url && (point.type === 'video' || isVideoUrl(point.url));

  return createPortal(
    <div className="whyus-modal" role="dialog" aria-modal="true" aria-label={point.text || 'Details'} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="whyus-modal-box">
        <button type="button" className="whyus-modal-close" aria-label="Close" ref={closeRef} onClick={onClose}>&times;</button>
        {point.url && (
          <div className="whyus-modal-media">
            {video ? <video src={point.url} controls playsInline /> : <img src={point.url} alt={point.text || ''} />}
          </div>
        )}
        <div className="whyus-modal-content">
          <h3>{point.text}</h3>
          {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          <Link className="whyus-modal-cta" to={contactTo} onClick={onClose}>Contact Us</Link>
        </div>
      </div>
    </div>,
    document.body
  );
}
