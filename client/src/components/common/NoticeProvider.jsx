import { useCallback, useEffect, useState } from 'react';
import { NoticeContext } from '../../context/noticeContext';

/* shows a message as a card with an OK button, in place of the browser's alert box */
export default function NoticeProvider({ children }) {
  const [notice, setNotice] = useState(null);

  const notify = useCallback((options) => setNotice({ tone: 'success', ...options }), []);
  const close = () => setNotice(null);

  useEffect(() => {
    if (!notice) return undefined;
    const onKey = (e) => { if (e.key === 'Escape' || e.key === 'Enter') setNotice(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [notice]);

  const title = notice?.title || (notice?.tone === 'error' ? 'Something went wrong' : 'Thank you');

  return (
    <NoticeContext.Provider value={notify}>
      {children}
      {notice && (
        <div className="notice-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div className={`notice-card ${notice.tone === 'error' ? 'error' : 'success'}`} role={notice.tone === 'error' ? 'alert' : 'status'} aria-live="polite" aria-labelledby="notice-title" aria-describedby="notice-message">
            <span className="notice-icon" aria-hidden="true">{notice.tone === 'error' ? '!' : '✓'}</span>
            <h3 id="notice-title">{title}</h3>
            <p id="notice-message">{notice.message}</p>
            <button type="button" className="notice-btn" autoFocus onClick={close}>OK</button>
          </div>
        </div>
      )}
    </NoticeContext.Provider>
  );
}
