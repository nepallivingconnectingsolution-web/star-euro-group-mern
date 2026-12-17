import { useEffect, useRef, useState } from 'react';
import { isVideoUrl } from '../../utils/media';

/* photos and videos with arrows, dots and optional autoplay (pauses while hovered) */
export default function MediaSlider({ items, autoplay = true, interval, className = '' }) {
  const list = (items || []).filter((item) => item && item.url);
  const total = list.length;
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const videos = useRef([]);
  const index = total ? current % total : 0;

  useEffect(() => {
    if (total < 2 || !autoplay || paused) return undefined;
    const delay = Math.max(2, Number(interval) || 5) * 1000;
    const timer = setInterval(() => setCurrent((c) => (c + 1) % total), delay);
    return () => clearInterval(timer);
  }, [total, autoplay, interval, paused]);

  /* play only the video on the visible slide */
  useEffect(() => {
    videos.current.forEach((video, i) => {
      if (!video) return;
      if (i === index) {
        const played = video.play();
        if (played && played.catch) played.catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [index, total]);

  if (!total) return null;
  const go = (n) => setCurrent(((n % total) + total) % total);

  return (
    <div
      className={`media-slider ${className}`.trim()}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="media-slider-track" style={{ transform: `translateX(-${index * 100}%)` }}>
        {list.map((item, i) => {
          const video = item.type === 'video' || isVideoUrl(item.url);
          return (
            <div className="media-slide" key={`${item.url}-${i}`}>
              {video ? (
                <video
                  ref={(el) => { videos.current[i] = el; }}
                  src={item.url}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
              ) : (
                <img src={item.url} alt={item.caption || ''} loading="lazy" decoding="async" />
              )}
              {item.caption && <div className="media-slide-caption">{item.caption}</div>}
            </div>
          );
        })}
      </div>
      {total > 1 && (
        <>
          <button type="button" className="media-slider-arrow prev" aria-label="Previous slide" onClick={() => go(index - 1)}>&#10094;</button>
          <button type="button" className="media-slider-arrow next" aria-label="Next slide" onClick={() => go(index + 1)}>&#10095;</button>
          <div className="media-slider-dots">
            {list.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`media-slider-dot${i === index ? ' active' : ''}`}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => go(i)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
