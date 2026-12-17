import { useEffect, useRef, useState } from 'react';

/* the statistics row; each number counts up once it scrolls into view */
export function StatsGrid({ items }) {
  const list = (items || []).filter(Boolean);
  if (!list.length) return null;
  return (
    <div className="stats-grid stagger">
      {list.map((item, index) => (
        <div className="stat-card reveal" key={index}>
          <div className="stat-num">
            <CountUp target={parseInt(String(item.number ?? '').replace(/[^0-9]/g, ''), 10) || 0} />
            <span className="plus">{item.suffix ?? ''}</span>
          </div>
          <div className="stat-label">{item.label || ''}</div>
        </div>
      ))}
    </div>
  );
}

function CountUp({ target }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let frame = 0;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / 1600, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(Math.floor(eased * target));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [target]);

  return <span ref={ref}>{value.toLocaleString()}</span>;
}
