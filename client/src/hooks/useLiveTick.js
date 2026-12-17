import { useEffect, useState } from 'react';
import { onLiveTopic } from '../services/api/live';

/*
 * A counter that goes up whenever one of the topics changes on the server
 * (a new job, a location, page content ...). Use it in an effect's dependencies
 * to reload that data. Quick bursts of changes are merged into one reload.
 */
export function useLiveTick(topics) {
  const [tick, setTick] = useState(0);
  const key = topics.join(',');

  useEffect(() => {
    const wanted = new Set(key.split(','));
    let timer = null;
    const stop = onLiveTopic((topic) => {
      if (!wanted.has(topic)) return;
      clearTimeout(timer);
      timer = setTimeout(() => setTick((t) => t + 1), 250);
    });
    return () => {
      stop();
      clearTimeout(timer);
    };
  }, [key]);

  return tick;
}
